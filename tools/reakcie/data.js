// Zostaví zbierku reakcií pre stránku: koeficienty, skupenstvá, iónový zápis, oxidačné čísla, prenos elektrónov, teplo a zdroje.
// Každý krok sa kontroluje; pri chybe sa zostavenie zastaví. Použitie: require('./data.js')(adresár aplikacia) alebo node data.js (iba výpis).
const L = require('./lib.js'), fs = require('fs'), path = require('path'), { Chem } = L, F = Chem.F, IO = require('./iony.js'), OX = JSON.parse(fs.readFileSync(path.join(__dirname, '../../aplikacia/oxidacne.json'), 'utf8'));
const bad = []; const err = (...a) => bad.push(a.join(' '));
/* ---------- oxidačné čísla ---------- */
const FIXZ = { 'KFe[Fe(CN)6]': '1 3 2 2 -3', 'Zn(CH3COO)2': '2 -3 1 3 -2 -2', H2C2O4: '1 3 -2', NiC2O4: '2 3 -2', MnC2O4: '2 3 -2', SrC2O4: '2 3 -2' };
const fr = s => { const [a, b] = String(s).split('/'); return F(+a, +(b || 1)); }, S = o => o[1] === 1 ? String(o[0]) : o[0] + '/' + o[1], val = o => o[0] / o[1];
const bare = f => { const g = f.replace(/\{[^}]*\}/g, '').split('^')[0], m = /^\[(.+)\]n$/.exec(g); return (m ? m[1] : g).replace(/[=≡]/g, ''); };
// značky vo vzorci v poradí s počtom atómov
function syms(f) {
  const s = bare(f), out = []; let i = 0; const num = () => { const m = /^\d+/.exec(s.slice(i)); if (!m) return 1; i += m[0].length; return +m[0]; };
  const unit = (k0) => { const o = []; while (i < s.length && s[i] !== '·') { const c = s[i]; if ('([{'.includes(c)) { i++; const g = unit(); i++; const n = num(); g.forEach(x => { x.n *= n; }); o.push(...g); } else if (')]}'.includes(c)) return o; else { const m = /^[A-Z][a-z]?/.exec(s.slice(i)); if (!m) throw Error('značka ' + f + ' ' + s.slice(i)); i += m[0].length; const n = num(), x = { e: m[0], n }; o.push(x); out.push(x); } } return o; };
  let first = 1; while (i < s.length) { const n = first ? 1 : num(); first = 0; const g = unit(); g.forEach(x => { x.n *= n; }); if (s[i] === '·') i++; } return out;
}
const oxC = {}; // vzorec → {z: hodnoty nad značkami, m: {prvok: [[zlomok, počet]]}}
function oxOf(f) {
  if (oxC[f] !== undefined) return oxC[f]; if (L.ABB[f.replace(/\{[^}]*\}/g, '')] || f === 'e^-') return (oxC[f] = null);
  const p = L.comp(f), sy = syms(f), O = L.ORG[f], i = L.info(f), m = {}; let z = null; const put = (e, o, n) => { const a = m[e] = m[e] || [], h = a.find(x => x[0][0] === o[0] && x[0][1] === o[1]); if (h) h[1] += n; else a.push([o, n]); };
  if (Object.entries(p.at).some(([e, n]) => sy.filter(x => x.e === e).reduce((s, x) => s + x.n, 0) !== n)) err('počty značiek', f);
  if (O && O.z) { z = O.z; for (const e in O.m) O.m[e].forEach(([v, n]) => put(e, F(v), n)); }
  else {
    const c = i && i.id && L.byId[i.id], r = c && c[1] === f && (OX.m[i.id] || OX.s[i.id]);
    if (FIXZ[f] || r) {
      z = FIXZ[f] || r[0]; const v = z.split(' ');
      if (r && !FIXZ[f] && OX.s[i.id] && r[1]) r[1].split(';').forEach(q => { const [e, l] = q.split(':'); l.split(',').forEach(y => { const [a, n] = y.split('*'); put(e, fr(a), +n); }); });
      else if (r && !FIXZ[f] && r[1]) { const at = MOL[i.id]; r[1].split(' ').forEach((y, k) => put(at[k], fr(y), 1)); }
      sy.forEach((x, k) => { if (m[x.e] && !x.own) return; x.own = 1; if (v[k].includes(',')) err('viac hodnôt bez rozpisu', f, z); });
      const done = new Set(Object.keys(m)); sy.forEach((x, k) => { if (!done.has(x.e)) put(x.e, fr(v[k]), x.n); });
    } else {
      const x = Chem.ox(p), v = Array(sy.length); x.forEach(y => put(y.e, y.o, y.n));
      for (const e of Object.keys(p.at)) {
        const en = x.filter(y => y.e === e).map(y => ({ o: y.o, n: y.n })), ix = sy.map((y, k) => k).filter(k => sy[k].e === e);
        if (en.length === 1) ix.forEach(k => { v[k] = S(en[0].o); }); else if (ix.length === 1) v[ix[0]] = en.map(y => S(y.o)).join(',');
        else { const go = (k, left) => { if (k === ix.length) return left.every(y => !y.n) ? [] : null; for (let j = 0; j < left.length; j++) if (left[j].n >= sy[ix[k]].n) { const l2 = left.map((y, q) => q === j ? { ...y, n: y.n - sy[ix[k]].n } : y), r = go(k + 1, l2); if (r) return [S(left[j].o), ...r]; } return null; }; const r = go(0, en); if (!r) err('priradenie', f, e); else { ix.forEach((k, q) => { v[k] = r[q]; }); AMB.push(f + ' ' + v.join(' ')); } }
      }
      z = v.join(' ');
    }
  }
  const v = z.split(' '); if (v.length !== sy.length || v.some(y => !y || /undef/.test(y))) err('počet čísel', f, z);
  let q = F(0); for (const e in m) { if (m[e].reduce((s, y) => s + y[1], 0) !== p.at[e]) err('počet atómov', f, e, JSON.stringify(m[e]), p.at[e]); m[e].forEach(([o, n]) => { q = Chem.F(q[0] * o[1] + o[0] * n * q[1], q[1] * o[1]); }); } if (Object.keys(m).length !== Object.keys(p.at).length) err('chýba prvok', f);
  if (q[0] !== p.q || q[1] !== 1) err('súčet', f, z, JSON.stringify(m), 'náboj', p.q);
  if (!v.some(y => y.includes(','))) { let t = 0; sy.forEach((x, k) => { t += val(fr(v[k])) * x.n; }); if (Math.abs(t - p.q) > 1e-6) err('súčet nad značkami', f, z, t); }
  return (oxC[f] = { z, m });
}
const AMB = [], MOL = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname, '../../aplikacia/molecules.json'), 'utf8')).filter(x => x.a).map(x => [x.id, x.a.map(a => a[0])]));
// zmeny oxidačných čísel: [prvok, z, na, počet atómov, elektróny spolu (kladné = odovzdané), látky vľavo, látky vpravo]
function changes(r) {
  const col = X => { const m = {}; for (const x of X) { const o = oxOf(x.f); if (!o) return null; for (const e in o.m) o.m[e].forEach(([v, n]) => { const k = S(v), h = (m[e] = m[e] || {})[k] = m[e][k] || { o: v, n: 0, by: new Set() }; h.n += n * x.c; h.by.add(x.f); }); } return m; };
  const a = col(r.L), b = col(r.R); if (!a || !b) return null; const out = [];
  for (const e in a) {
    const A = Object.values(a[e]).map(x => ({ ...x })), B = Object.values(b[e] || {}).map(x => ({ ...x })); A.forEach(x => { const y = B.find(z => S(z.o) === S(x.o)); if (y) { const n = Math.min(x.n, y.n); x.n -= n; y.n -= n; } });
    const P = A.filter(x => x.n).sort((x, y) => val(x.o) - val(y.o)), Q = B.filter(x => x.n).sort((x, y) => val(x.o) - val(y.o)); let i = 0, j = 0; while (i < P.length && j < Q.length) { const n = Math.min(P[i].n, Q[j].n), d = (val(Q[j].o) - val(P[i].o)) * n; out.push({ e, a: S(P[i].o), b: S(Q[j].o), n, d: Math.round(d * 1e6) / 1e6, by: [...P[i].by], to: [...Q[j].by] }); P[i].n -= n; Q[j].n -= n; if (!P[i].n) i++; if (!Q[j].n) j++; }
  }
  const t = out.reduce((s, x) => s + x.d, 0); if (Math.abs(t) > 1e-5) err('elektróny nesedia', r.L.map(x => x.f).join('+'), t); return out;
}

