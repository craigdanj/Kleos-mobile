// Maps are drawn for one half and rotated 180 degrees for the other, so both sides are equal.
(function (K) {
  const N = K.N = 96;

  function hash(x, y, s) {
    let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  K.hash = hash;
  K.noise = function (x, y, s) {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };

  // Resource layouts, as offsets from the core's centre cell.
  const WEST = { ore: [[-7, -5], [-9, -4], [-8, -2], [-9, 0], [-8, 2], [-9, 3], [-7, 4], [-5, 5]], gas: [[-4, -7], [-1, 5]] };
  const SOUTH = { ore: [[-6, 5], [-4, 6], [-2, 7], [0, 6], [2, 7], [4, 6], [6, 5], [7, 3]], gas: [[-8, 0]] };
  const flipX = (l) => ({ ore: l.ore.map(([x, y]) => [-2 - x, y]), gas: l.gas.map(([x, y]) => [-2 - x, y]) });
  const oneGas = (l) => ({ ore: l.ore, gas: l.gas.slice(0, 1) });

  K.MAPS = {
    cinder: {
      name: 'Cinder Basin', note: 'One ramp into each main base. A good first map.', seed: 11,
      ground: [[104, 84, 68], [139, 113, 88]], tint: [92, 64, 60], rock: [74, 54, 58], top: [118, 92, 84],
      bases: [[13, 82, WEST], [49, 84, SOUTH], [12, 50, oneGas(WEST)], [80, 82, oneGas(flipX(WEST))]],
      wall(x, y) {
        const dx = x, dy = 95 - y, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx) * 180 / Math.PI;
        return Math.abs(d - 34) < 1.7 && Math.abs(a - 20) > 6.5;
      },
      blobs: [[42, 69, 5], [59, 71, 4.5], [30, 57, 4], [47.5, 47.5, 6], [66, 58, 4.5], [66, 87, 4]],
    },
    rime: {
      name: 'Rime Crossing', note: 'Two entrances to defend and a split centre.', seed: 29,
      ground: [[108, 124, 130], [150, 166, 168]], tint: [84, 104, 122], rock: [66, 78, 96], top: [186, 200, 204],
      bases: [[13, 48, WEST], [14, 84, oneGas(WEST)], [13, 11, oneGas(WEST)], [48, 82, SOUTH]],
      wall(x, y) {
        const d = Math.hypot(x, y - 48), a = Math.atan2(y - 48, x) * 180 / Math.PI;
        return Math.abs(d - 27) < 1.6 && Math.abs(Math.abs(a) - 42) > 8;
      },
      blobs: [[47.5, 47.5, 5], [47, 65, 4.5], [33, 72, 4], [36, 26, 4.5], [30, 88, 3.5], [62, 73, 4]],
    },
  };

  K.makeMap = function (id) {
    const def = K.MAPS[id], wall = new Uint8Array(N * N), s = def.seed;
    const half = (x, y) => {
      if (def.wall(x, y)) return true;
      return def.blobs.some(([bx, by, r]) => Math.hypot(x - bx, y - by) < r * (0.72 + 0.56 * K.noise(x * 0.45, y * 0.45, s)));
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      if (half(x, y) || half(N - 1 - x, N - 1 - y)) wall[y * N + x] = 1;

    const bases = [];
    for (const side of [0, 1]) for (const [i, [cx, cy, lay]] of def.bases.entries()) {
      const rect = (x, y, w, h) => side ? { tx: N - x - w, ty: N - y - h, w, h } : { tx: x, ty: y, w, h };
      const core = rect(cx - 2, cy - 1, 4, 3);
      bases.push({
        side, main: i === 0, ...core, x: (core.tx + 2) * K.TILE, y: (core.ty + 1.5) * K.TILE,
        ore: lay.ore.map(([x, y]) => rect(cx + x, cy + y, 2, 1)),
        gas: lay.gas.map(([x, y]) => rect(cx + x, cy + y, 2, 2)),
      });
    }
    // Keep every base site and its mining lanes clear, without breaching the main walls.
    for (const b of bases) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      if (Math.hypot(x - b.tx - 1.5, y - b.ty - 1) < 10.5 && !def.wall(x, y) && !def.wall(N - 1 - x, N - 1 - y)) wall[y * N + x] = 0;
    return { id, def, wall, bases };
  };
})(globalThis.K);
