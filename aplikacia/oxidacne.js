/* Oxidačné čísla: vopred vypočítané hodnoty z oxidacne.json, zápis nad značkami prvkov a prehľad podľa prvkov.
   m[id] = [hodnoty nad značkami vo vzorci, hodnoty atómov 3D modelu, hodnoty atómov Lewisovho vzorca], s[id] = [hodnoty nad značkami, prvky s rôznymi hodnotami] */
const Ox = (() => {
  let D = { m: {}, s: {} }; const init = d => { D = d; }, rec = x => x && x.f ? (x.a ? D.m : D.s)[x.id] : null, has = x => !!rec(x);
  const ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'], fr = s => { const [a, b] = s.split('/'); return [+a, +(b || 1)]; }, val = s => { const [a, b] = fr(s); return a / b; };
  const one = s => { const [a, b] = fr(s), g = a > 0 ? '+' : a < 0 ? '−' : ''; return b === 1 ? g + (ROM[Math.abs(a)] || Math.abs(a)) : b <= 10 ? `${g}${Math.abs(a)}/${b}` : g + (Math.abs(a) / b).toFixed(2).replace('.', ','); };
  const text = s => s.split(',').map(one).join(', '), cls = s => { const v = s.split(',').map(val); return v.every(x => x > 0) ? 'p' : v.every(x => x < 0) ? 'n' : 'z'; };
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  // vzorec s oxidačným číslom nad každou značkou; skratky ligandov (en, bpy…) zostávajú bez čísla
  const formula = x => fmt(x.f, rec(x)[0]);
  function fmt(f, z) {
    const [b, q] = f.split('^'), d = z.split(' '); let i = 0, k = 0, h = '', pre = '';
    while (i < b.length) {
      const r = b.slice(i), m = /^(cis|trans|fac|mer)-/.exec(r) || /^\((en|bpy|phen|gly|edta|py|dmgH|PPh3|acac)\)/.exec(r) || /^([A-Z][a-z]?)(\d*)/.exec(r) || /^\d+/.exec(r) || [r[0]];
      if (/^[A-Z]/.test(m[0])) { const v = d[k++]; h += `<span class="on ${cls(v)}${m[1].length > 1 ? ' w' : ''}"><i>${text(v)}</i><span>${m[1]}${m[2] ? `<sub>${m[2]}</sub>` : ''}</span></span>`; } else h += /^\d/.test(m[0]) && /[)\]]/.test(pre) ? `<sub>${m[0]}</sub>` : esc(m[0]).replace(/h(\d)\)$/, 'h<sub>$1</sub>)');
      pre = m[0].slice(-1); i += m[0].length;
    }
    return h + (q ? `<sup>${q.replace('-', '−')}</sup>` : '');
  }
  const width = x => { const d = rec(x)[0].split(' '); let k = 0; return x.f.replace(/\^.*/, 'xx').replace(/\((en|bpy|phen|gly|edta|py|dmgH|PPh3|acac)\)|([A-Z][a-z]?)(\d*)/g, (m, lig) => lig ? 'x'.repeat(m.length) : 'x'.repeat(Math.max(m.length, Math.ceil(text(d[k++]).length * .5)))).length; }; // odhad šírky v znakoch
  // prehľad podľa prvkov: e značka, n počet, v [[hodnota, počet]], avg priemer (alebo null), t súčet za všetky atómy
  function rows(x) {
    const r = rec(x), n = Druhy.count(x), seq = x.f.split('^')[0].replace(/\((en|bpy|phen|gly|edta|py|dmgH|PPh3|acac)\)/g, '').match(/[A-Z][a-z]?/g) || [], d = r[0].split(' '), V = {}; const add = (e, v, c) => { const o = V[e] = V[e] || new Map(); o.set(v, (o.get(v) || 0) + c); };
    if (x.a && r[1]) r[1].split(' ').forEach((v, i) => add(x.a[i][0], v, 1)); else if (!x.a && r[1]) r[1].split(';').forEach(p => { const [e, l] = p.split(':'); l.split(',').forEach(y => { const [v, c] = y.split('*'); add(e, v, +c); }); });
    if (x.f === 'AgO') for (const e in n) n[e] *= 2; // Ag(I) a Ag(III) v pomere 1 : 1, najmenší celok je Ag2O2
    return [...new Set(seq.concat(Object.keys(n)))].filter(e => n[e]).map(e => {
      if (!V[e]) add(e, d[seq.indexOf(e)], n[e]); const v = [...V[e]].sort((a, b) => val(a[0]) - val(b[0])), t = v.reduce((s, [y, c]) => s + val(y) * c, 0), l = seq.map((y, i) => y === e ? d[i] : '').filter(Boolean), g = v.length > 1 && (e === 'C' || e === 'B' || l.length === 1 && !l[0].includes(','));
      return { e, n: n[e], v, avg: g ? frac(t, n[e]) : null, t: Math.round(t * 1e6) / 1e6 };
    });
  }
  const frac = (t, n) => { let a = Math.round(t), b = n; const g = (p, q) => q ? g(q, p % q) : Math.abs(p) || 1, k = g(a, b); a /= k; b /= k; return b === 1 ? '' + a : a + '/' + b; };
  const list = (x, k, E) => { const r = rec(x); if (!r) return null; const s = r[1] && (k === 2 && r[2] || r[1]); if (s) return s.split(' '); const u = {}; rows(x).forEach(y => { u[y.e] = y.v[0][0]; }); return E.map(e => u[e]); };
  const atoms = x => list(x, 1, x.a.map(a => a[0])), lew = x => list(x, 2, x.l.e); // hodnoty v poradí atómov modelu a Lewisovho vzorca
  return { init, has, rec, text, one, cls, val, fmt, formula, width, rows, atoms, lew };
})();
if (typeof module !== 'undefined') module.exports = Ox;
