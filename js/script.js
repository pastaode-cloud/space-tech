
// SPACE TECH - Main JavaScript

console.log("SPACE TECH is online!");

const exploreButton = document.querySelector(".menu-btn");

exploreButton.addEventListener("click", function () {
    document.querySelector("#products").scrollIntoView({
        behavior: "smooth"
    });
});

// SPACE TECH - SCROLL REVEAL SYSTEM

const revealElements = document.querySelectorAll(
    ".about-content, .about-visual, .products"
);

revealElements.forEach(element => {
    element.classList.add("reveal");
});

const observer = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("active");

            observer.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.2
});

revealElements.forEach(element => {
    observer.observe(element);
});

console.log("SPACE TECH Animation System Activated!");

// SPACE TECH - MOUSE INTERACTION

const isDesktop = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
);

if (isDesktop.matches) {

    window.addEventListener("mousemove", (event) => {

        document.documentElement.style.setProperty(
            "--mouse-x",
            `${event.clientX}px`
        );

        document.documentElement.style.setProperty(
            "--mouse-y",
            `${event.clientY}px`
        );

    });

}

console.log("SPACE TECH Interactive Glow Activated!");

/* SPACE TECH - 3D MOUSE TILT */

const visual = document.querySelector(".about-visual");

if (visual && window.matchMedia(
    "(hover: hover) and (pointer: fine)"
).matches) {

    visual.addEventListener("mousemove", (event) => {

        const rect = visual.getBoundingClientRect();

        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateY = ((x - centerX) / centerX) * 15;
        const rotateX = ((centerY - y) / centerY) * 15;

        visual.style.transform =
            `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

    });

    visual.addEventListener("mouseleave", () => {

        visual.style.transform = "rotateX(0deg) rotateY(0deg)";

    });

}

console.log("SPACE TECH 3D System Activated!");

/* SPACE TECH - GOLDEN PARTICLE ENGINE */

const canvas = document.querySelector("#particle-canvas");
const ctx = canvas.getContext("2d");

let particles = [];
let width = 0;
let height = 0;

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(
        90,
        Math.max(35, Math.floor(width * height / 14000))
    );

    particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.8 + 0.5,
        speedX: (Math.random() - 0.5) * 0.35,
        speedY: Math.random() * 0.3 + 0.08,
        alpha: Math.random() * 0.6 + 0.2,
        phase: Math.random() * Math.PI * 2
    }));
}

function animateParticles() {
    ctx.clearRect(0, 0, width, height);

    particles.forEach(p => {

        p.x += p.speedX;
        p.y -= p.speedY;
        p.phase += 0.015;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;

        const glow = p.alpha *
            (0.65 + Math.sin(p.phase) * 0.35);

        ctx.beginPath();

        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(212, 175, 55, ${glow})`;

        ctx.shadowBlur = 12;
        ctx.shadowColor = "#d4af37";

        ctx.fill();

    });

    ctx.shadowBlur = 0;

    requestAnimationFrame(animateParticles);
}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

animateParticles();

console.log("GOLDEN PARTICLE ENGINE ONLINE!");

/* SPACE TECH - 3D PRODUCT INTERACTION */

const productCards = document.querySelectorAll(".product-card");

const desktopMode = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
);

if (desktopMode.matches) {

    productCards.forEach(card => {

        card.addEventListener("mousemove", (event) => {

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateY = ((x - centerX) / centerX) * 12;
            const rotateX = ((centerY - y) / centerY) * 12;

            card.style.transform =
                `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03, 1.03, 1.03)`;

            card.style.setProperty("--card-x", `${x}px`);
            card.style.setProperty("--card-y", `${y}px`);

        });

        card.addEventListener("mouseleave", () => {

            card.style.transform =
                "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";

        });

    });

}

console.log("SPACE TECH 3D PRODUCT SYSTEM ONLINE!");

/* SPACE TECH - PRODUCT MODAL SYSTEM */

const modal = document.querySelector("#productModal");
const modalClose = document.querySelector("#modalClose");

const modalTitle = document.querySelector("#modalTitle");
const modalDescription = document.querySelector("#modalDescription");
const modalIcon = document.querySelector("#modalIcon");

