/* =========================================================
   SPACE TECH — 3D space background
   A slow star flight, a golden dot-planet rising from the
   bottom with its ring, and two wireframe crystals.
   Plain canvas, no libraries.
   ========================================================= */

(function () {
    "use strict";

    const canvas = document.getElementById("space-bg");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let W = 0, H = 0, DPR = 1, small = false;
    let stars = [], planet = [], ring = [];
    let nebula = null;
    let t = 0;

    // camera drift (mouse) + scroll parallax, eased
    const cam = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollY = window.scrollY, scrollEase = scrollY;

    /* ---------- shapes ---------- */

    function fibonacciSphere(n) {
        const pts = [];
        const g = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < n; i++) {
            const y = 1 - (i / (n - 1)) * 2;
            const r = Math.sqrt(1 - y * y);
            const a = g * i;
            pts.push([Math.cos(a) * r, y, Math.sin(a) * r]);
        }
        return pts;
    }

    const PHI = (1 + Math.sqrt(5)) / 2;
    const ICO = {
        v: [[-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI],
            [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1]],
        e: []
    };
    // icosahedron edges = vertex pairs at distance 2
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
        const a = ICO.v[i], b = ICO.v[j];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        if (Math.abs(d - 2) < 0.01) ICO.e.push([i, j]);
    }
    const OCT = {
        v: [[1, 0, 0], [-1, 0, 0], [0, 1.35, 0], [0, -1.35, 0], [0, 0, 1], [0, 0, -1]],
        e: [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2]]
    };

    const crystals = [
        { shape: ICO, fx: 0.12, fy: 0.30, size: 0.035, speed: 0.0035, depth: 0.55, alpha: 0.32 },
        { shape: OCT, fx: 0.90, fy: 0.72, size: 0.05,  speed: -0.0045, depth: 0.85, alpha: 0.26 },
        { shape: ICO, fx: 0.62, fy: 1.55, size: 0.028, speed: 0.005,  depth: 0.4,  alpha: 0.22 }
    ];

    /* ---------- setup ---------- */

    function buildNebula() {
        nebula = document.createElement("canvas");
        const s = 0.5; // drawn at half size, it is only soft light
        nebula.width = Math.ceil(W * s);
        nebula.height = Math.ceil(H * s);
        const n = nebula.getContext("2d");
        const glow = (x, y, r, c) => {
            const g = n.createRadialGradient(x * s, y * s, 0, x * s, y * s, r * s);
            g.addColorStop(0, c);
            g.addColorStop(1, "rgba(0,0,0,0)");
            n.fillStyle = g;
            n.fillRect(0, 0, nebula.width, nebula.height);
        };
        glow(W * 0.5, H * 1.05, Math.max(W, H) * 0.75, "rgba(150, 105, 30, 0.22)");
        glow(W * 0.85, H * 0.15, Math.max(W, H) * 0.45, "rgba(120, 85, 30, 0.12)");
        glow(W * 0.1, H * 0.55, Math.max(W, H) * 0.4, "rgba(90, 70, 40, 0.10)");
    }

    function resize() {
        DPR = Math.min(window.devicePixelRatio || 1, 1.5);
        W = window.innerWidth;
        H = window.innerHeight;
        small = W < 700;
        canvas.width = Math.round(W * DPR);
        canvas.height = Math.round(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

        const starCount = Math.round(Math.min(small ? 260 : 520, (W * H) / 2600));
        stars = Array.from({ length: starCount }, () => newStar(Math.random()));
        planet = fibonacciSphere(small ? 520 : 1100);
        ring = Array.from({ length: small ? 160 : 320 }, (_, i) => {
            const a = (i / (small ? 160 : 320)) * Math.PI * 2;
            const r = 1.55 + (Math.random() - 0.5) * 0.12;
            return [Math.cos(a) * r, (Math.random() - 0.5) * 0.02, Math.sin(a) * r];
        });
        buildNebula();
        if (reduced) draw();
    }

    function newStar(z) {
        const gold = Math.random() < 0.22;
        return {
            x: (Math.random() - 0.5) * 2.4,
            y: (Math.random() - 0.5) * 2.4,
            z: z === undefined ? 1 : Math.max(0.05, z),
            tw: Math.random() * Math.PI * 2,
            c: gold ? [255, 214, 120] : [235, 228, 214]
        };
    }

    /* ---------- drawing ---------- */

    function rotate(p, ax, ay) {
        // rotate around Y then X
        const cy = Math.cos(ay), sy = Math.sin(ay);
        let x = p[0] * cy - p[2] * sy;
        let z = p[0] * sy + p[2] * cy;
        const cx = Math.cos(ax), sx = Math.sin(ax);
        const y = p[1] * cx - z * sx;
        z = p[1] * sx + z * cx;
        return [x, y, z];
    }

    function drawStars(focal) {
        const cx = W / 2 - cam.x * 30, cy = H / 2 - cam.y * 30;
        const speed = reduced ? 0 : 0.0009;
        for (const s of stars) {
            s.z -= speed;
            s.tw += 0.03;
            if (s.z < 0.05) Object.assign(s, newStar(1));
            const px = cx + (s.x / s.z) * focal;
            const py = cy + (s.y / s.z) * focal - scrollEase * 0.04 / s.z;
            if (px < -10 || px > W + 10 || py < -10 || py > H + 10) {
                if (s.z < 0.5) Object.assign(s, newStar(1));
                continue;
            }
            const near = 1 - s.z;
            const size = 0.4 + near * 1.9;
            const a = (0.25 + near * 0.75) * (0.75 + Math.sin(s.tw) * 0.25);
            ctx.fillStyle = `rgba(${s.c[0]},${s.c[1]},${s.c[2]},${a})`;
            ctx.fillRect(px - size / 2, py - size / 2, size, size);
        }
    }

    function drawPlanet() {
        const R = small ? W * 0.95 : Math.max(W * 0.5, H * 0.75);
        const centerX = W / 2 + cam.x * 18;
        // rises slowly as the page scrolls, then settles
        const lift = Math.min(scrollEase / (H * 2.5), 1) * H * 0.18;
        const centerY = H + R * 0.62 - lift + cam.y * 12;
        const spin = t * 0.0006;
        const tilt = -0.32;
        const light = [-0.42, -0.72, -0.55]; // direction toward the light (up, toward viewer)

        // atmosphere
        const g = ctx.createRadialGradient(centerX, centerY, R * 0.9, centerX, centerY, R * 1.18);
        g.addColorStop(0, "rgba(212,175,55,0.10)");
        g.addColorStop(1, "rgba(212,175,55,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(centerX, centerY, R * 1.18, 0, Math.PI * 2);
        ctx.fill();

        // dark body so stars do not show through the planet
        ctx.fillStyle = "rgba(4,4,3,0.92)";
        ctx.beginPath();
        ctx.arc(centerX, centerY, R * 0.995, 0, Math.PI * 2);
        ctx.fill();

        for (const p of planet) {
            const q = rotate(p, tilt, spin);
            if (q[2] > 0.15) continue; // only the near side
            const lit = Math.max(0, q[0] * light[0] + q[1] * light[1] + q[2] * light[2]);
            const edge = Math.min(1, -q[2] * 2.2);
            const a = (0.08 + lit * 0.75) * edge;
            if (a < 0.03) continue;
            const x = centerX + q[0] * R;
            const y = centerY + q[1] * R;
            if (y > H + 4 || y < -4) continue;
            const s = 1 + lit * 1.4;
            ctx.fillStyle = `rgba(255,${200 + lit * 40 | 0},${110 + lit * 60 | 0},${a})`;
            ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }

        // ring: back half is hidden by the planet, front half drawn bright
        const ringTilt = -1.32;
        for (const p of ring) {
            const q = rotate(p, ringTilt, spin * 0.6 + 0.4);
            const x = centerX + q[0] * R;
            const y = centerY + q[1] * R;
            const behind = q[2] > 0 && Math.hypot(q[0], q[1]) < 1;
            if (behind || y > H + 4 || y < -4) continue;
            const a = q[2] < 0 ? 0.55 : 0.22;
            ctx.fillStyle = `rgba(255,220,140,${a})`;
            ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }

        // thin rim light on the horizon
        ctx.strokeStyle = "rgba(255,225,150,0.35)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, R, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
    }

    function drawCrystals() {
        const base = Math.min(W, H);
        for (const c of crystals) {
            const size = base * c.size * (small ? 1.4 : 1);
            const cx = W * c.fx - cam.x * 40 * c.depth;
            const cy = H * c.fy - scrollEase * 0.35 * c.depth - cam.y * 40 * c.depth
                + Math.sin(t * 0.01 + c.fx * 10) * 8;
            if (cy < -size * 3 || cy > H + size * 3) continue;
            const ay = t * c.speed, ax = t * c.speed * 0.6 + 0.5;
            const pts = c.shape.v.map(v => {
                const q = rotate(v, ax, ay);
                const persp = 3 / (3 + q[2]);
                return [cx + q[0] * size * persp, cy + q[1] * size * persp, q[2]];
            });
            ctx.lineWidth = 1;
            for (const [i, j] of c.shape.e) {
                const z = (pts[i][2] + pts[j][2]) / 2;
                const a = c.alpha * (z < 0 ? 1 : 0.4);
                ctx.strokeStyle = `rgba(230,190,90,${a})`;
                ctx.beginPath();
                ctx.moveTo(pts[i][0], pts[i][1]);
                ctx.lineTo(pts[j][0], pts[j][1]);
                ctx.stroke();
            }
            for (const p of pts) {
                ctx.fillStyle = `rgba(255,230,160,${c.alpha * 1.6})`;
                ctx.fillRect(p[0] - 1.2, p[1] - 1.2, 2.4, 2.4);
            }
        }
    }

    function draw() {
        cam.x += (cam.tx - cam.x) * 0.04;
        cam.y += (cam.ty - cam.y) * 0.04;
        scrollEase += (scrollY - scrollEase) * 0.08;

        ctx.fillStyle = "#030303";
        ctx.fillRect(0, 0, W, H);
        if (nebula) ctx.drawImage(nebula, 0, 0, W, H);

        drawStars(Math.min(W, H) * 0.55);
        drawCrystals();
        drawPlanet();
    }

    function loop() {
        t++;
        draw();
        requestAnimationFrame(loop);
    }

    /* ---------- events ---------- */

    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    });

    window.addEventListener("scroll", () => {
        scrollY = window.scrollY;
        if (reduced) { scrollEase = scrollY; draw(); }
    }, { passive: true });

    if (fine && !reduced) {
        window.addEventListener("mousemove", e => {
            cam.tx = (e.clientX / W - 0.5) * 2;
            cam.ty = (e.clientY / H - 0.5) * 2;
        }, { passive: true });
    }

    resize();
    if (!reduced) loop();
})();
