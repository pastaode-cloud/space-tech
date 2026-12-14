/* =========================================================
   SPACE TECH — Main JavaScript
   (المنتجات بملف products.js والنصوص بملف i18n.js)
   ========================================================= */

(function () {
    "use strict";

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const storage = {
        get(key, fallback) {
            try {
                const v = localStorage.getItem(key);
                return v === null ? fallback : JSON.parse(v);
            } catch (e) { return fallback; }
        },
        set(key, value) {
            try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
        }
    };

    /* ---------------------------------------------------------
       LANGUAGE (عربي / English)
       --------------------------------------------------------- */

    const urlLang = new URLSearchParams(location.search).get("lang");
    let lang = (urlLang === "en" || urlLang === "ar") ? urlLang : storage.get("st-lang", "ar");
    if (!TRANSLATIONS[lang]) lang = "ar";

    function t(key) {
        return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key]) || TRANSLATIONS.ar[key] || key;
    }

    function applyLanguage() {
        const html = document.documentElement;
        html.lang = lang;
        html.dir = lang === "ar" ? "rtl" : "ltr";
        document.title = t("meta.title");

        $$("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
        $$("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
        $$("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
        $$("[data-i18n-aria]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });

        renderFilters();
        renderProducts();
        renderCart();
        updateWhatsAppLinks();
        if (currentProduct) fillProductModal();
    }

    $("#langBtn").addEventListener("click", () => {
        lang = lang === "ar" ? "en" : "ar";
        storage.set("st-lang", lang);
        applyLanguage();
    });

    /* ---------------------------------------------------------
       HELPERS
       --------------------------------------------------------- */

    function formatPrice(value) {
        return new Intl.NumberFormat("en-US").format(value) + " " + SITE.currency[lang];
    }

    function categoryName(id) {
        const c = CATEGORIES.find(cat => cat.id === id);
        return c ? c[lang] : "";
    }

    function waLink(message) {
        return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
    }

    function updateWhatsAppLinks() {
        $$(".js-wa-general").forEach(a => { a.href = waLink(t("wa.general")); });
        $$(".js-instagram").forEach(a => { a.href = `https://instagram.com/${SITE.instagram}`; });
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    let toastTimer;
    function showToast(message) {
        const toast = $("#toast");
        toast.textContent = message;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
    }

    /* ---------------------------------------------------------
       OVERLAYS (modals + drawer) — one system for all
       --------------------------------------------------------- */

    const openStack = [];

    function openOverlay(overlay) {
        if (openStack.includes(overlay)) return;
        openStack.push(overlay);
        overlay.classList.add("active");
        document.body.classList.add("no-scroll");
        const focusTarget = overlay.querySelector("input, button, a");
        if (focusTarget) setTimeout(() => focusTarget.focus({ preventScroll: true }), 50);
    }

    function closeOverlay(overlay) {
        const i = openStack.indexOf(overlay);
        if (i === -1) return;
        openStack.splice(i, 1);
        overlay.classList.remove("active");
        if (!openStack.length) document.body.classList.remove("no-scroll");
        if (overlay.id === "productModal") currentProduct = null;
    }

    $$(".overlay").forEach(overlay => {
        overlay.addEventListener("click", event => {
            if (event.target === overlay || event.target.closest("[data-close]")) {
                closeOverlay(overlay);
            }
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && openStack.length) {
            closeOverlay(openStack[openStack.length - 1]);
        }
    });

    /* ---------------------------------------------------------
       HEADER + MOBILE MENU
       --------------------------------------------------------- */

    const header = $("#siteHeader");
    const menuToggle = $("#menuToggle");

    function setMenu(open) {
        header.classList.toggle("menu-open", open);
        menuToggle.setAttribute("aria-expanded", String(open));
    }

    menuToggle.addEventListener("click", () => setMenu(!header.classList.contains("menu-open")));
    $$("#mainNav a").forEach(a => a.addEventListener("click", () => setMenu(false)));

    function onScroll() {
        header.classList.toggle("scrolled", window.scrollY > 30);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------------------------------------------------------
       SHOP — filters + product grid
       --------------------------------------------------------- */

    let activeFilter = "all";

    function renderFilters() {
        const wrap = $("#shopFilters");
        wrap.innerHTML = "";
        const usedCategories = CATEGORIES.filter(c => PRODUCTS.some(p => p.category === c.id));
        const items = [{ id: "all", label: t("shop.all") }]
            .concat(usedCategories.map(c => ({ id: c.id, label: c[lang] })));

        items.forEach(item => {
            const btn = el("button", "filter-chip", item.label);
            btn.type = "button";
            btn.setAttribute("role", "tab");
            btn.setAttribute("aria-selected", String(item.id === activeFilter));
            btn.addEventListener("click", () => setFilter(item.id));
            wrap.appendChild(btn);
        });
    }

    function setFilter(id) {
        activeFilter = id;
        renderFilters();
        renderProducts();
    }

    function photoBlock(product, className) {
        const box = el("div", className);
        if (product.images && product.images.length) {
            product.images.slice(0, 2).forEach((src, i) => {
                const img = el("img");
                img.src = src;
                img.alt = product.name[lang];
                img.loading = "lazy";
                if (product.images.length > 1) img.className = i === 0 ? "slide slide-a" : "slide slide-b";
                box.appendChild(img);
            });
        } else {
            box.classList.add("no-photo", "cat-" + product.category);
            box.appendChild(el("span", "no-photo-logo", "ST"));
            box.appendChild(el("span", "no-photo-text", t("shop.noPhoto")));
        }
        return box;
    }

    function renderProducts() {
        const grid = $("#productGrid");
        grid.innerHTML = "";

        const list = PRODUCTS.filter(p => activeFilter === "all" || p.category === activeFilter);

        if (!list.length) {
            grid.appendChild(el("p", "shop-empty", t("shop.empty")));
        } else {
            list.forEach(product => grid.appendChild(productCard(product)));
        }

        // front-page showcase: best sellers and new items first, at most four
        const rank = p => p.badge === "best" ? 0 : p.badge === "new" ? 1 : 2;
        const showcase = $("#showcaseGrid");
        showcase.innerHTML = "";
        PRODUCTS.slice().sort((a, b) => rank(a) - rank(b)).slice(0, 4)
            .forEach(product => showcase.appendChild(productCard(product)));
    }

    function productCard(product) {
            const card = el("article", "product-card");

            const photo = photoBlock(product, "product-photo");
            photo.addEventListener("click", () => openProduct(product.id));
            card.appendChild(photo);

            if (product.badge) {
                card.appendChild(el("span", "badge badge-" + product.badge, t("badge." + product.badge)));
            }

            const info = el("div", "product-info");
            const meta = el("p", "product-cat", categoryName(product.category));
            if (product.customizable) {
                meta.appendChild(el("span", "custom-pill", t("shop.customizable")));
            }
            info.appendChild(meta);
            info.appendChild(el("h3", "", product.name[lang]));
            info.appendChild(el("p", product.price ? "product-price" : "product-price on-request",
                product.price ? formatPrice(product.price) : t("shop.onRequest")));

            const actions = el("div", "product-actions");
            const details = el("button", "btn-outline btn-sm", t("shop.details"));
            details.type = "button";
            details.addEventListener("click", () => openProduct(product.id));

            const add = el("button", "btn-gold btn-sm", t("shop.add"));
            add.type = "button";
            add.addEventListener("click", () => {
                // personalised products open the details so the name can be typed
                if (product.customizable) openProduct(product.id);
                else addToCart(product.id, "", 1);
            });

            actions.append(details, add);
            info.appendChild(actions);
            card.appendChild(info);
            return card;
    }

    $$(".service-link[data-filter]").forEach(link => {
        link.addEventListener("click", event => {
            event.preventDefault();
            const wanted = link.dataset.filter;
            const exists = PRODUCTS.some(p => p.category === wanted);
            openStore(exists ? wanted : "all");
        });
    });

    function openStore(filter) {
        if (filter) setFilter(filter);
        setMenu(false);
        openOverlay($("#storeOverlay"));
    }

    $$(".js-open-store").forEach(btn => btn.addEventListener("click", () => openStore()));

    /* ---------------------------------------------------------
       PRODUCT MODAL
       --------------------------------------------------------- */

    const productModal = $("#productModal");
    const engraveInput = $("#pmEngraveInput");
    let currentProduct = null;
    let currentQty = 1;
    let currentImage = 0;

    function openProduct(id) {
        currentProduct = PRODUCTS.find(p => p.id === id);
        if (!currentProduct) return;
        currentQty = 1;
        currentImage = 0;
        engraveInput.value = "";
        fillProductModal();
        openOverlay(productModal);
    }

    function fillProductModal() {
        const p = currentProduct;

        // gallery
        const main = $("#pmMain");
        const thumbs = $("#pmThumbs");
        main.innerHTML = "";
        thumbs.innerHTML = "";

        if (p.images.length) {
            const img = el("img");
            img.src = p.images[currentImage];
            img.alt = p.name[lang];
            main.appendChild(img);

            if (p.images.length > 1) {
                p.images.forEach((src, i) => {
                    const b = el("button", i === currentImage ? "active" : "");
                    b.type = "button";
                    const ti = el("img");
                    ti.src = src;
                    ti.alt = "";
                    b.appendChild(ti);
                    b.addEventListener("click", () => { currentImage = i; fillProductModal(); });
                    thumbs.appendChild(b);
                });
            }
        } else {
            main.appendChild(photoBlock(p, "pm-placeholder"));
        }

        $("#pmCategory").textContent = categoryName(p.category);
        $("#pmTitle").textContent = p.name[lang];
        $("#pmPrice").textContent = p.price ? formatPrice(p.price) : t("shop.onRequest");
        $("#pmPrice").classList.toggle("on-request", !p.price);
        $("#pmDesc").textContent = p.description[lang] + (p.price ? "" : " — " + t("product.priceNote"));

        $("#pmEngrave").hidden = !p.customizable;
        $("#pmPreview").className = "engrave-preview mat-" + p.category;
        updatePreview();

        $("#pmQty").textContent = currentQty;
        updateOrderNowLink();
    }

    function updatePreview() {
        const text = engraveInput.value.trim();
        const span = $("#pmPreviewText");
        span.textContent = text || t("product.previewEmpty");
        span.classList.toggle("is-empty", !text);
        // shrink long names so they stay on the plate
        const len = Math.max(text.length, 6);
        span.style.fontSize = Math.max(16, Math.min(34, 360 / len)) + "px";
    }

    engraveInput.addEventListener("input", () => { updatePreview(); updateOrderNowLink(); });

    $("#pmQtyMinus").addEventListener("click", () => {
        currentQty = Math.max(1, currentQty - 1);
        $("#pmQty").textContent = currentQty;
        updateOrderNowLink();
    });
    $("#pmQtyPlus").addEventListener("click", () => {
        currentQty = Math.min(99, currentQty + 1);
        $("#pmQty").textContent = currentQty;
        updateOrderNowLink();
    });

    $("#pmAdd").addEventListener("click", () => {
        if (!currentProduct) return;
        if (currentProduct.customizable && !engraveInput.value.trim()) {
            engraveInput.focus();
            engraveInput.classList.add("shake");
            setTimeout(() => engraveInput.classList.remove("shake"), 500);
            return;
        }
        addToCart(currentProduct.id, engraveInput.value.trim(), currentQty);
        closeOverlay(productModal);
    });

    function updateOrderNowLink() {
        if (!currentProduct) return;
        const line = { id: currentProduct.id, text: engraveInput.value.trim(), qty: currentQty };
        $("#pmOrderNow").href = waLink(buildOrderMessage([line], "", ""));
    }

    /* ---------------------------------------------------------
       CART
       --------------------------------------------------------- */

    let cart = storage.get("st-cart", []).filter(item => PRODUCTS.some(p => p.id === item.id));
    const cartDrawer = $("#cartDrawer");

    function saveCart() {
        storage.set("st-cart", cart);
        renderCart();
    }

    function addToCart(id, text, qty) {
        const existing = cart.find(item => item.id === id && item.text === text);
        if (existing) existing.qty = Math.min(99, existing.qty + qty);
        else cart.push({ id, text, qty });
        saveCart();
        showToast(t("cart.added"));
        $$(".cart-btn").forEach(btn => {
            btn.classList.remove("bump");
            void btn.offsetWidth;
            btn.classList.add("bump");
        });
    }

    function renderCart() {
        const count = cart.reduce((sum, item) => sum + item.qty, 0);
        $$(".cart-count").forEach(c => {
            c.textContent = count;
            c.classList.toggle("has-items", count > 0);
        });

        const list = $("#cartItems");
        list.innerHTML = "";
        $("#cartFoot").hidden = cart.length === 0;

        if (!cart.length) {
            const empty = el("div", "cart-empty");
            empty.appendChild(el("p", "", t("cart.empty")));
            const browse = el("a", "btn-outline btn-sm", t("cart.browse"));
            browse.href = "#shop";
            browse.addEventListener("click", event => {
                event.preventDefault();
                closeOverlay(cartDrawer);
                openStore();
            });
            empty.appendChild(browse);
            list.appendChild(empty);
            return;
        }

        cart.forEach((item, index) => {
            const p = PRODUCTS.find(prod => prod.id === item.id);
            const row = el("div", "cart-item");

            const thumb = el("div", "cart-thumb");
            if (p.images.length) {
                const img = el("img");
                img.src = p.images[0];
                img.alt = "";
                thumb.appendChild(img);
            } else {
                thumb.textContent = "ST";
            }

            const info = el("div", "cart-info");
            info.appendChild(el("h4", "", p.name[lang]));
            if (item.text) info.appendChild(el("p", "cart-engrave", t("cart.engrave") + ": " + item.text));
            info.appendChild(el("p", "cart-price",
                p.price ? formatPrice(p.price * item.qty) : t("shop.onRequest")));

            const controls = el("div", "cart-controls");
            const qty = el("div", "qty-control small");
            const minus = el("button", "", "−");
            minus.type = "button";
            minus.setAttribute("aria-label", "-");
            minus.addEventListener("click", () => {
                if (item.qty > 1) item.qty--;
                else cart.splice(index, 1);
                saveCart();
            });
            const plus = el("button", "", "+");
            plus.type = "button";
            plus.setAttribute("aria-label", "+");
            plus.addEventListener("click", () => { item.qty = Math.min(99, item.qty + 1); saveCart(); });
            qty.append(minus, el("output", "", String(item.qty)), plus);

            const remove = el("button", "cart-remove", t("cart.remove"));
            remove.type = "button";
            remove.addEventListener("click", () => { cart.splice(index, 1); saveCart(); });

            controls.append(qty, remove);
            info.appendChild(controls);
            row.append(thumb, info);
            list.appendChild(row);
        });

        const total = cart.reduce((sum, item) => {
            const p = PRODUCTS.find(prod => prod.id === item.id);
            return sum + (p.price ? p.price * item.qty : 0);
        }, 0);
        const hasOnRequest = cart.some(item => !PRODUCTS.find(p => p.id === item.id).price);

        $("#cartTotal").textContent = total ? formatPrice(total) : t("shop.onRequest");
        $("#cartExtra").hidden = !(hasOnRequest && total);
        updateCartSendLink();
    }

    function buildOrderMessage(lines, name, area) {
        const out = [t("wa.greeting"), t("wa.order"), ""];
        let total = 0;
        let hasOnRequest = false;

        lines.forEach((item, i) => {
            const p = PRODUCTS.find(prod => prod.id === item.id);
            out.push(`${i + 1}) ${p.name[lang]}`);
            if (item.text) out.push(`   ${t("wa.engrave")}: ${item.text}`);
            out.push(`   ${t("wa.qty")}: ${item.qty}`);
            if (p.price) {
                out.push(`   ${t("wa.price")}: ${formatPrice(p.price * item.qty)}`);
                total += p.price * item.qty;
            } else {
                out.push(`   ${t("wa.price")}: ${t("wa.onRequest")}`);
                hasOnRequest = true;
            }
        });

        if (total) {
            out.push("");
            out.push(`${t("wa.total")}: ${formatPrice(total)}${hasOnRequest ? " " + t("cart.plusOnRequest") : ""}`);
        }
        if (name || area) out.push("");
        if (name) out.push(`${t("wa.name")}: ${name}`);
        if (area) out.push(`${t("wa.area")}: ${area}`);
        return out.join("\n");
    }

    function updateCartSendLink() {
        $("#cartSend").href = waLink(buildOrderMessage(cart, $("#cartName").value.trim(), $("#cartArea").value.trim()));
    }

    const savedCustomer = storage.get("st-customer", { name: "", area: "" });
    $("#cartName").value = savedCustomer.name || "";
    $("#cartArea").value = savedCustomer.area || "";
    ["#cartName", "#cartArea"].forEach(sel => {
        $(sel).addEventListener("input", () => {
            storage.set("st-customer", { name: $("#cartName").value, area: $("#cartArea").value });
            updateCartSendLink();
        });
    });

    $$("#cartBtn, #storeCartBtn").forEach(b => b.addEventListener("click", () => { setMenu(false); openOverlay(cartDrawer); }));

    /* ---------------------------------------------------------
       CUSTOM REQUEST FORM (Supabase)
       --------------------------------------------------------- */

    const SUPABASE_URL = "https://uyjumieeqbiwbvmwmawn.supabase.co";
    const SUPABASE_KEY = "sb_publishable_fNSkeg8ft85lMfoSsb5xUA_hbOLZhZ8";

    const requestModal = $("#requestModal");
    const requestForm = $("#requestForm");
    const requestError = $("#requestError");
    const requestSubmit = $("#requestSubmit");

    $$(".js-open-request").forEach(btn => btn.addEventListener("click", event => {
        event.preventDefault();
        requestError.hidden = true;
        openOverlay(requestModal);
    }));

    requestForm.addEventListener("submit", async event => {
        event.preventDefault();
        requestError.hidden = true;

        if (!requestForm.checkValidity()) {
            requestForm.reportValidity();
            return;
        }

        requestSubmit.disabled = true;
        requestSubmit.textContent = t("request.sending");

        try {
            const res = await fetch(`${SUPABASE_URL}/rest/v1/customer_requests`, {
                method: "POST",
                headers: {
                    "apikey": SUPABASE_KEY,
                    "Content-Type": "application/json",
                    "Prefer": "return=minimal"
                },
                body: JSON.stringify({
                    customer_name: $("#customerName").value.trim(),
                    customer_contact: $("#customerContact").value.trim(),
                    request_type: $("#requestType").value,
                    idea_description: $("#ideaDescription").value.trim()
                })
            });

            if (!res.ok) throw new Error(await res.text());

            requestForm.reset();
            closeOverlay(requestModal);
            openOverlay($("#successModal"));
        } catch (error) {
            console.error("Request failed:", error);
            requestError.hidden = false;
        } finally {
            requestSubmit.disabled = false;
            requestSubmit.textContent = t("request.submit");
        }
    });

    /* ---------------------------------------------------------
       SCROLL REVEAL
       --------------------------------------------------------- */

    const revealTargets = $$(".section-heading, .service-card, .custom-box, .step, .faq-list, .contact > *");
    if ("IntersectionObserver" in window) {
        revealTargets.forEach(t => t.classList.add("reveal"));
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });
        revealTargets.forEach(t => observer.observe(t));
    }

    /* ---------------------------------------------------------
       DESKTOP EFFECTS — cursor glow + 3D tilt
       --------------------------------------------------------- */

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (finePointer && !reducedMotion) {
        window.addEventListener("mousemove", event => {
            document.documentElement.style.setProperty("--mouse-x", `${event.clientX}px`);
            document.documentElement.style.setProperty("--mouse-y", `${event.clientY}px`);
        }, { passive: true });

        $$(".service-card, .hero-visual").forEach(card => {
            card.addEventListener("mousemove", event => {
                const rect = card.getBoundingClientRect();
                const x = event.clientX - rect.left;
                const y = event.clientY - rect.top;
                const ry = ((x - rect.width / 2) / (rect.width / 2)) * 10;
                const rx = ((rect.height / 2 - y) / (rect.height / 2)) * 10;
                card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
                card.style.setProperty("--card-x", `${x}px`);
                card.style.setProperty("--card-y", `${y}px`);
            });
            card.addEventListener("mouseleave", () => { card.style.transform = ""; });
        });
    }

    /* ---------------------------------------------------------
       START
       --------------------------------------------------------- */

    applyLanguage();
})();