/* ---------- zostavenie súborov pre stránku ---------- */
const FORMAL = new Set(['I2(s) + KI(aq) = K[I3](aq)', 'I2(s) + KI(aq) <=> KI3(aq)']); // oxidačné čísla sa menia iba zápisom, reakcia sa k redoxným neradí
const SRC = { ILC: ['International Letters of Chemistry, Physics and Astronomy 41 (2015) 88', 'https://doi.org/10.56431/p-je383z'], WHI: ['Whitten, Davis, Peck: General Chemistry'], STU: ['Šima a kol.: Anorganická chémia, STU Bratislava 2005'], CHA: ['Chambers, Holliday: Modern Inorganic Chemistry'], KLI: ['Klikorka, Hájek, Votinský: Obecná a anorganická chemie'], BRA: ['Brauer: Handbook of Preparative Inorganic Chemistry'], CLA: ['Clayden, Greeves, Warren: Organic Chemistry'], LEH: ['Nelson, Cox: Lehninger Principles of Biochemistry'], OC: ['OpenStax: Chemistry 2e', 'https://openstax.org/details/books/chemistry-2e'], OO: ['OpenStax: Organic Chemistry', 'https://openstax.org/details/books/organic-chemistry'], RC: ['Roberts, Caserio: Basic Principles of Organic Chemistry', 'https://chem.libretexts.org/Bookshelves/Organic_Chemistry/Basic_Principles_of_Organic_Chemistry_(Roberts_and_Caserio)'], HAR: ['Harvey: Modern Analytical Chemistry'], VSCHT: ['Učebné texty VŠCHT Praha'], MAN: ['Manahan: Environmental Chemistry'], CRC: ['CRC Handbook of Chemistry and Physics'], ECI: ['The Essential Chemical Industry, University of York', 'https://www.essentialchemicalindustry.org/'], RSC: ['Royal Society of Chemistry Education', 'https://edu.rsc.org/'], NIST: ['NIST Chemistry WebBook', 'https://webbook.nist.gov/chemistry/'], MAC: ['Chemistry: Foundations and Applications (Macmillan)'], ENC: ['Encyclopedia of Physical Science and Technology: Inorganic Chemistry'], MIT: ['MIT: Introduction to Solid State Chemistry'], LT: ['Chemistry LibreTexts', 'https://chem.libretexts.org/'], CG: ['Chemguide', 'https://www.chemguide.co.uk/'], EPA: ['US EPA: AP-42, 8.5.2 Triple Superphosphate', 'https://www.epa.gov/air-emissions-factors-and-quantification/ap-42-compilation-air-emissions-factors-stationary-sources'], OSTI: ['US Department of Energy, OSTI', 'https://www.osti.gov/'], PNNL: ['Pacific Northwest National Laboratory: PNNL-26726', 'https://www.pnnl.gov/main/publications/external/technical_reports/PNNL-26726.pdf'], US: ['US patent 5 969 189', 'https://patents.google.com/patent/US5969189A/en'], DAT: ['Výpočet ΔG z tabuliek CRC a NBS (1982)', 'https://srd.nist.gov/JPCRD/jpcrdS2Vol11.pdf'], SS: ['Stredoškolské učebnice chémie'] };
const SRCC = { VSCHT: 'Výukové texty VŠCHT Praha', DAT: 'Výpočet ΔG z tabulek CRC a NBS (1982)', SS: 'Středoškolské učebnice chemie' };
// dá pomôcka Vyčísliť rovnicu ten istý výsledok?
const tool = (x, r) => { const f = [r.L, r.R].map(S => S.map(y => y.f.replace(/\{[^}]*\}/g, ''))); if (f.flat().some(y => /[=≡]|\]n$/.test(y) || L.ABB[y])) return false; try { const b = Chem.balance(f.map(S => S.join(' + ')).join(' = ')); return b.added.length === 0 && b.moved.length === 0 && [b.L, b.R].every((S, i) => S.length === f[i].length && S.every((y, j) => y.c === [r.L, r.R][i][j].c)); } catch (e) { return false; } };
const nrm = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function build(out) {
  const T = require('./typy.js'), PD = require('./podmienky.js'), MAT = JSON.parse(fs.readFileSync(path.join(__dirname, 'zdroje-mat.json'), 'utf8')), A = [];
  fs.readdirSync(__dirname).filter(f => /^\d\d-/.test(f)).sort().forEach(f => require('./' + f)((e, k, n, w, o = {}) => A.push({ s: f.slice(0, 2), e, k: (k + ' ' + (o.k || '')).trim().split(/\s+/), n, w, o }), L));
  const MAN = require('./zdroje-rucne.js')(A.map(x => x.n[0])).out, sp = [], ix = {}, slugs = {}, R = [], W = { sk: [], cs: [] }, KO = T.G.flatMap(g => g[3]), used = new Set(), cnt = { ion: 0, red: 0, heat: 0 };
  const id = f => { if (ix[f] !== undefined) return ix[f]; const i = L.info(f), o = oxOf(f), c = i && i.id && !i.many ? i.id : ''; ix[f] = sp.length; sp.push([f, i && i.sk || '', i && i.cs || '', c, o ? o.z : '']); return ix[f]; };
  const ST = { s: 's', l: 'l', g: 'g', aq: 'a', sln: 'r' }, side = S => S.map(x => `${x.c === 1 && !x.n ? '' : x.c}${x.n ? 'n' : ''}.${id(x.f)}${ST[x.st] || ''}`).join(' '), pack = E => E.map(side).join('>');
  for (const x of A) {
    const r = L.read(x.e), o = x.o, neg = x.k.filter(k => k[0] === '-').map(k => k.slice(1)); let ks = x.k.filter(k => k[0] !== '-' && !neg.includes(k)), io = null; const m = IO[x.e] || o.ion;
    if (m) { const q = L.read(m); io = { full: null, net: [q.L, q.R] }; const y = o.noion || o.ion === 0 ? null : (() => { try { return L.ionic(r); } catch (e) { return null; } })(); if (y && y.full) io.full = y.full; } else if (!o.noion && o.ion !== 0) io = L.ionic(r);
    [...r.L, ...r.R].forEach(y => { const i = L.info(y.f); if (!i || i.many || !i.sk || !i.cs) err('názov látky', y.f, x.e); });
    const ch = o.noox ? [] : changes(r) || [], ano = +x.s < 10, formal = FORMAL.has(x.e) || /^(NCl3|Mg2Si)\b/.test(x.e) && /H2O|HCl/.test(x.e) || x.s === '06' && /^I2/.test(x.e);
    if (ano && ch.length && !formal && !ks.includes('red')) ks.push('red'); if (ks.includes('dis') && !ks.includes('red')) ks.push('red');
    if (ano && ch.length && !formal) { const dn = ch.filter(y => y.d < 0), up = ch.filter(y => y.d > 0); if (dn.some(a => up.some(b => b.e === a.e && b.a === a.a && a.by.some(q => b.by.includes(q)))) && !ks.includes('dis')) ks.push('dis'); if (!ks.includes('dis') && dn.some(a => up.some(b => b.e === a.e && b.b === a.b))) ks.push('spr'); }
    const red = ks.includes('red'), sub = ks.filter(k => T.S[k] && T.S[k][1]); ks = [...new Set(ks.map(k => T.S[k] ? T.S[k][0] : k))].sort((a, b) => KO.indexOf(a) - KO.indexOf(b)); ks.forEach(k => { if (!T.K[k]) err('druh', k, x.n[0]); used.add(k); });
    if (red && !ch.length && !o.noox) err('redoxná bez zmeny', x.n[0]);
    const h = o.noheat ? null : L.heat(r); let hk = 0; if (h && (h.h || h.s)) { const aq = [...r.L, ...r.R].some(y => y.st === 'aq'); hk = h.g < -1 ? 1 : ks.includes('elk') ? 4 : ['hv', 'hvt', 'vyb'].includes(o.c) ? 5 : h.g < 1 ? 6 : r.rev ? 2 : h.h > 0 && h.s > 0 && !aq ? 3 : 6; }
    let sc = [...new Set([...(MAT[x.e] || []), ...(MAN[x.n[0]] || [])])]; if (!sc.some(y => y !== 'SS') && h && h.g < 0) sc.push('DAT'); if (sc.some(y => y !== 'SS')) sc = sc.filter(y => y !== 'SS'); const SO = Object.keys(SRC); sc.forEach(y => { if (!SRC[y]) err('zdroj', y); }); sc.sort((a, b) => SO.indexOf(a) - SO.indexOf(b)); sc = sc.slice(0, 3); if (!sc.length) err('bez zdroja', x.n[0]);
    if (o.c && !PD[o.c]) err('podmienka', o.c); const sl = nrm(x.n[0]).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (slugs[sl]) err('adresa', sl); slugs[sl] = 1;
    const eq = pack([r.L, r.R]), io2 = io ? [io.full ? pack(io.full) : '', pack(io.net)] : ['', '']; if (io2[1] === eq) { io2[0] = io2[1] = ''; } if (io2[1]) cnt.ion++; if (red) cnt.red++; if (hk) cnt.heat++;
    // príznaky: 1 rovnováha, 2 oxidačné čísla sa menia iba formálne, 4 prenos elektrónov cez NAD alebo FAD, 8 rovnica sa nedá otvoriť v pomôcke Rovnice
    const nad = red && !ch.length && /NAD|FAD/.test(x.e), fl = (r.rev ? 1 : 0) + (ch.length && !red ? 2 : 0) + (nad ? 4 : 0) + (tool(x, r) ? 0 : 8), cs = red ? ch.map(y => [y.e, y.a, y.b, y.n, y.d, y.by.map(id).join('.')].join(',')).join(';') : '';
    R.push([sl, x.s, ks.join(' '), sub.join(' '), o.sec === 'org' ? 1 : 0, o.c || '', fl, eq, io2[0], io2[1], cs, hk ? [hk, h.h, h.s, h.g].join(',') : '', sc.join(' '), x.n[0], x.n[1], nrm(o.a || '').trim().replace(/\s+/g, ' ')]); W.sk.push(x.w[0]); W.cs.push(x.w[1]);
    if (/undefined|NaN/.test(JSON.stringify(R[R.length - 1]))) err('undefined', JSON.stringify(R[R.length - 1]));
  }
  KO.forEach(k => { if (!used.has(k)) err('prázdny druh', k); }); if (bad.length) throw Error('reakcie:\n' + bad.slice(0, 30).join('\n'));
  const usedC = new Set(R.map(x => x[5]).filter(Boolean)), usedS = new Set(R.flatMap(x => x[12].split(' '))), J = { sp, r: R, c: Object.fromEntries(Object.entries(PD).filter(([k]) => usedC.has(k))), g: T.G, k: T.K, u: Object.fromEntries(Object.entries(T.S).filter(([, v]) => v[1])), ch: T.CH, z: Object.fromEntries(Object.entries(SRC).filter(([k]) => usedS.has(k)).map(([k, v]) => [k, [v[0], SRCC[k] || v[0], v[1] || '']])) };
  if (out) { fs.writeFileSync(path.join(out, 'reakcie.json'), `{"sp":[\n${sp.map(x => JSON.stringify(x)).join(',\n')}\n],"r":[\n${R.map(x => JSON.stringify(x)).join(',\n')}\n],${['c', 'g', 'k', 'u', 'ch', 'z'].map(k => `"${k}":${JSON.stringify(J[k])}`).join(',\n')}}`); for (const l of ['sk', 'cs']) fs.writeFileSync(path.join(out, `reakcie-${l}.json`), '[\n' + W[l].map(x => JSON.stringify(x)).join(',\n') + '\n]'); }
  return { J, W, A, cnt };
}
module.exports = { build, L, bad, err, oxOf, changes, AMB, IO, syms, bare, S };
if (require.main === module && process.argv[2] === 'build') { const x = build(process.argv[3]); console.log(x.J.r.length, 'reakcií,', x.J.sp.length, 'látok', x.cnt); } else if (require.main === module) {
  const A = []; fs.readdirSync(__dirname).filter(f => /^\d\d-/.test(f)).sort().forEach(f => require('./' + f)((e, k, n, w, o = {}) => A.push({ s: f.slice(0, 2), e, k: (k + ' ' + (o.k || '')).trim().split(/\s+/), n, w, o }), L));
  const out = { a: [], b: [], c: [], d: [] };
  for (const x of A) { const ks = x.k.filter(k => k[0] !== '-' && !x.k.includes('-' + k)), r = L.read(x.e), c = x.o.noox ? [] : changes(r), red = ks.includes('red') || ks.includes('dis'); if (c && red && !c.length) out.a.push(x.s + ' ' + x.n[0] + ' | ' + x.e); if (c && !red && c.length) out[+x.s < 10 ? 'b' : 'c'].push(x.s + ' ' + x.n[0] + ' | ' + ks + ' | ' + c.map(y => `${y.e} ${y.a}→${y.b}×${y.n}`).join(', ')); if (!c) out.d.push(x.n[0]); }
  console.log('chyby', bad.length); bad.slice(0, 40).forEach(x => console.log(' ', x)); console.log('priradené', AMB.join(' | ')); for (const k of 'abcd') { console.log('==', k, out[k].length); (process.argv[2] ? out[k] : out[k].slice(0, 40)).forEach(x => console.log(x)); }
}
