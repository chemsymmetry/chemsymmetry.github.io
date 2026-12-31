/* Filtre zoznamu látok: vlastnosti sa čítajú z údajov o látke, druhy izomérie a funkčné skupiny sú vopred vypočítané vo filtre.json (tools/build.js) */
const Filtre = (() => {
  let D = { iz: {}, fg: {} }, FT = new Map(); const init = d => { D = d; FT = new Map(); };
  const TX = {
    sk: {
      h: 'Filtre', clear: 'Zrušiť všetko', show: n => `Zobraziť ${n} ${n === 1 ? 'látku' : n > 1 && n < 5 ? 'látky' : 'látok'}`, no: 'Tejto kombinácii nezodpovedá žiadna látka', del: 'Zrušiť filter', any: 'Všetky', add: 'Vyberte prvok',
      s: { zl: 'Zloženie', ty: 'Typ a veľkosť', tv: 'Tvar a symetria', ko: 'Ióny a ligandy', iz: 'Izoméria a ďalšie' },
      g: { pr: 'Obsahuje prvok', ox: e => `Oxidačné číslo ${e}`, fg: 'Funkčná skupina', uh: 'Počet atómov uhlíka', ca: 'Typ látky', na: 'Náboj iónu', mm: 'Molárna hmotnosť v g/mol', po: 'Počet atómov v molekule', tv: 'Tvar okolo stredového atómu', kc: 'Koordinačné číslo komplexu', g: 'Bodová grupa', sy: 'Prvky symetrie', dp: 'Dipólový moment', li: 'Ligand v komplexe', ka: 'Katión v soli', an: 'Anión v soli', iz: 'Má izoméry', dl: 'Ďalšie' },
      v: {
        ca: { m: 'molekula', k: 'katión', a: 'anión', s: 'soľ alebo tuhá látka' }, mm: { 0: 'do 50', 50: '50 až 100', 100: '100 až 200', 200: '200 až 500', 500: 'nad 500' }, dp: { 0: 'nulový', 1: 'nenulový' },
        tv: { lin: 'lineárny', lom: 'lomený', trp: 'trigonálny planárny', pyr: 'trigonálna pyramída', tet: 'tetraéder', sq: 'štvorec', hoj: 'hojdačka', T: 'tvar T', tbp: 'trigonálna bipyramída', spy: 'štvorcová pyramída', oct: 'oktaéder', pbp: 'pentagonálna bipyramída' },
        sy: { i: 'stred symetrie i', s: 'rovina σ', 2: 'os C<sub>2</sub>', 3: 'os C<sub>3</sub>', 4: 'os C<sub>4</sub>', 5: 'os C<sub>5</sub>', 6: 'os C<sub>6</sub>', 7: 'os C<sub>7</sub>', 8: 'os C<sub>8</sub>', inf: 'os C<sub>∞</sub>', S: 'nevlastná os S<sub>n</sub>', E: 'iba identita E' },
        iz: { k: 'konštitučné', g: 'cis/trans, E/Z, fac/mer', o: 'optické', v: 'väzbové a iné pri komplexoch' }, dl: { r: 'viac rezonančných štruktúr', e: 'radikál s nepárovým elektrónom', h: 'hydrát', k: 'kryštál v 3D' },
        fg: { alken: 'C=C', alkin: 'C≡C', aren: 'benzénové jadro', cyk: 'nearomatický kruh', het: 'heterocyklus', hal: 'halogén', alk: 'alkohol', fen: 'fenol', ete: 'éter', ald: 'aldehyd', ket: 'ketón', kys: 'karboxylová kyselina', est: 'ester', anh: 'anhydrid', ach: 'halogenid kyseliny', ami: 'amid', amn: 'amín', nit: 'nitril', no2: 'nitroskupina', tio: 'tiol', sul: 'sulfid', so3: 'sulfónová kyselina' }
      }
    },
    cs: {
      h: 'Filtry', clear: 'Zrušit vše', show: n => `Zobrazit ${n} ${n === 1 ? 'látku' : n > 1 && n < 5 ? 'látky' : 'látek'}`, no: 'Této kombinaci neodpovídá žádná látka', del: 'Zrušit filtr', any: 'Všechny', add: 'Vyberte prvek',
      s: { zl: 'Složení', ty: 'Typ a velikost', tv: 'Tvar a symetrie', ko: 'Ionty a ligandy', iz: 'Izomerie a další' },
      g: { pr: 'Obsahuje prvek', ox: e => `Oxidační číslo ${e}`, fg: 'Funkční skupina', uh: 'Počet atomů uhlíku', ca: 'Typ látky', na: 'Náboj iontu', mm: 'Molární hmotnost v g/mol', po: 'Počet atomů v molekule', tv: 'Tvar kolem středového atomu', kc: 'Koordinační číslo komplexu', g: 'Bodová grupa', sy: 'Prvky symetrie', dp: 'Dipólový moment', li: 'Ligand v komplexu', ka: 'Kation v soli', an: 'Anion v soli', iz: 'Má izomery', dl: 'Další' },
      v: {
        ca: { m: 'molekula', k: 'kation', a: 'anion', s: 'sůl nebo pevná látka' }, mm: { 0: 'do 50', 50: '50 až 100', 100: '100 až 200', 200: '200 až 500', 500: 'nad 500' }, dp: { 0: 'nulový', 1: 'nenulový' },
        tv: { lin: 'lineární', lom: 'lomený', trp: 'trigonální planární', pyr: 'trigonální pyramida', tet: 'tetraedr', sq: 'čtverec', hoj: 'houpačka', T: 'tvar T', tbp: 'trigonální bipyramida', spy: 'čtvercová pyramida', oct: 'oktaedr', pbp: 'pentagonální bipyramida' },
        sy: { i: 'střed symetrie i', s: 'rovina σ', 2: 'osa C<sub>2</sub>', 3: 'osa C<sub>3</sub>', 4: 'osa C<sub>4</sub>', 5: 'osa C<sub>5</sub>', 6: 'osa C<sub>6</sub>', 7: 'osa C<sub>7</sub>', 8: 'osa C<sub>8</sub>', inf: 'osa C<sub>∞</sub>', S: 'nevlastní osa S<sub>n</sub>', E: 'jen identita E' },
        iz: { k: 'konstituční', g: 'cis/trans, E/Z, fac/mer', o: 'optické', v: 'vazebné a jiné u komplexů' }, dl: { r: 'více rezonančních struktur', e: 'radikál s nepárovým elektronem', h: 'hydrát', k: 'krystal ve 3D' },
        fg: { alken: 'C=C', alkin: 'C≡C', aren: 'benzenové jádro', cyk: 'nearomatický kruh', het: 'heterocyklus', hal: 'halogen', alk: 'alkohol', fen: 'fenol', ete: 'ether', ald: 'aldehyd', ket: 'keton', kys: 'karboxylová kyselina', est: 'ester', anh: 'anhydrid', ach: 'halogenid kyseliny', ami: 'amid', amn: 'amin', nit: 'nitril', no2: 'nitroskupina', tio: 'thiol', sul: 'sulfid', so3: 'sulfonová kyselina' }
      }
    }
  };
  // skupiny filtrov: k kľúč, all musí platiť každá zvolená hodnota (inak stačí jedna), sel výber zo zoznamu, o iba tento odbor
  const G = [{ s: 'zl', k: 'pr', all: 1 }, { s: 'zl', k: 'fg', all: 1, o: 'o' }, { s: 'zl', k: 'uh', o: 'o' }, { s: 'ty', k: 'ca' }, { s: 'ty', k: 'na' }, { s: 'ty', k: 'mm' }, { s: 'ty', k: 'po' }, { s: 'tv', k: 'tv' }, { s: 'tv', k: 'sy', all: 1 }, { s: 'tv', k: 'g', sel: 1 }, { s: 'tv', k: 'dp' },
    { s: 'ko', k: 'ka', sel: 1 }, { s: 'ko', k: 'an', sel: 1 }, { s: 'ko', k: 'li', sel: 1 }, { s: 'ko', k: 'kc' }, { s: 'iz', k: 'iz' }, { s: 'iz', k: 'dl', all: 1 }];
  // prvky symetrie bodovej grupy
  function elems(g) {
    if (g === 'C1') return ['E']; if (g === 'Cs') return ['s']; if (g === 'Ci') return ['i']; const o = new Set(), ax = n => { for (let k = 2; k <= n; k++) if (n % k === 0) o.add(k); };
    if (g === 'C∞v') return ['inf', 's']; if (g === 'D∞h') return ['i', 's', 2, 'inf', 'S'];
    if (/^[TOI]/.test(g)) { [2, 3].forEach(x => o.add(x)); if (g[0] === 'O') o.add(4); if (g[0] === 'I') o.add(5); if (/[hd]$/.test(g)) { o.add('s').add('S'); } if (/h$/.test(g)) o.add('i'); return [...o]; }
    const m = /^([CDS])(\d+)([vhd]?)$/.exec(g), n = +m[2]; if (m[1] === 'S') { ax(n / 2); o.add('S'); if (n / 2 % 2) o.add('i'); return [...o]; }
    ax(n); if (m[1] === 'D') o.add(2); if (m[3]) o.add('s'); if (m[3] === 'h') { if (n % 2 === 0) o.add('i'); if (n > 2) o.add('S'); } if (m[3] === 'd') { o.add('S'); if (n % 2) o.add('i'); } return [...o];
  }
  const CX = { lin: ['lin', 2], tri: ['trp', 3], tet: ['tet', 4], sq: ['sq', 4], tbp: ['tbp', 5], spy: ['spy', 5], oct: ['oct', 6], pbp: ['pbp', 7] }, SH = { '2,0': 'lin', '2,3': 'lin', '2,1': 'lom', '2,2': 'lom', '3,0': 'trp', '3,1': 'pyr', '4,0': 'tet', '4,1': 'hoj', '3,2': 'T', '5,0': 'tbp', '4,2': 'sq', '5,1': 'spy', '6,0': 'oct', '7,0': 'pbp' };
  function shape(x, v, org) {
    if (v.cx) return v.cx.m.length === 1 && CX[v.cx.t] ? CX[v.cx.t][0] : ''; if (!x.l) return '';
    let l = x.l.v; if (!org && l.length > 1) l = l.filter(y => y[0] !== 'O'); if (l.length !== 1 || l[0][4] !== 1 || l[0][3]) return ''; const [, X, E] = l[0];
    return X === 6 && E === 1 ? (x.g === 'Oh' ? 'oct' : '') : SH[X + ',' + (X === 2 && E % 1 ? 1 : E)] || '';
  }
  function feats(x) { // všetky hodnoty filtrov jednej látky
    let f = FT.get(x); if (f) return f; const v = Druhy.V[x.id] || {}, org = Druhy.org(x), n = Druhy.count(x), q = Druhy.charge(x.f), M = Druhy.mass(x), l = x.l, one = a => a === '' || a === undefined || a === null ? [] : [String(a)];
    f = { pr: Object.keys(n), ca: [!x.a ? 's' : q > 0 ? 'k' : q < 0 ? 'a' : 'm'], na: x.a && q ? [String(q)] : [], mm: M ? [String([500, 200, 100, 50, 0].find(a => M.m >= a))] : [] };
    f.po = x.a ? [String([21, 11, 6].find(a => x.a.length >= a) || x.a.length)] : []; f.uh = org && x.a && n.C ? [String([11, 7].find(a => n.C >= a) || n.C)] : []; f.fg = D.fg[x.id] || []; f.iz = [...(D.iz[x.id] || '')];
    f.tv = one(shape(x, v, org)); f.kc = v.cx && x.c === 'kom' && v.cx.m.length === 1 ? one(CX[v.cx.t] ? CX[v.cx.t][1] : v.cx.t === 'gen' ? v.cx.d.length : '') : [];
    f.g = x.g ? [x.g] : []; f.sy = x.g ? elems(x.g).map(String) : []; f.dp = l && !l.q && !x.fx && l.e.length > 1 && x.g ? [/^C(\d+v?|∞v|s)$/.test(x.g) ? '1' : '0'] : [];
    f.li = x.c === 'kom' && x.d && x.d.l ? x.d.l.map(y => y[0]) : []; const ion = i => x.p ? x.p[i].map(y => y[0]).filter(y => y.includes('^')) : []; f.ka = ion(0); f.an = ion(1);
    f.dl = [l && l.r.length && 'r', l && Lewis.count(l).rad && 'e', !x.a && /·[\d.,]*H2O/.test(x.f) && 'h', !x.a && Krystal.has(x) && 'k'].filter(Boolean); FT.set(x, f); return f;
  }
  const oxOf = (x, e) => { const f = feats(x), c = f.ox || (f.ox = {}); if (c[e]) return c[e]; const r = f.pr.includes(e) && Ox.has(x) && Ox.rows(x).find(y => y.e === e); return c[e] = r ? r.v.map(y => y[0]) : []; };
  const vals = (x, k) => k.startsWith('ox:') ? oxOf(x, k.slice(3)) : feats(x)[k], spec = k => G.find(g => g.k === k) || {};
  const pass = (x, k, s) => { const v = vals(x, k); return spec(k).all ? s.every(y => v.includes(y)) : s.some(y => v.includes(y)); };
  const ok = (x, f, but) => { for (const k in f) if (k !== but && f[k].length && !pass(x, k, f[k])) return false; return true; };
  const count = f => Object.values(f).reduce((a, x) => a + x.length, 0);
  const set = (f, k, v, single) => { const o = { ...f }, s = o[k] || []; o[k] = single ? (v ? [v] : []) : s.includes(v) ? s.filter(x => x !== v) : [...s, v]; if (!o[k].length) delete o[k]; if (k === 'pr' && !(o.pr || []).includes(v)) delete o['ox:' + v]; return o; };
  // počty: koľko látok ostane po pridaní hodnoty
  function tally(base, f, k) { const s = spec(k), l = base.filter(x => ok(x, f, s.all ? '' : k)), o = {}; l.forEach(x => vals(x, k).forEach(v => { o[v] = (o[v] || 0) + 1; })); return o; }
  const UPS = s => s.replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).replace('+', '⁺').replace('-', '⁻'), flat = f => { const [a, q] = f.split('^'); return a.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) + (q ? UPS(q) : ''); }; // vzorec pre ponuku bez HTML
  const GK = g => { const r = /^(.)(∞|\d*)(.*)$/.exec(g); return [/^[TOI]/.test(g) ? 9 : r[2] === '∞' ? 8 : 'CSD'.indexOf(r[1]), +r[2] || 0, r[3]]; }, byG = (a, b) => { const p = GK(a), q = GK(b); return p[0] - q[0] || p[1] - q[1] || (p[2] < q[2] ? -1 : 1); };
  const sorted = (k, a, T) => k === 'g' ? a.sort(byG) : T.v[k] ? Object.keys(T.v[k]).filter(x => a.includes(x)).sort((x, y) => 0) : k.startsWith('ox:') ? a.sort((x, y) => Ox.val(x) - Ox.val(y)) : ['po', 'uh', 'na', 'kc'].includes(k) ? a.sort((x, y) => x - y) : a.sort((x, y) => x.localeCompare(y));
  const label = (k, v, T, X) => T.v[k] ? T.v[k][v] : k === 'na' ? `${Math.abs(v) > 1 ? Math.abs(v) : ''}${v > 0 ? '+' : '−'}` : k === 'po' ? { 6: '6 až 10', 11: '11 až 20', 21: '21+' }[v] || v : k === 'uh' ? { 7: '7 až 10', 11: '11+' }[v] || v : k === 'g' ? X.grp(v) : k.startsWith('ox:') ? Ox.one(v) : ['li', 'ka', 'an'].includes(k) ? X.chem(v) : v;
  const short = (k, v, T, X) => k.startsWith('ox:') ? `${k.slice(3)} ${Ox.one(v)}` : k === 'mm' ? T.v.mm[v] + ' g/mol' : k === 'dp' ? T.g.dp.toLowerCase() + ' ' + T.v.dp[v] : k === 'po' ? `${label(k, v, T, X)} ${X.L === 'sk' ? +v === 1 ? 'atóm' : v < 5 ? 'atómy' : 'atómov' : +v === 1 ? 'atom' : v < 5 ? 'atomy' : 'atomů'}` : k === 'uh' ? 'C: ' + label(k, v, T, X) : k === 'kc' ? `${X.L === 'sk' ? 'koord. číslo' : 'koord. číslo'} ${v}` : k === 'na' ? `${X.L === 'sk' ? 'náboj' : 'náboj'} ${label(k, v, T, X)}` : k === 'iz' ? `${X.L === 'sk' ? 'izoméry' : 'izomery'}: ${T.v.iz[v]}` : label(k, v, T, X);
  // obsah okna; X = { L, base, all (celý odbor), f, o (odbor), chem, grp }
  const PER = [0, 2, 10, 18, 36, 54, 86, 118];
  function panel(X) {
    const T = TX[X.L], li = X.L === 'sk' ? 1 : 2, f = X.f, E = Object.keys(Druhy.AW), on = (k, v) => (f[k] || []).includes(v), chip = (k, v, c) => `<button data-k="${k}" data-v="${v}" aria-pressed="${on(k, v)}"${c || on(k, v) ? '' : ' disabled'}>${label(k, v, T, X)}${c ? `<i>${c}</i>` : ''}</button>`;
    const box = (n, h, c = '') => `<div class="fg${c}"><h4>${n}</h4>${h}</div>`, row = (k, n) => { const c = tally(X.base, f, k), have = new Set(X.all.flatMap(x => vals(x, k))); (f[k] || []).forEach(v => have.add(v)); const l = sorted(k, [...have], T); return l.length ? box(n, `<div class="fc">${l.map(v => chip(k, v, c[v])).join('')}</div>`) : ''; };
    const sel = (k, n) => { const c = tally(X.base, f, k), cur = (f[k] || [])[0] || '', nameOf = {}; if (k === 'an') X.all.forEach(x => x.p && x.p[1].forEach(y => { nameOf[y[0]] = nameOf[y[0]] || y[li + 1]; })); const l = sorted(k, [...new Set([...Object.keys(c), ...(cur ? [cur] : [])])], T); return l.length && X.all.some(x => vals(x, k).length) ? box(n, `<select data-k="${k}" aria-label="${n}"><option value="">${T.any}</option>${l.map(v => `<option value="${v}"${v === cur ? ' selected' : ''}>${k === 'g' ? v : flat(v)}${nameOf[v] ? ' ' + nameOf[v] : ''} (${c[v] || 0})</option>`).join('')}</select>`, ' fs') : ''; };
    const table = () => { const c = tally(X.base, f, 'pr'), name = e => Druhy.AW[e][li], cell = (e, i) => { const z = i + 1, p = PER.findIndex(x => x >= z), ff = z > 56 && z < 72 ? [8, z - 54] : z > 88 && z < 104 ? [9, z - 86] : [p, Druhy.AW[e][3]]; return `<button data-k="pr" data-v="${e}" aria-pressed="${on('pr', e)}" title="${name(e)}${c[e] ? ` (${c[e]})` : ''}" style="grid-area:${ff[0]}/${ff[1]}"${c[e] || on('pr', e) ? '' : ' disabled'}>${e}</button>`; };
      return box(T.g.pr, `<div class="ft">${E.map(cell).join('')}</div><div class="fp"><select data-k="pr" aria-label="${T.g.pr}"><option value="">${T.add}</option>${E.filter(e => c[e] && !on('pr', e)).sort((a, b) => name(a).localeCompare(name(b), X.L)).map(e => `<option value="${e}">${name(e)} ${e} (${c[e]})</option>`).join('')}</select><div class="fc">${(f.pr || []).map(e => chip('pr', e, 0)).join('')}</div></div>`, ' wide') + (f.pr || []).map(e => row('ox:' + e, T.g.ox(e))).join(''); };
    return Object.keys(T.s).map(s => { const h = G.filter(g => g.s === s && (!g.o || g.o === X.o)).map(g => g.k === 'pr' ? table() : g.sel ? sel(g.k, T.g[g.k]) : row(g.k, T.g[g.k])).join(''); return h ? `<section><h3>${T.s[s]}</h3><div class="fgs">${h}</div></section>` : ''; }).join('');
  }
  const picked = (f, X) => { const T = TX[X.L]; return Object.keys(f).flatMap(k => f[k].map(v => `<button data-k="${k}" data-v="${v}" title="${T.del}"><span>${short(k, v, T, X)}</span></button>`)).join(''); };
  return { init, feats, elems, ok, count, set, panel, picked, TX, G };
})();
if (typeof module !== 'undefined') module.exports = Filtre;
