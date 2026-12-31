// Spoločné nástroje zbierky reakcií: čítanie zápisu so skupenstvami, názvy látok a ich pády, iónový zápis, tepelné údaje.
const fs = require('fs'), path = require('path'), A = path.join(__dirname, '../../aplikacia/');
const Chem = require(A + 'chem.js'), EL = JSON.parse(fs.readFileSync(A + 'prvky.json', 'utf8')); Chem.init(EL);
const H = JSON.parse(fs.readFileSync(A + 'hladat.json', 'utf8')).filter(x => x.length >= 4), byF = {}; H.forEach(x => { (byF[x[1]] = byF[x[1]] || []).push(x); }); const byId = Object.fromEntries(H.map(x => [x[0], x]));
const NM = require('./nazvy.js'); // vzorec: [id alebo '', sk, cs]
const ORG = fs.existsSync(path.join(__dirname, 'org.json')) ? JSON.parse(fs.readFileSync(path.join(__dirname, 'org.json'), 'utf8')) : {}; // organické látky: vzorec → {id, sk, cs, ox}
const info = f => { if (ORG[f]) return { id: ORG[f].id || null, sk: ORG[f].sk, cs: ORG[f].cs }; if (NM[f]) { const [id, sk, cs] = NM[f]; return id && !sk ? { id, sk: byId[id][2], cs: byId[id][3] } : { id: id || null, sk, cs }; } const h = byF[f]; if (h && h.length === 1) return { id: h[0][0], sk: h[0][2], cs: h[0][3] }; const e = !h && EL.find(y => y.s === f); if (e) return { id: null, el: f, sk: e.sk, cs: e.cs }; return h ? { many: h.map(x => x[0] + ' ' + x[2]) } : null; };

