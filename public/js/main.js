/** Scenes, shelves and the verdict. */
{
    const $ = id => document.getElementById(id);
    const el = (tag, props = {}, ...kids) => {
        const n = Object.assign(document.createElement(tag), props);
        n.append(...kids);
        return n;
    };
    const calm = matchMedia('(prefers-reduced-motion: reduce)');

    // ---------- scroll drives the scenes ----------

    const scenes = [...document.querySelectorAll('.scene')];
    const pace = () => {
        const vh = innerHeight;
        let now = 0;
        scenes.forEach((s, i) => { if (s.getBoundingClientRect().top < vh * 0.82) now = i; });
        // The picture changes first; the words follow once they have cleared it.
        scenes.forEach((s, i) => s.classList.toggle('is-on', i === now && (i === 0 || s.getBoundingClientRect().top < vh * 0.42)));
        Stage.setScene(scenes[now].dataset.scene);
    };
    addEventListener('scroll', pace, { passive: true });
    addEventListener('resize', pace);
    pace();

    // ---------- genres ----------

    const pickGenre = i => {
        const g = CINEMA.genres[i];
        [...$('genres').children].forEach((b, j) => b.setAttribute('aria-pressed', i === j));
        $('genre-top').textContent = `IMDb likes ${g.top.slice(0, 2).join(', ')} and ${g.top[2]} best.`;
        Stage.setGenre(i);
    };
    CINEMA.genres.forEach((g, i) => {
        const b = el('button', { type: 'button', onclick: () => pickGenre(i) }, el('span', { textContent: g.name }), el('span', { textContent: g.count }));
        b.style.setProperty('--c', g.color);
        $('genres').append(b);
    });
    pickGenre(0);

    // ---------- the wall ----------

    const ruler = document.createElement('canvas').getContext('2d');
    const nameOf = s => s.lines.join(' ').toLowerCase().replace(/(^|[\s-])\w/g, m => m.toUpperCase());

    // Poster guide: 169px on 151 for two lines, 120 on 117 for three, each line shrinks to fit 886.
    const lettering = lines => {
        const three = lines.length === 3, size = three ? 120 : 169, gap = three ? 117 : 151;
        return lines.map((t, j) => {
            ruler.font = `900 ${size}px Figtree`;
            const fit = Math.min(size, size * 886 / ruler.measureText(t).width);
            return `<text x="500" y="${1195 + (j - (lines.length - 1) / 2) * gap}" dy=".35em" text-anchor="middle" font-size="${fit.toFixed(1)}">${t}</text>`;
        }).join('');
    };
    const hang = () => $('wall').replaceChildren(...CINEMA.shelves.map((s, i) => {
        const b = el('button', { className: 'card', type: 'button', onclick: () => openShelf(i, b) });
        b.setAttribute('aria-label', `${nameOf(s)}, ${s.films.length} movies`);
        b.innerHTML = Icons.svg(
            `<g class="plate">${Icons.disc(s.icon, s.color)}</g>${lettering(s.lines)}<rect class="rule" x="60" y="1414" width="880" height="9" fill="${s.color}"/>`,
            '60 144 880 1300');
        return el('li', {}, b);
    }));
    hang();
    document.fonts?.load('900 100px Figtree', 'A').then(hang, () => {});

    // ---------- opening a shelf: iris out from the disc, iris in on the way back ----------

    const shelf = $('shelf');
    let at = 0, closing = false;
    const mark = url => { try { history.replaceState(null, '', url); } catch { /* embedded previews may refuse */ } };

    const fill = i => {
        at = (i + CINEMA.shelves.length) % CINEMA.shelves.length;
        const s = CINEMA.shelves[at];
        shelf.style.setProperty('--c', s.color);
        $('shelf-title').replaceChildren(...s.lines.map(t => el('span', { textContent: t + ' ' })));
        $('shelf-note').textContent = s.note;
        $('shelf-icon').innerHTML = Icons.svg(Icons.bare(s.icon, s.color), '190 246 620 620');
        $('films').style.setProperty('--n', s.films.length);
        $('films').replaceChildren(...s.films.map(m => el('li', {},
            el('img', { src: `images/posters/${m.poster}.jpg`, alt: '', width: 342, height: 513 }),
            el('b', { textContent: m.title }), el('span', { textContent: m.year }))));
        shelf.querySelector('.shelf__scroll').scrollTop = 0;
        mark('#' + s.id);
    };
    const iris = () => {
        const disc = $('wall').children[at]?.querySelector('.plate circle').getBoundingClientRect();
        const cx = disc ? disc.x + disc.width / 2 : innerWidth / 2, cy = disc ? disc.y + disc.height / 2 : innerHeight / 2;
        const far = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
        return [`circle(${disc ? disc.width / 2 : 0}px at ${cx}px ${cy}px)`, `circle(${far}px at ${cx}px ${cy}px)`];
    };
    const openShelf = (i, instant) => {
        fill(i);
        shelf.showModal();
        if (instant || calm.matches) return;
        shelf.animate({ clipPath: iris() }, { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)' });
        const rise = (n, delay, y = 40) => n.animate({ opacity: [0, 1], translate: [`0 ${y}px`, '0 0'] }, { duration: 520, delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
        rise($('shelf-title'), 260); rise($('shelf-note'), 320); rise($('shelf-icon'), 240, 70);
        [...$('films').children].forEach((n, k) => rise(n, 360 + k * 55, 60));
    };
    const closeShelf = async () => {
        if (closing || !shelf.open) return;
        closing = true;
        const card = $('wall').children[at].firstElementChild;
        if (!calm.matches) {
            card.scrollIntoView({ block: 'nearest', behavior: 'instant' });
            const [small, big] = iris();
            await shelf.animate({ clipPath: [big, small] }, { duration: 460, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).finished.catch(() => {});
        }
        shelf.close();
        shelf.getAnimations().forEach(n => n.cancel());
        mark(location.pathname + location.search);
        card.focus({ preventScroll: true });
        closing = false;
    };
    shelf.addEventListener('cancel', e => { e.preventDefault(); closeShelf(); });
    shelf.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if ('close' in b.dataset) closeShelf(); else fill(at + +b.dataset.step);
    });
    shelf.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') fill(at + 1);
        if (e.key === 'ArrowLeft') fill(at - 1);
    });
    const linked = CINEMA.shelves.findIndex(s => '#' + s.id === location.hash);
    if (linked >= 0) { $('wall').children[linked].scrollIntoView({ block: 'center' }); openShelf(linked, true); }

    // ---------- would I like it? ----------

    const films = CINEMA.shelves.flatMap(s => s.films);
    const picked = new Set();
    // mood: open = eyelids, smile = -1..1, gape = open mouth
    const faces = {
        ask: { open: 1, smile: 0.25, gape: 0 }, warm: { open: 1, smile: 0.6, gape: 0 }, glad: { open: 1, smile: 0.85, gape: 0.5 },
        wild: { open: 1.16, smile: 1, gape: 1 }, unsure: { open: 0.62, smile: 0, gape: 0 }, sour: { open: 0.5, smile: -0.7, gape: 0 }, gone: { open: 0.04, smile: -0.15, gape: 0 }
    };
    const judge = () => {
        const on = CINEMA.traits.filter(t => picked.has(t.id));
        const good = on.filter(t => t.good).length, bad = on.length - good;
        if (!on.length) return ['Go on.', '#ffda62', 'ask'];
        if (bad && !good) {
            if (on.length === 1 && picked.has('slow')) return ['Wake me at the credits.', HOUSE.ink, 'gone'];
            return bad === 1 ? ['Hard sell.', '#9ba6ff', 'sour'] : ['You go ahead.', HOUSE.ink, 'gone'];
        }
        if (bad) return good > bad ? ['Fine. You owe me.', '#e0a4ff', 'unsure'] : good === bad ? ['Convince me.', '#e0a4ff', 'unsure'] : ['Maybe on a plane.', '#9ba6ff', 'sour'];
        return [['I’m listening.', '#ffbd53', 'warm'], ['I’m in.', '#bde870', 'warm'], ['Buying tickets.', '#ff9865', 'glad']][good - 1] || ['Seeing it twice.', '#ff663f', 'wild'];
    };
    const nearest = () => {
        let best = null, top = 0;
        films.forEach(m => {
            const hits = m.is.filter(t => picked.has(t)).length;
            const score = hits - 0.15 * (m.is.length - hits);
            if (hits && score > top) { top = score; best = m; }
        });
        return best;
    };

    const face = $('face');
    face.innerHTML = `<circle r="100" class="skin"/><g class="eyes"><g><ellipse class="white" cx="-36" cy="-18"/><circle class="dot" r="12"/></g><g><ellipse class="white" cx="36" cy="-18"/><circle class="dot" r="12"/></g></g><path class="mouth"/>`;
    const whites = face.querySelectorAll('.white'), dots = face.querySelectorAll('.dot'), mouth = face.querySelector('.mouth');
    const pose = { open: 1, smile: 0.25, gape: 0, lx: 0, ly: 0 };
    let goal = { ...pose }, moving = 0;
    const drawFace = () => {
        whites.forEach(w => { w.setAttribute('rx', 25); w.setAttribute('ry', Math.max(2.5, 25 * pose.open)); });
        dots.forEach((d, i) => {
            d.setAttribute('cx', (i ? 36 : -36) + pose.lx * 10);
            d.setAttribute('cy', -18 + pose.ly * 9 * pose.open);
            d.setAttribute('r', pose.open < 0.25 ? 0 : Math.min(12, 25 * pose.open * 0.8));
        });
        const w = 44, y0 = 38 - pose.smile * 8, dip = pose.smile * 34;
        mouth.setAttribute('d', `M${-w} ${y0}Q0 ${y0 + dip} ${w} ${y0}Q0 ${y0 + dip + pose.gape * 58} ${-w} ${y0}Z`);
    };
    const tween = () => {
        let live = false;
        for (const k in pose) { const d = goal[k] - pose[k]; if (Math.abs(d) > 0.004) live = true; pose[k] += calm.matches ? d : d * 0.17; }
        drawFace();
        moving = live && !calm.matches ? requestAnimationFrame(tween) : 0;
    };
    const wake = () => { if (!moving) moving = requestAnimationFrame(tween); };

    const decide = () => {
        const [line, color, mood] = judge(), off = color === HOUSE.ink, m = nearest(), v = $('verdict');
        v.style.setProperty('--c', color);
        v.classList.toggle('is-off', off);
        face.style.setProperty('--skin', off ? '#33425c' : HOUSE.ink);
        face.style.setProperty('--mouth', off ? HOUSE.paper : color);
        $('line').textContent = line;
        $('near').textContent = m ? `Closest thing on my shelves: ${m.title} (${m.year}).` : 'Pick anything.';
        goal = { ...goal, ...faces[mood] };
        wake();
    };
    CINEMA.traits.forEach(t => {
        const b = el('button', { type: 'button', textContent: t.label });
        b.setAttribute('aria-pressed', 'false');
        b.onclick = () => {
            picked.has(t.id) ? picked.delete(t.id) : picked.add(t.id);
            b.setAttribute('aria-pressed', picked.has(t.id));
            decide();
        };
        $('traits').append(b);
    });
    $('verdict').addEventListener('pointermove', e => {
        const b = face.getBoundingClientRect(), dx = e.clientX - b.x - b.width / 2, dy = e.clientY - b.y - b.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 160);
        goal.lx = dx / d * k; goal.ly = dy / d * k;
        wake();
    });
    decide(); drawFace();
}
