// Vanguard models for the isometric view. The rest still use their raised top-down drawings.
(function (K) {
  const M = K.MODELS, HULL = '#ded8ca', HULL2 = '#aaa392', DARK = '#3a3a42', INK = '#26262c', STEEL = '#85848a', LAMP = '#ffd98a', GLASS = '#6fc9d8', SLAB = '#7d786e';

  // Poses: 0 standing, 1 and 2 are the two halves of a stride.
  K.POSES.trooper = 3;
  M.trooper = (m, c, pose) => {
    const st = [0, 3.4, -3.4][pose];
    m.mir((s) => { const f = st * s, y = 2.5 * s; m.tube([0, y, 7.5], [f * 0.5 + 0.8, y, 4], 1.9, DARK); m.tube([f * 0.5 + 0.8, y, 4], [f, y, 1.6], 1.8, HULL2); m.box(f + 0.8, y, 0, 5, 3.2, 2.2, INK); });
    m.box(-0.2, 0, 6.6, 5, 7, 2.4, INK);
    m.slab(0, 0, 8.6, 6.4, 8.4, 6, 1.6, HULL2, { k: 1.08, b: 1 }); m.box(3, 0, 10.4, 1.6, 5, 3.2, HULL);
    m.box(-4.6, 0, 8.6, 3.6, 6.6, 6.6, DARK, { b: 0.8 }); m.box(-6.5, 0, 10, 0.6, 3.4, 3.4, c.main);
    m.mir((s) => m.ball(0, 5.6 * s, 13.6, 3, c.main));
    m.tube([0, 6.4, 12], [4, 5.4, 9.8], 1.5, HULL2); m.tube([0, -6.4, 12], [6.6, 1, 10.4], 1.5, HULL2);
    m.box(3.6, 4, 9.4, 7.6, 2.2, 2.8, INK); m.tube([6, 4, 11], [14.5, 4, 11], 0.85, STEEL); m.box(-1.2, 4, 9.6, 3, 1.8, 2, INK);
    m.ball(0.3, 0, 17.4, 3.6, HULL, { sz: 0.95 }); m.box(2.9, 0, 16, 1.8, 4.8, 2.2, LAMP, { glow: true }); m.box(-0.4, 0, 20, 4.6, 1.3, 1.1, c.main);
  };

  // Poses: 0 driving to 3 fully anchored.
  K.POSES.bastion = 4;
  M.bastion = (m, c, pose) => {
    m.mir((s) => {
      const y = 11 * s; m.prism([[-17, y - 4], [15, y - 4], [15, y + 4], [-17, y + 4]], 1.4, 7, INK, { b: 1.8 });
      for (let x = -14; x <= 12; x += 5.2) m.tube([x, y + 4.4 * s, 4], [x, y + 3 * s, 4], 2.4, STEEL);
      for (let x = -15; x < 15; x += 3.4) m.box(x, y, 8, 1.5, 7.4, 0.9, '#55545c');
      m.box(-1, 11.6 * s, 9.2, 26, 7.4, 1.3, HULL2);
    });
    m.prism([[-16, -8.6], [12, -8.6], [17, -5], [17, 5], [12, 8.6], [-16, 8.6]], 3, 8, HULL2, { k: 0.95, b: 1.4 });
    m.face([[12, -7, 11.2], [18, -5, 5], [18, 5, 5], [12, 7, 11.2]], HULL);
    m.box(-11.5, 0, 10.6, 7, 13, 1.6, c.dark); for (const y of [-4, 0, 4]) m.box(-11.5, y, 12.2, 5.4, 1.4, 0.5, INK);
    m.mir((s) => { m.box(16.4, 5.4 * s, 6.6, 1.6, 2, 1.6, LAMP, { glow: true }); m.tube([-17, 4 * s, 6], [-19.6, 4 * s, 7.4], 1.4, DARK); });
    if (pose) for (const a of [0.7, 2.44, 3.84, 5.58]) { const l = 13 + 4.6 * pose, x = Math.cos(a), y = Math.sin(a); m.tube([x * 9, y * 9, 8], [x * l, y * l, 6.4 - pose], 1.9, STEEL); m.tube([x * l, y * l, 7 - pose], [x * l, y * l, 0], 1.6, HULL2); m.cyl(x * l, y * l, 0, 3.6, 1.6, INK); }
  };
  M['bastion:top'] = (m, c) => {
    m.cyl(-2, 0, 11, 8, 1.6, INK); m.prism([[-11, -5], [-7, -8], [3, -8], [8, -4], [8, 4], [3, 8], [-7, 8], [-11, 5]], 12.4, 6.6, c.main, { k: 0.84, b: 1.2 });
    m.box(-3.4, 0, 18.8, 7, 7.6, 1.3, HULL, { b: 0.5 }); m.cyl(-3.4, 2, 20, 1.8, 1.2, DARK); m.box(2.4, -3.4, 18.6, 2.4, 2.2, 1.6, GLASS, { glow: true });
    m.box(8, 0, 13.6, 4, 5, 4, HULL2); m.tube([9, 0, 15.8], [22, 0, 15.8], 1.7, STEEL); m.tube([21, 0, 15.8], [25.4, 0, 15.8], 2.6, INK); m.tube([12, 0, 15.8], [15, 0, 15.8], 2.3, HULL2);
    m.tube([-8, -5, 18], [-9.4, -5, 29], 0.4, INK);
  };

  // Buildings sit on their own footprint, centred. The sides facing the camera are +x (right) and +y (left).
  const windows = (m, n, f) => { for (let i = 0; i < n; i++) f(i - (n - 1) / 2); };
  M.core = (m, c) => { // 128 by 96
    m.slab(0, 0, 0, 124, 92, 7, 14, SLAB, { b: 1.5, top: '#948e82' }); m.slab(0, 0, 7, 104, 74, 3, 12, HULL2);
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { // corner towers
      m.slab(x * 45, y * 30, 7, 24, 22, 24, 5, HULL, { k: 0.88, b: 2 }); m.slab(x * 45, y * 30, 31, 14, 13, 3.4, 3, c.main, { b: 1 });
      if (x > 0) m.box(56.4, y * 30, 14, 1.2, 9, 9, c.dark); if (y > 0) { m.box(x * 45, 40.6, 14, 10, 1.2, 9, c.dark); }
    }
    m.slab(0, 0, 9, 78, 62, 24, 9, HULL, { k: 0.9, b: 3 });
    m.box(0, 31.4, 10, 26, 3, 15, DARK); m.box(0, 33, 10, 20, 1.4, 11.6, INK); windows(m, 5, (i) => m.box(i * 4, 33.8, 11, 1.4, 0.6, 9, '#66656d')); m.box(0, 32.4, 25, 26, 3.4, 2.4, c.main);
    windows(m, 3, (i) => m.box(39.4, i * 15, 17, 1.4, 9, 4.4, LAMP, { glow: true })); m.box(38, 0, 25, 2.4, 48, 3, c.main);
    m.cyl(0, 0, 32, 27, 6, HULL2); m.cyl(0, 0, 38, 25, 6, c.main, { r2: 23 }); m.cyl(0, 0, 44, 20, 3, HULL, { r2: 18 });
    for (let a = 0.4; a < 6.4; a += Math.PI / 4) m.at(0, 0, 0, a, () => m.box(24.6, 0, 36, 4, 4, 9.6, HULL, { b: 1 }));
    m.ball(0, 0, 45, 15, GLASS, { sz: 0.75 }); m.at(0, 0, 0, 2.6, () => m.ball(9, 0, 52, 3.4, '#e4fbfa', { glow: true, sz: 0.5 }));
    m.tube([-30, -20, 31], [-30, -20, 62], 1, STEEL); m.ball(-30, -20, 63, 2, '#ff8d6b', { glow: true }); m.tube([-30, -20, 50], [-25, -15, 54], 4.8, HULL, { r2: 1.4 });
  };
  M.barracks = (m, c) => { // 96 by 96
    m.slab(0, 0, 0, 92, 92, 6, 8, SLAB, { b: 1.5, top: '#948e82' });
    // Hall along the back, with a pitched team-coloured roof.
    m.box(0, -19, 6, 84, 44, 21, HULL); const e = 27, r = 40, x = 45, y0 = -44, y1 = 6;
    m.face([[-x, y1, e], [x, y1, e], [x, -19, r], [-x, -19, r]], c.main); m.face([[-x, y0, e], [x, y0, e], [x, -19, r], [-x, -19, r]], c.main); m.face([[42, 3, e], [42, -41, e], [42, -19, r - 1]], HULL);
    m.box(0, -19, r - 1.4, 91, 5, 3, HULL2); for (const i of [-30, 0, 30]) m.face([[i - 3, y1 + 0.2, e + 0.5], [i + 3, y1 + 0.2, e + 0.5], [i + 3, -19, r + 0.6], [i - 3, -19, r + 0.6]], c.dark);
    windows(m, 2, (i) => m.box(42.6, -19 + i * 22, 14, 1.2, 12, 6, LAMP, { glow: true }));
    m.box(0, 3.4, 6, 30, 2.4, 17, DARK); windows(m, 4, (i) => m.box(0, 4.8, 9.4 + (i + 1.5) * 3.6, 26, 0.6, 1, '#6a6972')); m.box(0, 4.6, 23, 34, 3, 2.4, HULL2);
    windows(m, 2, (i) => m.box(i * 56, 3.4, 13, 13, 1.2, 6, LAMP, { glow: true }));
    // Drill yard in front with a ramp and low walls.
    m.box(0, 25, 6, 52, 34, 0.8, DARK); m.face([[-7, 22, 7.4], [7, 22, 7.4], [0, 34, 7.4]], LAMP, true); for (const i of [-20, 20]) m.box(i, 25, 6.8, 2.4, 30, 0.4, LAMP);
    m.box(-34, 25, 6, 11, 34, 9, c.dark, { b: 1.4 }); m.box(34, 26, 6, 15, 26, 13, HULL2, { b: 1.6 }); m.box(34, 26, 19, 9, 18, 2.4, DARK); m.cyl(34, 20, 21, 3, 3, STEEL); m.cyl(34, 32, 21, 3, 3, STEEL);
    m.tube([-38, -36, 27], [-38, -36, 58], 0.9, STEEL); m.face([[-38, -36, 57], [-38, -36, 48], [-25, -36, 50], [-25, -36, 55]], c.main);
  };
})(globalThis.K);