/* ---------- pády: „chlorid sodný“ → chloridu sodného, chloridom sodným ---------- */
const IRR = { // genitív a inštrumentál prvkov a názvov, ktoré nejdú podľa vzoru
  sk: { voda: 'vody|vodou', meď: 'medi|meďou', ortuť: 'ortuti|ortuťou', síra: 'síry|sírou', platina: 'platiny|platinou', olovo: 'olova|olovom', železo: 'železa|železom', striebro: 'striebra|striebrom', zlato: 'zlata|zlatom', nikel: 'niklu|niklom', zinok: 'zinku|zinkom', sodík: 'sodíka|sodíkom', draslík: 'draslíka|draslíkom', horčík: 'horčíka|horčíkom', vápnik: 'vápnika|vápnikom', hliník: 'hliníka|hliníkom', vodík: 'vodíka|vodíkom', kyslík: 'kyslíka|kyslíkom', dusík: 'dusíka|dusíkom', uhlík: 'uhlíka|uhlíkom', kremík: 'kremíka|kremíkom', 'peroxid vodíka': 'peroxidu vodíka|peroxidom vodíka', kyanovodík: 'kyanovodíka|kyanovodíkom', chlorovodík: 'chlorovodíka|chlorovodíkom', bromovodík: 'bromovodíka|bromovodíkom', jodovodík: 'jodovodíka|jodovodíkom', fluorovodík: 'fluorovodíka|fluorovodíkom', amoniak: 'amoniaku|amoniakom' },
  cs: { voda: 'vody|vodou', měď: 'mědi|mědí', rtuť: 'rtuti|rtutí', síra: 'síry|sírou', platina: 'platiny|platinou', olovo: 'olova|olovem', železo: 'železa|železem', stříbro: 'stříbra|stříbrem', zlato: 'zlata|zlatem', nikl: 'niklu|niklem', zinek: 'zinku|zinkem', 'peroxid vodíku': 'peroxidu vodíku|peroxidem vodíku' }
};
function word(w, l, k, first) { // k: g genitív, i inštrumentál
  const g = k === 'g';
  if (l === 'sk' && /čia$/.test(w)) return w.slice(0, -2) + (g ? 'ej' : 'ou'); if (l === 'cs' && /čí$/.test(w)) return w;
  if (/(chlórn|brómn|jódn|dusn)a$/.test(w) && l === 'sk') return w.slice(0, -1) + (g ? 'ej' : 'ou');
  if (/(á)$/.test(w)) return w.slice(0, -1) + (l === 'sk' ? (g ? 'ej' : 'ou') : (g ? 'é' : 'ou'));
  if (/[ýy]$/.test(w)) { const b = w.slice(0, -1), long = w.endsWith('ý'); return b + (long ? (g ? 'ého' : 'ým') : (g ? 'eho' : 'ym')); }
  if (/ium$/.test(w) || /ium$/.test(w)) return w.slice(0, -2) + (g ? 'a' : l === 'sk' ? 'om' : 'em');
  if (/yum$/.test(w)) return w.slice(0, -2) + (g ? 'a' : 'em');
  if (/a$/.test(w)) return w.slice(0, -1) + (g ? 'y' : 'ou');
  return w + (g ? 'u' : l === 'sk' ? 'om' : 'em');
}
const inf = (n, l, k) => { if (IRR[l][n]) return IRR[l][n].split('|')[k === 'g' ? 0 : 1]; let m; if (l === 'sk' && (m = /^(.*)ium$/.exec(n) || /^(.*)ium$/.exec(n))) return m[1] + (k === 'g' ? 'ia' : 'iom'); return n.split(' ').map((w, i) => word(w, l, k, !i)).join(' '); };
// názov látky v páde: nm('NaCl','sk','g')
const nm = (f, l, k) => { const x = info(f); if (!x || !x[l]) { if (global.MISS) { global.MISS.add(f + (x && x.many ? ' {' + x.many.join('; ') + '}' : '')); return f; } throw new Error('bez názvu ' + f + (x && x.many ? ': ' + x.many.join(', ') : '')); } const y = k ? inf(x[l], l, k) : x[l]; if (global.INF && k) (global.INF[l + k] = global.INF[l + k] || new Set()).add(y); return y; }; // global.INF zbiera tvary na kontrolu
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- zápis reakcie ---------- */
// skratky biochemických látok so skutočným zložením (nabité podoby pri pH 7)
const ABB = { 'ATP^4-': 'C10H12N5O13P3^4-', 'ADP^3-': 'C10H12N5O10P2^3-', 'AMP^2-': 'C10H12N5O7P^2-', 'GTP^4-': 'C10H12N5O14P3^4-', 'GDP^3-': 'C10H12N5O11P2^3-', 'NAD^+': 'C21H26N7O14P2^-', NADH: 'C21H27N7O14P2^2-', 'FAD^2-': 'C27H31N9O15P2^2-', 'FADH2^2-': 'C27H33N9O15P2^2-', 'CoASH^4-': 'C21H32N7O16P3S^4-', 'CH3COSCoA^4-': 'C23H34N7O17P3S^4-' };
// zloženie látky: {fru} rozlišuje izoméry, = a ≡ sú násobné väzby v organických vzorcoch, [..]n je polymér
const comp = f => { let g = f.replace(/\{[^}]*\}/g, ''); if (ABB[g]) return Object.assign(Chem.parse(ABB[g]), { abb: 1 }); const m = /^\[(.+)\]n$/.exec(g); if (m) g = m[1]; return Object.assign(Chem.parse(g.replace(/[=≡]/g, '')), m ? { poly: 1 } : {}); };
function read(eq) {
  const m = /^(.*?)\s+(<=>|=)\s+(.*)$/.exec(eq); if (!m) throw new Error('zápis ' + eq);
  const side = s => s.split(/\s+\+\s+/).map(t => { const y = /^(\d+n?|n)\s+(.*)$/.exec(t.trim()), b = y ? y[2] : t.trim(), z = /^(.*?)\((s|l|g|aq|sln)\)$/.exec(b), o = { c: y ? (parseInt(y[1], 10) || 1) : 0, f: z ? z[1] : b, st: z ? z[2] : '' }; if (y && y[1].endsWith('n')) o.n = 1; return o; }); // n = koeficient pri polyméroch
  const L = side(m[1]), R = side(m[3]), all = [...L, ...R], given = all.some(x => x.c);
  all.forEach(x => { x.p = comp(x.f); });
  if (given) { all.forEach(x => { x.c = x.c || 1; }); const s = {}; [[L, 1], [R, -1]].forEach(([S, g]) => S.forEach(x => { for (const e in x.p.at) s[e] = (s[e] || 0) + g * x.p.at[e] * x.c; s.q = (s.q || 0) + g * x.p.q * x.c; })); if (Object.values(s).some(v => v)) throw new Error('nevyčíslené ' + eq + ' ' + JSON.stringify(s)); }
  else { const b = Chem.balance({ L: L.map(x => ({ p: x.p })), R: R.map(x => ({ p: x.p })) }); if (b.added.length || b.moved.length || b.L.length !== L.length || b.R.length !== R.length) throw new Error('chýba látka: ' + eq + ' +' + b.added.join(',')); b.L.forEach((x, i) => { L[i].c = x.c; }); b.R.forEach((x, i) => { R[i].c = x.c; }); }
  return { L, R, rev: m[2] === '<=>' };
}

