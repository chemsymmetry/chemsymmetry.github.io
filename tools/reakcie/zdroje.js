// porovnanie reakcií so zápismi z materiálov (all.json): node zdroje.js all.json [výpis 01 02…]
const L = require('./lib.js'), fs = require('fs'), A = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const NO = { AI: 1 }, EQV = { S8: 'S', P4: 'P', O10P4: 'O5P2', O6P4: 'O3P2', As4O6: 'As2O3', O6Sb4: 'O3Sb2', 'H3O%+1': 'H%+1', Cl6Fe2: 'Cl3Fe', Al2Cl6: 'AlCl3', Al2Br6: 'AlBr3', 'H4NO': 'H3N', H5NO: 'H3N', H2O3S: 'O2S', CH2O3: 'CO2', Se8: 'Se', As4: 'As', 'AlH4O4%-1': 'AlO2%-1', 'O4Zn%-2': 'O2Zn%-2', 'H4O4Zn%-2': 'O2Zn%-2' };
const ck = p => { const k = Object.keys(p.at).sort().map(e => e + (p.at[e] > 1 ? p.at[e] : '')).join('') + (p.q ? '%' + (p.q > 0 ? '+' : '') + p.q : ''); return k; };
const nz = k => EQV[k] || k, W = 'H2O';
const side = (a, w) => { let s = [...new Set(a.map(nz))].sort(); if (!w && s.length > 1) s = s.filter(x => x !== W); return s.join(' + '); };
const K = (l, r, w) => side(l, w) + ' > ' + side(r, w);
const idx = [{}, {}, {}], add = (i, k, s) => { const o = idx[i][k] = idx[i][k] || {}; for (const t in s) if (!NO[t]) o[t] = (o[t] || 0) + s[t]; }, reac = {};
const kpart = s => s.split(' + ').map(x => x.replace(/([+-]\d+)$/, '%$1').replace('%%', '%').replace(/^e-$/, 'e'));
const spl = f => { try { return L.split(f); } catch (e) { return null; } };
const net = (l, r) => { const ex = a => { const o = new Set(); a.forEach(f => { const s = spl(f); (s ? s.map(x => x[0]) : [f]).forEach(x => o.add(ck(L.comp(x)))); }); return o; }; const a = ex(l), b = ex(r), c = [...a].filter(x => b.has(x)); c.forEach(x => { a.delete(x); b.delete(x); }); return a.size && b.size ? [[...a], [...b]] : null; };
for (const k in A) {
  const [l, r] = k.split(' > ').map(kpart), s = A[k].s; if (!l || !r) continue; add(0, K(l, r, 1), s); add(1, K(l, r), s);
  const re = side(l); (reac[re] = reac[re] || []).push([new Set(r.map(nz)), s, A[k].raw[0]]);
  for (const w of A[k].raw) { try { const sd = w.replace(/−|–/g, '-').split(/\s*(?:→|⇌|⟶|↔|<=>|=)\s*/); if (sd.length !== 2) continue; const F = sd.map(x => x.replace(/[.,;]\s*$/, '').split(/\s+\+\s+/).map(t => t.trim().replace(/^\d+\s*/, '').replace(/\((s|l|g|aq)\)$/, ''))); const n = net(F[0], F[1]); if (n) { add(2, K(n[0], n[1]), s); break; } } catch (e) { } }
}
const ALL = [];
fs.readdirSync(__dirname).filter(f => /^\d\d-/.test(f)).sort().forEach(f => require('./' + f)((eq, kd, nm, w, o) => ALL.push([f.slice(0, 2), eq, nm[0], kd, o || {}]), L));
const out = {}, st = {}, want = process.argv.slice(3), sum = {};
for (const [f, eq, nm, kd, o] of ALL) {
  const r = L.read(eq), l = r.L.map(x => ck(x.p)), q = r.R.map(x => ck(x.p)); let v = 0, s = {}; const tk = (n, x) => { if (x && Object.keys(x).length) { if (!v) v = n; for (const t in x) s[t] = Math.max(s[t] || 0, x[t]); } };
  tk(1, idx[0][K(l, q, 1)]); tk(1, idx[1][K(l, q)]);
  let io = null; try { if (o.ion) { const y = L.read(o.ion); io = [y.L.map(x => ck(x.p)), y.R.map(x => ck(x.p))]; } else { const y = L.ionic(r); if (y) io = y.net.map(S => S.map(x => ck(x.p || L.comp(x.f)))); } } catch (e) { }
  if (io) { tk(2, idx[1][K(io[0], io[1])]); tk(2, idx[2][K(io[0], io[1])]); }
  tk(2, idx[2][K(l, q)]); tk(3, idx[1][K(q, l)]); if (io) tk(3, idx[1][K(io[1], io[0])]);
  if (!v) { const Q = new Set(q.map(nz)), TR = { H2O: 1, CO2: 1, H2: 1, O2: 1, N2: 1, ClNa: 1, ClK: 1 }; for (const [R, x, raw] of reac[side(l)] || []) if ([...R].some(y => Q.has(y) && (!TR[y] || q.length < 2))) { tk(4, x); out[eq + '#'] = raw; } }
  out[eq] = { v, s, f, nm }; (st[f] = st[f] || [0, 0, 0, 0, 0])[v]++; for (const t in s) sum[t] = (sum[t] || 0) + 1;
}
console.log('súbor bez / presne / iónovo / opačne / podobne'); for (const f in st) console.log(f, st[f].join(' ')); console.log('spolu', Object.values(st).reduce((a, b) => a.map((x, i) => x + b[i])).join(' '), JSON.stringify(sum));
fs.writeFileSync('/tmp/s/zdroje.json', JSON.stringify(out));
want.forEach(w => { const [f, lv] = w.split('/'); ALL.filter(x => x[0] === f && out[x[1]].v === +(lv || 0)).forEach(x => console.log(x[0], x[2], '|', x[1], out[x[1] + '#'] ? '|| ' + out[x[1] + '#'].slice(0, 90) : '')); });
