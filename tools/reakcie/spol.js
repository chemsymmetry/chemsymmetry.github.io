// spoločné názvy a potenciály pre skupiny reakcií
const L = require('./lib.js');
const KY = { HCl: ['chlorovodíková', 'chlorovodíková'], HBr: ['bromovodíková', 'bromovodíková'], HI: ['jodovodíková', 'jodovodíková'], HF: ['fluorovodíková', 'fluorovodíková'], HCN: ['kyanovodíková', 'kyanovodíková'] };
const isK = f => KY[f] || /^kyselina /.test((L.info(f) || {}).sk || '');
// názov v páde; kyseliny vo vode („kyselina chlorovodíková“)
const g = (f, l) => KY[f] ? `kyseliny ${KY[f][l === 'sk' ? 0 : 1].slice(0, -1)}${l === 'sk' ? 'ej' : 'é'}` : L.nm(f, l, 'g');
const i = (f, l) => KY[f] ? `kyselinou ${KY[f][l === 'sk' ? 0 : 1].slice(0, -1)}ou` : L.nm(f, l, 'i');
const n = (f, l) => KY[f] ? 'kyselina ' + KY[f][l === 'sk' ? 0 : 1] : L.nm(f, l);
const sIns = (x, l) => (l === 'sk' ? /^[sšzž]/i.test(x) && !/^s[aeiouyáéíóúý]/i.test(x) || /^[sz]/i.test(x) ? 'so' : 's' : /^(s|z|š|ž|ks|ps)/i.test(x) ? 'se' : 's'); // s/so, s/se
const E0 = {}; L.EL.forEach(x => (x.e0 || []).forEach(([k, v]) => { if (/\/[A-Z][a-z]?$/.test(k)) { const c = k.split('/')[0].replace(/[⁺⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+$/, s => '^' + [...s].map(q => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(q) >= 0 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(q) : q === '⁺' ? '+' : '-').join('')); E0[c] = v; } }));
const vs = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2).replace('.', ',') + '\u00a0V';
module.exports = { g, i, n, isK, sIns, E0, vs };
