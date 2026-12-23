# Kleos Mobile

A short real-time strategy game for Android phones, held sideways. It shares its engine, three races and artwork with Kleos, the browser game, but has its own smaller maps, faster pacing and touch controls. A match takes about 10 minutes, against the computer.

## Playing

- **Build:** open Build and drag a building on to the map. It floats above your finger and snaps to a spot that works. Tap ✓ and a worker is sent. If you can't afford it yet, it waits. Tap a planned building to cancel it.
- **Train:** tap a building, then a unit. Hold the unit button to keep repeating it. "Joins squad" picks the squad its units go to.
- **Fight:** tap a squad, then tap the ground to advance or an enemy to attack. Tap the squad again to jump to it. Move and Retreat ignore enemies on the way.
- **Look around:** drag with one finger, pinch to zoom, or tap the minimap.

There are six maps. On Golden Crater, the golden ore in the middle pays 60% more.

- **Workers:** they mine and repair by themselves. To choose for one, tap it and press Ore, Gas or Repair, or tap an ore patch, a gas building or something damaged. It keeps that job until the ore or gas runs out. Mycel workers can't repair.

More workers are trained for you. The switch for training them is on your main building.

## Building the app

`./build.sh` makes `build/kleos.apk`, and `./build.sh install` also puts it on a phone connected with USB debugging on. It needs JDK 17 and Android's build tools, platform 36 and platform tools, by default in `../.android-tools`.

The first build creates `debug.keystore`, which git ignores. Keep it: Android only accepts an update signed with the same key.

To play in a browser instead, open `www/index.html` in a window that is wider than it is tall.

## Layout

- `www/js/data.js`, `mycel.js`, `lumen.js`: the races. `pace.js` adjusts them for short matches.
- `www/js/sim.js`, `nav.js`, `map.js`, `ai.js`: the match itself, which runs without a screen.
- `www/js/ui.js`, `main.js`: touch controls, menus and the game loop.
- `www/js/render.js`, `art*.js`, `audio.js`: drawing and sound, all made in code.
- `www/js/iso.js`: the isometric view, and a small 3D kit that turns models into lit pictures facing 16 directions. They are made on the phone, a little per frame.
- `www/js/iso-vanguard.js`, `iso-mycel.js`, `iso-lumen.js`: the model of every unit and building. `iso-props.js` holds ore, gas vents and each map's scenery. `ground.js` paints the ground and the cliffs.
- `test/models.html` shows every model of one race. Serve this folder and open it with `?race=mycel` (or `vanguard`, `lumen`, `props`).
- `android/`: the app around the page.
- `node test/rules.js` checks the rules. `node test/balance.js` plays the races against each other, and `node test/show.js` prints the maps as text.
