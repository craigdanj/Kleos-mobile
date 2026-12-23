// The Lumen: few, costly, shielded constructs. Buildings assemble themselves but need power from a Beacon or Sanctum.
(function (K) {
  K.UPGRADES.phase = { name: 'Phase Step', max: 1, ore: [100], gas: [100], time: [50], key: 'O', desc: 'Lancers can jump up to 6 tiles, even over cliffs. 10 seconds to recharge.' };

  K.addFaction('lumen', {
    name: 'Lumen', note: 'Few but powerful. Recharging shields, teleporting Lancers, bases that need power.',
    worker: 'mote', build: 'warp', repair: true, power: true,
    shield: { wait: 8, unit: 0.07, bld: 0.05 }, // seconds without damage, then share of the full shield per second
    upNames: { weapons: 'Focus', plating: 'Lattice' },
    mix: { barracks: { sentinel: 3, lancer: 4.5, halo: 1 }, factory: { arcwalker: 2, monolith: 1.5 }, starport: { wisp: 3, solarch: 1 } },
  }, {
    mote: {
      name: 'Mote', hp: 24, sh: 24, armor: 0, r: 8, speed: 92, sight: 7, ore: 50, gas: 0, supply: 1, time: 12, key: 'R',
      tags: ['light', 'mech'], worker: true, w: { dmg: 5, cd: 1.2, range: 0.4, ground: true, fx: 'cut' },
      desc: 'Gathers ore and gas, repairs, and starts buildings that finish by themselves.',
    },
    sentinel: {
      name: 'Sentinel', hp: 85, sh: 50, armor: 1, r: 10, speed: 92, sight: 8, ore: 100, gas: 0, supply: 2, time: 22, key: 'S',
      tags: ['light', 'mech'], w: { dmg: 15, cd: 0.95, range: 0.5, ground: true, fx: 'blade' },
      desc: 'Tough blade fighter. Ground only.',
    },
    lancer: {
      name: 'Lancer', hp: 74, sh: 62, armor: 0, r: 11, speed: 86, sight: 9, ore: 125, gas: 50, supply: 2, time: 25, key: 'L',
      tags: ['armored', 'mech'], blink: { range: 6, cd: 10 }, w: { dmg: 13, bonus: 6, vs: 'armored', cd: 1.2, range: 5.4, ground: true, air: true, fx: 'bolt', proj: 620 },
      desc: 'Ranged all-rounder, better against armored targets. Can learn to teleport.',
    },
    halo: {
      name: 'Halo', hp: 40, sh: 60, armor: 0, r: 9, speed: 88, sight: 9, ore: 75, gas: 50, supply: 1, time: 20, key: 'H',
      tags: ['light', 'mech'], heal: { rate: 10, range: 3.2, shield: true },
      desc: 'Refills the shields of nearby units, even in combat. Cannot attack.',
    },
    arcwalker: {
      name: 'Arcwalker', hp: 115, sh: 95, armor: 1, r: 13, speed: 78, sight: 9, ore: 175, gas: 100, supply: 3, time: 32, key: 'A',
      tags: ['mech'], w: { dmg: 17, bonus: 7, vs: 'light', cd: 1.4, range: 5.8, ground: true, fx: 'arc', chain: 2 },
      desc: 'Lightning that jumps to two more enemies. Best against crowds, ground only.',
    },
    monolith: {
      name: 'Monolith', hp: 200, sh: 140, armor: 2, r: 16, speed: 60, sight: 10, ore: 250, gas: 150, supply: 4, time: 42, key: 'M',
      tags: ['armored', 'mech'], turret: true, w: { dmg: 35, bonus: 24, vs: 'armored', cd: 2.2, range: 8, ground: true, fx: 'lance' },
      desc: 'Slow walking cannon with long reach. Breaks armor and buildings.',
    },
    wisp: {
      name: 'Wisp', hp: 62, sh: 68, armor: 0, r: 12, speed: 146, sight: 10, ore: 125, gas: 75, supply: 2, time: 26, key: 'W',
      tags: ['light', 'mech'], air: true, w: { dmg: 10, cd: 0.85, range: 4.6, ground: true, air: true, fx: 'bolt', proj: 680 },
      desc: 'Quick flyer. Hits ground and air.',
    },
    solarch: {
      name: 'Solarch', hp: 210, sh: 190, armor: 2, r: 22, speed: 62, sight: 11, ore: 325, gas: 225, supply: 5, time: 55, key: 'O',
      tags: ['armored', 'mech'], air: true, req: 'archive', w: { dmg: 10.5, cd: 0.42, range: 6, ground: true, air: true, fx: 'ray' },
      desc: 'Flagship with a constant burning ray.',
    },
  }, {
    sanctum: {
      role: 'core', name: 'Sanctum', w: 4, h: 3, hp: 800, sh: 750, armor: 1, sight: 10, ore: 400, gas: 0, time: 70, supply: 12, key: 'C', power: 9,
      trains: ['mote'], drop: true, desc: 'Makes Motes and receives resources. Powers nearby buildings. Supports 12 supply.',
    },
    beacon: {
      role: 'depot', name: 'Beacon', w: 2, h: 2, hp: 200, sh: 220, armor: 0, sight: 8, ore: 100, gas: 0, time: 18, supply: 8, key: 'D', power: 7,
      desc: 'Supports 8 more supply and powers nearby buildings.',
    },
    condenser: {
      role: 'extractor', name: 'Condenser', w: 2, h: 2, hp: 250, sh: 250, armor: 1, sight: 7, ore: 75, gas: 0, time: 20, key: 'E', onGas: true,
      desc: 'Build it on a gas vent, then send three Motes to it. Needs no power.',
    },
    hall: {
      role: 'barracks', name: 'Hall', w: 3, h: 3, hp: 520, sh: 500, armor: 1, sight: 8, ore: 150, gas: 0, time: 38, key: 'B',
      trains: ['sentinel', 'lancer', 'halo'], desc: 'Makes Sentinels, Lancers and Halos.',
    },
    prism: {
      role: 'turret', name: 'Prism', w: 1, h: 1, hp: 140, sh: 140, armor: 1, sight: 9, ore: 100, gas: 0, time: 18, key: 'T', req: 'hall',
      w1: { dmg: 14, cd: 0.8, range: 7, ground: true, air: true, fx: 'bolt', proj: 700 }, desc: 'Fixed defence against ground and air. Goes dark without power.',
    },
    archive: {
      role: 'forge', name: 'Archive', w: 3, h: 2, hp: 420, sh: 400, armor: 1, sight: 7, ore: 125, gas: 0, time: 30, key: 'F', req: 'hall',
      research: ['weapons', 'plating', 'phase'], desc: 'Researches army upgrades. Unlocks Solarchs.',
    },
    crucible: {
      role: 'factory', name: 'Crucible', w: 3, h: 3, hp: 580, sh: 560, armor: 1, sight: 8, ore: 150, gas: 100, time: 40, key: 'V', req: 'hall',
      trains: ['arcwalker', 'monolith'], desc: 'Makes heavy walkers.',
    },
    zenith: {
      role: 'starport', name: 'Zenith', w: 3, h: 3, hp: 560, sh: 540, armor: 1, sight: 8, ore: 150, gas: 100, time: 42, key: 'S', req: 'crucible',
      trains: ['wisp', 'solarch'], desc: 'Makes flyers.',
    },
  });
})(globalThis.K);
