// The isometric view: how the flat world maps to the screen, and a small 3D kit that bakes models into sprites.
// The match itself still runs on a flat square map and knows nothing about this.
(function (K) {
  const T = K.TILE, TAU = Math.PI * 2, A = Math.SQRT1_2, SY = 0.577, VZ = 0.816, KY = A * SY;
  // "Plane" coordinates are screen pixels before zooming and scrolling.
  const I = K.ISO = {
    A, KY, VZ, ALT: 34, // ALT: how high aircraft fly
    LIFT: VZ / (2 * KY), // moving this far along both x and y looks the same as one unit of height
    x: (x, y) => (x - y) * A, y: (x, y, z = 0) => (x + y) * KY - z * VZ,
    world: (X, Y) => ({ x: (X / A + Y / KY) / 2, y: (Y / KY - X / A) / 2 }),
    angle: (a) => Math.atan2((Math.cos(a) + Math.sin(a)) * KY, (Math.cos(a) - Math.sin(a)) * A),
  };
  const LIGHT = I.LIGHT = [-0.55, 0.25, 0.8], DIRS = 16, S = 2.5, SS = 2; // S: sprite pixels per unit, SS: supersampling
  I.S = S;
  const rgb = (c) => (Array.isArray(c) ? c : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));

  // ---- shapes: x is forward, y is to the right, z is up ----
  class Mesh {
    constructor() { this.t = []; this.f = [0, 0, 0, 1, 0]; this.top = 0; }
    // Draw inside a moved and turned frame.
    at(x, y, z, a, fn) { const o = this.f, [ox, oy, oz, c, s] = o, p = Math.cos(a), q = Math.sin(a); this.f = [ox + x * c - y * s, oy + x * s + y * c, oz + z, c * p - s * q, s * p + c * q]; fn(this); this.f = o; }
    mir(fn) { fn(1); fn(-1); }
    tri(p, n, col, glow) {
      const [ox, oy, oz, c, s] = this.f, v = p.map(([x, y, z]) => { this.top = Math.max(this.top, z + oz); return [ox + x * c - y * s, oy + x * s + y * c, z + oz]; });
      this.t.push({ v, n: n.map(([x, y, z]) => [x * c - y * s, x * s + y * c, z]), col: rgb(col), glow });
    }
    // A flat polygon; the light treats both sides the same.
    face(p, col, glow) {
      const [a, b, c] = p, u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1, m = n.map((q) => q / l);
      for (let i = 1; i < p.length - 1; i++) this.tri([a, p[i], p[i + 1]], [m, m, m], col, glow);
    }
    // An upright solid from an outline. k shrinks the top; b bevels the upper edge.
    prism(pts, z, h, col, { k = 1, b = 0, top, glow } = {}) {
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length, R = Math.max(...pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy)));
      const ring = (q, zz) => pts.map(([x, y]) => [cx + (x - cx) * q, cy + (y - cy) * q, zz]), l = [ring(1, z), ring(k, z + h - b)];
      if (b) l.push(ring(k * (1 - b * 1.3 / R), z + h));
      for (let j = 0; j < l.length - 1; j++) for (let i = 0; i < pts.length; i++) { const o = (i + 1) % pts.length; this.face([l[j][i], l[j][o], l[j + 1][o], l[j + 1][i]], col, glow); }
      this.face(l[l.length - 1], top || col, glow);
    }
    box(x, y, z, w, d, h, col, o) { this.prism([[x - w / 2, y - d / 2], [x + w / 2, y - d / 2], [x + w / 2, y + d / 2], [x - w / 2, y + d / 2]], z, h, col, o); }
    // A box with cut corners.
    slab(x, y, z, w, d, h, r, col, o) { const a = w / 2, b = d / 2; this.prism([[x - a + r, y - b], [x + a - r, y - b], [x + a, y - b + r], [x + a, y + b - r], [x + a - r, y + b], [x - a + r, y + b], [x - a, y + b - r], [x - a, y - b + r]], z, h, col, o); }
    // Round solid between two points, with smooth shading and a cap at each end.
    tube(p, q, r, col, { r2 = r, n = 10, cap, glow } = {}) {
      const d = q.map((v, i) => v - p[i]), l = Math.hypot(...d) || 1, w = d.map((v) => v / l), h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]]; const ul = Math.hypot(...u); u = u.map((v) => v / ul);
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], N = [], a = [], b = [];
      for (let i = 0; i < n; i++) { const t = i / n * TAU, m = u.map((k, j) => k * Math.cos(t) + v[j] * Math.sin(t)); N.push(m); a.push(p.map((k, j) => k + m[j] * r)); b.push(q.map((k, j) => k + m[j] * r2)); }
      for (let i = 0; i < n; i++) { const o = (i + 1) % n; this.tri([a[i], a[o], b[o]], [N[i], N[o], N[o]], col, glow); this.tri([a[i], b[o], b[i]], [N[i], N[o], N[i]], col, glow); }
      this.face(a, cap || col, glow); this.face(b, cap || col, glow);
    }
    cyl(x, y, z, r, h, col, o) { this.tube([x, y, z], [x, y, z + h], r, col, { n: Math.max(10, Math.min(28, r * 2.4 | 0)), ...o }); }
    ball(x, y, z, r, col, { sz = 1, glow } = {}) {
      const n = r > 8 ? 18 : 12, m = r > 8 ? 8 : 6, p = (i, j) => { const t = i / n * TAU, f = j / m * Math.PI; return [Math.sin(f) * Math.cos(t), Math.sin(f) * Math.sin(t), Math.cos(f)]; }, at = (q) => [x + q[0] * r, y + q[1] * r, z + q[2] * r * sz];
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = p(i, j), b = p(i + 1, j), c = p(i + 1, j + 1), d = p(i, j + 1); this.tri([at(a), at(b), at(c)], [a, b, c], col, glow); this.tri([at(a), at(c), at(d)], [a, c, d], col, glow); }
    }
  }

  // ---- baking ----
  const DX = 0.707 * VZ, SHX = -LIGHT[0] / LIGHT[2], SHY = -LIGHT[1] / LIGHT[2];
  const turn = (v, c, s) => [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  // Fill one triangle; put(i, w0, w1, w2) gets each covered pixel.
  function fill(p, W, H, put) {
    const [a, b, c] = p, ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(ar) < 1e-6) return;
    const x0 = Math.max(0, Math.ceil(Math.min(a[0], b[0], c[0]) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(a[0], b[0], c[0]) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(a[1], b[1], c[1]) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(a[1], b[1], c[1]) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5, u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / ar, v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / ar, w = 1 - u - v;
      if (u >= -1e-6 && v >= -1e-6 && w >= -1e-6) put(y * W + x, u, v, w);
    }
  }
  // One picture of the model turned by a, written into the image at x0,y0. ox,oy: where the model's origin sits, in units.
  function shoot(mesh, a, im, x0, y0, cw, ch, ox, oy, shadow) {
    const W = cw * SS, H = ch * SS, q = S * SS, col = new Float32Array(W * H * 3), dep = new Float32Array(W * H).fill(-1e9), sh = new Uint8Array(W * H), c = Math.cos(a), s = Math.sin(a);
    const put = (x, y, z) => [(I.x(x, y) + ox) * q, (I.y(x, y, z) + oy) * q];
    for (const t of mesh.t) {
      const v = t.v.map((p) => turn(p, c, s)), p = v.map((k) => put(...k)), d = v.map((k) => (k[0] + k[1]) * DX + k[2] * SY);
      const l = t.n.map((m, i) => { let [x, y, z] = turn(m, c, s); if ((x + y) * DX + z * SY < 0) { x = -x; y = -y; z = -z; } return t.glow ? 1.1 : (0.4 + 0.66 * Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2])) * (0.8 + 0.2 * Math.min(1, v[i][2] / 9)); });
      fill(p, W, H, (i, e, f, g) => {
        const z = d[0] * e + d[1] * f + d[2] * g; if (z <= dep[i]) return; dep[i] = z;
        const k = l[0] * e + l[1] * f + l[2] * g, cool = Math.max(0, 0.8 - k) * 0.16; // shaded sides lean blue
        col[i * 3] = t.col[0] * k * (1 - cool); col[i * 3 + 1] = t.col[1] * k; col[i * 3 + 2] = t.col[2] * k * (1 + cool * 1.4);
      });
      if (shadow) fill(v.map(([x, y, z]) => put(x + z * SHX, y + z * SHY, 0)), W, H, (i) => { sh[i] = 1; });
    }
    // Dark outline wherever the model ends or steps back.
    const edge = new Uint8Array(W * H), D = mesh.fine ? 2 : 3;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, z = dep[i]; if (z < -1e8) continue; const f = z - 3.2; if (x < D || x >= W - D || y < D || y >= H - D || dep[i - D] < f || dep[i + D] < f || dep[i - D * W] < f || dep[i + D * W] < f) edge[i] = 1; }
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      let r = 0, g = 0, b = 0, n = 0, m = 0;
      for (let j = 0; j < SS; j++) for (let k = 0; k < SS; k++) { const i = (y * SS + j) * W + x * SS + k; if (dep[i] > -1e8) { const e = edge[i] ? 0.36 : 1; r += col[i * 3] * e; g += col[i * 3 + 1] * e; b += col[i * 3 + 2] * e; n++; } else if (sh[i]) m++; }
      const o = ((y0 + y) * im.width + x0 + x) * 4, al = n + m * 0.36; if (!al) continue; const z = m * 0.36;
      im.data[o] = (r + 20 * z) / al; im.data[o + 1] = (g + 12 * z) / al; im.data[o + 2] = (b + 24 * z) / al; im.data[o + 3] = al / (SS * SS) * 255;
    }
  }
  const MODELS = K.MODELS = {}; // type (or type + ':top') -> (mesh, team colours, pose) => draws the model
  K.POSES = {}; // type -> number of poses, when more than one

  function bake(key, team, pose, turns, shadow) {
    const m = new Mesh(); MODELS[key](m, K.TEAMS[team], pose); m.fine = turns;
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0; const n = turns ? DIRS : 1;
    for (let i = 0; i < n; i++) { const c = Math.cos(i / n * TAU), s = Math.sin(i / n * TAU); for (const t of m.t) for (const p of t.v) { const v = turn(p, c, s); for (const q of shadow ? [v, [v[0] + v[2] * SHX, v[1] + v[2] * SHY, 0]] : [v]) { const X = I.x(q[0], q[1]), Y = I.y(...q); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); } } }
    const ox = 1 - x0, oy = 1 - y0, cw = Math.ceil((x1 + ox + 1) * S), ch = Math.ceil((y1 + oy + 1) * S), cols = turns ? 4 : 1;
    const c = K.canvas(cw * cols, ch * (n / cols)), g = c.getContext('2d'), im = g.createImageData(c.width, c.height);
    for (let i = 0; i < n; i++) shoot(m, i / n * TAU, im, (i % cols) * cw, (i / cols | 0) * ch, cw, ch, ox, oy, shadow);
    g.putImageData(im, 0, 0); return { c, cw, ch, ox, oy, n, cols, top: m.top };
  }

  // Things without a model yet: their top-down drawing, stacked up to give it sides.
  const TALL = { core: 34, depot: 16, extractor: 18, barracks: 28, forge: 24, factory: 28, starport: 16, turret: 15 };
  const SIDE = { vanguard: '#8f897d', mycel: '#7c5560', lumen: '#a39a84' };
  function stack(type, team, part, turns) {
    const d = K.UNITS[type] || K.BUILDINGS[type], img = K.sprite(type, team, part), shade = K.shadow(type, part), w = img.width / 3, h = img.height / 3;
    const tall = d.bld ? (part === 'top' ? 7 : TALL[d.role]) : d.r / K.SCALE * (part === 'top' ? 0.35 : d.air ? 0.45 : 0.75), R = turns ? 31 : 0, n = turns ? DIRS : 1, cols = turns ? 4 : 1;
    const tone = (al) => { const c = K.canvas(img.width, img.height), q = c.getContext('2d'); q.drawImage(img, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = SIDE[d.faction]; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(28,16,34,${al})`; q.fillRect(0, 0, c.width, c.height); return c; };
    const tones = [0.85, 0.52, 0.42, 0.32, 0.2, 0.8].map(tone); // foot, side from low to high, rim
    const rx = R || (w + h) / 2 * A, ry = R ? R * SY : (w + h) / 2 * KY, sh = tall * SHX * 0.9, ox = rx + 1, oy = ry + tall * VZ + 1, cw = Math.ceil((rx * 2 + 2 + sh) * S), ch = Math.ceil((ry * 2 + tall * VZ + 2 + sh * 0.3) * S);
    const c = K.canvas(cw * cols, ch * (n / cols)), g = c.getContext('2d');
    for (let i = 0; i < n; i++) {
      const X = (i % cols) * cw, Y = (i / cols | 0) * ch, a = i / n * TAU;
      const layer = (m, x, y, z, k) => { g.setTransform(S, 0, 0, S, X + ox * S, Y + oy * S); g.transform(A, KY, -A, KY, I.x(x, y), I.y(x, y, z)); g.rotate(a); g.scale(k, k); g.drawImage(m, -w / 2, -h / 2, w, h); };
      if (part === 'body' && !d.air) { g.globalAlpha = 0.33; layer(shade, tall * SHX * 0.7, tall * SHY * 0.7, 0, 1); g.globalAlpha = 1; }
      for (let z = 0; z < tall; z += 0.5) layer(tones[z < 1 ? 0 : z >= tall - 0.5 ? 5 : 1 + (z / tall * 4 | 0)], 0, 0, z, 1 - 0.07 * z / tall);
      layer(img, 0, 0, tall, 0.93);
    }
    return { c, cw, ch, ox, oy, n, cols, top: tall };
  }

  const sheets = new Map();
  // Every direction of one thing, as one image. part: 'body' or 'top' (a turning turret).
  I.sheet = function (type, team, part = 'body', pose = 0) {
    team = team > 0 ? 1 : 0; const id = type + team + part + pose; let s = sheets.get(id);
    if (!s) { const d = K.UNITS[type] || K.BUILDINGS[type], key = part === 'top' ? type + ':top' : type, turns = !d.bld || part === 'top'; s = MODELS[key] ? bake(key, team, pose, turns, part === 'body' && !d.air) : stack(type, team, part, turns); sheets.set(id, s); }
    return s;
  };
  // Draw it with its origin at plane position X,Y. from: hide this share of the picture from the top down.
  I.draw = function (g, s, a, X, Y, k = 1, from = 0) {
    const i = s.n > 1 ? ((Math.round(a / TAU * s.n) % s.n) + s.n) % s.n : 0, cut = Math.round(s.ch * from);
    g.drawImage(s.c, (i % s.cols) * s.cw, (i / s.cols | 0) * s.ch + cut, s.cw, s.ch - cut, X - s.ox * k, Y - s.oy * k + cut / S * k, s.cw / S * k, (s.ch - cut) / S * k);
  };
  I.tall = (type) => I.sheet(type, 0).top * (K.UNITS[type] ? K.SCALE : 1);
  I.bytes = () => [...sheets.values()].reduce((a, s) => a + s.c.width * s.c.height * 4, 0);
  I.count = () => sheets.size;
})(globalThis.K);