const productDetails = {

    design: {
        title: "DESIGN",
        description: "Explore creative concepts and unique designs. Your imagination is the starting point.",
    },

    technology: {
        title: "TECHNOLOGY",
        description: "Discover innovative technology concepts built to push beyond ordinary limits.",
    },

    creation: {
        title: "CREATION",
        description: "Transform bold ideas into real objects through creativity and modern technology.",
    }

};

// OPEN PRODUCT MODAL

document.querySelectorAll(".product-open").forEach(button => {

    button.addEventListener("click", (event) => {

        event.preventDefault();

        const product = button.dataset.product;
        const details = productDetails[product];

        if (!details) return;

        const card = button.closest(".product-card");
        const icon = card.querySelector(".product-icon");

        modalTitle.textContent = details.title;
        modalDescription.textContent = details.description;

        // Copy the actual animated 3D object
        modalIcon.innerHTML = icon.innerHTML;

        modal.classList.add("active");
        document.body.style.overflow = "hidden";

    });

});

// CLOSE MODAL

function closeProductModal() {

    modal.classList.remove("active");
    document.body.style.overflow = "";

}

modalClose.addEventListener("click", closeProductModal);

// CLOSE WHEN CLICKING OUTSIDE THE BOX

modal.addEventListener("click", (event) => {

    if (event.target === modal) {
        closeProductModal();
    }

});

// CLOSE WITH ESCAPE KEY

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape" && modal.classList.contains("active")) {
        closeProductModal();
    }

});

console.log("SPACE TECH PRODUCT MODAL ONLINE!");

/* SPACE TECH - REQUEST MODAL SYSTEM */

const requestModal = document.querySelector("#requestModal");
const requestClose = document.querySelector("#requestClose");
const requestForm = document.querySelector("#requestForm");

const requestButton = document.querySelector(".modal-action");
const requestType = document.querySelector("#requestType");

// OPEN REQUEST FORM

requestButton.addEventListener("click", (event) => {

    event.preventDefault();

    // Get the selected product
    const selectedProduct = modalTitle.textContent.trim();

    // Select its category automatically
    requestType.value =
    selectedProduct.charAt(0) + selectedProduct.slice(1).toLowerCase();

    // Close product details
    modal.classList.remove("active");

    // Open request form
    requestModal.classList.add("active");

});

// CLOSE REQUEST FORM

function closeRequestModal() {

    requestModal.classList.remove("active");
    document.body.style.overflow = "";

}

requestClose.addEventListener("click", closeRequestModal);

// CLOSE WHEN CLICKING OUTSIDE

requestModal.addEventListener("click", (event) => {

    if (event.target === requestModal) {
        closeRequestModal();
    }

});

// CLOSE WITH ESCAPE

document.addEventListener("keydown", (event) => {

    if (
        event.key === "Escape" &&
        requestModal.classList.contains("active")
    ) {
        closeRequestModal();
    }

});

console.log("SPACE TECH REQUEST SYSTEM ONLINE!");
/* SPACE TECH - SUCCESS MESSAGE */

const successModal = document.querySelector("#successModal");
const successClose = document.querySelector("#successClose");

const SUPABASE_URL = "https://uyjumieeqbiwbvmwmawn.supabase.co";
const SUPABASE_KEY = "sb_publishable_fNSkeg8ft85lMfoSsb5xUA_hbOLZhZ8";

requestForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!requestForm.reportValidity()) return;

  const submitBtn = requestForm.querySelector(".request-submit");
  submitBtn.disabled = true;

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/customer_requests`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Content-Type": "application/json",
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        customer_name: document.querySelector("#customerName").value,
        customer_contact: document.querySelector("#customerContact").value,
        request_type: requestType.value,
        idea_description: document.querySelector("#ideaDescription").value
      })
    });

    if (!res.ok) throw new Error(await res.text());

    requestForm.reset();
    requestModal.classList.remove("active");
    successModal.classList.add("active");

  } catch (error) {
    console.error("Request failed:", error);
    alert("Something went wrong. Please try again.");
  } finally {
    submitBtn.disabled = false;
  }
});

function closeSuccessModal() {
  successModal.classList.remove("active");
  document.body.style.overflow = "";
}

successClose.addEventListener("click", closeSuccessModal);

successModal.addEventListener("click", (event) => {
  if (event.target === successModal) {
    closeSuccessModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && successModal.classList.contains("active")) {
    closeSuccessModal();
  }
});