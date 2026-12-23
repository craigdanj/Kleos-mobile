// Mycel artwork: chitin plates over dark flesh, with team-coloured sacs.
(function (K) {
  const { UNIT, TURRET, BLD } = K.ART, T = K.TILE, TAU = Math.PI * 2;
  const SHELL = '#d2b67c', SHELL2 = '#a3834f', FLESH = '#70445c', FLESH2 = '#4a2c40', INK = '#20131d', CLAW = '#f1e6c8';
  // A soft lumpy closed shape.
  const blob = (g, x, y, rx, ry, n, wob, f, s = INK, lw = 1, seed = 1) => {
    const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 - wob + 2 * wob * K.hash(i, seed, 7); p.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
    g.beginPath(); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (!i) { const z = p[n - 1]; g.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } g.quadraticCurveTo(a[0], a[1], mx, my); }
    g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); }
  };
  const curve = (g, x0, y0, cx, cy, x1, y1, s, lw) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.strokeStyle = s; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); };
  const limb = (g, x0, y0, cx, cy, x1, y1, lw = 2, c = SHELL2) => { curve(g, x0, y0, cx, cy, x1, y1, INK, lw + 1.6); curve(g, x0, y0, cx, cy, x1, y1, c, lw); };
  const sac = (t, x, y, r, c) => { t.ci(x, y, r, c.main); t.ci(x - r * 0.3, y - r * 0.3, r * 0.35, c.light, null); };

  UNIT.tender = (t, c) => {
    const { g, mir, po } = t; mir(() => { limb(g, 2, 3, 6, 9, 10, 6, 1.6); limb(g, -2, 4, -2, 9, 2, 10, 1.4); limb(g, -5, 4, -8, 8, -7, 10, 1.4); });
    blob(g, -3, 0, 7, 6, 9, 0.06, FLESH); sac(t, -5, 0, 3.8, c); po([[1, -4.5], [6, -3], [8, 0], [6, 3], [1, 4.5]], SHELL); t.ci(6, -1.5, 0.9, INK, null); t.ci(6, 1.5, 0.9, INK, null);
  };
  UNIT.nipper = (t, c) => {
    const { g, mir, po } = t; mir(() => { limb(g, 1, 2, 3, 8, 8, 7, 1.5); limb(g, -3, 2, -6, 7, -9, 6, 1.5); curve(g, 6, 1.8, 10, 4, 12, 0.8, CLAW, 1.7); });
    po([[-9, 0], [-5, -3.6], [2, -3.8], [7, 0], [2, 3.8], [-5, 3.6]], SHELL); po([[-6, 0], [-3, -2], [1, -2], [2.5, 0], [1, 2], [-3, 2]], c.main);
  };
  UNIT.spitter = (t, c) => {
    const { g, mir, po } = t; mir(() => { limb(g, 2, 5, 5, 11, 10, 10, 2); limb(g, -5, 5, -8, 11, -12, 10, 2); });
    blob(g, -4, 0, 9, 7.6, 10, 0.05, FLESH); po([[-11, 0], [-8, -5], [0, -6], [3, 0], [0, 6], [-8, 5]], SHELL); sac(t, -5, 0, 4, c);
    limb(g, 2, 0, 7, 0, 11, 0, 5, FLESH); t.ci(12, 0, 3.2, FLESH2); t.ci(13, 0, 1.8, '#b7e23c', null);
  };
  UNIT.popper = (t, c) => {
    const { g, mir } = t; mir(() => { limb(g, 3, 4, 6, 9, 9, 7, 1.5); limb(g, -3, 4, -6, 9, -8, 7, 1.5); });
    blob(g, -1, 0, 8.6, 8, 10, 0.05, '#93b52c'); t.ci(-3, -2.4, 3, '#d9f06a', null); t.ci(1, 3, 2.2, '#c5e04e', null); t.ci(-5, 3, 1.5, '#d9f06a', null);
    t.po([[4, -4], [9, 0], [4, 4], [5.5, 0]], c.main); mir(() => curve(g, -6, 4, -1, 8, 4, 4.500, c.dark, 1.6));
  };
  UNIT.mauler = (t, c) => {
    const { g, mir, po } = t; mir(() => { limb(g, 6, 8, 10, 17, 17, 14, 3.6); limb(g, -8, 8, -12, 17, -17, 15, 3.6); curve(g, 12, 5, 21, 11, 23, 2, INK, 5); curve(g, 12, 5, 21, 11, 23, 2, CLAW, 3.2); });
    blob(g, -2, 0, 16, 12, 12, 0.04, FLESH2);
    po([[-18, 0], [-14, -8], [-7, -10], [-9, 0], [-7, 10], [-14, 8]], SHELL2); po([[-10, 0], [-7, -10], [1, -11], [-1, 0], [1, 11], [-7, 10]], SHELL); po([[-1, 0], [1, -11], [9, -9], [13, 0], [9, 9], [1, 11]], SHELL);
    sac(t, -4, 0, 3.6, c); mir(() => sac(t, 4, 6, 2.6, c)); t.ci(10, -3, 1.2, '#ffcf4a', null); t.ci(10, 3, 1.2, '#ffcf4a', null);
  };
  UNIT.lobber = (t, c) => {
    const { g, mir, po } = t; mir(() => { for (const [x, d] of [[5, 3], [-2, 0], [-9, -3]]) limb(g, x, 6, x + d, 13, x + d * 2, 14, 2.2); });
    blob(g, -3, 0, 14, 9.5, 11, 0.05, FLESH); mir(() => po([[8, 2], [3, 8], [-12, 8], [-8, 3]], SHELL)); blob(g, -4, 0, 9, 5.4, 9, 0.06, c.main); t.ci(-6, -1.6, 2.2, c.light, null);
    limb(g, 5, 0, 9, 0, 12, 0, 6.5, FLESH2); t.ci(13, 0, 3.6, INK); t.ci(13, 0, 2, '#b7e23c', null);
  };
  UNIT.glider = (t, c) => {
    const { g, mir, po } = t;
    mir(() => { g.beginPath(); g.moveTo(8, 2); g.quadraticCurveTo(4, 16, -10, 21); g.quadraticCurveTo(-5, 13, -9, 9); g.quadraticCurveTo(-6, 5, -8, 2); g.closePath(); g.fillStyle = c.main; g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke(); curve(g, 7, 2, 3, 14, -9, 20, SHELL, 2); curve(g, 4, 2, 0, 8, -8, 9, c.dark, 1.2); });
    curve(g, -8, 0, -15, 3, -21, 0, INK, 3.4); curve(g, -8, 0, -15, 3, -21, 0, SHELL2, 1.8); po([[-10, 0], [-5, -4], [7, -4], [14, 0], [7, 4], [-5, 4]], SHELL); t.ci(8.6, -1.8, 1, '#ffcf4a', null); t.ci(8.6, 1.8, 1, '#ffcf4a', null);
  };
  UNIT.leviathan = (t, c) => {
    const { g, mir, po } = t; mir(() => { for (let i = 0; i < 4; i++) limb(g, -14 + i * 2, 3 + i * 3, -23, 5 + i * 5, -27 + i * 3, 2 + i * 7, 1.8, FLESH); g.beginPath(); g.moveTo(14, 6); g.quadraticCurveTo(4, 25, -12, 23); g.quadraticCurveTo(-6, 15, -12, 8); g.closePath(); g.fillStyle = c.main; g.fill(); g.strokeStyle = INK; g.stroke(); curve(g, 12, 7, 3, 21, -10, 22, SHELL, 2.4); });
    blob(g, 0, 0, 23, 13, 13, 0.04, FLESH); po([[-19, 0], [-12, -9], [0, -11], [-3, 0], [0, 11], [-12, 9]], SHELL2); po([[-4, 0], [0, -11], [13, -9], [22, 0], [13, 9], [0, 11]], SHELL);
    sac(t, -9, 0, 4, c); sac(t, 4, -4.5, 3, c); sac(t, 4, 4.500, 3, c); t.ci(17, 0, 2.8, INK); t.ci(17.4, 0, 1.6, '#b7e23c', null);
  };
  TURRET.spine = (t, c) => { const { g, po } = t; limb(g, -6, 0, 2, 0, 8, 0, 8, FLESH); po([[4, -5], [18, 0], [4, 5], [7, 0]], CLAW); t.ci(-3, 0, 6.4, SHELL); sac(t, -4, 0, 3.400, c); };

  // Buildings sit in a mound of roots.
  const mound = (t, w, h, seed) => {
    const { g } = t; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + K.hash(i, seed, 3) * 0.3, rx = w / 2 - 2, ry = h / 2 - 2; curve(g, w / 2 + Math.cos(a) * rx * 0.6, h / 2 + Math.sin(a) * ry * 0.6, w / 2 + Math.cos(a + 0.2) * rx * 0.9, h / 2 + Math.sin(a + 0.2) * ry * 0.9, w / 2 + Math.cos(a) * rx, h / 2 + Math.sin(a) * ry, FLESH2, 5); }
    blob(g, w / 2, h / 2, w / 2 - 4, h / 2 - 4, 14, 0.05, FLESH2, INK, 1.4, seed); blob(g, w / 2, h / 2 - 2, w / 2 - 8, h / 2 - 9, 13, 0.05, FLESH, INK, 1, seed + 1);
  };
  const ribs = (g, x, y, r, n, len, a0 = 0) => { for (let i = 0; i < n; i++) { const a = a0 + i / n * TAU; limb(g, x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + 0.25) * (r + len * 0.6), y + Math.sin(a + 0.25) * (r + len * 0.6), x + Math.cos(a) * (r + len), y + Math.sin(a) * (r + len), 4, SHELL); } };
  const pit = (t, x, y, r) => { t.ci(x, y, r, FLESH2); t.ci(x, y, r * 0.76, INK, null); };
  BLD.heart = (t, c, w, h) => { mound(t, w, h, 1); const { g } = t, x = w / 2, y = h / 2 - 2; ribs(g, x, y, 21, 10, 17); blob(g, x, y, 27, 25, 11, 0.05, SHELL2); blob(g, x, y, 21, 19, 10, 0.05, c.main); blob(g, x - 4, y - 4, 11, 9, 9, 0.08, c.light, null); curve(g, x - 18, y + 2, x - 4, y + 9, x + 5, y + 18, c.dark, 2.4); curve(g, x + 18, y - 6, x + 8, y + 3, x + 9, y + 14, c.dark, 2); for (const [a, b] of [[17, 22], [w - 17, 20], [19, h - 24], [w - 20, h - 24]]) sac(t, a, b, 6, c); };
  BLD.pod = (t, c, w, h) => { mound(t, w, h, 2); const { g } = t; for (const [x, y, r] of [[22, 22, 11], [42, 25, 9], [31, 42, 11]]) { blob(g, x, y, r + 2, r + 2, 9, 0.05, SHELL); sac(t, x, y, r - 2.500, c); } };
  BLD.siphon = (t, c, w, h) => { mound(t, w, h, 3); ribs(t.g, w / 2, h / 2 - 2, 13, 6, 14, 0.3); t.ci(w / 2, h / 2 - 2, 15, c.main); t.ci(w / 2, h / 2 - 2, 11, FLESH2); t.ci(w / 2, h / 2 - 2, 8, '#d05fc0'); t.ci(w / 2 - 2, h / 2 - 5, 3, '#f7c3ee', null); };
  BLD.den = (t, c, w, h) => { mound(t, w, h, 4); const { g } = t; for (const [x, y, r] of [[30, 32, 15], [66, 34, 13], [47, 65, 16]]) { ribs(g, x, y, r - 3, 7, 6, x); pit(t, x, y, r - 3); } sac(t, 48, 40, 7, c); sac(t, 24, 58, 6, c); sac(t, 72, 60, 6, c); sac(t, 48, 17, 5, c); };
  BLD.spine = (t, c, w, h) => { const { g } = t; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; limb(g, w / 2, h / 2, w / 2 + Math.cos(a + 0.4) * 10, h / 2 + Math.sin(a + 0.4) * 10, w / 2 + Math.cos(a) * 13.5, h / 2 + Math.sin(a) * 13.5, 3, FLESH); } blob(g, w / 2, h / 2, 11, 11, 9, 0.05, FLESH2); };
  BLD.gland = (t, c, w, h) => { mound(t, w, h, 5); const { g } = t; blob(g, 32, 30, 20, 18, 10, 0.06, SHELL2); blob(g, 32, 30, 15, 13, 10, 0.06, '#93b52c'); t.ci(28, 26, 4, '#d9f06a', null); t.ci(37, 34, 2.6, '#d9f06a', null); limb(g, 46, 32, 56, 40, 66, 26, 6, FLESH); sac(t, 70, 24, 11, c); sac(t, 62, 46, 6, c); };
  BLD.warren = (t, c, w, h) => { mound(t, w, h, 6); const { g, mir } = t; ribs(g, 48, 46, 24, 9, 13, 0.2); blob(g, 48, 46, 27, 25, 12, 0.05, SHELL); pit(t, 48, 48, 18); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; t.po([[48 + Math.cos(a - 0.16) * 18, 48 + Math.sin(a - 0.16) * 18], [48 + Math.cos(a + 0.16) * 18, 48 + Math.sin(a + 0.16) * 18], [48 + Math.cos(a) * 10, 48 + Math.sin(a) * 10]], CLAW); } for (const [x, y] of [[17, 20], [79, 20], [17, 74], [79, 74]]) sac(t, x, y, 7, c); };
  BLD.roost = (t, c, w, h) => { mound(t, w, h, 7); const { g } = t; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i / 5 * TAU, x = 48 + Math.cos(a) * 26, y = 47 + Math.sin(a) * 26; g.save(); g.translate(x, y); g.rotate(a); blob(g, 0, 0, 17, 10, 9, 0.05, c.main); curve(g, -12, 0, 0, 3, 14, 0, SHELL, 2.4); g.restore(); } blob(g, 48, 47, 17, 17, 10, 0.05, SHELL); pit(t, 48, 47, 11); };

  // The living carpet around a base, painted once and masked to shape by the renderer.
  let tex = null;
  K.bloomTexture = function () {
    if (tex) return tex;
    const n = 256; tex = K.canvas(n, n); const g = tex.getContext('2d'); g.fillStyle = '#4d2f46'; g.fillRect(0, 0, n, n);
    const wrap = (x, y, r, f) => { for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) if (x + a > -r && x + a < n + r && y + b > -r && y + b < n + r) f(x + a, y + b); };
    for (let i = 0; i < 260; i++) { const r = 5 + K.hash(i, 3, 2) * 15; wrap(K.hash(i, 1, 2) * n, K.hash(i, 2, 2) * n, r, (x, y) => { g.fillStyle = ['rgba(104,60,88,.35)', 'rgba(46,26,44,.35)', 'rgba(128,78,96,.22)'][i % 3]; g.beginPath(); g.ellipse(x, y, r, r * 0.7, i, 0, TAU); g.fill(); }); }
    for (let i = 0; i < 70; i++) { const a = K.hash(i, 4, 2) * TAU, l = 24; wrap(K.hash(i, 5, 2) * n, K.hash(i, 6, 2) * n, 30, (x, y) => curve(g, x, y, x + Math.cos(a + 0.5) * l * 0.6, y + Math.sin(a + 0.5) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l, 'rgba(154,100,112,.4)', 1.6)); }
    for (let i = 0; i < 60; i++) wrap(K.hash(i, 7, 2) * n, K.hash(i, 8, 2) * n, 4, (x, y) => { g.fillStyle = 'rgba(214,170,140,.5)'; g.beginPath(); g.arc(x, y, 1 + K.hash(i, 9, 2) * 1.600, 0, TAU); g.fill(); });
    return tex;
  };
})(globalThis.K);
