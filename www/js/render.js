// Draws the world: ground, things, effects and fog.
(function (K) {
  const T = K.TILE, N = K.N, W = N * T, TAU = Math.PI * 2, hyp = Math.hypot;

  K.Renderer = class {
    constructor(cv) {
      this.cv = cv; this.g = cv.getContext('2d', { alpha: false });
      this.cam = { x: 0, y: 0, z: 1 }; this.parts = []; this.fx = []; this.bottom = 0; this.shake = 0;
      this.fogC = K.canvas(N, N); this.fogG = this.fogC.getContext('2d'); this.fogI = this.fogG.createImageData(N, N);
      this.resize();
    }
    resize() {
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.w = window.innerWidth; this.h = window.innerHeight;
      this.cv.width = this.w * this.dpr; this.cv.height = this.h * this.dpr;
    }
    load(sim) {
      this.sim = sim; this.terrain = K.paintTerrain(sim.map); this.parts = []; this.fx = []; this.fogA = new Float32Array(N * N).fill(1);
      this.decals = K.canvas(W / 4, W / 4); this.decG = this.decals.getContext('2d');
      const m = this.mini = K.canvas(192, 192), g = m.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(this.terrain, 0, 0, 192, 192);
    }
    clamp() {
      const c = this.cam, vw = this.w / c.z, vh = this.h / c.z, b = this.bottom / c.z, m = 130; // room to pull corners out from under the buttons
      c.x = vw > W + 2 * m ? (W - vw) / 2 : Math.max(-m, Math.min(W + m - vw, c.x));
      c.y = vh - b > W + 2 * m ? (W - vh) / 2 : Math.max(-m - 30, Math.min(W + m + b - vh, c.y));
    }
    center(x, y) { this.cam.x = x - this.w / 2 / this.cam.z; this.cam.y = y - (this.h - this.bottom) / 2 / this.cam.z; this.clamp(); }
    toWorld(x, y) { return { x: this.cam.x + x / this.cam.z, y: this.cam.y + y / this.cam.z }; }
    zoomAt(x, y, k) {
      const p = this.toWorld(x, y); this.cam.z = Math.max(0.42, Math.min(1.8, this.cam.z * k));
      this.cam.x = p.x - x / this.cam.z; this.cam.y = p.y - y / this.cam.z; this.clamp();
    }

    // ---- effects ----
    puff(x, y, n, o) {
      if (this.parts.length > 900) return;
      for (let i = 0; i < n; i++) {
        const a = o.a === undefined ? Math.random() * TAU : o.a + (Math.random() - 0.5) * (o.arc || 0.6), v = (o.v || 60) * (0.3 + Math.random() * 0.9), l = (o.life || 0.5) * (0.6 + Math.random() * 0.7);
        this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (o.r || 3) * (0.6 + Math.random() * 0.8), grow: o.grow || 0, c: Array.isArray(o.c) ? o.c[(Math.random() * o.c.length) | 0] : o.c, t: 0, l, drag: o.drag || 2.5, line: o.line });
      }
    }
    boom(x, y, r) {
      this.puff(x, y, 8 + r / 3, { c: ['#ffe9b0', '#ffb14f', '#f0642e'], v: r * 5, r: r * 0.22, life: 0.45, grow: -0.6 });
      this.puff(x, y, 5 + r / 6, { c: ['rgba(50,42,48,.6)', 'rgba(80,70,74,.5)'], v: r * 1.6, r: r * 0.35, life: 1.3, grow: 1.1 });
      this.puff(x, y, 4 + r / 5, { c: '#ffe2a0', v: r * 9, r: 1.4, life: 0.5, line: true });
      this.fx.push({ k: 'ring', x, y, r, t: 0, l: 0.35 });
    }
    scorch(x, y, r) {
      const g = this.decG, q = g.createRadialGradient(x / 4, y / 4, 0, x / 4, y / 4, r / 4);
      q.addColorStop(0, 'rgba(20,12,16,.5)'); q.addColorStop(0.6, 'rgba(20,12,16,.25)'); q.addColorStop(1, 'rgba(20,12,16,0)');
      g.fillStyle = q; g.fillRect(x / 4 - r / 4, y / 4 - r / 4, r / 2, r / 2);
    }
    // Turn simulation events into visuals. Only what the viewer can see.
    event(e, vis) {
      if (e.x === undefined || (vis && !vis[this.sim.cell(e.x, e.y)])) return false;
      const up = (air) => (air ? -14 : 0);
      switch (e.e) {
        case 'shot': {
          const y0 = e.y + up(e.airF), y1 = e.ty + up(e.airT), c = K.TEAMS[e.owner];
          if (e.fx === 'rifle') {
            const s = () => (Math.random() - 0.5) * (e.tr || 8);
            this.fx.push({ k: 'trace', x: e.x, y: y0, tx: e.tx + s(), ty: y1 + s(), t: 0, l: 0.08, c: '#fff0bf', w: 1.6 });
            this.fx.push({ k: 'flash', x: e.x, y: y0, a: e.a, r: 7, t: 0, l: 0.07 }); this.puff(e.tx + s(), y1 + s(), 2, { c: '#ffe2a0', v: 70, r: 1.1, life: 0.2, line: true });
          } else if (e.fx === 'laser' || e.fx === 'beam') {
            this.fx.push({ k: 'trace', x: e.x, y: y0, tx: e.tx, ty: y1, t: 0, l: e.fx === 'beam' ? 0.22 : 0.13, c: c.light, w: e.fx === 'beam' ? 5 : 2.6, glow: c.main });
            this.puff(e.tx, y1, e.fx === 'beam' ? 7 : 3, { c: [c.light, '#fff'], v: 80, r: 1.6, life: 0.3 });
          } else if (e.fx === 'arc') {
            for (let k = 0; k < 2; k++) this.fx.push({ k: 'bolt', x: e.x, y: y0, tx: e.tx, ty: y1, t: 0, l: 0.2, c: k ? '#fff' : c.light, w: k ? 1.4 : 3.6, s: Math.random() * 99 }); this.puff(e.tx, y1, 4, { c: [c.light, '#fff'], v: 90, r: 1.4, life: 0.25, line: true });
          } else if (e.fx === 'lance' || e.fx === 'ray') {
            const big = e.fx === 'lance'; this.fx.push({ k: 'trace', x: e.x, y: y0, tx: e.tx, ty: y1, t: 0, l: big ? 0.32 : 0.3, c: '#fffbe0', w: big ? 5 : 2.6, glow: c.main }); this.puff(e.tx, y1, big ? 10 : 3, { c: [c.light, '#fffbe0'], v: big ? 130 : 60, r: 1.8, life: 0.35 });
          } else if (e.fx === 'claw' || e.fx === 'blade') {
            this.fx.push({ k: 'slash', x: e.tx - Math.cos(e.a) * (e.tr || 8) * 0.6, y: y1 - Math.sin(e.a) * (e.tr || 8) * 0.6, a: e.a, r: e.fx === 'blade' ? 13 : 9, t: 0, l: 0.14, c: e.fx === 'blade' ? c.light : '#f1e6c8' });
          } else if (e.fx === 'burst') {
            this.puff(e.x, e.y, 26, { c: ['#93b52c', '#d9f06a', '#5f7a1c'], v: 170, r: 4, life: 0.55 }); this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 52, t: 0, l: 0.3 }); this.scorch(e.x, e.y, 34);
          } else if (e.fx === 'spit' || e.fx === 'spore' || e.fx === 'bolt') this.puff(e.x, y0, 2, { a: e.a, arc: 1, c: e.fx === 'bolt' ? c.light : '#b7e23c', v: 60, r: 2, life: 0.2 });
          else if (e.fx === 'cut') this.puff(e.tx, y1, 3, { c: '#ffe2a0', v: 60, r: 1.2, life: 0.25, line: true });
          else { this.fx.push({ k: 'flash', x: e.x, y: y0, a: e.a, r: e.fx === 'siege' ? 26 : 13, t: 0, l: 0.1 }); this.puff(e.x, y0, e.fx === 'siege' ? 7 : 3, { a: e.a, arc: 1, c: 'rgba(220,210,200,.4)', v: 60, r: 4, life: 0.6, grow: 1 }); }
          break;
        }
        case 'hit':
          if (e.fx === 'spore') { this.puff(e.x, e.y, 20, { c: ['rgba(147,181,44,.7)', 'rgba(217,240,106,.6)', 'rgba(95,122,28,.6)'], v: 110, r: 6, life: 0.7, grow: 0.6 }); this.fx.push({ k: 'ring', x: e.x, y: e.y, r: 40, t: 0, l: 0.3 }); } else if (e.fx === 'spit') this.puff(e.x, e.y + up(e.air), 6, { c: ['#b7e23c', '#d9f06a'], v: 70, r: 2.4, life: 0.35 });
          else if (e.fx === 'bolt') this.puff(e.x, e.y + up(e.air), 5, { c: ['#cfeeff', '#fff'], v: 80, r: 1.8, life: 0.25 });
          else if (e.fx === 'siege') { this.boom(e.x, e.y, 34); this.scorch(e.x, e.y, 40); this.shake = Math.min(6, this.shake + 1.5); } else this.puff(e.x, e.y + up(e.air), 6, { c: ['#ffe9b0', '#ffb14f'], v: 90, r: 2.4, life: 0.3 });
          break;
        case 'die':
          if (e.living) { const n = e.bld ? 60 : 8 + e.r; this.puff(e.x, e.y + up(e.air), n, { c: ['#6b8420', '#93b52c', '#70445c', '#4a2c40'], v: e.bld ? 190 : 50 + e.r * 4, r: e.bld ? 7 : 2 + e.r * 0.1, life: e.bld ? 1 : 0.6 }); this.scorch(e.x, e.y, e.bld ? e.w * T * 0.8 : e.r * 2); if (e.bld) this.shake = 6; }
          else if (e.bld) { for (let i = 0; i < e.w * e.h; i++) this.boom(e.x + (Math.random() - 0.5) * e.w * T, e.y + (Math.random() - 0.5) * e.h * T, 30); this.scorch(e.x, e.y, e.w * T * 0.8); this.shake = 8; } else if (e.bio) { this.puff(e.x, e.y, 9, { c: ['#7d1f2c', '#a63440', '#5b1620'], v: 70, r: 2.4, life: 0.6 }); this.scorch(e.x, e.y, 14); } else { this.boom(e.x, e.y + up(e.air), e.r * 1.5); this.scorch(e.x, e.y, e.r * 2); }
          break;
        case 'stim': this.puff(e.x, e.y, 6, { c: ['#ff8d6b', '#ffc2a8'], v: 40, r: 2, life: 0.5 }); break;
        case 'blink': for (const [x, y] of [[e.x, e.y], [e.tx, e.ty]]) { this.puff(x, y, 12, { c: ['#fff', K.TEAMS[e.owner].light], v: 110, r: 2, life: 0.35 }); this.fx.push({ k: 'ring', x, y, r: 20, t: 0, l: 0.3 }); } break;
        case 'anchor': this.puff(e.x, e.y, 8, { c: 'rgba(200,185,165,.45)', v: 60, r: 5, life: 0.7, grow: 1 }); break;
        case 'built': this.puff(e.x, e.y, 14, { c: ['#ffe2a0', '#fff'], v: 120, r: 1.6, life: 0.5, line: true }); break;
      }
      return true;
    }
    mark(x, y, c) { this.fx.push({ k: 'mark', x, y, c, t: 0, l: 0.5 }); }

    // ---- frame ----
    draw(view, al, dt) {
      const g = this.g, c = this.cam, s = this.sim, me = view.me, vis = view.reveal ? null : s.players[me].vis;
      const sh = this.shake; this.shake = Math.max(0, sh - dt * 20);
      const ox = view.still ? 0 : (Math.random() - 0.5) * sh, oy = view.still ? 0 : (Math.random() - 0.5) * sh, k = c.z * this.dpr;
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#17121a'; g.fillRect(0, 0, this.cv.width, this.cv.height);
      g.setTransform(k, 0, 0, k, (-c.x + ox) * k, (-c.y + oy) * k);
      const x0 = c.x - 70, y0 = c.y - 70, x1 = c.x + this.w / c.z + 70, y1 = c.y + this.h / c.z + 70;
      const on = (e) => e.x > x0 && e.x < x1 && e.y > y0 && e.y < y1;
      g.imageSmoothingQuality = 'medium';
      // Only the visible part of the ground.
      const q = this.terrain.width / W, a = Math.max(0, x0), b = Math.max(0, y0), aw = Math.min(W, x1) - a, bh = Math.min(W, y1) - b;
      g.drawImage(this.terrain, a * q, b * q, aw * q, bh * q, a, b, aw, bh);
      g.drawImage(this.decals, a / 4, b / 4, aw / 4, bh / 4, a, b, aw, bh);

      this.drawBloom(g, view);
      const now = performance.now() / 1000;
      const sel = view.sel;
      for (const r of s.res) if (on(r) && !r.ext) this.drawRes(g, r, now, sel.has(r.id));
      const seen = (e) => !vis || e.owner === me || s.canSee(me, e);
      if (vis) for (const gh of s.players[me].ghosts.values()) if (on(gh) && !(s.get(gh.id) && seen(s.get(gh.id)))) this.drawBld(g, gh, now, sel.has(gh.id), null);
      for (const e of s.blds) if (on(e) && seen(e)) this.drawBld(g, e, now, sel.has(e.id), view);
      const list = s.units.filter((u) => !u.inside && on(u) && seen(u));
      for (const u of list) { u.dx = u.px + (u.x - u.px) * al; u.dy = u.py + (u.y - u.py) * al; }
      for (const u of list) if (!u.def.air) this.drawUnit(g, u, now, sel.has(u.id), view);
      for (const u of list) if (u.def.air) { g.globalAlpha = 0.3; this.spr(g, K.shadow(u.type), u.dx + 12, u.dy + 16, u.dir, K.SCALE); g.globalAlpha = 1; }
      for (const u of list) if (u.def.air) this.drawUnit(g, u, now, sel.has(u.id), view);
      this.drawShots(g, vis, al);
      this.drawFx(g, dt);
      for (const u of list) this.bar(g, u, u.dx, u.dy - u.r - (u.def.air ? 22 : 8), u.r * 2 + 4, sel.has(u.id) || u.id === view.hover);
      for (const e of s.blds) if (on(e) && seen(e)) this.bar(g, e, e.x, e.ty * T - 6, e.w * T * 0.7, sel.has(e.id) || e.id === view.hover);
      if (vis) this.drawFog(g, s.players[me], dt);
      if (view.overlay) view.overlay(g);
      // Outside the map.
      g.fillStyle = '#17121a'; const B = 400; g.fillRect(-B, -B, W + 2 * B, B); g.fillRect(-B, W, W + 2 * B, B); g.fillRect(-B, 0, B, W); g.fillRect(W, 0, B, W);
    }
    // Bloom is drawn from the buildings the viewer knows about, so it gives nothing away.
    drawBloom(g, view) {
      const s = this.sim;
      if (!s.players.some((p) => p.bloom)) return;
      const src = view.reveal ? s.blds : [...s.blds.filter((b) => b.owner === view.me), ...s.players[view.me].ghosts.values()], P = W / 4;
      const l = src.filter((b) => b.spread > 0), sig = l.map((b) => b.id + ':' + (b.spread * 4 | 0)).join();
      if (!this.bloomC) { this.bloomC = K.canvas(P, P); this.rockC = K.canvas(N, N); }
      if (this.bloomFor !== s) { // rock never carries bloom
        this.bloomFor = s; this.bloomSig = null; const q = this.rockC.getContext('2d'); q.clearRect(0, 0, N, N); for (let i = 0; i < N * N; i++) if (s.map.wall[i]) q.fillRect(i % N, (i / N) | 0, 1, 1);
      }
      if (sig !== this.bloomSig) {
        this.bloomSig = sig; const q = this.bloomC.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, P, P); q.fillStyle = '#000';
        for (const b of l) { q.beginPath(); for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, r = (b.spread + 0.35 + (K.noise(Math.cos(a) * 3 + b.id * 7 + 50, Math.sin(a) * 3 + 50, 5) - 0.5) * 1.3) * T / 4; q.lineTo(b.x / 4 + Math.cos(a) * r, b.y / 4 + Math.sin(a) * r); } q.fill(); }
        q.globalCompositeOperation = 'destination-out'; q.imageSmoothingEnabled = true; q.drawImage(this.rockC, 0, 0, P, P);
        q.globalCompositeOperation = 'source-in'; q.fillStyle = q.createPattern(K.bloomTexture(), 'repeat'); q.save(); q.scale(0.5, 0.5); q.fillRect(0, 0, P * 2, P * 2); q.restore();
      }
      g.globalAlpha = 0.86; g.drawImage(this.bloomC, 0, 0, W, W); g.globalAlpha = 1;
    }
    spr(g, img, x, y, a, k = 1) { g.save(); g.translate(x, y); g.rotate(a); g.drawImage(img, -30 * k, -30 * k, 60 * k, 60 * k); g.restore(); }
    ring(g, x, y, r, c) { g.strokeStyle = 'rgba(15,10,18,.55)'; g.lineWidth = 3.4; g.beginPath(); g.ellipse(x, y, r, r, 0, 0, TAU); g.stroke(); g.strokeStyle = c; g.lineWidth = 1.7; g.stroke(); }
    selColor(e, me) { return e.owner === me ? '#d9ffe0' : e.owner < 0 ? '#ffe9a8' : '#ff7d8b'; }
    bar(g, e, x, y, w, force) {
      const f = e.hp / e.max; if (!force && ((f >= 0.999 && e.sh >= e.shMax) || (e.kind === 'bld' && !e.done))) return;
      if (e.shMax) { g.fillStyle = '#17121a'; g.fillRect(x - w / 2 - 1, y - 5, w + 2, 5); g.fillStyle = '#8fe3ff'; g.fillRect(x - w / 2, y - 4, w * e.sh / e.shMax, 3); }
      g.fillStyle = '#17121a'; g.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
      g.fillStyle = f > 0.6 ? '#6fdc7c' : f > 0.3 ? '#ffc04d' : '#ff5a4d'; g.fillRect(x - w / 2, y, w * f, 3);
    }
    drawRes(g, r, now, sel) {
      const f = r.amount / r.max;
      if (sel) this.ring(g, r.x, r.y, r.w * T / 2 + 4, '#ffe9a8');
      if (r.type === 'gas') {
        g.fillStyle = 'rgba(20,12,18,.4)'; g.beginPath(); g.ellipse(r.x + 4, r.y + 6, 31, 27, 0, 0, TAU); g.fill();
        for (const [rad, c] of [[29, '#5a4048'], [24, '#7a5660'], [16, '#3a1f38'], [11, r.amount > 0 ? '#c755b4' : '#4a3a46']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = rad * (0.88 + 0.2 * K.hash(i, rad, r.id)); g.lineTo(r.x + Math.cos(a) * q, r.y + Math.sin(a) * q * 0.9); } g.fill(); }
        if (r.amount > 0) for (let i = 0; i < 4; i++) { const t = (now * 0.35 + i / 4) % 1; g.globalAlpha = 0.34 * (1 - t); g.fillStyle = '#ee9be0'; g.beginPath(); g.arc(r.x + Math.sin(i * 2 + now * 0.7) * 6 + t * 12, r.y - t * 34, 6 + t * 12, 0, TAU); g.fill(); }
        g.globalAlpha = 1; return;
      }
      const n = f > 0.66 ? 6 : f > 0.33 ? 4 : 3, [dark, mid, light] = r.rich ? ['#a8651a', '#ffc93d', '#fff6cf'] : ['#1c8f97', '#5fe0d8', '#d6fffa'];
      for (let i = 0; i < n; i++) {
        const x = r.x + (i - (n - 1) / 2) * (52 / n), y = r.y + (K.hash(i, 1, r.id) - 0.4) * 12, h = 15 + K.hash(i, 2, r.id) * 12, w = 6 + K.hash(i, 3, r.id) * 3, l = (K.hash(i, 4, r.id) - 0.5) * 10;
        g.fillStyle = 'rgba(20,12,18,.35)'; g.beginPath(); g.ellipse(x + 6, y + 7, w + 4, 5, 0.3, 0, TAU); g.fill();
        g.fillStyle = dark; g.beginPath(); g.moveTo(x - w, y + 5); g.lineTo(x - w * 0.7 + l * 0.6, y - h * 0.6); g.lineTo(x + l, y - h); g.lineTo(x + w * 0.8 + l * 0.6, y - h * 0.5); g.lineTo(x + w, y + 5); g.closePath(); g.fill();
        g.fillStyle = mid; g.beginPath(); g.moveTo(x - w, y + 5); g.lineTo(x - w * 0.7 + l * 0.6, y - h * 0.6); g.lineTo(x + l, y - h); g.lineTo(x + 1, y + 6); g.closePath(); g.fill();
        g.fillStyle = light; g.beginPath(); g.moveTo(x - w * 0.7 + l * 0.6, y - h * 0.6); g.lineTo(x + l, y - h); g.lineTo(x + l * 0.6, y - h * 0.45); g.closePath(); g.fill();
      }
    }
    drawBld(g, e, now, sel, view) {
      const x = e.tx * T, y = e.ty * T, w = e.w * T, h = e.h * T;
      if (sel) { g.strokeStyle = 'rgba(15,10,18,.55)'; g.lineWidth = 4; g.beginPath(); g.roundRect(x - 4, y - 4, w + 8, h + 8, 10); g.stroke(); g.strokeStyle = this.selColor(e, view ? view.me : -5); g.lineWidth = 2; g.stroke(); }
      if (e.done || K.FACTIONS[e.def.faction].build === 'hand') { g.globalAlpha = 0.34; g.drawImage(K.shadow(e.type), x + 7, y + 9, w, h); g.globalAlpha = 1; }
      const img = K.sprite(e.type, e.owner);
      const build = K.FACTIONS[e.def.faction].build;
      if (!e.done && build !== 'hand') {
        const p = Math.max(0.05, e.prog);
        if (build === 'morph') { // swells up out of the ground
          const k = 0.35 + 0.65 * p + Math.sin(now * 4 + e.id) * 0.02; g.drawImage(img, e.x - w * k / 2, e.y - h * k / 2, w * k, h * k); g.globalAlpha = (1 - p) * 0.7; g.fillStyle = '#93b52c'; g.beginPath(); g.ellipse(e.x, e.y, w * k * 0.36, h * k * 0.36, 0, 0, TAU); g.fill(); g.globalAlpha = 1;
        } else { // gathers out of light
          g.globalAlpha = 0.25 + 0.75 * p * p; g.drawImage(img, x, y, w, h); g.globalAlpha = (1 - p) * 0.8; g.strokeStyle = K.TEAMS[e.owner].light; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const q = (now * 0.5 + i / 3) % 1; g.beginPath(); g.arc(e.x, e.y, Math.max(w, h) * 0.62 * (1 - q), 0, TAU); g.stroke(); } g.globalAlpha = 1;
        }
        g.fillStyle = '#17121a'; g.fillRect(x + w * 0.15, y - 8, w * 0.7, 5); g.fillStyle = '#ffd98a'; g.fillRect(x + w * 0.15 + 1, y - 7, (w * 0.7 - 2) * e.prog, 3);
        return;
      }
      if (!e.done) {
        // Foundation first, then the building rises from the bottom up.
        g.fillStyle = '#4c464a'; g.beginPath(); g.roundRect(x + 2, y + 2, w - 4, h - 4, 6); g.fill(); g.strokeStyle = '#ffd98a'; g.lineWidth = 1.5; g.setLineDash([6, 5]); g.stroke(); g.setLineDash([]);
        const p = Math.max(0.04, e.prog); g.drawImage(img, 0, img.height * (1 - p), img.width, img.height * p, x, y + h * (1 - p), w, h * p);
        g.fillStyle = '#ffe9b0'; g.fillRect(x + 4, y + h * (1 - p) - 1, w - 8, 2);
        g.strokeStyle = 'rgba(216,210,196,.7)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i <= e.w; i++) { g.moveTo(x + 3 + i * (w - 6) / e.w, y + 2); g.lineTo(x + 3 + i * (w - 6) / e.w, y + h * (1 - p)); } g.stroke();
        g.fillStyle = '#17121a'; g.fillRect(x + w * 0.15, y - 8, w * 0.7, 5); g.fillStyle = '#ffd98a'; g.fillRect(x + w * 0.15 + 1, y - 7, (w * 0.7 - 2) * e.prog, 3);
        return;
      }
      g.drawImage(img, x, y, w, h);
      if (e.def.role === 'turret') this.spr(g, K.sprite(e.type, e.owner, 'top'), e.x, e.y, e.aim);
      if (e.powered === false) { g.fillStyle = 'rgba(22,18,30,.55)'; g.fillRect(x, y, w, h); g.strokeStyle = '#ffd98a'; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath(); g.moveTo(e.x + 4, e.y - 11); g.lineTo(e.x - 5, e.y + 2); g.lineTo(e.x + 5, e.y - 1); g.lineTo(e.x - 4, e.y + 12); g.stroke(); }
      if (e.queue.length) { const f = 0.5 + 0.5 * Math.sin(now * 5); g.fillStyle = `rgba(255,226,160,${0.35 + 0.6 * f})`; for (const [a, b] of [[7, 7], [w - 7, 7], [7, h - 11], [w - 7, h - 11]]) { g.beginPath(); g.arc(x + a, y + b, 2.4, 0, TAU); g.fill(); } }
      const f = e.hp / e.max;
      if (f < 0.6 && !e.ghost && Math.random() < (0.7 - f) * 0.5) {
        const sx = x + w * (0.25 + 0.5 * K.hash(e.id, 1, 1)), sy = y + h * (0.25 + 0.4 * K.hash(e.id, 2, 1));
        this.puff(sx, sy, 1, { a: -1.2, c: 'rgba(45,38,44,.5)', v: 34, r: 6, life: 1.4, grow: 1.4, drag: 0.4 });
        if (f < 0.35) this.puff(sx, sy, 1, { a: -1.4, c: ['#ffb14f', '#f0642e'], v: 34, r: 4, life: 0.5, grow: -0.6, drag: 0.4 });
      }
    }
    drawUnit(g, u, now, sel, view) {
      const s = this.sim, air = u.def.air, x = u.dx, y = u.dy + (air ? -10 + Math.sin(now * 2 + u.id) * 1.5 : 0);
      if (sel) this.ring(g, x, y, u.r + 4, this.selColor(u, view.me));
      if (!air) { g.globalAlpha = 0.32; this.spr(g, K.shadow(u.type), x + 2.5, y + 3.5, u.dir, K.SCALE); g.globalAlpha = 1; }
      const foot = u.def.tags.includes('bio') && u.moving ? Math.sin(now * 14 + u.id) * 0.1 : 0;
      if (foot && u.def.faction === 'vanguard') { // stepping boots
        const c = Math.cos(u.dir), n = Math.sin(u.dir), st = Math.sin(now * 14 + u.id) * u.r * 0.5; g.fillStyle = '#26242b';
        for (const d of [1, -1]) { g.beginPath(); g.arc(x + c * st * d - n * u.r * 0.42 * d, y + n * st * d + c * u.r * 0.42 * d, u.r * 0.32, 0, TAU); g.fill(); }
      }
      if (u.sieged || u.trans > 0) {
        const f = u.trans > 0 ? (u.transTo ? 1 - u.trans / 1.4 : u.trans / 1.4) : 1; g.lineCap = 'round';
        for (const a of [0.7, 2.44, 3.84, 5.58]) { const l = 12 + 13 * f, ex = x + Math.cos(u.dir + a) * l, ey = y + Math.sin(u.dir + a) * l; g.strokeStyle = '#1b1b20'; g.lineWidth = 7; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#aaa392'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#33333a'; g.beginPath(); g.arc(ex, ey, 4.5, 0, TAU); g.fill(); }
      }
      if (air && u.def.faction === 'vanguard') { // engines
        const c = K.TEAMS[u.owner], l = u.r / K.SCALE * (0.75 + Math.random() * 0.25) * (u.moving ? 1.2 : 0.7); g.save(); g.translate(x, y); g.rotate(u.dir); g.scale(K.SCALE, K.SCALE); g.fillStyle = c.light; g.globalAlpha = 0.75;
        for (const o of [-1, 1]) { const ey = o * (u.type === 'warden' ? 5.5 : 4.4), ex = u.type === 'warden' ? -23 : -12; g.beginPath(); g.moveTo(ex, ey - 2); g.lineTo(ex - l, ey); g.lineTo(ex, ey + 2); g.fill(); } g.restore();
      }
      if (u.stim > 0) { g.fillStyle = 'rgba(255,120,80,.35)'; g.beginPath(); g.arc(x, y, u.r + 3, 0, TAU); g.fill(); }
      if (u.def.faction === 'lumen' && u.moving && Math.random() < 0.25) this.puff(x - Math.cos(u.dir) * u.r, y - Math.sin(u.dir) * u.r, 1, { c: K.TEAMS[u.owner].light, v: 12, r: 1.8, life: 0.4, grow: -0.8 });
      this.spr(g, K.sprite(u.type, u.owner), x, y, u.dir + foot, K.SCALE);
      if (u.sh > 0 && s.time - u.lastHit < 0.25) { g.globalAlpha = 1 - (s.time - u.lastHit) / 0.25; g.strokeStyle = '#bff0ff'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, u.r + 4, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      if (u.def.turret) { const r = s.time - (u.shotT || -9) < 0.12 ? 3 : 0; this.spr(g, K.sprite(u.type, u.owner, 'top'), x - Math.cos(u.aim) * r, y - Math.sin(u.aim) * r, u.aim, K.SCALE); }
      if (u.carry) { const cx = x + Math.cos(u.dir) * 11, cy = y + Math.sin(u.dir) * 11; g.fillStyle = u.carry.k === 'ore' ? (u.carry.rich ? '#ffc93d' : '#5fe0d8') : '#d66cc6'; g.strokeStyle = '#1b1b20'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 4, cy); g.lineTo(cx, cy - 5); g.lineTo(cx + 4, cy); g.lineTo(cx, cy + 4); g.closePath(); g.fill(); g.stroke(); }
      if (u.cutting && s.time - u.cutting < 0.1 && Math.random() < 0.3) this.puff(x + Math.cos(u.dir) * 14, y + Math.sin(u.dir) * 14, 1, { c: ['#ffe2a0', '#fff'], v: 70, r: 1.2, life: 0.25, line: true });
      if (u.healT && s.time - u.healT < 0.1) { const t = s.get(u.healing); if (t) { g.strokeStyle = u.def.heal.shield ? 'rgba(143,227,255,.8)' : 'rgba(127,240,184,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + Math.cos(u.dir) * 9, y + Math.sin(u.dir) * 9); g.quadraticCurveTo((x + t.x) / 2 + Math.sin(now * 9) * 8, (y + t.y) / 2, t.x, t.y); g.stroke(); } }
    }
    drawShots(g, vis, al) {
      for (const s of this.sim.shots) {
        if (vis && !vis[this.sim.cell(s.x, s.y)]) continue;
        const x = s.px + (s.x - s.px) * al, y = s.py + (s.y - s.py) * al, d = hyp(s.tx - s.x, s.ty - s.y) || 1, dx = (s.tx - s.x) / d, dy = (s.ty - s.y) / d, big = s.w.fx === 'siege';
        if (s.w.fx === 'spit' || s.w.fx === 'spore' || s.w.fx === 'bolt') {
          const bolt = s.w.fx === 'bolt', r = s.w.fx === 'spore' ? 6 : 3.2; let lift = 0;
          if (s.w.fx === 'spore') { s.far = s.far || d; lift = Math.sin(Math.min(1, d / s.far) * Math.PI) * 40; g.fillStyle = 'rgba(20,12,18,.35)'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, TAU); g.fill(); }
          g.strokeStyle = bolt ? K.TEAMS[s.owner].light : 'rgba(183,226,60,.5)'; g.lineWidth = bolt ? 3 : r; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - dx * 12, y - dy * 12 - lift); g.lineTo(x, y - lift); g.stroke();
          g.fillStyle = bolt ? '#fff' : '#b7e23c'; g.beginPath(); g.arc(x, y - lift, bolt ? 2.2 : r, 0, TAU); g.fill(); continue;
        }
        g.strokeStyle = 'rgba(255,190,110,.5)'; g.lineWidth = big ? 5 : 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - dx * 18, y - dy * 18); g.lineTo(x, y); g.stroke();
        g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(x, y, big ? 4 : 2.6, 0, TAU); g.fill();
      }
    }
    drawFx(g, dt) {
      for (const p of this.parts) {
        p.t += dt; if (p.t >= p.l) continue;
        const f = p.t / p.l, d = Math.exp(-p.drag * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= d; p.vy *= d;
        g.globalAlpha = 1 - f;
        if (p.line) { g.strokeStyle = p.c; g.lineWidth = p.r; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.05, p.y - p.vy * 0.05); g.stroke(); } else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, Math.max(0.2, p.r * (1 + p.grow * f)), 0, TAU); g.fill(); }
      }
      this.parts = this.parts.filter((p) => p.t < p.l);
      for (const p of this.fx) {
        p.t += dt; const f = Math.min(1, p.t / p.l); g.globalAlpha = 1 - f;
        if (p.k === 'trace') { g.lineCap = 'round'; if (p.glow) { g.strokeStyle = p.glow; g.lineWidth = p.w * 2.2; g.globalAlpha = (1 - f) * 0.45; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.tx, p.ty); g.stroke(); g.globalAlpha = 1 - f; } g.strokeStyle = p.c; g.lineWidth = p.w; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.tx, p.ty); g.stroke(); }
        else if (p.k === 'bolt') { // jagged lightning
          const l = hyp(p.tx - p.x, p.ty - p.y) || 1, n = Math.max(3, l / 14 | 0), nx = -(p.ty - p.y) / l, ny = (p.tx - p.x) / l; g.strokeStyle = p.c; g.lineWidth = p.w; g.lineJoin = 'round'; g.beginPath(); g.moveTo(p.x, p.y);
          for (let i = 1; i < n; i++) { const o = (K.hash(i, p.s | 0, 3 + (p.t * 25 | 0)) - 0.5) * 18; g.lineTo(p.x + (p.tx - p.x) * i / n + nx * o, p.y + (p.ty - p.y) * i / n + ny * o); } g.lineTo(p.tx, p.ty); g.stroke();
        } else if (p.k === 'slash') { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.strokeStyle = p.c; g.lineWidth = 2.6 * (1 - f) + 0.4; g.lineCap = 'round'; g.beginPath(); g.arc(-p.r * 0.6, 0, p.r, -1 + f, 0.2 + f * 0.9); g.stroke(); g.restore(); }
        else if (p.k === 'flash') { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = '#fff0bf'; g.beginPath(); g.moveTo(0, -p.r * 0.3); g.lineTo(p.r, 0); g.lineTo(0, p.r * 0.3); g.closePath(); g.fill(); g.restore(); }
        else if (p.k === 'ring') { g.strokeStyle = '#ffe2a0'; g.lineWidth = 3 * (1 - f); g.beginPath(); g.arc(p.x, p.y, p.r * (0.4 + f * 1.1), 0, TAU); g.stroke(); }
        else if (p.k === 'mark') { const r = 15 * (1 - f) + 3; g.strokeStyle = p.c; g.lineWidth = 2.4; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; g.beginPath(); g.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); g.lineTo(p.x + Math.cos(a) * (r + 7), p.y + Math.sin(a) * (r + 7)); g.stroke(); } }
      }
      this.fx = this.fx.filter((p) => p.t < p.l); g.globalAlpha = 1;
    }
    drawFog(g, p, dt) {
      const d = this.fogI.data, A = this.fogA, k = Math.min(1, dt * 7);
      for (let i = 0; i < N * N; i++) { const want = p.vis[i] ? 0 : p.seen[i] ? 0.45 : 0.84; A[i] += (want - A[i]) * k; d[i * 4] = 20; d[i * 4 + 1] = 15; d[i * 4 + 2] = 24; d[i * 4 + 3] = A[i] * 255; }
      this.fogG.putImageData(this.fogI, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(this.fogC, 0, 0, W, W);
    }
    drawMini(g, size, view, pings) {
      const s = this.sim, me = view.me, vis = view.reveal ? null : s.players[me].vis, k = size / W;
      g.imageSmoothingEnabled = true; g.drawImage(this.mini, 0, 0, size, size);
      for (const r of s.res) { if (r.ext) continue; g.fillStyle = r.type === 'ore' ? (r.rich ? '#ffcf4a' : '#7ff0e6') : '#e07fd0'; g.fillRect(r.tx * T * k, r.ty * T * k, r.w * T * k, Math.max(2, r.h * T * k)); }
      if (vis) g.drawImage(this.fogC, 0, 0, size, size);
      const bl = (e) => { g.fillStyle = K.TEAMS[e.owner].mini; g.fillRect(e.tx * T * k, e.ty * T * k, e.w * T * k, e.h * T * k); };
      if (vis) for (const gh of s.players[me].ghosts.values()) bl(gh);
      for (const e of s.blds) if (!vis || e.owner === me) bl(e);
      for (const u of s.units) if (!u.inside && (!vis || s.canSee(me, u))) { const q = u.def.supply > 2 ? 4 : 3; g.fillStyle = K.TEAMS[u.owner].mini; g.fillRect(u.x * k - q / 2, u.y * k - q / 2, q, q); }
      for (const p of pings) { const f = (p.t % 1); g.strokeStyle = '#ffe9a8'; g.globalAlpha = 1 - f; g.lineWidth = 2; g.beginPath(); g.arc(p.x * k, p.y * k, 4 + f * 16, 0, TAU); g.stroke(); } g.globalAlpha = 1;
      g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.strokeRect(this.cam.x * k, this.cam.y * k, this.w / this.cam.z * k, (this.h - this.bottom) / this.cam.z * k);
    }
  };
})(globalThis.K);
