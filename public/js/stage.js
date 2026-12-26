/**
 * The stage: 819 dots on one canvas, one per movie, always all of them.
 * Each scene is a function that gives every dot a place to be. Springs do the rest.
 */
const Stage = (() => {
    const N = CINEMA.total;
    const TAU = Math.PI * 2;
    const GOLDEN = Math.PI * (3 - Math.sqrt(5));
    const WESTERN = 777;                        // the pale dot
    const still = matchMedia('(prefers-reduced-motion: reduce)');

    const reel = document.getElementById('reel');
    const canvas = document.getElementById('dots');
    const tags = document.getElementById('tags');
    const ctx = canvas.getContext('2d');

    const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const PAPER = rgb(HOUSE.paper);
    const SLATE = rgb('#33425c');

    // Current state, and the target each dot is heading for.
    const f = () => new Float32Array(N);
    const x = f(), y = f(), r = f(), a = f(), vx = f(), vy = f(), cr = f(), cg = f(), cb = f();
    const to = Array.from({ length: N }, () => ({ x: 0, y: 0, r: 0, a: 1, c: PAPER, wait: 0 }));
    const next = Array.from({ length: N }, () => null);
    const front = new Uint8Array(N);
    const stiff = f().map((_, i) => 60 + 50 * ((i * 0.6180339) % 1));

    // A sunflower: evenly packed points in a unit disc.
    const seed = (i, n) => {
        const q = Math.sqrt((i + 0.5) / n), t = i * GOLDEN;
        return [q * Math.cos(t), q * Math.sin(t)];
    };
    const sun = Array.from({ length: N }, (_, i) => seed(i, N));
    const leftToRight = sun.map((p, i) => [p[0], i]).sort((p, q) => p[0] - q[0]).map(p => p[1]);

    let W = 0, H = 0, v = null, scene = null, clock = 0, last = 0, raf = 0, visible = true;
    let orbit = { c: rgb('#ff663f'), to: rgb('#ff663f'), a: 0, ta: 1 };
    const pointer = { x: -1e4, y: -1e4 };

    function send(i, px, py, pr, c, pa = 1, wait = 0) {
        next[i] = { x: px, y: py, r: pr, c, a: pa, wait: still.matches ? 0 : wait };
    }

    function measure() {
        const box = canvas.getBoundingClientRect();
        W = box.width; H = box.height;
        const d = Math.min(devicePixelRatio || 1, 2);
        canvas.width = W * d; canvas.height = H * d;
        ctx.setTransform(d, 0, 0, d, 0, 0);
    }

    // Where the picture goes: beside the words, or in whatever room they leave above them.
    function frameUp() {
        const gut = parseFloat(getComputedStyle(document.querySelector('.mast')).paddingLeft);
        const wide = !matchMedia('(max-width: 860px), (max-aspect-ratio: 1/1)').matches;
        const words = document.querySelector(`[data-scene="${scene}"] .scene__text`).firstElementChild.offsetTop;
        const area = wide
            ? { x: W * 0.485, y: 84, w: W * 0.515 - gut, h: H - 84 - 44 }
            : { x: gut, y: 68, w: W - gut * 2, h: Math.max(140, words - 68 - 26) };
        const R = Math.min(area.w / 2 / 1.2, area.h / 2 / 1.1);
        v = { ...area, wide, gut, R, cx: area.x + area.w / 2, cy: area.y + area.h / 2 - R * 0.06, dot: R * 0.0262 };
        orbit.goal = [v.cx, v.cy, R];
        if (!orbit.at) orbit.at = [...orbit.goal];
    }

    // ---------- halftone: which dots fall inside a silhouette ----------

    const masks = {};
    function loadMask(name) {
        const S = 272, img = new Image();
        img.onload = () => {
            const k = document.createElement('canvas');
            k.width = k.height = S;
            const g = k.getContext('2d', { willReadFrequently: true });
            g.drawImage(img, 0, 0, S, S);
            const px = g.getImageData(0, 0, S, S).data;
            const hit = (u, w) => px[(Math.min(S - 1, Math.max(0, (w + 1) / 2 * S | 0)) * S + Math.min(S - 1, Math.max(0, (u + 1) / 2 * S | 0))) * 4 + 3] > 127 ? 1 : 0;
            const e = 0.018;
            masks[name] = Float32Array.from(sun, ([u, w]) => (hit(u, w) * 2 + hit(u - e, w) + hit(u + e, w) + hit(u, w - e) + hit(u, w + e)) / 6);
            if (scene === 'hero' && reelShows[show][0] === name) paint();
        };
        img.src = 'data:image/svg+xml,' + encodeURIComponent(
            Icons.svg(Icons.draw[name]('#000'), '160 216 680 680').replace('<svg ', `<svg width="${S}" height="${S}" `));
    }
    const reelShows = [['play', '#ff663f'], ['love', '#ff879b'], ['glass', '#a69ffc'], ['ship', '#5ccef1'], ['corn', '#ffbd53']];
    let show = 0, showAt = 0;

    // ---------- scenes ----------

    const figure8 = t => {                       // two circles, like the Stuck in a Loop card
        const q = ((t % 1) + 1) % 1, left = q < 0.5, k = 0.36;
        const ang = left ? q * 2 * TAU : Math.PI - (q - 0.5) * 2 * TAU;
        return [(left ? -k : k) + k * Math.cos(ang), k * Math.sin(ang)];
    };
    const offTrack = ([u, w]) => Math.min(Math.abs(Math.hypot(u + 0.36, w) - 0.36), Math.abs(Math.hypot(u - 0.36, w) - 0.36)) > 0.088;
    const LOOPERS = CINEMA.bendTime;
    const SLOTS = LOOPERS + 1;                   // one empty slot, so the two circles mesh instead of colliding
    // Pack the other 795 around the track, exactly.
    const loopField = (() => {
        for (let n = N; ; n += 1) {
            const p = Array.from({ length: n }, (_, i) => seed(i, n)).filter(offTrack);
            if (p.length >= N - LOOPERS) return p.slice(0, N - LOOPERS);
        }
    })();

    let genre = 0;

    const scenes = {
        hero() {
            const [name, hex] = reelShows[show], c = rgb(hex), m = masks[name];
            orbit.to = c; orbit.ta = 1;
            sun.forEach(([u, w], i) => {
                const cov = m ? m[i] : 0, pale = i === WESTERN;
                send(i, v.cx + u * v.R, v.cy + w * v.R, pale ? v.dot * 1.75 : v.dot * (1 - 0.76 * cov), pale ? PAPER : c, 1, Math.hypot(u, w) * 0.42);
            });
        },

        decades() {
            orbit.ta = 0;
            const lime = rgb('#bde870'), top = 58, foot = 34;
            const col = v.w / CINEMA.decades.length, most = 304, h = v.h - top - foot;
            let step = 26, per = 1;
            for (; step > 3; step -= 0.25) {
                per = Math.floor(col * 0.84 / step);
                if (per && Math.ceil(most / per) * step <= h) break;
            }
            let k = 0;
            CINEMA.decades.forEach((d, j) => {
                const mid = v.x + col * (j + 0.5), base = v.y + v.h - foot;
                for (let q = 0; q < d.count; q++, k++) {
                    const row = Math.floor(q / per), inRow = Math.min(per, d.count - row * per);
                    send(leftToRight[k], mid + (q % per - (inRow - 1) / 2) * step, base - (row + 0.5) * step, step * 0.4,
                        d.recent ? lime : PAPER, 1, j * 0.05 + row * 0.012);
                }
                place(`d${j}a`, v.wide ? d.label.replace('Before ', 'Pre-') : d.short, mid, base + 8, 'tag--mid');
                place(`d${j}b`, d.count, mid, base - Math.ceil(d.count / per) * step - 8, 'tag--up', true);
            });
        },

        genres() {
            const g = CINEMA.genres[genre], c = rgb(g.color);
            orbit.to = c; orbit.ta = 1;
            sun.forEach(([u, w], i) => {
                const lit = i < g.count, q = Math.hypot(u, w), push = lit ? 0.985 : 1 + 0.03 * (1 - q);
                send(i, v.cx + u * v.R * push, v.cy + w * v.R * push, lit ? v.dot * 1.06 : v.dot * 0.62, lit ? c : SLATE, 1, q * 0.3);
            });
        },

        loop() {
            const c = rgb('#a1a0ff');
            orbit.to = c; orbit.ta = 1;
            loopField.forEach(([u, w], k) => send(k + LOOPERS, v.cx + u * v.R, v.cy + w * v.R, v.dot * 0.86, c, 1, Math.hypot(u, w) * 0.35));
            for (let k = 0; k < LOOPERS; k++) {
                const [u, w] = figure8(k / SLOTS);
                send(k, v.cx + u * v.R, v.cy + w * v.R, v.R * 0.041, PAPER, 1, 0.15);
            }
        },

        directors() {
            orbit.ta = 0;
            const gold = rgb('#ffbd53'), rows = CINEMA.directors, rowH = v.h / rows.length * 0.94;
            const step = Math.min(v.w / 10, rowH * 0.62), rad = step * 0.42;
            const y0 = v.y + (v.h - rowH * rows.length) / 2;
            let k = 0;
            rows.forEach((d, j) => {
                const ly = y0 + rowH * j;
                for (let q = 0; q < d.count; q++, k++) send(k, v.x + rad + q * step, ly + rowH * 0.66, rad, j ? PAPER : gold, 1, 0.1 + j * 0.08 + q * 0.025);
                place(`p${j}`, d.name, v.x, ly + rowH * 0.66 - rad - (v.wide ? 34 : 24), '');
            });
            // Everybody else lines up as orbit lines behind the short rows.
            const rest = N - k, R = Math.min(v.w * 0.42, v.h * 0.4), cx = v.x + v.w - R * 0.72, cy = v.y + v.h - R * 0.62;
            for (let q = 0; q < rest; q++) {
                const ring = q % 5, t = Math.floor(q / 5) / Math.ceil(rest / 5) * TAU + ring * 0.02, rr = R * (0.36 + ring * 0.085);
                send(k + q, cx + rr * Math.cos(t), cy + rr * Math.sin(t), Math.max(0.8, v.dot * 0.2), SLATE, 1, (t / TAU) * 0.4);
            }
        },

        western() {
            const c = rgb('#ff9865');
            orbit.to = c; orbit.ta = 1;
            // Everyone else becomes a star, scattered clear of the disc and the words.
            let h = 7;
            const random = () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
            const taken = (px, py) => Math.hypot(px - v.cx, py - v.cy) < v.R * 1.27 ||
                (v.wide ? px < W * 0.46 && Math.abs(py - H / 2) < 115 : py > v.y + v.h + 8);
            for (let i = 0; i < N; i++) {
                if (i === WESTERN) { send(i, v.cx, v.cy, v.R, c, 1, 0.25); continue; }
                let px, py;
                do { px = random() * W; py = random() * H; } while (taken(px, py));
                send(i, px, py, i % 9 ? 0.9 : 1.6, PAPER, i % 9 ? 0.34 : 0.65, (i % 40) / 90);
            }
        }
    };

    // ---------- labels that belong to dots ----------

    const labels = new Map();
    function place(id, text, px, py, cls, big) {
        let el = labels.get(id);
        if (!el) { el = document.createElement('div'); labels.set(id, el); tags.append(el); }
        el.className = `tag ${cls} is-on`;
        el.replaceChildren(big ? Object.assign(document.createElement('b'), { textContent: text }) : String(text));
        el.style.left = px + 'px'; el.style.top = py + 'px';
    }

    function paint() {
        labels.forEach(el => el.classList.remove('is-on'));
        frameUp();
        scenes[scene]();
        front.fill(0);
        if (scene === 'loop') for (let k = 0; k < LOOPERS; k++) front[k] = 1;
        if (scene === 'directors') for (let k = 0; k < 25; k++) front[k] = 1;
        if (scene === 'hero' || scene === 'western') front[WESTERN] = 1;
        if (still.matches) settle();
    }

    function settle() {
        for (let i = 0; i < N; i++) {
            const t = next[i] || to[i];
            to[i] = t; next[i] = null;
            x[i] = t.x; y[i] = t.y; r[i] = t.r; a[i] = t.a; vx[i] = vy[i] = 0;
            [cr[i], cg[i], cb[i]] = t.c;
        }
        orbit.c = [...orbit.to]; orbit.a = orbit.ta; orbit.at = [...orbit.goal];
        render();
    }

    // ---------- motion ----------

    function step(dt) {
        const ease = 1 - Math.exp(-dt * 7), rad = Math.max(46, v.R * 0.26);
        const nudge = scene === 'hero' || scene === 'genres' || scene === 'loop';
        for (let i = 0; i < N; i++) {
            const n = next[i];
            if (n && (n.wait -= dt) <= 0) { to[i] = n; next[i] = null; }
            const t = to[i];
            if (scene === 'loop' && i < LOOPERS && !next[i]) {
                const [u, w] = figure8(i / SLOTS + clock * 0.045);
                t.x = v.cx + u * v.R; t.y = v.cy + w * v.R;
            }
            let k = stiff[i], ax = 0, ay = 0;
            if (nudge) {
                const px = x[i] - pointer.x, py = y[i] - pointer.y, d = Math.hypot(px, py);
                if (d < rad) { const q = (1 - d / rad) ** 2 * 5200 / (d || 1); ax = px * q; ay = py * q; }
            }
            const damp = 1.5 * Math.sqrt(k);
            vx[i] += ((t.x - x[i]) * k - vx[i] * damp + ax) * dt;
            vy[i] += ((t.y - y[i]) * k - vy[i] * damp + ay) * dt;
            x[i] += vx[i] * dt; y[i] += vy[i] * dt;
            r[i] += (t.r - r[i]) * ease; a[i] += (t.a - a[i]) * ease;
            cr[i] += (t.c[0] - cr[i]) * ease; cg[i] += (t.c[1] - cg[i]) * ease; cb[i] += (t.c[2] - cb[i]) * ease;
        }
        for (let j = 0; j < 3; j++) {
            orbit.c[j] += (orbit.to[j] - orbit.c[j]) * ease;
            orbit.at[j] += (orbit.goal[j] - orbit.at[j]) * ease;
        }
        orbit.a += (orbit.ta - orbit.a) * ease;
    }

    const css = (q, w, e, o = 1) => `rgba(${q | 0},${w | 0},${e | 0},${o})`;

    function render() {
        ctx.clearRect(0, 0, W, H);
        if (orbit.a > 0.01) {
            ctx.strokeStyle = css(...orbit.c, orbit.a); ctx.lineWidth = Math.max(1, v.R * 0.0075);
            const [ox, oy, oR] = orbit.at;
            [1.05, 1.1, 1.15, 1.2].forEach(k => {
                ctx.beginPath(); ctx.arc(ox, oy, oR * k, 18 * Math.PI / 180, (18 + 132 * orbit.a) * Math.PI / 180); ctx.stroke();
            });
        }
        for (let pass = 0; pass < 2; pass++) for (let i = 0; i < N; i++) {
            if (front[i] !== pass || r[i] < 0.1) continue;
            ctx.fillStyle = css(cr[i], cg[i], cb[i], a[i]);
            ctx.beginPath(); ctx.arc(x[i], y[i], r[i], 0, TAU); ctx.fill();
        }
        if (scene === 'western' && r[WESTERN] > v.R * 0.3) desert();
    }

    // The one western gets a poster of its own, drawn inside its dot.
    function desert() {
        const s = r[WESTERN] / 340, up = Math.max(0, 1 - r[WESTERN] / v.R) * 900;
        ctx.save();
        ctx.beginPath(); ctx.arc(x[WESTERN], y[WESTERN], r[WESTERN], 0, TAU); ctx.clip();
        ctx.translate(x[WESTERN], y[WESTERN]); ctx.scale(s, s); ctx.translate(0, up);
        const ink = () => { ctx.fillStyle = ctx.strokeStyle = HOUSE.ink; };
        const paper = () => { ctx.fillStyle = ctx.strokeStyle = HOUSE.paper; };
        const poly = (...p) => { ctx.beginPath(); p.forEach(q => ctx.lineTo(...q)); ctx.fill(); };
        const limb = (w, ...p) => { ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); p.forEach(q => ctx.lineTo(...q)); ctx.stroke(); };
        paper(); ctx.beginPath(); ctx.arc(-138, -118, 78, 0, TAU); ctx.fill();
        ink();
        ctx.fillRect(-400, 176, 800, 400);
        poly([-330, 180], [-286, 52], [-168, 52], [-124, 180]);
        poly([-140, 180], [-118, 112], [-52, 112], [-26, 180]);
        limb(84, [96, 200], [96, -158]);
        limb(54, [96, 84], [-22, 84], [-22, -10]);
        limb(54, [96, 40], [214, 40], [214, -84]);
        // It came for the 3D showing.
        paper(); ctx.beginPath(); ctx.roundRect(18, -132, 156, 62, 14); ctx.fill();
        ctx.fillStyle = '#ff663f'; ctx.fillRect(32, -119, 54, 36);
        ctx.fillStyle = '#5ccef1'; ctx.fillRect(106, -119, 54, 36);
        ctx.restore();
        // Hide the hairline where the disc sinks below the horizon.
        const dip = Math.asin(Math.min(1, (177 + up) / 340));
        ctx.strokeStyle = HOUSE.ink; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(x[WESTERN], y[WESTERN], r[WESTERN], dip, Math.PI - dip); ctx.stroke();
    }

    function frame(now) {
        raf = 0;
        // Real time, in small steps, so a slow device drops frames instead of slowing down.
        let left = Math.min(0.3, (now - last) / 1000 || 0.016);
        last = now; clock += left;
        if (scene === 'hero' && clock - showAt > 3.6) { show = (show + 1) % reelShows.length; showAt = clock; paint(); }
        for (; left > 0; left -= 1 / 90) step(Math.min(left, 1 / 90));
        render();
        play();
    }
    function play() { if (!raf && visible && !still.matches && !document.hidden) raf = requestAnimationFrame(frame); }

    // ---------- wiring ----------

    function setScene(name) {
        if (name === scene) return;
        scene = name; showAt = clock;
        paint(); play();
    }
    function setGenre(i) { genre = i; if (scene === 'genres') paint(); }

    measure();
    scene = 'hero'; paint();
    if (!still.matches) {
        // Opening: every movie falls in from above.
        for (let i = 0; i < N; i++) {
            const n = next[i];
            x[i] = n.x + (i % 7 - 3) * 14; y[i] = -30 - (i * 37 % 400); r[i] = n.r; a[i] = 1; [cr[i], cg[i], cb[i]] = n.c;
            to[i] = { ...n, x: x[i], y: y[i] }; n.wait = 0.1 + (1 - sun[i][1]) * 0.42 + (i % 13) * 0.014;
        }
    }
    reelShows.forEach(([name]) => loadMask(name));
    play();

    let resizing = 0;
    new ResizeObserver(() => {
        cancelAnimationFrame(resizing);
        resizing = requestAnimationFrame(() => {
            const b = canvas.getBoundingClientRect();
            if (b.width === W && b.height === H) return;      // resizing a canvas clears it
            measure(); paint(); settle(); play();
        });
    }).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); play(); }).observe(reel);
    document.addEventListener('visibilitychange', () => { last = performance.now(); play(); });
    reel.addEventListener('pointermove', e => {
        if (e.pointerType === 'touch') return;
        const b = canvas.getBoundingClientRect(); pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top;
    });
    reel.addEventListener('pointerleave', () => { pointer.x = pointer.y = -1e4; });

    return { setScene, setGenre };
})();
