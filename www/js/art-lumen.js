// Lumen artwork: pale ceramic shells floating around team-coloured crystal.
(function (K) {
  const { UNIT, TURRET, BLD } = K.ART, TAU = Math.PI * 2;
  const ICE = '#eef1f0', ICE2 = '#b4c0c8', DEEP = '#39405c', INK = '#1a1c2c', GLOW = '#fffbe0';
  // A cut crystal: a long diamond with a bright facet.
  const gem = (t, x, y, l, w, c, a = 0) => { const { g } = t; g.save(); g.translate(x, y); g.rotate(a); t.po([[l, 0], [0, -w], [-l, 0], [0, w]], c.main); t.po([[l, 0], [0, -w], [-l, 0], [0, -w * 0.15]], c.light, null); g.restore(); };
  const arc = (g, x, y, r, a0, a1, lw, c = ICE) => { g.lineCap = 'butt'; g.beginPath(); g.arc(x, y, r, a0, a1); g.strokeStyle = INK; g.lineWidth = lw + 1.8; g.stroke(); g.beginPath(); g.arc(x, y, r, a0 + 0.04, a1 - 0.04); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };

  UNIT.mote = (t, c) => { const { g } = t; arc(g, 0, 0, 7, 0.7, 2.44, 3); arc(g, 0, 0, 7, 3.84, 5.58, 3); gem(t, 0, 0, 7, 3.6, c); t.li(7, 0, 11, 0, GLOW, 1.8); };
  UNIT.sentinel = (t, c) => {
    const { mir, po } = t; mir(() => { po([[2, 7], [17, 8.600], [8, 11.5], [1, 11]], c.light); po([[-6, 4], [3, 4], [6, 8], [2, 12], [-6, 10]], ICE); });
    po([[-8, -4], [2, -6], [7, 0], [2, 6], [-8, 4], [-5, 0]], ICE2); gem(t, 0, 0, 5, 3, c); t.ci(5, 0, 1.4, GLOW, null);
  };
  UNIT.lancer = (t, c) => {
    const { mir, po, li } = t; mir(() => { li(-1, 5, -9, 12, INK, 4.4); li(-1, 5, -9, 12, ICE2, 2.6); li(2, 5, 8, 12, INK, 4.4); li(2, 5, 8, 12, ICE2, 2.6); });
    po([[-10, -5], [3, -7], [9, -3], [9, 3], [3, 7], [-10, 5], [-7, 0]], ICE); mir(() => { li(4, 5, 15, 5, INK, 4); li(4, 5, 14, 5, DEEP, 2.4); }); gem(t, -1, 0, 7, 4, c);
  };
  UNIT.halo = (t, c) => { const { g } = t; arc(g, 0, 0, 9, -2.5, 2.5, 3.2); gem(t, 1, 0, 5.500, 3, c); t.ci(-8.5, 0, 2, GLOW); };
  UNIT.arcwalker = (t, c) => {
    const { mir, po, li, g } = t; mir(() => { for (const [a, b] of [[10, 14], [-10, 14]]) { li(a * 0.4, 5, a, 10, INK, 4.6); li(a * 0.4, 5, a, 10, ICE2, 2.8); li(a, 10, a * 1.2, b + 2, INK, 3.4); li(a, 10, a * 1.2, b + 2, ICE, 1.8); } });
    t.ci(0, 0, 10.5, DEEP); arc(g, 0, 0, 9, 0.5, 2.6, 4); arc(g, 0, 0, 9, 3.68, 5.78, 4); mir(() => po([[7, 2], [17, 4.500], [15, 7], [6, 6]], ICE)); t.ci(0, 0, 5, c.main); t.ci(-1.4, -1.4, 2, c.light, null);
  };
  UNIT.monolith = (t, c) => {
    const { mir, po, li } = t; mir(() => { for (const a of [12, -12]) { li(a * 0.5, 7, a, 15, INK, 6.500); li(a * 0.5, 7, a, 15, ICE2, 4.4); t.ci(a, 15.500, 3.400, ICE); } });
    po([[-15, -8], [-8, -12], [8, -12], [15, -7], [15, 7], [8, 12], [-8, 12], [-15, 8]], ICE); po([[-10, -7], [6, -8], [10, 0], [6, 8], [-10, 7]], DEEP);
  };
  UNIT.wisp = (t, c) => { const { mir, po } = t; mir(() => { po([[12, 2], [2, 8], [-13, 19], [-8, 7], [-6, 2]], ICE); po([[-1, 8], [-11, 16.500], [-7, 8]], c.main); }); gem(t, 2, 0, 12, 4, c); };
  UNIT.solarch = (t, c) => {
    const { mir, po, g } = t; mir(() => { po([[24, 5], [10, 18], [-10, 22], [-22, 14], [-8, 13], [4, 6]], ICE); po([[8, 15.500], [-8, 19], [-16, 15], [-6, 14.500], [3, 10]], c.main); });
    po([[-24, 0], [-12, -6], [12, -5], [20, 0], [12, 5], [-12, 6]], ICE2); t.ci(1, 0, 8.500, DEEP); t.ci(1, 0, 6, c.main); t.ci(1, 0, 2.800, GLOW, null); gem(t, -14, 0, 6, 2.600, c);
  };
  TURRET.monolith = (t, c) => { const { li, mir } = t; mir(() => { li(-4, 3.4, 23, 2.6, INK, 4.600); li(-4, 3.4, 22, 2.6, ICE, 2.800); }); t.ci(-2, 0, 8, ICE); gem(t, 1, 0, 9, 4.400, c); };
  TURRET.prism = (t, c) => { gem(t, 2, 0, 13, 5.500, c); t.ci(9, 0, 1.800, GLOW, null); };

  const plinth = (t, w, h, cut = 14) => { const o = (d, dy) => [[d + cut, d + dy], [w - d - cut, d + dy], [w - d, d + cut + dy], [w - d, h - d - cut + dy], [w - d - cut, h - d + dy], [d + cut, h - d + dy], [d, h - d - cut + dy], [d, d + cut + dy]]; t.po(o(2, 0), '#7e8a99', INK, 1.4); t.po(o(3, -1.500), ICE2, INK, 1.2); };
  const spike = (t, x, y, a, c) => gem(t, x, y, 10, 4, c, a);
  BLD.sanctum = (t, c, w, h) => { const { g } = t, x = w / 2, y = h / 2 - 1; plinth(t, w, h, 26); arc(g, x, y, 36, 0.35, 2.79, 9); arc(g, x, y, 36, 3.49, 5.93, 9); t.ci(x, y, 26, DEEP); for (let i = 0; i < 6; i++) spike(t, x + Math.cos(i / 6 * TAU) * 17, y + Math.sin(i / 6 * TAU) * 17, i / 6 * TAU, c); t.ci(x, y, 9, c.main); t.ci(x, y, 4.500, GLOW, null); spike(t, 15, y, Math.PI / 2, c); spike(t, w - 15, y, Math.PI / 2, c); };
  BLD.beacon = (t, c, w, h) => { plinth(t, w, h, 18); t.ci(w / 2, h / 2 - 1, 20, DEEP); arc(t.g, w / 2, h / 2 - 1, 20, -0.6, 0.6, 5); arc(t.g, w / 2, h / 2 - 1, 20, 1.5, 2.7, 5); arc(t.g, w / 2, h / 2 - 1, 20, 3.6, 4.800, 5); gem(t, w / 2, h / 2 - 1, 17, 8, c, -Math.PI / 2); t.ci(w / 2, h / 2 - 1, 2.600, GLOW, null); };
  BLD.condenser = (t, c, w, h) => { plinth(t, w, h, 18); const x = w / 2, y = h / 2 - 1; t.ci(x, y, 17, DEEP); t.ci(x, y, 10, '#d05fc0'); t.ci(x - 2, y - 3, 3.600, '#f7c3ee', null); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; spike(t, x + Math.cos(a) * 21, y + Math.sin(a) * 21, a, c); } };
  BLD.hall = (t, c, w, h) => { plinth(t, w, h, 16); const { po } = t; po([[14, 12], [w - 14, 12], [w - 22, 36], [22, 36]], ICE); gem(t, w / 2, 24, 14, 6, c); po([[24, 42], [w - 24, 42], [w - 30, 82], [30, 82]], DEEP); for (let i = 0; i < 4; i++) t.li(32 + i, 50 + i * 8, w - 32 - i, 50 + i * 8, c.light, 1.600); spike(t, 14, 58, Math.PI / 2, c); spike(t, w - 14, 58, Math.PI / 2, c); };
  BLD.prism = (t, c, w, h) => { plinth(t, w, h, 9); t.ci(w / 2, h / 2 - 1, 8.500, DEEP); };
  BLD.archive = (t, c, w, h) => { plinth(t, w, h, 16); const { po, g } = t; for (let i = 0; i < 4; i++) { po([[14 + i * 11, 12], [22 + i * 11, 12], [22 + i * 11, h - 15], [14 + i * 11, h - 15]], i % 2 ? c.main : ICE); } t.ci(74, 30, 13, DEEP); arc(g, 74, 30, 12, 0.4, 3.8, 3.400); t.ci(74, 30, 4.500, GLOW); };
  BLD.crucible = (t, c, w, h) => { plinth(t, w, h, 20); const x = w / 2, y = h / 2 - 1, { g } = t; t.ci(x, y, 33, ICE); t.ci(x, y, 25, DEEP); for (let i = 0; i < 3; i++) arc(g, x, y, 19 - i * 6, i * 1.3, i * 1.3 + 4.300, 2.600, i % 2 ? ICE : c.main); t.ci(x, y, 3, GLOW, null); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; spike(t, x + Math.cos(a) * 34, y + Math.sin(a) * 34, a, c); } };
  BLD.zenith = (t, c, w, h) => { plinth(t, w, h, 26); const x = w / 2, y = h / 2 - 1, { po, g } = t; t.ci(x, y, 34, DEEP); for (let i = 0; i < 3; i++) { g.save(); g.translate(x, y); g.rotate(-Math.PI / 2 + i * TAU / 3); po([[36, 0], [10, -11], [15, 0], [10, 11]], ICE); gem(t, 26, 0, 8, 3, c); g.restore(); } arc(g, x, y, 12, 0, 6.200, 2.400); t.ci(x, y, 5, c.main); t.ci(x, y, 2.200, GLOW, null); };
})(globalThis.K);