/* ---------- iónový zápis ---------- */
const AN = { NO3: 1, NO2: 1, SO4: 2, SO3: 2, HSO4: 1, HSO3: 1, S2O3: 2, S2O8: 2, S4O6: 2, S2O7: 2, S2O4: 2, S2O5: 2, S2O6: 2, PO4: 3, HPO4: 2, H2PO4: 1, P2O7: 4, HPO3: 2, H2PO3: 1, H2PO2: 1, PO3: 1, CO3: 2, HCO3: 1, C2O4: 2, CH3COO: 1, HCOO: 1, C2H5COO: 1, C6H5COO: 1, ClO: 1, ClO2: 1, ClO3: 1, ClO4: 1, BrO: 1, BrO3: 1, BrO4: 1, IO: 1, IO3: 1, IO4: 1, CrO4: 2, Cr2O7: 2, MnO4: 1, AsO4: 3, AsO3: 3, AsO2: 1, SeO3: 2, SeO4: 2, TeO3: 2, TeO4: 2, MoO4: 2, WO4: 2, VO3: 1, VO4: 3, SiO3: 2, BO2: 1, BF4: 1, CN: 1, SCN: 1, OCN: 1, N3: 1, HS: 1, OH: 1, F: 1, Cl: 1, Br: 1, I: 1, S: 2, Se: 2, HF2: 1, I3: 1, CS3: 2, FeO4: 2, CH3O: 1, C2H5O: 1, C6H5O: 1, SnO3: 2, HO2: 1, SO5: 2, AsS3: 3, AsS4: 3, SbS4: 3, SnS3: 2, B4O7: 2, C4H4O6: 2, C6H5O7: 3, C6H5SO3: 1 };
const STRONG = { HCl: 1, HBr: 1, HI: 1, HNO3: 1, HClO4: 1, HClO3: 1, HBrO3: 1, HIO3: 1, H2SO4: 2, H2SeO4: 2, HMnO4: 1 }, NOT = new Set(['HgCl2', 'Hg(CN)2', 'HgBr2', 'NH4OH', 'Fe(SCN)3']);
const ch = (f, q) => f + '^' + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-');
const AO = Object.keys(AN).sort((a, b) => b.length - a.length);
function split(f) { // vodný roztok silného elektrolytu → ióny [[vzorec, počet]], inak null
  if (f.includes('^') || NOT.has(f)) return null; let m;
  if (STRONG[f]) return [['H^+', STRONG[f]], [ch(f.replace(/^H\d*/, ''), -STRONG[f]), 1]];
  if ((m = /^H(\d*)\[(.+)\]$/.exec(f))) { const n = +(m[1] || 1); return [['H^+', n], [ch('[' + m[2] + ']', -n), 1]]; }
  if ((m = /^(\(NH4\)|NH4|[A-Z][a-z]?)(\d*)\[(.+)\](\d*)$/.exec(f)) && m[1] !== 'H') { const k = m[1].replace(/[()]/g, ''), n = +(m[2] || 1), a = +(m[4] || 1), z = CAT[k]; if (!z) throw new Error('katión ' + f); return [[ch(k, z), n], [ch('[' + m[3] + ']', -n * z / a), a]]; }
  if ((m = /^\[(.+)\](\d*)(?:\(([A-Za-z0-9]+)\)|([A-Za-z0-9]+?))(\d*)$/.exec(f))) { let a = m[3] || m[4], n = +(m[5] || 1); if (!m[3] && AN[a + m[5]]) { a += m[5]; n = 1; } const k = +(m[2] || 1); if (!AN[a]) throw new Error('anión ' + f); return [[ch('[' + m[1] + ']', AN[a] * n / k), k], [ch(a, -AN[a]), n]]; }
  const ks = ['NH4', 'N2H5', 'PH4', 'CH3NH3', 'C6H5NH3', 'VO2', 'VO', 'UO2', 'TiO', 'BiO', 'Hg2'];
  for (const a of AO) {
    const re = new RegExp('^(?:\\((' + ks.join('|') + ')\\)|(' + ks.join('|') + ')|([A-Z][a-z]?))(\\d*)(?:\\(' + a + '\\)(\\d*)|' + a + '(\\d*))$'), r = re.exec(f), r2 = !r && /^(CH3COO|HCOO|C2H5COO|C6H5COO|C17H35COO|C15H31COO|C6H5O|CH3O|C2H5O)(Na|K|Li|NH4)$/.exec(f);
    if (r2) return [[ch(r2[2], 1), 1], [ch(r2[1], -1), 1]];
    if (!r) continue; const c = r[1] || r[2] || r[3], n = +(r[4] || 1), x = +(r[5] || r[6] || 1); if (c === 'H' || a.length === 1 && r[6] === undefined && r[5] === undefined) continue; const q = AN[a] * x / n; if (q % 1 || q > 4) continue; if (c === 'Hg2' ? q !== 2 : CATS[c] && !CATS[c].includes(q)) continue; if (c === 'Hg' && n === 2) return [[ 'Hg2^2+', 1], [ch(a, -AN[a]), x]];
    if (!CATS[c]) return null; return [[ch(c, q), n], [ch(a, -AN[a]), x]];
  }
  if ((m = /^(K|Na|NH4)(Al|Cr|Fe)\(SO4\)2$/.exec(f))) return [[ch(m[1], 1), 1], [ch(m[2], 3), 1], ['SO4^2-', 2]];
  if ((m = /^\(NH4\)2Fe\(SO4\)2$/.exec(f))) return [['NH4^+', 2], ['Fe^2+', 1], ['SO4^2-', 2]];
  if ((m = /^(Na|K)2(HPO4|HPO3)$/.exec(f))) return [[ch(m[1], 1), 2], [ch(m[2], -2), 1]];
  return null;
}
const CAT = { Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, NH4: 1, Ag: 1, Mg: 2, Ca: 2, Sr: 2, Ba: 2, Zn: 2, Cd: 2, Pb: 2 };
const CATS = { Li: [1], Na: [1], K: [1], Rb: [1], Cs: [1], NH4: [1], N2H5: [1], PH4: [1], CH3NH3: [1], C6H5NH3: [1], Ag: [1], Tl: [1, 3], Cu: [2], Mg: [2], Ca: [2], Sr: [2], Ba: [2], Be: [2], Zn: [2], Cd: [2], Pb: [2], Sn: [2], Mn: [2], Fe: [2, 3], Co: [2], Ni: [2], Hg: [1, 2], Hg2: [2], Al: [3], Ga: [3], In: [3], Cr: [2, 3], Bi: [3], La: [3], Ce: [3, 4], Sc: [3], Y: [3], VO2: [1], VO: [2], UO2: [2], TiO: [2], BiO: [1], V: [2, 3], Ti: [3] };
// úplný a skrátený iónový zápis; H^+ sa píše ako H3O^+
function ionic(r) {
  if (![...r.L, ...r.R].some(x => x.st === 'aq')) return null;
  const exp = S => { const o = []; S.forEach(x => { const s = x.st === 'aq' ? split(x.f) : null; (s || [[x.f, 1]]).forEach(([f, n]) => { const st = s ? 'aq' : x.st, h = o.find(y => y.f === f && y.st === st); if (h) h.c += n * x.c; else o.push({ f, st, c: n * x.c }); }); }); return o; };
  let L = exp(r.L), R = exp(r.R); const ions = [...L, ...R].filter(x => x.f.includes('^')); if (!ions.length) return null;
  const hyd = (S, T) => { const h = S.find(x => x.f === 'H^+'); if (!h) return; h.f = 'H3O^+'; const w = T.find(x => x.f === 'H2O' && x.st !== 'g' && x.st !== 's'); if (w) w.c += h.c; else T.push({ f: 'H2O', st: 'l', c: h.c }); };
  hyd(L, R); hyd(R, L);
  const canc = (a, b, only) => { a = a.map(x => ({ ...x })); b = b.map(x => ({ ...x })); a.forEach(x => { const y = b.find(z => z.f === x.f && z.st === x.st); if (y && (!only || x.f === only)) { const n = Math.min(x.c, y.c); x.c -= n; y.c -= n; } }); return [a.filter(x => x.c), b.filter(x => x.c)]; };
  [L, R] = canc(L, R, 'H2O'); let [l, q] = canc(L, R); if (!l.length || !q.length) return null; const g = [...l, ...q].reduce((s, x) => Chem.gcd(s, x.c), 0); l.forEach(x => { x.c /= g; }); q.forEach(x => { x.c /= g; });
  check(l, q); check(L, R); const k = S => S.map(x => x.c + x.f).sort().join('+'); return { full: k(L) + '>' + k(R) === k(l) + '>' + k(q) ? null : [L, R], net: [l, q] };
}
function check(L, R) { const s = {}; [[L, 1], [R, -1]].forEach(([S, g]) => S.forEach(x => { const p = comp(x.f); for (const e in p.at) s[e] = (s[e] || 0) + g * p.at[e] * x.c; s.q = (s.q || 0) + g * p.q * x.c; })); if (Object.values(s).some(v => v)) throw new Error('ióny nesedia ' + JSON.stringify(s) + ' ' + L.map(x => x.c + x.f).join('+') + '>' + R.map(x => x.c + x.f).join('+')); }

