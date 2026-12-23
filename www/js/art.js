// All artwork is drawn in code. Units and buildings are drawn once per team, then reused as images.
(function (K) {
  const T = K.TILE, S = 3; // sprites are stored at 3x
  K.TEAMS = [
    { name: 'blue', main: '#2f6bff', dark: '#173a9c', light: '#8fb2ff', css: '#2f6bff', mini: '#4c86ff' },
    { name: 'red', main: '#e5304a', dark: '#8c1329', light: '#ff9aa6', css: '#e5304a', mini: '#ff4a5f' },
  ];
  const HULL = '#d8d2c4', HULL2 = '#aaa392', DARK = '#33333a', INK = '#1b1b20', STEEL = '#77767a';

  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  K.canvas = canvas;
  const tools = (g) => {
    const t = {
      g,
      rr(x, y, w, h, r, f, s = INK, lw = 1) { g.beginPath(); g.roundRect(x, y, w, h, r); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } },
      ci(x, y, r, f, s = INK, lw = 1) { g.beginPath(); g.arc(x, y, r, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } },
      po(p, f, s = INK, lw = 1) { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); } },
      li(x0, y0, x1, y1, s, lw) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.strokeStyle = s; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(); },
      mir(f) { f(1); g.save(); g.scale(1, -1); f(-1); g.restore(); },
    };
    return t;
  };

  // Every unit faces right, centred on 0,0.
  const UNIT = {
    rigger({ rr, ci, li, mir }, c) {
      mir(() => { rr(-9, 4, 15, 5, 2, DARK); });
      rr(-8, -6, 14, 12, 3, HULL); rr(-6, -4, 6, 8, 1.5, c.main); ci(3, 0, 3, '#7fd6d0');
      mir(() => { li(5, 5, 10, 6, STEEL, 2.4); li(10, 6, 12, 3.5, DARK, 1.8); });
    },
    trooper({ rr, ci, li, po }, c) {
      li(1, 4, 12, 3.4, INK, 3.4); li(2, 4, 12, 3.4, STEEL, 1.8);
      rr(-7, -4, 5, 8, 1.5, DARK);
      ci(-1, -5.6, 3.2, c.main); ci(-1, 5.6, 3.2, c.main);
      po([[-4, -5], [3, -4.5], [4, 0], [3, 4.5], [-4, 5]], HULL2);
      ci(0, 0, 3.7, HULL); rr(1.2, -2, 2.4, 4, 1, '#ffd98a');
    },
    breaker({ rr, ci, li, po }, c) {
      li(0, 7, 15, 6, INK, 6); li(1, 7, 14, 6, STEEL, 3.8); li(13.4, 6, 15, 6, '#ffb45c', 3);
      rr(-10, -6, 7, 12, 2, DARK);
      ci(-1, -8, 5, c.main); ci(-1, 8, 5, c.main); ci(-1, -8, 2.2, c.dark, null); ci(-1, 8, 2.2, c.dark, null);
      po([[-6, -7], [4, -7], [7, -3], [7, 3], [4, 7], [-6, 7]], HULL2);
      ci(1, 0, 4.6, HULL); rr(2.6, -2.8, 2.8, 5.6, 1, '#ffd98a');
    },
    medic({ rr, ci, li }, c) {
      rr(-8, -5, 6, 10, 2, '#f4f1e8'); rr(-6, -3.2, 1.8, 6.4, 0, c.main, null); rr(-8, -0.9, 6, 1.8, 0, c.main, null);
      ci(-1, -5.4, 3, '#f4f1e8'); ci(-1, 5.4, 3, '#f4f1e8'); li(1, 5, 7, 4, STEEL, 2.4); ci(8, 4, 1.8, '#7ff0b8');
      ci(0, 0, 3.8, HULL); rr(1.2, -2, 2.4, 4, 1, '#7ff0b8');
    },
    dart({ rr, ci, li, po, mir }, c) {
      mir(() => { rr(-11, 5, 7, 5, 1.6, INK); rr(4, 4.5, 7, 4.5, 1.6, INK); });
      po([[-10, -6], [2, -6], [13, -2.5], [13, 2.5], [2, 6], [-10, 6]], HULL);
      po([[-9, -4], [-2, -4], [1, 0], [-2, 4], [-9, 4]], c.main);
      po([[2, -3.4], [7, -1.8], [7, 1.8], [2, 3.4]], '#454f5c'); li(-3, 0, 8, 0, INK, 3.4); li(-2, 0, 8, 0, STEEL, 1.8);
    },
    bastion({ rr, li, po, mir, g }, c) {
      mir(() => { rr(-17, 7, 33, 8, 3, DARK); for (let x = -14; x < 14; x += 4) li(x, 8.4, x, 13.6, '#55545c', 1.1); });
      po([[-15, -9], [11, -9], [16, -5], [16, 5], [11, 9], [-15, 9]], HULL2);
      rr(-14, -7, 9, 14, 2, c.dark); for (let y = -4; y <= 4; y += 4) li(-12, y, -8, y, INK, 1.4);
      po([[8, -6], [13, -4], [13, 4], [8, 6]], HULL);
    },
    kestrel({ ci, po, mir, rr }, c) {
      mir(() => { po([[3, 3], [-6, 17], [-12, 17], [-8, 3]], HULL2); po([[-5.4, 12.6], [-7.8, 17], [-12, 17], [-11, 12.6]], c.main); rr(-13, 2.4, 6, 4, 1.4, DARK); });
      po([[17, 0], [8, -4], [-10, -4.4], [-13, 0], [-10, 4.4], [8, 4]], HULL);
      po([[-9, -2], [2, -2], [4, 0], [2, 2], [-9, 2]], c.main, null); ci(7.4, 0, 2.6, '#6fc9d8');
    },
    warden({ ci, po, mir, rr, li }, c) {
      mir(() => {
        po([[10, 6], [2, 18], [-14, 18], [-18, 8]], HULL2); rr(-15, 15, 18, 6, 2.5, DARK); po([[-2, 12], [-6, 15], [-14, 15], [-14, 10]], c.main);
        li(3, 18, 11, 18, INK, 3.6); li(3, 18, 11, 18, STEEL, 2); rr(-24, 3, 7, 5, 1.6, DARK);
      });
      po([[27, 0], [18, -7], [-14, -9], [-21, -4], [-21, 4], [-14, 9], [18, 7]], HULL);
      po([[-12, -5], [6, -4], [9, 0], [6, 4], [-12, 5]], c.main); rr(11, -3, 7, 6, 2, '#6fc9d8'); ci(-4, 0, 3.4, c.dark); ci(-4, 0, 1.4, '#ffe2a0', null);
    },
  };
  // Rotating tops.
  const TURRET = {
    bastion({ rr, ci, li }, c) { li(2, 0, 22, 0, INK, 6); li(2, 0, 21, 0, STEEL, 4); li(18, 0, 22, 0, INK, 6.4); rr(-9, -7.5, 15, 15, 5, c.main); rr(-6, -4.5, 7, 9, 2.5, HULL); ci(-2.5, 0, 1.8, INK, null); },
    turret({ rr, ci, li, mir }, c) { mir(() => { li(2, 3.6, 16, 3.6, INK, 4.2); li(2, 3.6, 15, 3.6, STEEL, 2.4); }); ci(0, 0, 9, c.main); rr(-5, -4, 8, 8, 2, HULL); },
  };

  // Buildings are drawn from their top-left corner.
  const vent = (t, x, y, w, h) => { t.rr(x, y, w, h, 2, DARK); for (let i = 3; i < w - 1; i += 4) t.li(x + i, y + 3, x + i, y + h - 3, '#5b5a62', 1.4); };
  const base = (t, w, h, r = 7) => { t.rr(1.5, 3, w - 3, h - 4, r, '#6e6a62', INK, 1.4); t.rr(1.5, 1.5, w - 3, h - 7, r, HULL2, INK, 1.4); };
  const BLD = {
    core(t, c, w, h) {
      const { rr, ci, po, li, g } = t;
      base(t, w, h, 12);
      for (const [x, y] of [[4, 4], [w - 24, 4], [4, h - 28], [w - 24, h - 28]]) { rr(x, y, 20, 20, 5, HULL); rr(x + 5, y + 5, 10, 10, 2, c.dark); }
      rr(28, 8, w - 56, h - 21, 9, HULL); rr(33, 12, w - 66, 9, 3, c.main); vent(t, 34, h - 28, w - 68, 10);
      ci(w / 2, h / 2 - 1, 20, HULL2); ci(w / 2, h / 2 - 1, 15, c.main); ci(w / 2, h / 2 - 1, 9, '#46515c'); ci(w / 2 - 3, h / 2 - 4, 3, '#a9e7e4', null);
      for (let a = 0; a < 6.2; a += Math.PI / 3) li(w / 2 + Math.cos(a) * 15, h / 2 - 1 + Math.sin(a) * 15, w / 2 + Math.cos(a) * 20, h / 2 - 1 + Math.sin(a) * 20, INK, 1.4);
    },
    depot(t, c, w, h) {
      base(t, w, h); for (const [x, y] of [[7, 6], [w / 2 + 1.5, 6], [7, h / 2], [w / 2 + 1.5, h / 2]]) { t.rr(x, y, w / 2 - 8.5, h / 2 - 9, 3, HULL); t.rr(x + 3, y + 3, w / 2 - 14.5, 5, 1.5, c.main); }
    },
    extractor(t, c, w, h) {
      base(t, w, h, 10); t.ci(w / 2, h / 2 - 2, 20, HULL); t.ci(w / 2, h / 2 - 2, 14, DARK); t.ci(w / 2, h / 2 - 2, 9, '#d05fc0'); t.ci(w / 2 - 2, h / 2 - 5, 3.4, '#f7c3ee', null);
      for (const a of [0.8, 2.35, 3.93, 5.5]) { t.li(w / 2 + Math.cos(a) * 14, h / 2 - 2 + Math.sin(a) * 14, w / 2 + Math.cos(a) * 27, h / 2 - 2 + Math.sin(a) * 25, INK, 7); t.li(w / 2 + Math.cos(a) * 14, h / 2 - 2 + Math.sin(a) * 14, w / 2 + Math.cos(a) * 27, h / 2 - 2 + Math.sin(a) * 25, c.main, 4.4); }
    },
    barracks(t, c, w, h) {
      base(t, w, h); t.rr(8, 8, w - 16, 34, 5, HULL); t.rr(13, 13, w - 26, 9, 2, c.main); t.li(w / 2, 24, w / 2, 40, INK, 1.4);
      for (const x of [14, w - 26]) t.rr(x, 27, 12, 9, 2, '#46515c');
      t.rr(20, 48, w - 40, 32, 3, DARK); for (let y = 53; y < 78; y += 6) t.li(24, y, w - 24, y, '#5b5a62', 1.6);
      t.rr(7, 50, 9, 26, 2, c.dark); t.rr(w - 16, 50, 9, 26, 2, c.dark); t.po([[w / 2, 66], [w / 2 - 8, 58], [w / 2 + 8, 58]], '#ffd98a', null);
    },
    turret(t, c, w, h) { t.ci(w / 2, h / 2 + 1.5, 14, '#6e6a62'); t.ci(w / 2, h / 2, 14, HULL2); for (let a = 0.5; a < 6.5; a += 1.571) t.ci(w / 2 + Math.cos(a) * 10.6, h / 2 + Math.sin(a) * 10.6, 1.4, INK, null); },
    forge(t, c, w, h) {
      base(t, w, h); t.rr(8, 7, 38, h - 20, 5, HULL); t.rr(13, 12, 28, 8, 2, c.main); t.rr(16, 26, 22, 16, 3, DARK); t.rr(19, 29, 16, 10, 2, '#ff9d4a', null); t.rr(23, 31, 8, 6, 2, '#ffe2a0', null);
      t.ci(68, 24, 16, HULL); t.ci(68, 24, 10, c.dark); t.ci(68, 24, 5, DARK); vent(t, 54, 44, 30, 9);
    },
    factory(t, c, w, h) {
      base(t, w, h); t.rr(7, 7, 30, h - 21, 4, HULL); for (const y of [22, 44, 66]) { t.ci(22, y, 8, DARK); t.ci(22, y, 4, '#55545c', null); }
      t.rr(42, 8, w - 50, 22, 4, HULL); t.rr(47, 13, w - 60, 10, 2, c.main);
      t.rr(42, 35, w - 50, 46, 3, DARK); for (let y = 40; y < 78; y += 7) { t.li(47, y, 58, y + 3, '#ffd98a', 2); t.li(w - 13, y, w - 24, y + 3, '#ffd98a', 2); }
      t.rr(9, h - 24, 26, 8, 2, c.dark);
    },
    starport(t, c, w, h) {
      base(t, w, h, 16); t.ci(w / 2, h / 2 + 1, 37, HULL); t.ci(w / 2, h / 2 + 1, 31, DARK); t.ci(w / 2, h / 2 + 1, 25, null, '#ffd98a', 1.8);
      t.po([[w / 2 + 14, h / 2 + 1], [w / 2 - 10, h / 2 - 11], [w / 2 - 4, h / 2 + 1], [w / 2 - 10, h / 2 + 13]], c.main);
      for (const [x, y] of [[6, 6], [w - 20, 6], [6, h - 25], [w - 20, h - 25]]) { t.rr(x, y, 14, 14, 3, HULL); t.rr(x + 4, y + 4, 6, 6, 1, c.main); }
    },
  };

  K.ART = { UNIT, TURRET, BLD }; // other factions add their drawings here

  const cache = new Map();
  // Returns a canvas; its logical size is canvas.width / 3.
  K.sprite = function (type, team, part = 'body') {
    const key = type + team + part;
    let c = cache.get(key);
    if (c) return c;
    const d = K.UNITS[type] || K.BUILDINGS[type], col = K.TEAMS[team] || K.TEAMS[0];
    const w = d.bld && part === 'body' ? d.w * T : 60, h = d.bld && part === 'body' ? d.h * T : 60;
    c = canvas(w * S, h * S);
    const g = c.getContext('2d'); g.scale(S, S);
    if (d.bld && part === 'body') BLD[type](tools(g), col, w, h);
    else { g.translate(30, 30); (part === 'body' ? UNIT : TURRET)[type](tools(g), col); }
    // One light from the upper left for buildings.
    if (d.bld && part === 'body') {
      g.globalCompositeOperation = 'source-atop';
      const l = g.createLinearGradient(0, 0, w, h); l.addColorStop(0, 'rgba(255,250,235,.22)'); l.addColorStop(0.5, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(20,10,30,.28)');
      g.fillStyle = l; g.fillRect(0, 0, w, h);
    }
    cache.set(key, c);
    return c;
  };
  K.shadow = function (type, part = 'body') {
    const key = type + part + 'shadow';
    let c = cache.get(key);
    if (!c) { const s = K.sprite(type, 0, part); c = canvas(s.width, s.height); const g = c.getContext('2d'); g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#150f18'; g.fillRect(0, 0, c.width, c.height); cache.set(key, c); }
    return c;
  };
  // A square icon for buttons and portraits.
  K.icon = function (type, team, size) {
    const c = canvas(size * 2, size * 2), g = c.getContext('2d'); g.scale(2, 2); g.translate(size / 2, size / 2);
    const d = K.UNITS[type] || K.BUILDINGS[type];
    if (K.MODELS && K.MODELS[type]) { // has an isometric model: show that, facing the viewer's left
      const s = K.ISO.sheet(type, team), a = d.bld ? 0 : Math.PI * 0.625, w = s.cw / K.ISO.S, h = s.ch / K.ISO.S, k = size * (d.bld ? 1.04 : 1.4) / Math.max(w, h);
      const X = (s.ox - w / 2 + (d.bld ? 0 : w * 0.06)) * k, Y = (s.oy - h / 2) * k; K.ISO.draw(g, s, a, X, Y, k); if (K.MODELS[type + ':top']) K.ISO.draw(g, K.ISO.sheet(type, team, 'top'), a, X, Y, k); return c;
    }
    if (d.bld) {
      const k = size * 0.86 / (Math.max(d.w, d.h) * T); g.scale(k, k); g.drawImage(K.sprite(type, team), -d.w * T / 2, -d.h * T / 2, d.w * T, d.h * T);
      if (d.role === 'turret') g.drawImage(K.sprite(type, team, 'top'), -30, -30, 60, 60);
    } else {
      const k = size * 0.4 / (d.r + 3); g.scale(k, k); g.rotate(-Math.PI / 4); g.drawImage(K.sprite(type, team), -30, -30, 60, 60);
      if (d.turret) g.drawImage(K.sprite(type, team, 'top'), -30, -30, 60, 60);
    }
    return c;
  };

  // ---- ground ----
  // The whole map is painted once at 16px per tile, with rock lifted out of the ground by lighting.
  K.paintTerrain = function (map) {
    const N = K.N, P = 16, W = N * P, def = map.def, s = def.seed;
    const c = canvas(W, W), g = c.getContext('2d'), im = g.createImageData(W, W), px = im.data;
    const H = new Float32Array(W * W), wall = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : map.wall[y * N + x]);
    const n1 = new Float32Array((W / 4 + 1) ** 2), Q = W / 4 + 1;
    for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) n1[y * Q + x] = K.noise(x / 22, y / 22, s) * 0.55 + K.noise(x / 8, y / 8, s + 1) * 0.3 + K.noise(x / 3, y / 3, s + 2) * 0.15;
    const big = (x, y) => { const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4, i = b * Q + a; return (n1[i] * (1 - u) + n1[i + 1] * u) * (1 - v) + (n1[i + Q] * (1 - u) + n1[i + Q + 1] * u) * v; };
    // Mirror at the edges instead of wrapping, so the texture has no seams.
    const fold = (v) => { v %= 2 * W; return v < W ? v : 2 * W - 1 - v; };
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const tx = x / P - 0.5, ty = y / P - 0.5, ix = Math.floor(tx), iy = Math.floor(ty), u = tx - ix, v = ty - iy;
      const m = (wall(ix, iy) * (1 - u) + wall(ix + 1, iy) * u) * (1 - v) + (wall(ix, iy + 1) * (1 - u) + wall(ix + 1, iy + 1) * u) * v;
      if (m > 0) { const f = m + (big(x, y) - 0.5) * 0.35, k = Math.max(0, Math.min(1, (f - 0.3) / 0.34)); H[y * W + x] = k * k * (3 - 2 * k) * (9 + 9 * big(fold(x * 3), fold(y * 3))); }
    }
    const [ga, gb] = def.ground, tint = def.tint, rock = def.rock, top = def.top;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, h = H[i], b = big(x, y), grain = K.hash(x, y, s) - 0.5;
      const dx = (H[i + (x < W - 1 ? 1 : 0)] - H[i - (x ? 1 : 0)]), dy = (H[i + (y < W - 1 ? W : 0)] - H[i - (y ? W : 0)]);
      // Contact shadow thrown to the lower right.
      const sx = x - 7, sy = y - 9, sh = sx >= 0 && sy >= 0 ? Math.min(1, Math.max(0, H[sy * W + sx] - h) / 9) : 0;
      const t = Math.max(0, Math.min(1, (b - 0.25) * 2)), patch = Math.max(0, Math.min(1, (big(fold(x + 400), fold(y + 900)) - 0.56) * 7)) * 0.55;
      const lift = Math.min(1, h / 8), light = 1 + Math.max(-0.55, Math.min(0.6, (dx * 0.55 + dy * 0.75) * 0.16));
      for (let k = 0; k < 3; k++) {
        let v = ga[k] + (gb[k] - ga[k]) * t; v += (tint[k] - v) * patch; v += grain * 9;
        const r = rock[k] + (top[k] - rock[k]) * Math.min(1, lift * lift * (0.5 + b * 0.7)) + grain * 12;
        v = (v * (1 - lift) + r * lift) * light * (1 - sh * 0.5);
        px[i * 4 + k] = v;
      }
      px[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // Scatter: cracks, pebbles.
    for (let i = 0; i < 1500; i++) {
      const x = K.hash(i, 1, s) * W, y = K.hash(i, 2, s) * W, r = 0.7 + K.hash(i, 3, s) * 2.2;
      if (H[(y | 0) * W + (x | 0)] > 0.5) continue;
      if (i % 9 === 0) {
        g.strokeStyle = 'rgba(30,18,24,.28)'; g.lineWidth = 0.9; g.beginPath(); let px2 = x, py2 = y, a = K.hash(i, 4, s) * 6.3; g.moveTo(px2, py2);
        for (let k = 0; k < 5; k++) { a += (K.hash(i, k + 5, s) - 0.5) * 1.6; px2 += Math.cos(a) * 6; py2 += Math.sin(a) * 6; g.lineTo(px2, py2); } g.stroke();
      } else {
        g.fillStyle = 'rgba(25,14,22,.35)'; g.beginPath(); g.ellipse(x + r * 0.6, y + r * 0.7, r, r * 0.8, 0, 0, 7); g.fill();
        g.fillStyle = `rgb(${top.map((v, k) => (v + gb[k]) / 2 | 0)})`; g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, 7); g.fill();
      }
    }
    return c;
  };
})(globalThis.K);
