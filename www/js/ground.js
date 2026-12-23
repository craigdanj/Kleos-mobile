// Paints a map for the isometric view: flat ground seen from above, plus rock as separate raised pieces
// (one per rock tile) that can be drawn in front of whatever stands behind them.
(function (K) {
  const T = K.TILE, N = K.N, P = 16, W = N * P, I = K.ISO, L = I.LIGHT, HI = 34, R = 1; // P: ground pixels per tile, HI: tallest rock, R: rock pixels per unit
  let last = null;

  K.paintGround = function (map) {
    if (last && last.id === map.id) return last;
    const def = map.def, s = def.seed, wall = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : map.wall[y * N + x]);
    const Q = W / 4 + 1, n1 = new Float32Array(Q * Q);
    for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) n1[y * Q + x] = K.noise(x / 22, y / 22, s) * 0.55 + K.noise(x / 8, y / 8, s + 1) * 0.3 + K.noise(x / 3, y / 3, s + 2) * 0.15;
    const big = (x, y) => { const a = x >> 2, b = y >> 2, u = (x & 3) / 4, v = (y & 3) / 4, i = b * Q + a; return (n1[i] * (1 - u) + n1[i + 1] * u) * (1 - v) + (n1[i + Q] * (1 - u) + n1[i + Q + 1] * u) * v; };
    const fold = (v) => { v %= 2 * W; return v < W ? v : 2 * W - 1 - v; }, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    // How high the rock stands, in world units.
    const H = new Float32Array(W * W);
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const tx = x / P - 0.5, ty = y / P - 0.5, ix = Math.floor(tx), iy = Math.floor(ty), u = tx - ix, v = ty - iy;
      const m = (wall(ix, iy) * (1 - u) + wall(ix + 1, iy) * u) * (1 - v) + (wall(ix, iy + 1) * (1 - u) + wall(ix + 1, iy + 1) * u) * v;
      if (m > 0) { const f = m + (big(fold(x * 2), fold(y * 2)) - 0.5) * 0.5, k = clamp((f - 0.36) / 0.2, 0, 1), top = 13 + 24 * big(fold(x * 2 + 300), fold(y * 2 + 100)); H[y * W + x] = Math.min(HI, k * k * (3 - 2 * k) * top); }
    }
    const hAt = (x, y) => { // world units
      const a = x / 2 - 0.5, b = y / 2 - 0.5, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= W - 1 || j >= W - 1) return 0;
      const u = a - i, v = b - j, o = j * W + i; return (H[o] * (1 - u) + H[o + 1] * u) * (1 - v) + (H[o + W] * (1 - u) + H[o + W + 1] * u) * v;
    };

    // ---- flat ground ----
    const [ga, gb] = def.ground, tint = def.tint, rock = def.rock, top = def.top;
    const near = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (wall(x + i, y + j)) near[y * N + x] = 1;
    const c = K.canvas(W, W), g = c.getContext('2d'), im = g.createImageData(W, W), px = im.data, sx = -L[0] / L[2] / 2, sy = -L[1] / L[2] / 2;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, b = big(x, y), grain = K.hash(x, y, s) - 0.5, h = H[i]; let light = 1;
      if (near[(y >> 4) * N + (x >> 4)]) {
        let sh = 0; for (let t = 3; t <= HI; t += 3) { const a = x - sx * t | 0, d = y - sy * t | 0; if (a >= 0 && d >= 0 && a < W && d < W) sh = Math.max(sh, clamp((H[d * W + a] - t) / 4, 0, 1)); } light -= sh * 0.42;
        let o = 0; for (const [a, d] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (x + a >= 0 && x + a < W && y + d >= 0 && y + d < W) o += Math.min(1, H[(y + d) * W + x + a] / 10); light -= o * 0.05;
      }
      const t = clamp((b - 0.25) * 2, 0, 1), patch = clamp((big(fold(x + 400), fold(y + 900)) - 0.56) * 7, 0, 1) * 0.55, lift = Math.min(1, h / 6);
      for (let k = 0; k < 3; k++) { let v = ga[k] + (gb[k] - ga[k]) * t; v += (tint[k] - v) * patch; v += grain * 9; px[i * 4 + k] = v * light * (1 - lift) + (top[k] * 0.55 + rock[k] * 0.3) * lift; }
      px[i * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    for (let i = 0; i < 1500; i++) { // cracks and pebbles
      const x = K.hash(i, 1, s) * W, y = K.hash(i, 2, s) * W, r = 0.7 + K.hash(i, 3, s) * 2; if (H[(y | 0) * W + (x | 0)] > 0.5) continue;
      if (i % 9 === 0) { g.strokeStyle = 'rgba(30,18,24,.28)'; g.lineWidth = 0.9; g.beginPath(); let a = K.hash(i, 4, s) * 6.3, u = x, v = y; g.moveTo(u, v); for (let k = 0; k < 5; k++) { a += (K.hash(i, k + 5, s) - 0.5) * 1.6; u += Math.cos(a) * 6; v += Math.sin(a) * 6; g.lineTo(u, v); } g.stroke(); }
      else { g.fillStyle = 'rgba(25,14,22,.35)'; g.beginPath(); g.arc(x + r * 0.7, y - r * 0.1, r, 0, 7); g.fill(); g.fillStyle = `rgb(${top.map((v, k) => (v + gb[k]) / 2 | 0)})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    }

    // ---- raised rock ----
    // For every screen pixel, walk down the line of sight until it meets rock, and note which tile owns that spot.
    const pw = Math.ceil(2 * N * T * I.A * R), ph = Math.ceil((2 * N * T * I.KY + HI) * R), x0 = -N * T * I.A, y0 = -HI, own = new Int16Array(pw * ph).fill(-1), col = new Uint32Array(pw * ph);
    const box = new Map(), STEP = 1;
    const owner = (x, y) => { const a = x / T | 0, b = y / T | 0; let best = -1, bd = 1e9; for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) if (wall(i, j)) { const d = Math.max(Math.abs(x - (i + 0.5) * T), Math.abs(y - (j + 0.5) * T)); if (d < bd) { bd = d; best = j * N + i; } } return best; };
    for (let Y = 0; Y < ph; Y++) for (let X = 0; X < pw; X++) {
      const w = I.world(x0 + (X + 0.5) / R, y0 + (Y + 0.5) / R), far = HI * I.LIFT;
      if (w.x + far < 0 || w.y + far < 0 || w.x >= N * T || w.y >= N * T) continue;
      const ta = clamp((w.x + far / 2) / T | 0, 0, N - 1), tb = clamp((w.y + far / 2) / T | 0, 0, N - 1); if (!near[tb * N + ta]) continue;
      for (let h = HI; h > 0.8; h -= STEP) {
        const x = w.x + h * I.LIFT, y = w.y + h * I.LIFT; if (hAt(x, y) < h) continue;
        const o = owner(x, y); if (o < 0) break;
        const dx = (hAt(x + 2.5, y) - hAt(x - 2.5, y)) / 5, dy = (hAt(x, y + 2.5) - hAt(x, y - 2.5)) / 5, l = Math.hypot(dx, dy, 1), flat = 1 / l;
        const gr = K.hash(x | 0, y | 0, s) - 0.5, band = K.noise(x / 60 + y / 60, h / 3.2, s + 5) - 0.5, a = clamp((flat - 0.55) * 3, 0, 1), lit = (0.46 + 0.68 * Math.max(0, (-dx * L[0] - dy * L[1] + L[2]) / l)) * (0.72 + 0.28 * Math.min(1, h / 12));
        const b = big(clamp(x / 2 | 0, 0, W - 1), clamp(y / 2 | 0, 0, W - 1)), v = [0, 1, 2].map((k) => clamp(((rock[k] * (1.12 + band * 0.5)) * (1 - a) + (top[k] * (0.86 + b * 0.4)) * a + gr * 11) * lit, 0, 255) | 0);
        const i = Y * pw + X; own[i] = o; col[i] = (255 << 24 | v[2] << 16 | v[1] << 8 | v[0]) >>> 0;
        const q = box.get(o); if (!q) box.set(o, [X, Y, X, Y]); else { if (X < q[0]) q[0] = X; if (X > q[2]) q[2] = X; if (Y > q[3]) q[3] = Y; } break;
      }
    }
    // Pack the pieces, each one pixel larger than its share so no gaps show between them.
    const list = [...box].map(([t, [a, b, d, e]]) => ({ t, a: Math.max(0, a - 1), b: Math.max(0, b - 1), w: d - a + 3, h: e - b + 3 })).sort((p, q) => q.h - p.h), AW = 1024; let ax = 0, ay = 0, row = 0;
    for (const p of list) { if (ax + p.w > AW) { ax = 0; ay += row + 1; row = 0; } p.sx = ax; p.sy = ay; ax += p.w + 1; row = Math.max(row, p.h); }
    const atlas = K.canvas(AW, Math.max(1, ay + row)), q = atlas.getContext('2d'), ai = q.createImageData(AW, atlas.height), out = new Uint32Array(ai.data.buffer), rocks = new Map();
    for (const p of list) {
      for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
        const X = p.a + x, Y = p.b + y; if (X >= pw || Y >= ph) continue; const i = Y * pw + X; if (own[i] < 0) continue;
        if (own[i] === p.t || (X && own[i - 1] === p.t) || (X < pw - 1 && own[i + 1] === p.t) || (Y && own[i - pw] === p.t) || (Y < ph - 1 && own[i + pw] === p.t)) out[(p.sy + y) * AW + p.sx + x] = col[i];
      }
      rocks.set(p.t, { sx: p.sx, sy: p.sy, w: p.w, h: p.h, X: x0 + p.a / R, Y: y0 + p.b / R, key: ((p.t % N) + (p.t / N | 0) + 1) * T });
    }
    q.putImageData(ai, 0, 0);
    return last = { id: map.id, ground: c, atlas, rocks, R };
  };
})(globalThis.K);