/* ---------- tepelné údaje z pom-teplo.js (CRC, NBS 1982) ---------- */
const TS = fs.readFileSync(A + 'pom-teplo.js', 'utf8'), DT = {}; /const DT = '([^']+)'/.exec(TS)[1].split(';').forEach(x => { const [f, ...r] = x.split(' '), o = DT[f] = {}; for (let i = 0; i < r.length; i += 3) o[r[i]] = [+r[i + 1], +r[i + 2]]; });
const ELS = Object.fromEntries(/const ELS = '([^']+)'/.exec(TS)[1].split(';').map(x => { const [f, ...r] = x.split(' '), o = []; for (let i = 0; i < r.length; i += 2) o.push([r[i], +r[i + 1]]); return [f, o]; }));
function heat(r) { // ΔH v kJ, ΔS v J/K, ΔG v kJ pri 298,15 K, iba ak sú údaje pre všetky látky v danom skupenstve
  let h = 0, s = 0; for (const [S, g] of [[r.L, -1], [r.R, 1]]) for (const x of S) { let f = x.f === 'C' ? 'C' : x.f, d; if (!x.st) return null; const add = (d, n) => { h += g * n * x.c * d[0]; s += g * n * x.c * d[1]; }; d = DT[f] && DT[f][x.st]; if (d) { add(d, 1); continue; } const e = x.st === 'aq' && ELS[f]; if (e) { for (const [i, n] of e) add(i === 'H^+' ? [0, 0] : DT[i].aq, n); continue; } if (x.st === 'aq') { let sp; try { sp = split(f); } catch (z) {} if (sp && sp.every(([i]) => i === 'H^+' || DT[i] && DT[i].aq)) { sp.forEach(([i, n]) => add(i === 'H^+' ? [0, 0] : DT[i].aq, n)); continue; } } return null; }
  return { h: Math.round(h * 10) / 10, s: Math.round(s * 10) / 10, g: Math.round((h - 298.15 * s / 1000) * 10) / 10 };
}
module.exports = { comp, ORG, ABB, Chem, EL, info, inf, nm, cap, read, ionic, split, heat, byF, byId, DT };
