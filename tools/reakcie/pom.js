// údaje z pomôcok (zrážanie, pH, potenciály) pre zbierku reakcií
const fs = require('fs'), path = require('path'), vm = require('vm'), A = path.join(__dirname, '../../aplikacia/');
const files = [...fs.readFileSync(path.join(__dirname, '../pom-body.html'), 'utf8').matchAll(/src="(pom-[\w-]+\.js)"/g)].map(x => x[1]), x = { window: {}, document: {}, Math, console }; vm.createContext(x);
vm.runInContext(['chem.js', 'pomocky.js', ...files].map(f => fs.readFileSync(A + f, 'utf8')).join('\n') + '\nthis.POM = POM; this.Chem = Chem;', x); x.Chem.init(JSON.parse(fs.readFileSync(A + 'prvky.json', 'utf8')));
module.exports = x.POM;
