// Chemické jadro pomôcok: čítanie vzorcov, molárna hmotnosť, oxidačné čísla, vyčíslenie rovníc. Bez závislostí, beží aj v node.
const Chem = (() => {
  const SUBD = '₀₁₂₃₄₅₆₇₈₉', SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹', esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  let EL = {}; // značka: údaje z prvky.json
  const init = list => { EL = {}; list.forEach(x => { EL[x.s] = x; }); EL.D = { s: 'D', z: 1, aw: '2.014', en: 2.2, c: 'non', om: [1], oo: [] }; };
  class Err extends Error { constructor(k, a) { super(k); this.k = k; this.a = a; } }
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  // zlomky [čitateľ, menovateľ]
  const F = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return [n / g, d / g]; }, add = (a, b) => F(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), mul = (a, b) => F(a[0] * b[0], a[1] * b[1]), div = (a, b) => F(a[0] * b[1], a[1] * b[0]), neg = a => [-a[0], a[1]];

  /* ---------- zápis ---------- */
  const plain = s => s.replace(/[₀-₉]/g, c => SUBD.indexOf(c)).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, m => '^' + [...m].map(c => c === '⁺' ? '+' : c === '⁻' ? '-' : SUPD.indexOf(c)).join('')).replace(/[−–—‐‑]/g, '-').replace(/\u00a0/g, ' ');
  // náboj na konci: MnO4-, SO42-, SO4 2-, SO4^2-, Fe3+, [Fe(CN)6]4-, Fe+++
  function splitCharge(s) {
    let m = /^(.*?)\s*\^\s*\{?(\d*)([+-])\}?$/.exec(s) || /^(.*?)\s*\^\s*\{?([+-])(\d*)\}?$/.exec(s); if (m) { const [d, g] = /[+-]/.test(m[2]) ? [m[3], m[2]] : [m[2], m[3]]; return [m[1], (+d || 1) * (g === '+' ? 1 : -1)]; }
    m = /^(.*?\S)\s+(\d*)([+-])$/.exec(s); if (m) return [m[1], (+m[2] || 1) * (m[3] === '+' ? 1 : -1)];
    m = /^(.*?)([+-]{2,})$/.exec(s); if (m && /^(\++|-+)$/.test(m[2])) return [m[1], m[2].length * (m[2][0] === '+' ? 1 : -1)];
    m = /^(.*?)(\d*)([+-])$/.exec(s); if (!m) return [s, 0]; const [, b, d, g] = m, sg = g === '+' ? 1 : -1; if (!d) return [b, sg];
    if (/[\])}]$/.test(b)) { if (/^\[.*\]$/.test(b)) return [b, +d * sg]; return d.length > 1 ? [b + d.slice(0, -1), +d.slice(-1) * sg] : [b + d, sg]; } // [..]4- je náboj, (..)2- je index
    if (d.length > 1) return [b + d.slice(0, -1), +d.slice(-1) * sg];
    if (/^[A-Z][a-z]?$/.test(b)) return b === 'I' && g === '-' && d === '3' ? ['I3', -1] : [b, +d * sg]; // jeden atóm: číslo je náboj, I3- je trijodid
    return [b + d, sg];
  }
  function parse(raw) {
    let s = plain(raw).replace(/\((aq|s|l|g)\)/g, '').trim(); if (/^e\s*(\^\s*-|-)$/.test(s)) return { f: 'e^-', at: {}, q: -1, e: true, seq: [] };
    let [b, q] = splitCharge(s); b = b.replace(/\s+/g, '').replace(/[*•∙⋅]/g, '·').replace(/\.(?=\d*[A-Z(\[])/g, '·'); if (!b) throw new Err('empty', raw);
    const at = {}, seq = []; let i = 0;
    const num = () => { const m = /^\d+/.exec(b.slice(i)); if (!m) return 1; i += m[0].length; if (!+m[0]) throw new Err('zero', b); return +m[0]; }, CL = { '(': ')', '[': ']', '{': '}' };
    const unit = end => { const o = []; while (i < b.length && b[i] !== '·') { const c = b[i]; if (CL[c]) { i++; const g = unit(CL[c]); if (b[i] !== CL[c]) throw new Err('paren', raw); i++; if (!g.length) throw new Err('paren', raw); o.push({ g, n: num(), b: c }); } else if (/[)\]}]/.test(c)) { if (c !== end) throw new Err('paren', raw); return o; } else { const m = /^[A-Z][a-z]?/.exec(b.slice(i)); if (!m) throw new Err('char', c); let e = m[0]; if (!EL[e]) { if (e.length > 1 && EL[e[0]] && !/[a-z]/.test(b[i + 1])) e = e[0]; else throw new Err('element', e); } i += e.length; o.push({ e, n: num() }); } } if (end) throw new Err('paren', raw); return o; };
    const cnt = (o, k) => o.forEach(x => x.g ? cnt(x.g, k * x.n) : (at[x.e] = (at[x.e] || 0) + x.n * k));
    const parts = []; for (;;) { const n = parts.length ? num() : 1, o = unit(); if (!o.length) throw new Err('char', '·'); parts.push([n, o]); cnt(o, n); if (b[i] === '·') i++; else break; } if (i < b.length) throw new Err('char', b[i]);
    return { f: b + (q ? '^' + (Math.abs(q) > 1 ? Math.abs(q) : '') + (q > 0 ? '+' : '-') : ''), at, q, parts };
  }
  const html = f => { if (f === 'e^-') return 'e<sup>−</sup>'; const [a, q] = f.split('^'); return esc(a).replace(/([A-Za-z)\]}])(\d+)/g, '$1<sub>$2</sub>').replace(/·/g, ' · ').replace(/&#(\d+)<sub>/g, '&#$1') + (q ? `<sup>${esc(q).replace('-', '−')}</sup>` : ''); };
  const mass = p => p.e ? 0 : Object.keys(p.at).reduce((s, e) => s + p.at[e] * +(EL[e].aw || EL[e].mn), 0);
  const ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'], rom = o => o[1] === 1 ? (o[0] ? (o[0] > 0 ? '+' : '−') + ROM[Math.abs(o[0])] : '0') : (o[0] > 0 ? '+' : '−') + Math.abs(o[0]) + '/' + o[1];

  /* ---------- oxidačné čísla ---------- */
  const ALK = ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'], AE = ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'], HAL = ['Cl', 'Br', 'I', 'At'];
  // skupiny so známym nábojom, aby sa dali rozlíšiť dva rôzne neznáme prvky alebo dva stavy toho istého prvku
  const GR = { NH4: 1, N2H5: 1, NO3: -1, NO2: -1, SO4: -2, SO3: -2, HSO4: -1, HSO3: -1, S2O3: -2, S2O8: -2, S4O6: -2, PO4: -3, HPO4: -2, H2PO4: -1, P2O7: -4, HPO3: -2, H2PO3: -1, H2PO2: -1, PO3: -1, CO3: -2, HCO3: -1, C2O4: -2, CH3COO: -1, C2H3O2: -1, HCOO: -1, ClO: -1, OCl: -1, ClO2: -1, ClO3: -1, ClO4: -1, BrO: -1, BrO3: -1, BrO4: -1, IO3: -1, IO4: -1, CrO4: -2, Cr2O7: -2, AsO4: -3, AsO3: -3, SbO4: -3, SiO3: -2, SiO4: -4, BO3: -3, BO2: -1, B4O7: -2, BF4: -1, PF6: -1, MoO4: -2, WO4: -2, VO4: -3, VO3: -1, SeO3: -2, SeO4: -2, TeO3: -2, TeO4: -2, CN: -1, SCN: -1, NCS: -1, OCN: -1, N3: -1, NH3: 0, CO: 0, H2O: 0, NH2: -1,
    ONO: -1, ONO2: -1, N2: 0, NO: 0, O2: -2, PF3: 0, PH3: 0, C2H4: 0, C6H6: 0, C5H5: -1, C8H8: -2, C5H7O2: -1, C5H5N: 0, C2H8N2: 0, C10H8N2: 0, C12H8N2: 0, 'P(C6H5)3': 0, OCH3: -1, OC2H5: -1 }; // ligandy v zátvorkách; NO je v názvosloví neutrálny ligand, (O2) peroxido
  const LIG = ['ONO', 'ONO2', 'N2', 'NO', 'O2', 'PF3', 'PH3', 'C2H4', 'C6H6', 'C5H5', 'C8H8', 'C5H7O2', 'C5H5N', 'C2H8N2', 'C10H8N2', 'C12H8N2', 'OCH3', 'OC2H5'], ORG = ['CH3', 'C2H5', 'C6H5', 'C4H9', 'C3H7']; // LIG platí iba v zátvorke
  const INNER = { CN: { C: 2, N: -3 }, SCN: { S: -2, C: 4, N: -3 }, NCS: { S: -2, C: 4, N: -3 }, OCN: { O: -2, C: 4, N: -3 } };
  const FIX = { FeS2: { Fe: 2, S: -1 }, MnS2: { Mn: 2, S: -1 }, CoS2: { Co: 2, S: -1 }, NiS2: { Ni: 2, S: -1 }, CuFeS2: { Cu: 1, Fe: 3, S: -2 }, FeAsS: { Fe: 3, As: -1, S: -2 }, FeCr2O4: { Fe: 2, Cr: 3, O: -2 }, FeTiO3: { Fe: 2, Ti: 4, O: -2 }, NiAs: { Ni: 3, As: -3 }, NCl3: { N: 3, Cl: -1 }, CoAsS: { Co: 3, As: -1, S: -2 }, HSO3F: { H: 1, S: 6, O: -2, F: -1 }, Cu2C2: { Cu: 1, C: -1 }, CuN3: { Cu: 1, N: [-1, 3] }, TlN3: { Tl: 1, N: [-1, 3] }, TlI3: { Tl: 1, I: [-1, 3] } };
  const metal = e => !['non', 'hal', 'ng', 'semi'].includes(EL[e].c) || e === 'D' && false, key = o => o.map(x => x.g ? '(' + key(x.g) + ')' + (x.n > 1 ? x.n : '') : x.e + (x.n > 1 ? x.n : '')).join('');
  const LOW = { H: -1, D: -1, F: -1, Cl: -1, Br: -1, I: -1, At: -1, O: -2, S: -2, Se: -2, Te: -2, N: -3, P: -3, As: -3, Sb: -3, Bi: -3, B: -3 };
  const maxOx = e => Math.max(...EL[e].om, ...EL[e].oo);
  // látky, pri ktorých sa oxidačné čísla nedajú určiť zo súhrnného vzorca: hodnoty zo štruktúry (IUPAC 2016)
  const STR = { 'ClCN': 'Cl -1 C 4 N -3', 'P4S3': 'P 1*3,3*1 S -2', 'P4S7': 'S -2 P 2*2,5*2', 'S4N2': 'S 2/3*3,4*1 N -3', 'Cl2O6': 'O -2 Cl 5*1,7*1', 'NOBr': 'Br -1 N 3 O -2', 'SiH2Cl2': 'Si 4 Cl -1 H -1', 'SiHCl3': 'Si 4 Cl -1 H -1', 'HCNO': 'C 2 N -1 O -2 H 1', 'HOONO': 'O -2*1,-1*2 N 3 H 1', 'HSO3Cl': 'O -2 S 6 Cl -1 H 1', 'HSO3NH2': 'N -3 S 6 O -2 H 1', 'CNO^-': 'C 2 N -1 O -2', 'OCN^-': 'O -2 C 4 N -3', 'SCN^-': 'S -2 C 4 N -3', 'SeCN^-': 'Se -2 C 4 N -3', 'C6H5N2^+': 'N 0 C -2/3 H 1', 'C6H5NO': 'O -2 N 1 C -2/3 H 1', 'C6H4(OH)NO2': 'O -2 C -1/3 N 3 H 1', 'C6H4(NH2)NO2': 'N -3*1,3*1 C -1/3 O -2 H 1', 'C6H6N4O4': 'N -2*2,3*2 C 0 O -2 H 1', 'C6H5NHOH': 'O -2 N -1 C -2/3 H 1', 'C6H5NHNH2': 'N -2 C -2/3 H 1', 'C6H5CN': 'N -3 C -2/7 H 1', 'C7H7NO2': 'C -6/7 N 3 O -2 H 1', 'C12H10N2': 'C -2/3 N -1 H 1', 'B3N3H6': 'B 3 N -3 H -1*3,1*3', 'CH2N4': 'C 2 N -1 H 1', 'C2H2N4': 'C 2 N -3/2 H 1', 'C3H6N6O6': 'O -2 N 1 C 0 H 1', 'C4H4Te': 'C -3/2 Te 2 H 1', 'C5H5P': 'C -8/5 P 3 H 1', 'C8H11NO3': 'C -1/4 N -3 O -2 H 1', 'C9H9N3O2S2': 'N -3 C 2/9 S -2*1,4*1 O -2 H 1', 'C17H19NO3': 'C -10/17 N -3 O -2 H 1', 'C17H23NO3': 'C -14/17 N -3 O -2 H 1', 'C18H21NO3': 'C -2/3 O -2 N -3 H 1', 'CCl3NO2': 'Cl -1 C 4 N 3 O -2', 'CH3CO3H': 'C 0 O -2*1,-1*2 H 1', '(CH3O)2SO2': 'C -2 O -2 S 6 H 1', 'CH2CHCOOH': 'C 0 O -2 H 1', 'C3H5N3O9': 'O -2 N 5 C -2/3 H 1', 'CH3CHCHCOOH': 'C -1/2 O -2 H 1', '(CH3)2CHCOOH': 'C -1 O -2 H 1', '(CH3)3COOH': 'C -2 O -1 H 1', 'C6H7NO3S': 'N -3 C -1/3 S 4 O -2 H 1', 'C7H6O6S': 'O -2 C 2/7 S 4 H 1', 'C7H8O3S': 'C -6/7 S 4 O -2 H 1', 'CH2N2': 'C 0 N -1 H 1', 'NH2CN': 'N -3 C 4 H 1', 'CH3NO2': 'C -2 N 3 O -2 H 1', 'CH5N3O': 'N -3*1,-2*2 C 4 O -2 H 1', 'CH3NHNH2': 'C -2 N -2 H 1', '(CN)2': 'N -3 C 3', 'CH3CN': 'C 0 N -3 H 1', '(CH3)2SO': 'C -2 S 0 O -2 H 1', 'CH3NNCH3': 'C -2 N -1 H 1', 'CH3SSCH3': 'C -2 S -1 H 1', '(CH3)2NNO': 'C -2 N 0 O -2 H 1', '(CH3)2SO2': 'C -2 S 2 O -2 H 1', 'C2H7NO3S': 'N -3 C -1 S 4 O -2 H 1', '(CH3)2NNH2': 'C -2 N -2 H 1', 'CH2(CN)2': 'N -3 C 4/3 H 1', 'CH2CHCN': 'C 0 N -3 H 1', 'C2H5CN': 'C -2/3 N -3 H 1', '(CH3)2CNOH': 'C -4/3 N -1 O -2 H 1', 'C3H7NO3': 'N -3 C 2/3 O -2 H 1', 'C4H9NO3': 'C 0 O -2 N -3 H 1', 'C5H9NO3': 'O -2 C 0 N -3 H 1', 'NC(CH2)4CN': 'N -3 C -1/3 H 1', 'C6H8N2O2S': 'N -3 C -1/3 S 4 O -2 H 1', 'C6H12N2O4S2': 'N -3 C 2/3 S -1 O -2 H 1', 'C7H5NO3': 'O -2 C -2/7 N 3 H 1', 'C6H5CH2CN': 'N -3 C -1/2 H 1', 'C9H11NO3': 'N -3 C -2/9 O -2 H 1', 'C9H13NO3': 'C -4/9 N -3 O -2 H 1', 'C6H5NO2': 'C -2/3 H 1 N 3 O -2' };
  // vráti [{e, n, o: zlomok}], pre jeden prvok môže byť viac záznamov (NH4NO3: N −III a +V)
  function ox(p) {
    if (p.e) return []; const f = p.f.split('^')[0]; if (STR[p.f]) { const w = STR[p.f].split(' '), r = []; for (let i = 0; i < w.length; i += 2) w[i + 1].split(',').forEach(x => { const [v, n] = x.split('*'), [a, b] = v.split('/'); r.push({ e: w[i], n: n ? +n : p.at[w[i]], o: F(+a, +(b || 1)) }); }); return r; } if (FIX[f] && !p.q) return Object.keys(FIX[f]).map(e => ({ e, n: p.at[e], o: Array.isArray(FIX[f][e]) ? FIX[f][e] : F(FIX[f][e]) }));
    if (f === 'Fe4[Fe(CN)6]3') return [{ e: 'Fe', n: 4, o: F(3) }, { e: 'Fe', n: 3, o: F(2) }, { e: 'C', n: 18, o: F(2) }, { e: 'N', n: 18, o: F(-3) }];
    const out = [], put = (e, n, o) => { const h = out.find(x => x.e === e && x.o[0] === o[0] && x.o[1] === o[1]); if (h) h.n += n; else out.push({ e, n, o }); };
    let q = p.q; const rest = {};
    const walk = (o, k, br) => { // známe skupiny von, zvyšok do rest; vráti náboj, ktorý zostáva zvyšku
      for (let i = 0; i < o.length; i++) {
        const x = o[i]; if (x.g) { const kk = key(x.g), pa = o.find(y => y.e); if (ORG.includes(kk) && pa && (metal(pa.e) || ['B', 'Si', 'Ge', 'P', 'As', 'Sb', 'Te'].includes(pa.e)) && !o.some(y => ['C', 'N', 'S'].includes(y.e))) { group(x.g, -1, k * x.n); continue; } if (GR[kk] !== undefined && o.length + (p.parts.length > 1) + (p.parts[0][1].length > 1) > 1 || x.g.length > 1 && GR[kk] !== undefined) { group(x.g, GR[kk], k * x.n); } else walk(x.g, k * x.n, x.b === '['); continue; }
        let hit = 0; for (let j = Math.min(o.length, i + 4); j > i + 1 && !hit; j--) { const sl = o.slice(i, j); if (sl.some(y => y.g)) continue; const kk = key(sl); if (GR[kk] !== undefined && !LIG.includes(kk) && (o.length > sl.length || p.parts.length > 1 || o !== p.parts[0][1])) { if (['CO', 'H2O', 'NH3', 'NO2', 'NO3', 'NH2', 'PO3', 'BO2', 'ClO', 'OCl', 'HSO4', 'HSO3'].includes(kk) && !['NO3'].includes(kk) || i === 0 && kk !== 'NH4' && kk !== 'N2H5') continue; group(sl, GR[kk], k); i = j - 1; hit = 1; } }
        if (!hit && (x.e === 'H' || x.e === 'D') && br && o[0].e && metal(o[0].e)) { q += x.n * k; put(x.e, x.n * k, F(-1)); hit = 1; } // hydrido ligand
        if (!hit) rest[x.e] = (rest[x.e] || 0) + x.n * k;
      }
    };
    const all = Object.keys(p.at).filter(e => e !== 'H' && e !== 'D'), hyd = all.length > 0 && all.every(e => metal(e) || ['B', 'Si', 'Ge'].includes(e)); // hydrid: vodík je elektronegatívnejší ako všetko ostatné
    const group = (g, c, k) => { q -= c * k; const at = {}, cnt = (o, m) => o.forEach(x => x.g ? cnt(x.g, m * x.n) : (at[x.e] = (at[x.e] || 0) + x.n * m)); cnt(g, 1); const I = INNER[key(g)]; if (I) for (const e in I) put(e, at[e] * k, F(I[e])); else solve(at, c, hyd).forEach(r => put(r.e, r.n * k, r.o)); };
    p.parts.forEach(([n, o]) => walk(o, n)); if (Object.keys(rest).length) solve(rest, q, hyd).forEach(r => put(r.e, r.n, r.o));
    // výsledok mimo možných oxidačných čísel znamená, že formálne pravidlá sa na látku nehodia (boridy, silicidy, vsunuté karbidy, suboxidy)
    const soft = all.some(e => ['C', 'Si', 'B', 'N', 'P'].includes(e)) && all.length === 2; if (out.some(x => { const v = x.o[0] / x.o[1]; return v > Math.max(0, maxOx(x.e)) || v < (LOW[x.e] || -4) || soft && !p.q && metal(x.e) && x.o[1] > 1; })) throw new Err('ox', all.join('')); return out;
  }
  function solve(at, q, hyd) {
    const es = Object.keys(at), res = {}, done = (e, o) => { res[e] = Array.isArray(o) ? o : F(o); }, left = () => es.filter(e => !res[e]), sum = () => es.reduce((s, e) => res[e] ? add(s, mul(res[e], F(at[e]))) : s, F(0)), H = es.find(e => e === 'H' || e === 'D'), has = e => at[e] > 0;
    if (es.length === 1) return [{ e: es[0], n: at[es[0]], o: F(q, at[es[0]]) }];
    if (has('F')) done('F', -1); es.forEach(e => { if (ALK.includes(e)) done(e, 1); else if (AE.includes(e)) done(e, 2); });
    if (H) done(H, hyd ? -1 : 1);
    if (has('O') && !res.O) { const o = es.filter(e => e !== 'O' && !res[e]); if (o.length) done('O', -2); }
    if (left().length > 1) for (const [e, o] of [['Al', 3], ['Sc', 3], ['Y', 3], ['La', 3], ['Ga', 3], ['In', HAL.concat('F').some(h => at[h] === at.In) && es.length === 2 ? 1 : 3], ['Zn', 2], ['Cd', 2], ['Ag', 1]]) if (has(e) && left().length > 1) done(e, o);
    if (left().length > 1) { const nx = es.filter(e => HAL.includes(e)).sort((a, b) => EL[b].en - EL[a].en), n = has('N') && nx.some(e => e !== 'Cl') && left().length === 2; if (n) done('N', -3); else for (const e of nx) if (left().length > 1) done(e, -1); }
    for (const [e, o] of [['N', -3], ['S', -2], ['Se', -2], ['C', -4], ['P', -3], ['As', -3], ['Te', -2], ['Sb', -3], ['B', -3], ['Si', -4]]) if (has(e) && !res[e] && !(has('O') && ['C', 'P', 'As', 'Sb', 'B', 'Si'].includes(e)) && left().length > 1 && left().every(x => x === e || EL[x].en <= EL[e].en)) done(e, o);
    const u = left();
    if (u.length === 1) { const e = u[0], o = div(add(F(q), neg(sum())), F(at[e])); if (has('O') && res.O && res.O[0] === -2 && e !== 'O' && o[0] / o[1] > maxOx(e)) { const m = maxOx(e), k = Math.round((o[0] / o[1] - m) * at[e]); if (k <= at.O) { res[e] = F(m); const r = es.filter(x => x !== 'O').map(x => ({ e: x, n: at[x], o: res[x] })); r.push({ e: 'O', n: k, o: F(-1) }); if (at.O > k) r.push({ e: 'O', n: at.O - k, o: F(-2) }); return r; } } res[e] = o; } // peroxoskupina
    else if (u.length > 1) { // dva kovy: prvá dvojica bežných oxidačných čísel, ktorá dá správny náboj
      const need = add(F(q), neg(sum())), T = l => { const c = u.map(e => l === 0 ? EL[e].om : EL[e].om.concat(EL[e].oo)); let r = null; const go = (i, s, a) => { if (r) return; if (i === u.length) { if (s * need[1] === need[0]) r = a; return; } c[i].forEach(o => go(i + 1, s + o * at[u[i]], a.concat(o))); }; go(0, 0, []); return r; }, oxs = e => EL[e].om.concat(EL[e].oo), sp = at.O === 4 && !q && u.length === 2 && es.length === 3 && u.find(e => at[e] === 1), sq = sp && u.find(e => at[e] === 2), r = sq && oxs(sp).includes(2) && oxs(sq).includes(3) ? u.map(e => e === sp ? 2 : 3) : T(0) || T(1); if (!r) throw new Err('ox', es.join('')); u.forEach((e, i) => done(e, r[i])); }
    else { const s = sum(); if (s[0] !== q * s[1]) throw new Err('ox', es.join('')); }
    return es.map(e => ({ e, n: at[e], o: res[e] }));
  }

  /* ---------- rovnice ---------- */
  function split(raw) {
    let s = plain(raw).replace(/\((aq|s|l|g)\)/g, ' ').replace(/[↑↓]/g, ' ').trim(); const m = /\s*(<?-{1,2}>|<=>|=+>?|[→⟶⟷↔⇌⇄⟹⇒]|>)\s*/.exec(s); if (!m) throw new Err('arrow');
    const side = x => { const o = []; let cur = ''; x = x.trim(); for (let i = 0; i < x.length; i++) { const c = x[i]; if (c !== '+') { cur += c; continue; } const nx = x.slice(i + 1).trim()[0], glued = i > 0 && x[i - 1] !== ' ', caret = /\^\s*\{?\d*$/.test(cur); if (!cur.trim()) throw new Err('plus'); if (caret || nx === undefined || glued && nx === '+') cur += c; else if (/\d$/.test(cur.trim()) && !glued && nx === '+') cur += c; else { o.push(cur.trim()); cur = ''; } } if (!cur.trim()) throw new Err(o.length ? 'plus' : 'side'); o.push(cur.trim()); return o; };
    const item = x => { const c = /^(\d+(?:[.,/]\d+)?)\s*(?=[A-Z([{e])/.exec(x); return { c: c ? c[1] : null, p: parse(c ? x.slice(c[0].length) : x) }; };
    return { L: side(s.slice(0, m.index)).map(item), R: side(s.slice(m.index + m[0].length)).map(item) };
  }
  function nullspace(L, R) {
    const sp = L.concat(R), es = [...new Set(sp.flatMap(p => Object.keys(p.at)))], M = es.map(e => sp.map((p, j) => F((p.at[e] || 0) * (j < L.length ? 1 : -1)))); if (sp.some(p => p.q)) M.push(sp.map((p, j) => F(p.q * (j < L.length ? 1 : -1))));
    return reduce(M, sp.length);
  }
  function reduce(M, n) {
    let r = 0; const piv = []; for (let c = 0; c < n && r < M.length; c++) { let k = r; while (k < M.length && !M[k][c][0]) k++; if (k === M.length) continue; [M[r], M[k]] = [M[k], M[r]]; const d = M[r][c]; M[r] = M[r].map(x => div(x, d)); for (let i = 0; i < M.length; i++) if (i !== r && M[i][c][0]) { const f = M[i][c]; M[i] = M[i].map((x, j) => add(x, neg(mul(f, M[r][j])))); } piv.push(c); r++; }
    const free = [...Array(n).keys()].filter(c => !piv.includes(c)); return free.map(fc => { const v = Array(n).fill(null).map(() => F(0)); v[fc] = F(1); piv.forEach((c, i) => { v[c] = neg(M[i][fc]); }); return ints(v); });
  }
  const ints = v => { const l = v.reduce((a, x) => a / gcd(a, x[1]) * x[1], 1); let w = v.map(x => x[0] * l / x[1]); const g = w.reduce((a, x) => gcd(a, x), 0) || 1; w = w.map(x => x / g); if (w.filter(x => x < 0).length > w.filter(x => x > 0).length) w = w.map(x => -x); return w.map(x => x || 0); };
  const eq = (L, R, c) => ({ L: L.map((p, i) => ({ p, c: c[i] })), R: R.map((p, i) => ({ p, c: c[L.length + i] })) });
  const same = (p, f) => p.f === f;
  // vyčíslenie; env: a kyslé, b zásadité; h: 'H3O^+' alebo 'H^+'
  function balance(raw, env, hyd) {
    const s = typeof raw === 'string' ? split(raw) : raw; let L = s.L.map(x => x.p), R = s.R.map(x => x.p); const all = L.concat(R), ion = all.some(p => p.q), H = parse(all.some(p => same(p, 'H^+')) ? 'H^+' : hyd || 'H3O^+'), W = parse('H2O'), OH = parse('OH^-'), EE = parse('e^-');
    [L, R].forEach(S => S.forEach((p, i) => { if (S.findIndex(x => x.f === p.f) < i) throw new Err('twice', p.f); }));
    const eL = new Set(L.flatMap(p => Object.keys(p.at))), eR = new Set(R.flatMap(p => Object.keys(p.at))), miss = [...new Set([...eL, ...eR])].filter(e => !(eL.has(e) && eR.has(e)));
    const hard = miss.filter(e => e !== 'H' && e !== 'O'); if (hard.length) throw new Err(hard.length > 1 ? 'onlys' : 'only', hard.join(', '));
    const good = (A, B, add0) => { const N = nullspace(A, B); if (N.length !== 1) return null; let v = N[0], a = A.slice(), b = B.slice(); const mv = []; if (v.some(x => !x)) { const zero = a.concat(b).filter((p, i) => !v[i]); if (zero.some(p => !add0.includes(p))) return null; const w = a.concat(b).map((p, i) => [p, v[i], i < a.length]).filter(x => x[1]); a = w.filter(x => x[2]).map(x => x[0]); b = w.filter(x => !x[2]).map(x => x[0]); v = w.filter(x => x[2]).concat(w.filter(x => !x[2])).map(x => x[1]); } // pridaná látka, ktorá nie je potrebná
      const it = a.map((p, i) => [p, v[i], 0]).concat(b.map((p, i) => [p, v[a.length + i], 1])); if (it.some(x => x[1] < 0 && !(add0.includes(x[0]) || [W.f, H.f, OH.f, EE.f].includes(x[0].f)))) return null; it.forEach(x => { if (x[1] < 0) { x[1] = -x[1]; x[2] = 1 - x[2]; if (!add0.includes(x[0])) mv.push(x[0].f); } });
      const l = it.filter(x => !x[2]), r = it.filter(x => x[2]); if (!l.length || !r.length) return null; return { ...eq(l.map(x => x[0]), r.map(x => x[0]), l.concat(r).map(x => x[1])), added: it.filter(x => add0.includes(x[0])).map(x => x[0].f), moved: mv }; };
    const N0 = nullspace(L, R), out = r => { r.env = r.env || null; return r; };
    if (N0.length === 1) { const r = good(L, R, []); if (r) return out(r); if (N0[0].some(x => !x)) throw new Err('zero0', all[N0[0].findIndex(x => !x)].f); throw new Err('side2', all[N0[0].findIndex(x => x < 0)].f); }
    if (N0.length > 1) { // peroxid vodíka ako redukčné činidlo: všetok uvoľnený O2 pochádza z neho
      const i = L.findIndex(p => same(p, 'H2O2')), j = R.findIndex(p => same(p, 'O2')); if (i >= 0 && j >= 0 && N0.length === 2) { const [a, b] = N0, k = L.length + j, x = a[i] - a[k], y = b[i] - b[k], v = ints(a.map((z, m) => F(z * y - b[m] * x))); if (v.every(z => z > 0)) return out({ ...eq(L, R, v), added: [], moved: [], perox: true }); }
      throw new Err('many'); }
    const no = f => !all.some(p => same(p, f)), sets = []; if (no(W.f)) sets.push([[W], null]);
    if (ion) { const ac = [H, W].filter(p => no(p.f)), ba = [OH, W].filter(p => no(p.f)), basic = all.some(p => same(p, OH.f)), acid = !no(H.f) || all.some(p => /^H(Cl|Br|I|NO3|2SO4|ClO4)$/.test(p.f)); const fs = all.map(p => p.f), AH = /^(Cr2O7\^2-|HSO[34]\^-|H2S|H2SO3|HNO2|H3PO4|H3AsO[34]|CH3COOH)$/, BH = /^(CrO4\^2-|MnO4\^2-|FeO4\^2-|CO3\^2-|S\^2-|CN\^-|ClO\^-|BrO\^-|PO4\^3-|AsO[34]\^3-|SiO3\^2-|SO3\^2-|NH3|HO2\^-|CrO2\^-|AlO2\^-|.*\(OH\)\d*\]?(\^\d*-)?)$/; if (!env) env = !fs.some(f => AH.test(f)) && fs.some(f => BH.test(f)) ? 'b' : 'a'; const A = [ac, 'a'], B = [ba, 'b']; sets.push(...(env === 'b' && !acid ? [B, A] : env === 'a' && !basic ? [A, B] : basic ? [B] : acid ? [A] : [A, B])); if (no(EE.f)) { const eA = [[EE], null], half = [[EE, H, W], 'a', 1], halfB = [[EE, OH, W], 'b', 1]; sets.push(eA, ...(env === 'b' ? [halfB, half] : [half, halfB])); } }
    for (const [ad, en] of sets) { if (!ad.length) continue; const r = good(L, R.concat(ad), ad); if (r) { r.env = r.added.some(f => f === H.f || f === OH.f) ? en : null; r.canEnv = !!r.env && no(H.f) && no(OH.f) && !all.some(p => /^H(Cl|Br|I|NO3|2SO4|ClO4)$/.test(p.f)); return out(r); } }
    throw new Err(miss.length ? miss.length > 1 ? 'onlys' : 'only' : 'none', miss.join(', '));
  }
  // zmeny oxidačných čísel vo vyčíslenej rovnici
  function redox(r) {
    const col = S => { const m = {}; S.forEach(({ p, c }) => ox(p).forEach(x => { const k = x.o.join('/'); const o = (m[x.e] = m[x.e] || {})[k] = (m[x.e][k] || { o: x.o, n: 0, by: [] }); o.n += x.n * c; o.by.push(p.f); })); return m; }, l = col(r.L), g = col(r.R), ch = [];
    Object.keys(l).forEach(e => { const a = Object.values(l[e]).map(x => ({ ...x })), b = Object.values(g[e] || {}).map(x => ({ ...x })); a.forEach(x => { const y = b.find(z => z.o[0] === x.o[0] && z.o[1] === x.o[1]); if (y) { const n = Math.min(x.n, y.n); x.n -= n; y.n -= n; x.keep = n; } });
      const A = a.filter(x => x.n).sort((x, y) => x.o[0] / x.o[1] - y.o[0] / y.o[1]), B = b.filter(x => x.n).sort((x, y) => x.o[0] / x.o[1] - y.o[0] / y.o[1]); let i = 0, j = 0; while (i < A.length && j < B.length) { const n = Math.min(A[i].n, B[j].n), d = add(B[j].o, neg(A[i].o)); ch.push({ e, from: A[i].o, to: B[j].o, n, d, tot: d[0] * n / d[1], by: A[i].by, into: B[j].by, keep: A[i].keep || 0 }); A[i].n -= n; B[j].n -= n; if (!A[i].n) i++; if (!B[j].n) j++; } });
    const free = (r.L.find(x => x.p.e) || {}).c || 0, freeR = (r.R.find(x => x.p.e) || {}).c || 0, red = ch.filter(x => x.tot < 0), oxi = ch.filter(x => x.tot > 0), sm = a => Math.round(a.reduce((s, x) => s + Math.abs(x.tot), 0) * 1e6) / 1e6; return { red, oxi, eRed: sm(red), eOx: sm(oxi), free, freeR, ok: Math.abs(sm(red) + freeR - sm(oxi) - free) < 1e-6 };
  }
  const str = r => [r.L, r.R].map(S => S.map(x => (x.c > 1 ? x.c + ' ' : '') + x.p.f).join(' + ')).join(' -> ');
  return { init, parse, html, mass, ox, rom, split, balance, redox, str, plain, Err, F, gcd, esc, get EL() { return EL; } };
})();
if (typeof module !== 'undefined') module.exports = Chem;
