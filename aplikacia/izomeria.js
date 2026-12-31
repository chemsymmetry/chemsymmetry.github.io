/* Izoméria: všetky usporiadania ligandov okolo stredového atómu a ich názvy */
const Izo = (() => {
  // polohy v kresbe [x, y, smer väzby, x v rovine, y v rovine] a skutočné smery v priestore (x vpravo, y hore, z k pozorovateľovi)
  const h = Math.SQRT1_2, G = {
    oct: { d: [[0, 1.05, 0, 0, 1.12], [0, -1.05, 0, 0, -1.12], [-.9, -.46, 1, -1.12, -.42], [.9, -.46, 1, .5, -.42], [.9, .46, -1, 1.12, .42], [-.9, .46, -1, -.5, .42]], v: [[0, 1, 0], [0, -1, 0], [-h, 0, h], [h, 0, h], [h, 0, -h], [-h, 0, -h]], p: [2, 3, 4, 5], m: [0, 1, 3, 2, 5, 4] },
    sq: { d: [[-.92, -.51, 1, -1.12, -.42], [.92, -.51, 1, .5, -.42], [.92, .51, -1, 1.12, .42], [-.92, .51, -1, -.5, .42]], v: [[-h, 0, h], [h, 0, h], [h, 0, -h], [-h, 0, -h]], p: [0, 1, 2, 3], m: [1, 0, 3, 2] },
    tet: { d: [[0, 1.05, 0], [-.98, -.36, 0], [.36, -.92, 1], [1, -.2, -1]], v: [[0, 1, 0], [-.943, -.333, 0], [.471, -.333, .816], [.471, -.333, -.816]], p: null, m: null }
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => a.map((x, i) => x - b[i]);
  const perms = n => { const o = []; (function f(a, r) { if (!r.length) o.push(a); r.forEach((x, i) => f(a.concat(x), r.filter((_, j) => j !== i))); })([], [...Array(n).keys()]); return o; };
  Object.values(G).forEach(g => { // otočenia a zrkadlenia tvaru: preusporiadania polôh, ktoré zachovajú všetky uhly a zmysel
    const n = g.v.length, D = (i, j) => dot(g.v[i], g.v[j]), all = perms(n).filter(p => p.every((_, i) => p.every((_, j) => Math.abs(D(i, j) - D(p[i], p[j])) < .02)));
    const flat = n === 4 && g === G.sq, T = n === 6 ? [0, 2, 3] : [0, 1, 2], tri = p => dot(cross(g.v[p[T[0]]], g.v[p[T[1]]]), g.v[p[T[2]]]), id = tri([...Array(n).keys()]);
    g.rot = flat ? all : all.filter(p => tri(p) * id > 0); g.ref = flat ? [] : all.filter(p => tri(p) * id < 0); g.cis = (i, j) => D(i, j) > -.5; g.n = n;
  });
  // ligandy: popis donorov v kresbe, chelátový oblúk a poradie podľa pravidiel CIP (väčšie číslo má prednosť)
  const PR = { I: 90, Br: 80, Cl: 70, 'S|C|N': 60, 'S|S|O3': 61, 'P|F3': 52, 'P|Ph3': 50, F: 45, 'O|N|O': 40, 'O|H2': 36, 'O|H': 34, 'N|O2': 30, 'N|O': 29, 'N|3': 28, 'N|N|N': 28, 'N|C|S': 26, py: 25, 'N|H3': 22, 'C|O': 14, 'C|N': 12, 'C|H3': 8, H: 1 };
  function units(cx) { // rozloží kresbu komplexu na ligandy
    const n = cx.d.length, a = cx.a || [], own = [...Array(n).keys()], root = i => own[i] === i ? i : root(own[i]); a.forEach(([i, j]) => { own[root(i)] = root(j); });
    const U = {}; cx.d.forEach((d, i) => { (U[root(i)] = U[root(i)] || []).push(i); });
    return Object.values(U).map(u => ({ s: u.map(i => cx.d[i][0]), a: a.filter(x => u.includes(x[0])).map(x => [u.indexOf(x[0]), u.indexOf(x[1])]), l: (a.find(x => u.includes(x[0])) || [])[2] || '' }));
  }
  const flatU = us => { const t = [], a = []; us.forEach(u => { const o = t.length; u.s.forEach(x => t.push(u.l + ':' + x)); u.a.forEach(([i, j]) => a.push([o + i, o + j, u.l])); }); return { t, a }; };
  const keyOf = (T, A, g) => T.map((_, i) => T[g.indexOf(i)]).join(' ') + '/' + A.map(([i, j, l]) => { const p = [g[i], g[j]].sort(); return l + p.join(''); }).sort().join(' ');
  const canon = (T, A, R) => R.reduce((m, g) => { const k = keyOf(T, A, g); return m === null || k < m ? k : m; }, null);
  // pekná poloha: rovnaké dvojice na osi, chelátové oblúky zboku
  const ARC = { '04': 3, '25': 3, '13': 3, '34': 3, '12': 3, '03': 2, '02': 2, '15': 2, '14': 2, '05': 2, '23': 0, '45': 1 }, ARQ = { '03': 3, '12': 3 };
  function pose(T, A, g) {
    let best = null, bs = -1; g.rot.forEach(r => {
      const t = T.map((_, i) => T[r.indexOf(i)]), a = A.map(([i, j, l]) => [...[r[i], r[j]].sort(), l]), pr = x => PR[x.split(':')[1]] || 20; let s = a.reduce((q, x) => q + ((g.n === 6 ? ARC : g === G.sq ? ARQ : {})[x[0] + '' + x[1]] || 0) * 1000, 0);
      if (g.n === 6) { const all = [[0, 1], [2, 4], [3, 5]].map(([i, j]) => t[i] === t[j]), once = t.filter(x => x === t[0]).length; s += (all[0] ? 300 * (once === 2) + 20 : 0) + (all[0] && once === 4 ? -200 : 0) + pr(t[0]) + pr(t[2]) / 4 + pr(t[3]) / 8 + pr(t[1]) / 20; } else s += pr(t[0]) + pr(t[1]) / 3 + pr(t[3]) / 2;
      if (s > bs) { bs = s; best = { t, a }; }
    }); return best;
  }
  // Δ alebo Λ: každá dvojica mimobežných chelátových hrán tvorí časť skrutkovice
  function helix(a, g) {
    let s = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) {
      const [p, q] = [a[i], a[j]]; if (p[0] === q[0] || p[0] === q[1] || p[1] === q[0] || p[1] === q[1]) continue; const V = g.v; let u = sub(V[p[1]], V[p[0]]), w = sub(V[q[1]], V[q[0]]); const c = dot(u, w); if (Math.abs(Math.abs(c) - 2) < .05) continue; if (c < 0) w = w.map(x => -x);
      const r = sub(V[q[0]].map((x, k) => (x + V[q[1]][k]) / 2), V[p[0]].map((x, k) => (x + V[p[1]][k]) / 2)), k = dot(cross(u, w), r); if (Math.abs(k) > .01) s += k < 0 ? 1 : -1;
    } return s ? s > 0 ? 'Δ' : 'Λ' : '';
  }
  const opp = g => g.v.map((x, i) => g.v.findIndex((y, j) => j !== i && dot(x, y) < -.9));
  function index(t, g, hand) { // polyédrický symbol a index usporiadania podľa IUPAC, iba pri jednoväzbových ligandoch
    const v = t.map(x => PR[x.split(':')[1]]); if (v.some(x => !x) || g === G.tet) return ''; const u = [...new Set(v)].sort((a, b) => b - a), n = v.map(x => u.indexOf(x) + 1), o = opp(g); if (u.length < 2) return '';
    if (g === G.sq) return `SP-4-${Math.max(...n.map((x, i) => x === 1 ? n[o[i]] : 0))}`;
    const a = Math.max(...n.map((x, i) => x === 1 ? n[o[i]] : 0)), ax = n.map((x, i) => i).filter(i => n[i] === 1 && n[o[i]] === a), out = ax.map(i => { const r = n.map((_, k) => k).filter(k => k !== i && k !== o[i]), m = Math.min(...r.map(k => n[k])), b = Math.max(...r.filter(k => n[k] === m).map(k => n[o[k]])); return [b, i, r.find(k => n[k] === m && n[o[k]] === b)]; }).sort((x, y) => y[0] - x[0])[0]; let ch = '';
    if (hand) { const [, i, k] = out, side = Object.keys(n).map(Number).filter(x => x !== i && x !== o[i] && x !== k && x !== o[k]).sort((x, y) => n[x] - n[y]); if (n[side[0]] !== n[side[1]]) ch = dot(cross(g.v[k], g.v[side[0]]), g.v[i]) < 0 ? '-C' : '-A'; }
    return `OC-6-${a}${out[0]}${ch}`;
  }
  // vlastnosti, podľa ktorých sa izoméry pomenujú
  function features(T, A, g) {
    const types = [...new Set(T)], cnt = k => T.filter(x => x === k).length, f = [], bound = k => A.some(([i, j]) => T[i] === k && T[j] === k), S = k => k.split(':')[1].replace(/\|/g, '').replace(/^N3$/, 'N3');
    const one = types.filter(k => cnt(k) === 1), two = types.filter(k => cnt(k) === 2 && !bound(k)), three = types.filter(k => cnt(k) === 3 && g.n === 6);
    const o = opp(g), at = (t, k) => t.map((x, i) => i).filter(i => t[i] === k);
    two.forEach(k => f.push([S(k), t => { const [i, j] = at(t, k); return o[i] === j ? 'trans' : 'cis'; }])); three.forEach(k => f.push([S(k), t => { const p = at(t, k); return p.some(i => p.includes(o[i])) ? 'mer' : 'fac'; }]));
    for (let i = 0; i < one.length; i++) for (let j = i + 1; j < one.length; j++) if (one.length < 4) f.push([S(one[i]) + ',' + S(one[j]), t => o[at(t, one[i])[0]] === at(t, one[j])[0] ? 'trans' : 'cis']);
    return f;
  }
  const subs = (n, k) => k === 0 ? [[]] : n < k ? [] : subs(n - 1, k).concat(subs(n - 1, k - 1).map(x => x.concat(n - 1)));
  // všetky izoméry komplexu s ligandmi us v tvare geo
  function all(us, geo) {
    const g = G[geo]; if (!g) return []; const { t, a } = flatU(us); if (t.length !== g.n) return []; const seen = new Map();
    const place = perms(g.n); place.forEach(p => { // p[i] = poloha i-teho donora
      if (a.some(([i, j]) => !g.cis(p[i], p[j]))) return; const T = Array(g.n); t.forEach((x, i) => { T[p[i]] = x; }); const A = a.map(([i, j, l]) => [p[i], p[j], l]), q = T.join(' ') + A.map(x => [x[0], x[1]].sort().join('')).sort().join(''); if (seen.has(q)) return; seen.set(q, [T, A]);
    });
    const out = new Map(); seen.forEach(([T, A]) => { const k = canon(T, A, g.rot); if (out.has(k)) return; const m = g.ref.length ? canon(T, A, g.ref) : k; out.set(k, { k, m, T, A }); });
    const res = []; out.forEach(x => { if (x.k !== x.m && res.some(y => y.m === x.k)) return; const s = pose(x.T, x.A, g), y = { k: x.k, m: x.m, pair: x.k !== x.m, t: s.t, a: s.a, geo }; res.push(y); });
    const f = features(res[0].t, res[0].a, g), val = res.map(x => f.map(y => y[1](x.t))), vary = f.map((_, i) => i).filter(i => new Set(val.map(v => v[i])).size > 1); let pick = null;
    if (res.length > 1) for (let n = 1; n <= vary.length && !pick; n++) for (const s of subs(vary.length, n)) { const q = s.map(i => vary[i]).sort((x, y) => x - y); if (new Set(val.map(v => q.map(i => v[i]).join())).size === res.length) { pick = q; break; } }
    res.forEach((x, i) => {
      x.ch = x.pair ? helix(x.a, g) : ''; x.ix = x.a.length ? '' : index(x.t, g, x.pair); const w = pick && pick.map(j => val[i][j]);
      x.lab = !pick ? '' : w.length === 1 ? w[0] : w.length > 2 && new Set(w).size === 1 ? 'all-' + w[0] : w.map((y, j) => `${y}(${f[pick[j]][0]})`).join(',');
      x.o = draw(x, g); if (x.pair) { x.o2 = mirror(x, g); x.ch2 = x.ch === 'Δ' ? 'Λ' : x.ch ? 'Δ' : ''; x.ix2 = x.ix.replace(/-([CA])$/, (_, c) => c === 'C' ? '-A' : '-C'); }
    });
    const rank = x => /^(cis|fac|all-cis)/.test(x.lab) ? 0 : 1; return res.sort((x, y) => rank(x) - rank(y) || (x.lab < y.lab ? -1 : 1));
  }
  const draw = (x, g) => ({ t: x.geo, d: g.d.map((p, i) => [x.t[i].split(':')[1] === 'py' ? 'py' : x.t[i].split(':')[1], ...p]), a: x.a.length ? x.a.map(([i, j, l]) => [i, j, l]) : undefined, p: g.p || undefined });
  function mirror(x, g) { const m = g.m || [0, 3, 2, 1], t = x.t.map((_, i) => x.t[m.indexOf(i)]), y = { ...x, t, a: x.a.map(([i, j, l]) => [...[m[i], m[j]].sort(), l]) }, o = draw(y, g); if (!g.m) o.d = g.d.map((p, i) => [x.t[i].split(':')[1], -p[0], p[1], p[2]]); return o; }
  // izoméry komplexu zo zbierky; null, ak má iba jedno usporiadanie
  const FIXED = new Set(['uo2cl4', 'oso2cl4', 'osoh4o2', 'oso4oh2', 'h2feco4']); // skupina MO2 je tu vždy lineárna, pri ostatných dvoch je známe jediné usporiadanie
  const memo = {};
  function of(cx, id) { if (!cx || !G[cx.t] || cx.m.length !== 1 || cx.d.length !== G[cx.t].n || FIXED.has(id)) return null; if (id in memo) return memo[id]; const r = all(units(cx), cx.t); r.forEach(x => { x.o.m = cx.m; if (x.o2) x.o2.m = cx.m; }); return memo[id] = r.length > 1 || r.some(x => x.pair) ? r : null; }
  const keyCx = cx => { const g = G[cx.t], T = [], us = units(cx), l = cx.d.map(() => ''); (cx.a || []).forEach(([i, j, n]) => { l[i] = l[j] = n; }); cx.d.forEach((d, i) => T.push(l[i] + ':' + d[0])); return canon(T, (cx.a || []), g.rot); };
  /* ---------- texty a karty izomérov ---------- */
  const X = {
    sk: {
      h: 'Izoméry', none: 'Táto látka izoméry nemá.', cur: 'táto látka', show: n => `Zobraziť izoméry (${n})`, link: 'Izoméry',
      sp: 'Usporiadanie ligandov', ct: '<b>cis</b>: rovnaké ligandy sú vedľa seba, zvierajú uhol 90°. <b>trans</b>: ležia oproti sebe, uhol je 180°.', fm: '<b>fac</b> (faciálny): tri rovnaké donorové atómy tvoria jednu stenu oktaédra. <b>mer</b> (meridionálny): ležia v jednej rovine so stredovým atómom.',
      ix: 'Symboly SP-4 a OC-6 s indexom sú presný zápis usporiadania podľa IUPAC.', dl: '<b>Δ</b> a <b>Λ</b> sú zrkadlové obrazy, ktoré sa nedajú stotožniť. Chelátové kruhy tvoria pri Δ pravotočivú a pri Λ ľavotočivú skrutkovicu.', lab: 'V roztoku tohto komplexu sa obe formy rýchlo menia jedna na druhú, preto sa nedajú oddeliť.', pos: 'Izoméry bez odkazu nie sú v zbierke. Vzorec ich pripúšťa, ale nie každý bol pripravený.', opH: 'Optické izoméry',
      lnH: 'Väzbová izoméria', ln: { NO2: 'Ligand NO<sub>2</sub><sup>−</sup> sa môže viazať cez dusík (nitrito-κ<i>N</i>, starší názov nitro) alebo cez kyslík (nitrito-κ<i>O</i>).', NCS: 'Ligand NCS<sup>−</sup> sa môže viazať cez dusík (tiokyanáto-κ<i>N</i>, izotiokyanáto) alebo cez síru (tiokyanáto-κ<i>S</i>).' },
      doc: { ln: ['Väzbová izoméria', 'Ligand NO<sub>2</sub><sup>−</sup> sa viaže cez dusík (nitro) alebo cez kyslík (nitrito).'], hyd: ['Hydrátová izoméria', 'Rovnaké zloženie CrCl<sub>3</sub>·6H<sub>2</sub>O, ale voda a chlorid si vymieňajú miesto medzi komplexom a mriežkou.'], ion: ['Ionizačná izoméria', 'Anión v komplexe a anión mimo neho si vymenili miesto. V roztoku preto vznikajú iné ióny.'], coo: ['Koordinačná izoméria', 'Katión aj anión sú komplexy a ligandy si medzi nimi vymenili miesto.'], pol: ['Polymerizačná izoméria', 'Rovnaký stechiometrický vzorec, ale násobná molekulová hmotnosť.'] },
      opt: ['Optické izoméry', 'Enantioméry sú zrkadlové obrazy tej istej molekuly, ktoré sa nedajú stotožniť. Líšia sa smerom, ktorým otáčajú rovinu polarizovaného svetla, a správaním v chirálnom prostredí.'], ez: ['Izoméry na dvojitej väzbe', 'Skupiny sa okolo dvojitej väzby nemôžu voľne otáčať. <b>Z</b>: skupiny s vyššou prioritou sú na rovnakej strane, <b>E</b>: na opačných stranách.'], kruh: ['Stereoizoméry na kruhu', '<b>cis</b>: skupiny sú na rovnakej strane kruhu, <b>trans</b>: na opačných stranách.'], mix: ['Stereoizoméry', 'Enantioméry sú zrkadlové obrazy, ostatné dvojice sú diastereoméry. Forma mezo má stereogénne centrá, ale je totožná so svojím zrkadlovým obrazom.'],
      kruh6: ['Stereoizoméry na kruhu', 'Líšia sa tým, ktoré skupiny sú nad rovinou kruhu a ktoré pod ňou. Spolu ich je deväť, jeden pár tvoria enantioméry.'], cukor: ['Stereoizoméry vo Fischerovej projekcii', 'Zvislé väzby smerujú dozadu, vodorovné dopredu. Formu <b>D</b> alebo <b>L</b> určuje skupina OH na poslednom stereogénnom uhlíku: D má OH vpravo, L vľavo.'], ano: 'Uzavretím kruhu vznikne ďalšie stereogénne centrum, preto má každý cukor aj anoméry α a β.', ret: ['Izoméry na dvojitých väzbách', n => `Na štyroch dvojitých väzbách reťazca je možných ${n} izomérov. Tu sú štyri najznámejšie.`], pair: 'enantioméry',
      kon: 'Konštitučné izoméry', konT: 'Rovnaký súhrnný vzorec, iné poradie väzieb.', all: (f, n) => `Vzorec ${f} má presne ${n} ${n < 5 ? 'konštitučné izoméry' : 'konštitučných izomérov'}.`, sc: { carb: 'Zobrazené sú všetky aldehydy a ketóny s týmto vzorcom.', acid: 'Zobrazené sú všetky karboxylové kyseliny a estery s týmto vzorcom.', benz: 'Zobrazené sú všetky izoméry s benzénovým jadrom.', pos: 'Zobrazené sú polohové izoméry.' }, more: 'Ďalšie látky v zbierke s rovnakým vzorcom', conf: 'Konformácie tej istej molekuly', confT: 'Vznikajú otočením okolo jednoduchej väzby. Nie sú to samostatné látky.',
      cnt: 'Počet stereoizomérov', cC: (n, m) => `Molekula má ${n} ${n < 5 ? 'stereogénne centrá' : 'stereogénnych centier'}, preto môže mať najviac 2<sup>${n}</sup> = ${m} stereoizomérov. Látka s týmto názvom je jeden z nich.`, cD: (n, m) => `Na ${n} dvojitých väzbách je možná izoméria E/Z, preto môže mať molekula najviac 2<sup>${n}</sup> = ${m} stereoizomérov. Látka s týmto názvom je jeden z nich.`
    },
    cs: {
      h: 'Izomery', none: 'Tato látka izomery nemá.', cur: 'tato látka', show: n => `Zobrazit izomery (${n})`, link: 'Izomery',
      sp: 'Uspořádání ligandů', ct: '<b>cis</b>: stejné ligandy jsou vedle sebe, svírají úhel 90°. <b>trans</b>: leží proti sobě, úhel je 180°.', fm: '<b>fac</b> (faciální): tři stejné donorové atomy tvoří jednu stěnu oktaedru. <b>mer</b> (meridionální): leží v jedné rovině se středovým atomem.',
      ix: 'Symboly SP-4 a OC-6 s indexem jsou přesný zápis uspořádání podle IUPAC.', dl: '<b>Δ</b> a <b>Λ</b> jsou zrcadlové obrazy, které nelze ztotožnit. Chelátové kruhy tvoří u Δ pravotočivou a u Λ levotočivou šroubovici.', lab: 'V roztoku tohoto komplexu se obě formy rychle přeměňují jedna v druhou, proto je nelze oddělit.', pos: 'Izomery bez odkazu nejsou ve sbírce. Vzorec je připouští, ale ne každý byl připraven.', opH: 'Optické izomery',
      lnH: 'Vazebná izomerie', ln: { NO2: 'Ligand NO<sub>2</sub><sup>−</sup> se může vázat přes dusík (nitrito-κ<i>N</i>, starší název nitro) nebo přes kyslík (nitrito-κ<i>O</i>).', NCS: 'Ligand NCS<sup>−</sup> se může vázat přes dusík (thiokyanato-κ<i>N</i>, isothiokyanato) nebo přes síru (thiokyanato-κ<i>S</i>).' },
      doc: { ln: ['Vazebná izomerie', 'Ligand NO<sub>2</sub><sup>−</sup> se váže přes dusík (nitro) nebo přes kyslík (nitrito).'], hyd: ['Hydrátová izomerie', 'Stejné složení CrCl<sub>3</sub>·6H<sub>2</sub>O, ale voda a chlorid si vyměňují místo mezi komplexem a mřížkou.'], ion: ['Ionizační izomerie', 'Anion v komplexu a anion mimo něj si vyměnily místo. V roztoku proto vznikají jiné ionty.'], coo: ['Koordinační izomerie', 'Kation i anion jsou komplexy a ligandy si mezi nimi vyměnily místo.'], pol: ['Polymerační izomerie', 'Stejný stechiometrický vzorec, ale násobná molekulová hmotnost.'] },
      opt: ['Optické izomery', 'Enantiomery jsou zrcadlové obrazy téže molekuly, které nelze ztotožnit. Liší se směrem, kterým stáčejí rovinu polarizovaného světla, a chováním v chirálním prostředí.'], ez: ['Izomery na dvojné vazbě', 'Skupiny se kolem dvojné vazby nemohou volně otáčet. <b>Z</b>: skupiny s vyšší prioritou jsou na stejné straně, <b>E</b>: na opačných stranách.'], kruh: ['Stereoizomery na kruhu', '<b>cis</b>: skupiny jsou na stejné straně kruhu, <b>trans</b>: na opačných stranách.'], mix: ['Stereoizomery', 'Enantiomery jsou zrcadlové obrazy, ostatní dvojice jsou diastereomery. Forma meso má stereogenní centra, ale je totožná se svým zrcadlovým obrazem.'],
      kruh6: ['Stereoizomery na kruhu', 'Liší se tím, které skupiny jsou nad rovinou kruhu a které pod ní. Celkem jich je devět, jeden pár tvoří enantiomery.'], cukor: ['Stereoizomery ve Fischerově projekci', 'Svislé vazby směřují dozadu, vodorovné dopředu. Formu <b>D</b> nebo <b>L</b> určuje skupina OH na posledním stereogenním uhlíku: D má OH vpravo, L vlevo.'], ano: 'Uzavřením kruhu vznikne další stereogenní centrum, proto má každý cukr také anomery α a β.', ret: ['Izomery na dvojných vazbách', n => `Na čtyřech dvojných vazbách řetězce je možných ${n} izomerů. Zde jsou čtyři nejznámější.`], pair: 'enantiomery',
      kon: 'Konstituční izomery', konT: 'Stejný souhrnný vzorec, jiné pořadí vazeb.', all: (f, n) => `Vzorec ${f} má přesně ${n} ${n < 5 ? 'konstituční izomery' : 'konstitučních izomerů'}.`, sc: { carb: 'Zobrazeny jsou všechny aldehydy a ketony s tímto vzorcem.', acid: 'Zobrazeny jsou všechny karboxylové kyseliny a estery s tímto vzorcem.', benz: 'Zobrazeny jsou všechny izomery s benzenovým jádrem.', pos: 'Zobrazeny jsou polohové izomery.' }, more: 'Další látky ve sbírce se stejným vzorcem', conf: 'Konformace téže molekuly', confT: 'Vznikají otočením kolem jednoduché vazby. Nejsou to samostatné látky.',
      cnt: 'Počet stereoizomerů', cC: (n, m) => `Molekula má ${n} ${n < 5 ? 'stereogenní centra' : 'stereogenních center'}, proto může mít nejvýše 2<sup>${n}</sup> = ${m} stereoizomerů. Látka s tímto názvem je jeden z nich.`, cD: (n, m) => `Na ${n} dvojných vazbách je možná izomerie E/Z, proto může mít molekula nejvýše 2<sup>${n}</sup> = ${m} stereoizomerů. Látka s tímto názvem je jeden z nich.`
    }
  };
  // doložené príklady, v ktorých izoméry nie sú iba iným usporiadaním toho istého iónu
  const DOC = [
    { k: 'ln', ids: [], i: [['[Co(NO2)(NH3)5]Cl2', '', '', 'žltý', 'žlutý'], ['[Co(ONO)(NH3)5]Cl2', '', '', 'červený', 'červený']] },
    { k: 'hyd', ids: ['craq6-3', 'crclaq5', 'crcl2aq4'], i: [['[Cr(H2O)6]Cl3', 'chlorid hexaakvachromitý', 'chlorid hexaaquachromitý', 'fialový', 'fialový'], ['[CrCl(H2O)5]Cl2·H2O', 'monohydrát chloridu pentaakva-chloridochromitého', 'monohydrát chloridu pentaaqua-chloridochromitého', 'modrozelený', 'modrozelený'], ['trans-[CrCl2(H2O)4]Cl·2H2O', '', '', 'tmavozelený', 'tmavě zelený']] },
    { k: 'ion', ids: ['coam5br'], i: [['[CoBr(NH3)5]SO4', 'síran pentaammin-bromidokobaltitý', 'síran pentaammin-bromidokobaltitý', 'fialový', 'fialový'], ['[Co(SO4)(NH3)5]Br', 'bromid pentaammin-sulfátokobaltitý', 'bromid pentaammin-sulfatokobaltitý', 'červený', 'červený']] },
    { k: 'coo', ids: ['coam6-3', 'crcn6-3', 'cram6-3', 'cocn6-3'], i: [['[Co(NH3)6][Cr(CN)6]', 'hexakyanidochromitan hexaamminkobaltitý', 'hexakyanidochromitan hexaamminkobaltitý'], ['[Cr(NH3)6][Co(CN)6]', 'hexakyanidokobaltitan hexaamminchromitý', 'hexakyanidokobaltitan hexaamminchromitý']] },
    { k: 'coo', ids: ['cuam4', 'cucl4-2'], i: [['[Cu(NH3)4][PtCl4]', 'tetrachloridoplatnatan tetraamminmeďnatý', 'tetrachloridoplatnatan tetraamminměďnatý'], ['[Pt(NH3)4][CuCl4]', 'tetrachloridomeďnatan tetraamminplatnatý', 'tetrachloridoměďnatan tetraamminplatnatý']] },
    { k: 'pol', ids: ['ptam4', 'ptcl4m', 'cispt', 'transpt'], i: [['[PtCl2(NH3)2]', 'diammin-dichloridoplatnatý komplex', 'diammin-dichloridoplatnatý komplex'], ['[Pt(NH3)4][PtCl4]', 'tetrachloridoplatnatan tetraamminplatnatý', 'tetrachloridoplatnatan tetraamminplatnatý']] }
  ];
  let D = { g: [], k: {}, s: [], r: {}, c: {} }, C = null; // C = { list, V, L, li, nm, chem }
  const init = (data, ctx) => { D = data; C = ctx; Object.keys(bank).forEach(k => delete bank[k]); }, bank = {}, by = id => C.list().find(x => x.id === id), nameOf = (x, li) => x[li ? 'cs' : 'sk'];
  const bare = s => s.replace(/^(cis|trans|fac|mer)-/, ''), sysOf = (x, li) => { const v = nameOf(x, li); return v[2] ? v[1] : v[0]; };
  function twin(m, k) { // ten istý komplex v inom usporiadaní, ak je v zbierke
    const l = bank[m.f] || (bank[m.f] = C.list().filter(x => x.c === 'kom' && x.f === m.f && (C.V[x.id] || {}).cx).map(x => { const cx = C.V[x.id].cx; return [G[cx.t] && cx.m.length === 1 && cx.d.length === G[cx.t].n ? keyCx(cx) : '', x]; })); return l.filter(x => k.includes(x[0])).map(x => x[1])[0];
  }
  const LABILE = new Set(['Mg', 'Ca', 'Zn', 'Cu']);
  const doc = (ok, m, li) => DOC.filter(ok).map(x => { const T = X[li ? 'cs' : 'sk'], w = T.doc[x.k]; return { k: x.k, h: w[0], p: [w[1]], i: x.i.map(y => { const z = C.salts().find(q => q.f === y[0]); return { f: y[0], n: z ? nameOf(z, li)[0] : y[1 + li], y: y[3 + li] || '', id: z && z.id, cur: y[0] === m.f }; }) }; });
  // oddiely s izomérmi látky m: [{ h, p, i: [{ n, y, d, id, e }] }]; d vracia kresbu
  function sections(m, li = 0) {
    if (!C || !m || m.tol) return []; if (!m.a) return doc(x => x.i.some(y => y[0] === m.f), m, li); const T = X[li ? 'cs' : 'sk'], out = [], v = C.V[m.id] || {}, seen = new Set([m.id]), q = (/\^(\d*)([+-])/.exec(m.f || '') || []), ch = q[2] ? (+q[1] || 1) * (q[2] === '-' ? -1 : 1) : 0;
    const cxd = (o, l) => () => Vzorce.complex(o, { q: ch, label: l });
    if (v.cx) {
      const r = of(v.cx, m.id), base = bare(sysOf(m, li)), key = r && keyCx(v.cx);
      if (r) {
        const it = r.map(x => {
          const tw = twin(m, [x.k, x.m]), one = (c, o, ix, id) => { const sy = ix ? `(${ix})-${base}` : '', n = x.lab || c || !ix ? (c ? c + '-' : '') + (x.lab ? x.lab + '-' : '') + base : sy; return { n, y: sy === n ? '' : sy, d: cxd(o, n), id, cur: x.k === key || x.m === key }; };
          if (tw) seen.add(tw.id); const a = one(x.ch, x.o, x.ix, tw && tw.id); if (x.pair) { a.e = one(x.ch2, x.o2, x.ix2, tw && tw.id); } return a;
        });
        if (r.length === 1 && r[0].pair) it[0].cur = it[0].e.cur = false, it[0].id = it[0].e.id = null; const lab = r.map(x => x.lab).join(), miss = r.length > 1 && it.some(x => !x.id && !(x.e && x.e.id)); out.push({ k: 'cx', h: r.length > 1 ? T.sp : T.opH, p: [/cis|trans/.test(lab) ? T.ct : '', /fac|mer/.test(lab) ? T.fm : '', r.some(x => x.ch) ? T.dl : '', r.some(x => x.ix) ? T.ix : '', r.some(x => x.ch) && LABILE.has(v.cx.m[0]) ? T.lab : '', miss ? T.pos : ''].filter(Boolean), i: it });
      }
      const lg = ((m.d || {}).l || []).map(x => x[0]), ln = lg.some(x => x === 'NO2' || x === 'ONO') ? 'NO2' : lg.some(x => x === 'NCS' || x === 'SCN') ? 'NCS' : '';
      if (ln) {
        const i = []; if (/^coam5(no2|ono)$/.test(m.id)) ['coam5no2', 'coam5ono'].forEach(id => { const x = by(id); seen.add(id); i.push({ n: nameOf(x, li)[0], y: sysOf(x, li).replace(/nitrito(?=k)|nitro(?=k)/, id === 'coam5ono' ? '(nitrito-κO)' : '(nitrito-κN)'), d: cxd(C.V[id].cx, nameOf(x, li)[0]), id, cur: id === m.id }); });
        if (m.id === 'coam5ncs') { const o = JSON.parse(JSON.stringify(v.cx)); o.d.forEach(d => { if (d[0] === 'N|C|S') d[0] = 'S|C|N'; }); const n = sysOf(m, li), s = n.replace(/izotiokyan|isothiokyan/, x => x.replace(/^i[sz]o/, '')); i.push({ n, y: n.replace(/i[sz]o(th?iokyan[áa]to)/, '($1-κN)'), d: cxd(v.cx, n), id: m.id, cur: true }, { n: s, y: s.replace(/(th?iokyan[áa]to)/, '($1-κS)'), d: cxd(o, s) }); }
        if (i.length || out.length) out.push({ k: 'ln', h: T.lnH, p: [T.ln[ln]], i });
      }
      out.push(...doc(x => x.ids.includes(m.id), m, li));
    }
    const on = x => +!!(x.cur || x.e && x.e.cur), put = e => { const id = [].concat(e.id || []), x = id.length === 1 ? by(id[0]) : null, n = e.n ? e.n[li] : nameOf(x, li)[0], y = e.y ? e.y[li] : e.n ? '' : nameOf(x, li)[1], dr = e.d || x && ((C.V[x.id] || {}).sk || (C.V[x.id] || {}).gm && { G: C.V[x.id].gm }); id.forEach(k => seen.add(k)); return { n, y, id: id.length > 1 && id.includes(m.id) ? m.id : id[0], ids: id.length > 1 ? id : null, cur: id.includes(m.id), d: dr ? () => dr.G ? Vzorce.geo(dr.G, { label: n }) : dr.F ? Vzorce.fischer(dr.F, { label: n }) : Vzorce.skel(dr, { label: n }) : x && x.l ? () => Lewis.draw(x.l, { pairs: false, label: n }) : null, e: e.e ? put(e.e) : null }; };
    const set = D.s[D.r[m.id]]; if (set) {
      const many = set.i.length > 1, k = set.k === 'opt' && many ? 'mix' : set.k, tx = T[k], fn = typeof tx[1] === 'function'; out.push({ k: 'st', h: tx[0], p: [fn ? tx[1](set.z) : tx[1], k === 'kruh' && set.i.some(x => x.e) ? T.opt[1] : '', set.k === 'cukor' && /^(aldo|keto|deoxy)/.test(set.t) && !/tetr/.test(set.t) ? T.ano : ''].filter(Boolean), i: set.i.map(put).sort((a, b) => set.i.length > 4 ? on(b) - on(a) : 0) });
    }
    const c = D.c[m.id]; if (c) out.push({ k: 'n', h: T.cnt, p: [c[0] ? T.cC(c[0], 2 ** (c[0] + c[1])) : T.cD(c[1], 2 ** c[1])], i: (c[2] || []).map(id => put({ id })), many: 2 ** (c[0] + c[1]) });
    const g = D.g[D.k[m.id]]; if (g) out.push({ k: 'kon', h: T.kon, p: [g.s === 'all' ? T.all(C.chem(g.f), g.i.length) : T.konT + ' ' + T.sc[g.s]], i: g.i.map(put) });
    if (m.c !== 'kom') { // ostatné látky zo zbierky s rovnakým zložením a nábojom
      const key = x => { const o = {}; x.a.forEach(a => { o[a[0]] = (o[a[0]] || 0) + 1; }); return JSON.stringify(Object.entries(o).sort()) + (/\^.*/.exec(x.f || '') || [''])[0]; }, me = key(m), nb = x => nameOf(x, li)[0].split(', ')[0], same = C.list().filter(x => x !== m && x.c !== 'kom' && !x.tol && x.a.length === m.a.length && key(x) === me), conf = same.filter(x => nb(x) === nb(m)), rest = same.filter((x, i) => !seen.has(x.id) && nb(x) !== nb(m) && same.findIndex(y => nb(y) === nb(x)) === i), card = x => ({ n: nameOf(x, li)[0], y: nameOf(x, li)[1], id: x.id, d: (C.V[x.id] || {}).sk ? () => Vzorce.skel(C.V[x.id].sk, { label: nameOf(x, li)[0] }) : x.l ? () => Lewis.draw(x.l, { pairs: false, label: nameOf(x, li)[0] }) : null });
      if (rest.length) out.push({ k: 'kon2', h: g ? T.more : T.kon, p: g ? [] : [T.konT + ' ' + T.more + '.'], i: rest.map(card) }); if (conf.length) out.push({ k: 'conf', h: T.conf, p: [T.confT], i: conf.map(x => ({ n: nameOf(x, li)[0], y: '', id: x.id, d: null })) });
    } else { const nb = x => nameOf(x, li)[0].split(', ')[0], conf = C.list().filter(x => x !== m && x.c === 'kom' && x.f === m.f && nb(x) === nb(m)); if (conf.length) out.push({ k: 'conf', h: T.conf, p: [T.confT], i: conf.map(x => ({ n: nameOf(x, li)[0], y: '', id: x.id, d: null })) }); }
    return out;
  }
  const count = s => s.reduce((a, x) => a + x.i.reduce((b, y) => b + (y.e ? 2 : 1), 0), 0), has = m => sections(m).length > 0;
  const size = d => d.svg.replace('<svg ', `<svg style="width:${(d.w * 1.12).toFixed(0)}px" `);
  const zl = n => C.nm(n).replace(/\)(?=[a-zá-ž])/g, ')<wbr>'); // miesto, kde sa dlhý názov smie zalomiť
  function card(x, li, href) { // jedna karta alebo dvojica zrkadlových obrazov
    const T = X[li ? 'cs' : 'sk'], in1 = y => { const a = y.id && !y.cur && href(y.id), b = `${y.f ? `<span class="izf">${C.chem(y.f)}</span>` : y.d ? `<span class="izd">${size(y.d())}</span>` : ''}<b>${zl(y.n)}</b>${y.y ? `<small>${zl(y.y)}</small>` : ''}${y.cur ? `<em>${T.cur}</em>` : ''}`; return a ? `<a href="${a}" data-id="${y.id}">${b}</a>` : `<div${y.cur ? ' aria-current="true"' : ''}>${b}</div>`; };
    return x.e ? `<li class="izp" title="${T.pair}">${in1(x)}${in1(x.e)}</li>` : `<li>${in1(x)}</li>`;
  }
  const html = (s, li, href) => s.map(x => `<section class="izs"><h3>${x.h}</h3>${x.p.map(p => `<p>${p}</p>`).join('')}${x.i.length ? `<ul class="izg">${x.i.map(y => card(y, li, href)).join('')}</ul>` : ''}</section>`).join('');
  return { all, of, keyCx, units, G, PR, X, DOC, init, sections, count, has, card, html };
})();
if (typeof module !== 'undefined') module.exports = Izo;
