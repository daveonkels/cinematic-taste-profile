/**
 * House Cinema artwork as SVG.
 * Same 1000 x 1500 poster grid as the Plex cards: disc at (500, 556), radius 340.
 * Every icon is a function of (ink, paper, c) so it can sit on a disc, flood a
 * whole screen, or be sampled into dots.
 */
const HOUSE = { ink: '#101825', paper: '#fff0d5' };

const Icons = (() => {
    const n = v => +v.toFixed(1);
    const pts = p => p.map(([x, y]) => `${n(x)},${n(y)}`).join(' ');
    const ring = (x, y, r, f) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}"/>`;
    const poly = (p, f) => `<polygon points="${pts(p)}" fill="${f}"/>`;
    const line = (p, w, f) => `<polyline points="${pts(p)}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linejoin="round"/>`;
    const round = (p, w, f) => `<polyline points="${pts(p)}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
    const box = (x0, y0, x1, y1, r, f) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="${r}" fill="${f}"/>`;
    const star = (x, y, r, k, f) => poly(Array.from({ length: 2 * k }, (_, j) => {
        const q = r * (j % 2 ? 0.44 : 1), a = j * Math.PI / k;
        return [x + Math.sin(a) * q, y - Math.cos(a) * q];
    }), f);
    const heart = (x, y, r, f) => ring(x - r, y, r, f) + ring(x + r, y, r, f) +
        poly([[x, y], [x + r * 1.87, y + r * 0.5], [x, y + r * 2.36], [x - r * 1.87, y + r * 0.5]], f);
    // Angles in degrees, clockwise from three o'clock.
    const at = (x, y, rx, ry, a) => `${n(x + rx * Math.cos(a * Math.PI / 180))} ${n(y + ry * Math.sin(a * Math.PI / 180))}`;
    const arc = (x, y, rx, ry, a, b, w, f) =>
        `<path d="M${at(x, y, rx, ry, a)}A${rx} ${ry} 0 ${b - a > 180 ? 1 : 0} 1 ${at(x, y, rx, ry, b)}" fill="none" stroke="${f}" stroke-width="${w}"/>`;
    const slice = (x, y, rx, ry, a, b, f) =>
        `<path d="M${n(x)} ${n(y)}L${at(x, y, rx, ry, a)}A${rx} ${ry} 0 ${b - a > 180 ? 1 : 0} 1 ${at(x, y, rx, ry, b)}Z" fill="${f}"/>`;

    const draw = {
        // ---- from the Plex set ----
        dish: (i, p, c) => line([[337, 757], [442, 565], [547, 757]], 38, i) + box(288, 740, 596, 778, 16, i) +
            line([[361, 429], [582, 429], [570, 631]], 15, i) + ring(582, 429, 29, i) +
            `<g transform="rotate(39 478 526)">${slice(478, 526, 206, 206, 0, 180, i)}</g>` +
            ring(446, 572, 29, c) + star(674, 356, 63, 4, p) + star(714, 483, 27, 4, i),

        rocket: (i, p, c) => {
            const r = (u, v) => [510 + 0.707 * (u + v), 546 + 0.707 * (v - u)];
            const hull = (q, f) => poly(q.map(([u, v]) => r(u, v)), f);
            return [-1, 1].map(s => hull([[-139, s * 62], [-205, s * 158], [-88, s * 154], [18, s * 79]], i)).join('') +
                hull([[-135, -68], [-12, -99], [72, -98], [148, -81], [211, -51], [277, 0], [211, 51], [148, 81], [72, 98], [-12, 99], [-135, 68]], i) +
                hull([[-150, -46], [-182, -54], [-182, 54], [-150, 46]], i) +
                hull([[-196, -36], [-304, 0], [-196, 36]], p) +
                ring(...r(89, 0), 50, p) + ring(...r(89, 0), 30, c) +
                star(379, 382, 63, 4, p) + star(688, 640, 47, 4, i) + star(584, 743, 28, 4, p);
        },

        hourglass: (i, p, c) => [-1, 1].map(s => {
            const y = 556 + s * 202;
            return poly([[340, y], [660, y], [500, 569 - s * 4]], i) + box(297, y - 21, 703, y + 21, 20, i);
        }).join('') + heart(500, 421, 37, p) + poly([[394, 735], [500, 677], [606, 735]], p) + line([[500, 562], [500, 685]], 7, p),

        gradcap: (i, p, c) => poly([[225, 484], [500, 349], [775, 484], [500, 618]], i) +
            slice(500, 615.5, 154, 107.5, 0, 180, i) + box(346, 561, 654, 618, 0, i) +
            line([[500, 484], [704, 498], [704, 677]], 14, p) + ring(704, 678, 24, p) +
            ring(451, 606, 11, c) + ring(549, 606, 11, c) + arc(500, 630, 42, 31, 10, 168, 12, c),

        eye: (i, p, c) => poly([[205, 556], [344, 430], [500, 392], [656, 430], [795, 556], [656, 682], [500, 720], [344, 682]], i) +
            ring(500, 556, 140, p) + `<g class="pupil">${ring(500, 556, 94, i)}${star(534, 520, 50, 4, c)}</g>`,

        mountain: (i, p, c) => ring(624, 431, 104, p) +
            poly([[210, 695], [428, 369], [557, 564], [648, 486], [800, 695]], i) +
            poly([[361, 468], [428, 369], [504, 485], [435, 457], [410, 489]], p) +
            [0, 1, 2].map(j => line([[325 + j * 31, 726 + j * 28], [680 - j * 31, 726 + j * 28]], 10, i)).join(''),

        cup: (i, p, c) => `<ellipse cx="650" cy="613" rx="90" ry="77" fill="none" stroke="${i}" stroke-width="41"/>` +
            box(293, 495, 641, 749, 85, i) + box(293, 495, 641, 600, 0, i) + line([[254, 769], [735, 769]], 22, i) +
            `<g class="steam">${[386, 470, 554].map(x => line([[x, 449], [x - 20, 399], [x + 10, 340]], 20, p)).join('')}</g>`,

        // ---- new, same grammar: one prop, one small surprise ----

        // A desktop computer that has already made up its mind.
        computer: (i, p, c) => box(281, 352, 719, 686, 40, i) + box(325, 394, 675, 628, 18, c) +
            poly([[440, 686], [560, 686], [590, 752], [410, 752]], i) + box(352, 738, 648, 776, 18, i) +
            slice(420, 482, 50, 50, 20, 200, i) + slice(580, 482, 50, 50, -20, 160, i) +
            ring(424, 500, 13, p) + ring(576, 500, 13, p) + arc(500, 536, 62, 44, 20, 160, 17, i) + ring(500, 657, 10, p),

        // A storyteller whose nose has started to sprout.
        nose: (i, p, c) => ring(404, 590, 158, i) + poly([[250, 486], [372, 262], [540, 494]], i) +
            `<g transform="rotate(-1.5 395 490)">${box(220, 470, 570, 512, 20, p)}</g>` +
            poly([[530, 548], [742, 500], [750, 526], [546, 640]], i) + ring(746, 513, 13.5, i) + round([[664, 520], [676, 452]], 15, i) +
            `<path d="M672 462C628 440 622 386 652 350C700 372 708 428 672 462Z" fill="${p}"/>` +
            ring(462, 566, 20, p) + arc(452, 632, 62, 44, 20, 110, 16, p),

        // It does go to eleven.
        megaphone: (i, p, c) => `<g transform="rotate(-14 500 556)">` +
            poly([[330, 500], [606, 372], [606, 740], [330, 612]], i) + box(262, 494, 352, 618, 28, i) +
            box(588, 352, 634, 760, 23, i) + poly([[372, 600], [462, 636], [492, 780], [410, 780]], i) +
            [[-1, 440], [0, 556], [1, 672]].map(([s, y]) => round([[682, y], [752, y + s * 40]], 26, p)).join('') +
            star(488, 556, 56, 5, c) + `</g>`,

        // Two notes, one raised eyebrow.
        notes: (i, p, c) => `<g transform="rotate(-6 500 556)">` + line([[417, 660], [417, 392]], 38, i) + line([[699, 640], [699, 352]], 38, i) +
            poly([[398, 366], [718, 318], [718, 404], [398, 452]], i) +
            ring(356, 664, 84, i) + ring(638, 644, 84, i) + ring(366, 656, 40, p) + ring(648, 636, 40, p) +
            ring(376, 652, 17, i) + ring(658, 632, 17, i) + `</g>` + round([[466, 778], [566, 762]], 20, i),

        // For the teacher.
        apple: (i, p, c) => ring(418, 566, 142, i) + ring(582, 566, 142, i) + ring(446, 636, 134, i) + ring(554, 636, 134, i) +
            box(420, 480, 580, 740, 0, i) + round([[500, 470], [506, 392], [540, 340]], 26, i) +
            `<path d="M548 418C566 340 640 318 702 326C696 398 628 436 548 418Z" fill="${p}"/>` + heart(500, 572, 54, p),

        // ---- silhouettes for the hero disc, drawn big because a dot is a big pixel ----
        play: i => poly([[395, 370], [395, 742], [725, 556]], i),
        love: i => heart(500, 470, 122, i),
        glass: i => [-1, 1].map(s => poly([[318, 556 + s * 212], [682, 556 + s * 212], [500, 556 - s * 26]], i) + box(288, 556 + s * 212 - 28, 712, 556 + s * 212 + 28, 20, i)).join(''),
        ship: i => `<g transform="translate(500 556) scale(1.12) translate(-500 -556)">${draw.rocket(i, 'none', i)}</g>`,
        corn: i => box(345, 470, 655, 560, 0, i) + poly([[330, 540], [670, 540], [628, 786], [372, 786]], i) + ring(380, 480, 66, i) + ring(470, 420, 74, i) + ring(570, 432, 70, i) + ring(632, 492, 58, i) + ring(500, 500, 60, i)
    };

    const svg = (inner, box = '88 144 824 824', cls = '') =>
        `<svg class="${cls}" viewBox="${box}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;

    const orbits = c => [357, 374, 391, 408].map(r => arc(500, 556, r, r, 18, 150, 3, c)).join('');

    return {
        svg, draw,
        disc: (icon, c) => orbits(c) + ring(500, 556, 340, c) + `<g class="sym">${draw[icon](HOUSE.ink, HOUSE.paper, c)}</g>`,
        bare: (icon, c) => draw[icon](HOUSE.ink, HOUSE.paper, c)
    };
})();
