// Start-up, menus and the game loop.
(function (K) {
  const $ = (id) => document.getElementById(id);
  const store = { get(k, d) { try { return localStorage.getItem('kleosm.' + k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('kleosm.' + k, v); } catch { /* fine */ } } };
  const R = new K.Renderer($('view')), ui = new K.UI(R), FOES = { random: { name: 'Random' }, ...K.FACTIONS };
  const { steward, ...LEVELS } = K.LEVELS;
  const opt = { mode: store.get('mode', 'full'), map: store.get('map', 'ember'), level: store.get('level', 'easy'), race: store.get('race', 'vanguard'), foe: store.get('foe', 'random') };
  const best = () => ({ waves: +store.get('best.waves', 0), time: +store.get('best.time', 0) }), said = (b) => `${b.waves} wave${b.waves === 1 ? '' : 's'} in ${Math.floor(b.time / 60)}:${String(b.time % 60).padStart(2, '0')}`; // survival
  const done = () => +store.get('missions', 0); // missions are won in order
  opt.mission = Math.min(K.MISSIONS.length, done() + 1);
  if (!K.MODES[opt.mode]) opt.mode = 'full'; if (!K.MAPS[opt.map]) opt.map = 'ember'; if (!LEVELS[opt.level]) opt.level = 'easy'; if (!K.FACTIONS[opt.race]) opt.race = 'vanguard'; if (!FOES[opt.foe]) opt.foe = 'random';
  const any = () => { const l = Object.keys(K.FACTIONS); return l[Math.random() * l.length | 0]; };
  const screen = (s) => { document.body.dataset.screen = s; };

  const game = K.game = {
    sim: null, ais: [], demo: true, paused: false, acc: 0, ui, R,
    players() { return [{ name: 'You', faction: opt.race }, { name: 'Enemy', faction: opt.foe === 'random' ? any() : opt.foe }]; },
    // A computer-against-computer match plays behind the menu.
    attract() {
      this.demo = true; this.paused = false; this.over = false; this.acc = 0; ui.active = false; ui.closeDrawer();
      this.sim = new K.Sim({ map: opt.map, seed: 1 + (Math.random() * 1e6 | 0), players: this.players() });
      this.ais = [new K.AI(this.sim, 0, 'hard'), new K.AI(this.sim, 1, 'hard')];
      for (let i = 0; i < 30 * 75; i++) { this.sim.step(); this.ais.forEach((a) => a.update()); this.sim.events.length = 0; }
      R.load(this.sim); R.cam.z = 1; const b = this.sim.players[0].start; this.look = { x: b.x, y: b.y }; screen('menu');
    },
    start() {
      this.demo = false; this.paused = false; this.acc = 0; this.over = false;
      const m = opt.mode === 'campaign' ? K.MISSIONS[opt.mission - 1] : null, level = m ? m.level : opt.mode === 'survival' ? 'normal' : opt.level; // survival is the same for everyone, so that scores compare
      const s = this.sim = new K.Sim({ mode: m || opt.mode, map: m ? m.map : opt.map, seed: 1 + (Math.random() * 1e6 | 0), players: m ? [{ name: 'You', faction: m.race }, { name: 'Enemy', faction: m.foe }] : this.players() });
      this.ais = [s.mode.waves ? new K.Waves(s, level) : new K.AI(s, 1, level)]; if (s.mode.convoy) this.ais.push(new K.Convoy(s));
      $('goalp').hidden = !m; $('goalp').textContent = m ? m.brief : '';
      R.load(this.sim); R.cam.z = 1.15; screen('game'); R.resize(); ui.start(this.sim);
    },
    pause(on) { if (this.demo || this.over) return; this.paused = on; screen(on ? 'pause' : 'game'); ui.active = !on; ui.touch.clear(); },
    finish(winner) {
      const win = winner === 0, s = this.sim;
      this.over = true; ui.active = false; ui.ghost = null; ui.closeDrawer(); for (const id of ['place', 'why']) $(id).hidden = true; screen('over'); K.audio.play(win ? 'win' : 'lose');
      const [a, b] = this.sim.players.map((p) => p.stats), t = this.sim.time, [you, foe] = this.sim.players.map((p) => p.f.name);
      $('overt').textContent = win ? 'Victory' : 'Defeat';
      let why = '';
      $('again').textContent = 'Play again';
      const m = s.mode;
      if (m.id) {
        $('overt').textContent = win ? 'Mission complete' : 'Mission failed';
        why = win ? (m.id === K.MISSIONS.length ? 'You have finished the campaign. ' : '') : { core: 'You lost your last main building. ', all: 'You lost every building. ', time: 'Time ran out. ', trucks: 'Too many trucks got away. ' }[s.how] || '';
        if (win && m.id > done()) store.set('missions', m.id);
        const more = win && m.id < K.MISSIONS.length; $('again').textContent = more ? 'Next mission' : win ? 'Play again' : 'Try again'; if (more) opt.mission = m.id + 1; missions();
      } else if (s.wave) {
        const n = s.wave.beaten, was = best(), top = n > was.waves || (n === was.waves && t > was.time); if (top) { store.set('best.waves', n); store.set('best.time', Math.floor(t)); }
        $('overt').textContent = `${n} wave${n === 1 ? '' : 's'} beaten`; why = top ? (was.time ? `New best, up from ${said(was)}. ` : 'Your first score to beat. ') : `Your best is ${said(was)}. `; tell();
      }
      $('overs').textContent = `${why}${you} against ${foe}, ${m.id ? m.name : s.wave ? K.MAPS[opt.map].name : LEVELS[opt.level].name}, ${Math.floor(t / 60)} min ${Math.floor(t % 60)} s`;
      $('stats').innerHTML = '<tr><td></td><th>You</th><th>Enemy</th></tr>' + [['Ore mined', 'ore'], ['Units trained', 'made'], ['Units destroyed', 'killed'], ['Buildings destroyed', 'razed']].filter(([, k]) => !s.wave || k === 'killed').map(([n, k]) => `<tr><th>${n}</th><td>${Math.round(a[k]).toLocaleString()}</td><td>${Math.round(b[k]).toLocaleString()}</td></tr>`).join('');
    },
  };
  // Called by the Android app.
  K.back = () => { if (game.demo) return false; if (game.over) game.attract(); else if (ui.ghost) ui.ghost = null; else if (ui.drawer) ui.closeDrawer(); else game.pause(!game.paused); return true; };
  K.sleep = () => { game.pause(true); K.audio.sleep(true); }; K.wake = () => K.audio.sleep(false);
  document.addEventListener('visibilitychange', () => (document.hidden ? K.sleep() : K.wake()));

  function events() {
    const s = game.sim, vis = game.demo ? null : s.players[0].vis, c = R.toWorld(R.w / 2, R.h / 2), span = R.w / R.cam.z;
    for (const e of s.events) {
      const seen = e.e !== 'msg' && R.event(e, vis);
      if (game.demo) { if (e.e === 'shot') game.action = { x: e.x, y: e.y, t: s.time }; continue; }
      ui.event(e);
      if (seen) {
        const d = Math.hypot(e.x - c.x, e.y - c.y), v = Math.max(0, 1 - d / (span * 0.9)) * 0.7, pan = K.ISO.x(e.x - c.x, e.y - c.y) / span;
        if (e.e === 'shot') K.audio.play(e.fx, v, pan); else if (e.e === 'hit' && (e.fx === 'siege' || e.fx === 'nova')) K.audio.play('boom', v, pan);
        else if (e.e === 'die') K.audio.play(e.bld && !e.living ? 'collapse' : e.bio || e.living ? 'squish' : 'boom', v, pan); else if (e.e === 'blink' || e.e === 'anchor') K.audio.play(e.e, v, pan);
      }
      if (e.e === 'over') game.finish(e.winner);
    }
    s.events.length = 0;
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (game.sim && !document.hidden) {
      if (!game.paused && !game.over) { game.acc += dt; while (game.acc >= K.DT) { game.acc -= K.DT; game.sim.step(); for (const a of game.ais) a.update(); if (!game.demo) ui.tick(); events(); if (game.over) break; } }
      if (game.demo) {
        const a = game.action && game.sim.time - game.action.t < 6 ? game.action : null; if (a) { game.look.x += (a.x - game.look.x) * dt * 0.35; game.look.y += (a.y - game.look.y) * dt * 0.35; }
        R.center(game.look.x, game.look.y); if (game.sim.winner !== null) game.attract(); R.draw({ me: 0, sel: new Set(), reveal: true, still: true }, game.acc / K.DT, dt);
      } else { if (ui.active) ui.frame(dt); R.draw(game.over ? { me: 0, sel: new Set(), reveal: true } : ui.view(), game.over || game.paused ? 1 : game.acc / K.DT, game.paused ? 0 : dt); }
    }
    requestAnimationFrame(frame);
  }

  // ---- menus ----
  const tell = () => { document.body.dataset.mode = opt.mode; $('moden').textContent = K.MODES[opt.mode].note + (opt.mode === 'survival' && best().time ? ` Best: ${said(best())}.` : ''); $('racen').textContent = K.FACTIONS[opt.race].note; $('leveln').textContent = LEVELS[opt.level].note; $('mapn').textContent = K.MAPS[opt.map].note; };
  const choices = (id, src, key) => {
    $(id).innerHTML = Object.entries(src).map(([k, v]) => `<label><input type="radio" name="${key}" value="${k}" ${opt[key] === k ? 'checked' : ''}><b>${v.name}</b></label>`).join('');
    $(id).addEventListener('change', (e) => { opt[key] = e.target.value; store.set(key, e.target.value); tell(); if (key === 'map') setTimeout(() => game.attract(), 60); });
  };
  const missions = () => {
    const n = done(), l = K.MISSIONS;
    $('missions').innerHTML = l.map((m) => `<label><input type="radio" name="mission" value="${m.id}" ${m.id === opt.mission ? 'checked' : ''} ${m.id > n + 1 ? 'disabled' : ''}><i>${m.id <= n ? '✓' : m.id}</i><b>${m.name}</b></label>`).join('');
    const m = l[opt.mission - 1]; $('campn').textContent = `${n} of ${l.length} done`; $('mname').textContent = `${m.id}. ${m.name}`; $('mwho').textContent = `${K.FACTIONS[m.race].name} against ${K.FACTIONS[m.foe].name} on ${K.MAPS[m.map].name}`; $('mbrief').textContent = m.brief;
  };
  $('missions').addEventListener('change', (e) => { opt.mission = +e.target.value; missions(); }); missions();
  // Small previews: rock, ore and where both sides start.
  const preview = (id) => {
    const m = K.makeMap(id), c = K.canvas(K.N, K.N), g = c.getContext('2d'), d = m.def, put = (r, col, e = 0) => { g.fillStyle = col; g.fillRect(r.tx - e, r.ty - e, r.w + 2 * e, r.h + 2 * e); };
    g.fillStyle = `rgb(${d.ground[1]})`; g.fillRect(0, 0, K.N, K.N); g.fillStyle = `rgb(${d.rock})`; for (let i = 0; i < K.N * K.N; i++) if (m.wall[i]) g.fillRect(i % K.N, (i / K.N) | 0, 1, 1);
    for (const b of m.bases) { for (const r of b.ore) put(r, b.rich ? '#ffcf4a' : '#36c4bd', 0.5); if (b.main) put(b, K.TEAMS[b.side].main, 2); }
    return c;
  };
  choices('modes', K.MODES, 'mode'); choices('races', K.FACTIONS, 'race'); choices('foes', FOES, 'foe'); choices('levels', LEVELS, 'level'); choices('maps', K.MAPS, 'map'); tell();
  for (const i of $('maps').querySelectorAll('input')) i.after(preview(i.value));
  for (const id of ['play', 'again']) $(id).addEventListener('click', () => { K.audio.unlock(); game.start(); });
  for (const b of document.querySelectorAll('.tomenu')) b.addEventListener('click', () => game.attract());
  $('menub').addEventListener('click', () => game.pause(true)); $('resume').addEventListener('click', () => game.pause(false));
  $('vol').value = K.audio.volume; $('vol').addEventListener('input', (e) => { K.audio.volume = +e.target.value; });
  window.addEventListener('resize', () => { R.resize(); if (game.sim) R.clamp(); });
  game.attract(); requestAnimationFrame((t) => { last = t; frame(t); });
})(globalThis.K);
