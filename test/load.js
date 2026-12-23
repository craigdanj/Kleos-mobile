// Loads the browser scripts that don't need a screen.
const fs = require('fs'), path = require('path'), vm = require('vm');
for (const f of ['data', 'mycel', 'lumen', 'map', 'nav', 'sim', 'ai']) {
  const p = path.join(__dirname, '..', 'js', f + '.js');
  vm.runInThisContext(fs.readFileSync(p, 'utf8'), { filename: p });
}
module.exports = globalThis.K;
