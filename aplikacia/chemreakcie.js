/* Reakcie: hľadanie, druhy a stránka jednej reakcie. Údaje reakcie.json a reakcie-sk.json / reakcie-cs.json vyrába tools/reakcie/data.js */
(() => {
  const $ = id => document.getElementById(id), store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('chemsymmetry.' + k)); localStorage.setItem('chemsymmetry.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const me = document.querySelector('script[data-v]'), DIR = new URL('.', me.src).href, VER = me.dataset.v || '', BASE = location.pathname, param = k => new URLSearchParams(location.search).get(k) || '';
  const TX = {
    sk: { t: 'Reakcie', all: 'Všetky reakcie', back: 'Všetky reakcie', backL: 'Späť na zoznam', ph: 'Napríklad horenie metánu alebo NaOH + HCl', phs: 'Napríklad horenie metánu', fnd: 'Nájdené reakcie', find: 'Hľadať reakciu', dom: ['Všetky', 'Anorganika', 'Organika'], domL: 'Odbor', type: 'Druh reakcie', any: 'Všetky druhy', bal: ['Vyčíslené', 'Nevyčíslené'], bal1: ['Vyčíslená', 'Nevyčíslená'], balL: 'Koeficienty', st: 'Skupenstvá', ox: 'Oxidačné čísla', ion: 'Iónový zápis', form: ['Celá rovnica', 'Úplný iónový zápis', 'Skrátený iónový zápis'], formL: 'Zápis rovnice', states: { s: 'tuhá látka', l: 'kvapalina', g: 'plyn', a: 'rozpustené vo vode', r: 'rozpustené v inom rozpúšťadle' }, why: 'Prečo prebieha', el: 'Prenos elektrónov', oxi: 'Oxidácia', red: 'Redukcia', ra: 'Redukčné činidlo', oa: 'Oxidačné činidlo', sub: 'Látky v reakcii', cond: 'Podmienky', en: 'Energia pri 25 °C', src: 'Zdroj', srcs: 'Zdroje', step: 'Vyčísliť krok za krokom', rel: 'Podobné reakcie', none: 'Nič sa nenašlo. Skúste iné slovo alebo vzorec.', wth: 'Reakcie, v ktorých je', clr: 'Zrušiť', n: n => `${num(n)} ${n === 1 ? 'reakcia' : n > 1 && n < 5 ? 'reakcie' : 'reakcií'}`, exo: 'teplo sa uvoľňuje (exotermická reakcia)', endo: 'teplo sa spotrebúva (endotermická reakcia)', same: 'Oxidačné čísla sa nemenia, reakcia nie je redoxná.', formal: 'Oxidačné čísla sa menia iba formálne, reakcia sa k redoxným neradí.', per: 'Hodnoty platia pre celú vyčíslenú rovnicu.', hk: ['', 'Záporná Δ<sub>r</sub>G° znamená, že produkty sú stálejšie a reakcia môže prebiehať sama. O rýchlosti nehovorí nič.', 'Kladná Δ<sub>r</sub>G° znamená, že v rovnováhe prevažujú látky na ľavej strane.', 'Kladná Δ<sub>r</sub>G° znamená, že pri 25 °C reakcia sama neprebieha. Entropia však rastie, preto ju umožní vysoká teplota.', 'Kladná Δ<sub>r</sub>G° znamená, že energiu musí dodať elektrický prúd.', 'Kladná Δ<sub>r</sub>G° znamená, že energiu musí dodať svetlo alebo elektrický výboj.', 'Hodnota platí pre čisté látky a roztoky s koncentráciou 1 mol/l. K produktom reakciu posúva vyššia koncentrácia, nadbytok jednej látky alebo unikajúci plyn.'], nad: 'Elektróny odovzdané pri oxidácii prenáša NAD<sup>+</sup> alebo FAD.' },
    cs: { t: 'Reakce', all: 'Všechny reakce', back: 'Všechny reakce', backL: 'Zpět na seznam', ph: 'Například hoření methanu nebo NaOH + HCl', phs: 'Například hoření methanu', fnd: 'Nalezené reakce', find: 'Hledat reakci', dom: ['Všechny', 'Anorganika', 'Organika'], domL: 'Obor', type: 'Druh reakce', any: 'Všechny druhy', bal: ['Vyčíslené', 'Nevyčíslené'], bal1: ['Vyčíslená', 'Nevyčíslená'], balL: 'Koeficienty', st: 'Skupenství', ox: 'Oxidační čísla', ion: 'Iontový zápis', form: ['Celá rovnice', 'Úplný iontový zápis', 'Zkrácený iontový zápis'], formL: 'Zápis rovnice', states: { s: 'pevná látka', l: 'kapalina', g: 'plyn', a: 'rozpuštěné ve vodě', r: 'rozpuštěné v jiném rozpouštědle' }, why: 'Proč probíhá', el: 'Přenos elektronů', oxi: 'Oxidace', red: 'Redukce', ra: 'Redukční činidlo', oa: 'Oxidační činidlo', sub: 'Látky v reakci', cond: 'Podmínky', en: 'Energie při 25 °C', src: 'Zdroj', srcs: 'Zdroje', step: 'Vyčíslit krok za krokem', rel: 'Podobné reakce', none: 'Nic se nenašlo. Zkuste jiné slovo nebo vzorec.', wth: 'Reakce, ve kterých je', clr: 'Zrušit', n: n => `${num(n)} ${n === 1 ? 'reakce' : n > 1 && n < 5 ? 'reakce' : 'reakcí'}`, exo: 'teplo se uvolňuje (exotermická reakce)', endo: 'teplo se spotřebovává (endotermická reakce)', same: 'Oxidační čísla se nemění, reakce není redoxní.', formal: 'Oxidační čísla se mění jen formálně, reakce se k redoxním neřadí.', per: 'Hodnoty platí pro celou vyčíslenou rovnici.', hk: ['', 'Záporná Δ<sub>r</sub>G° znamená, že produkty jsou stálejší a reakce může probíhat sama. O rychlosti neříká nic.', 'Kladná Δ<sub>r</sub>G° znamená, že v rovnováze převažují látky na levé straně.', 'Kladná Δ<sub>r</sub>G° znamená, že při 25 °C reakce sama neprobíhá. Entropie však roste, proto ji umožní vysoká teplota.', 'Kladná Δ<sub>r</sub>G° znamená, že energii musí dodat elektrický proud.', 'Kladná Δ<sub>r</sub>G° znamená, že energii musí dodat světlo nebo elektrický výboj.', 'Hodnota platí pro čisté látky a roztoky s koncentrací 1 mol/l. K produktům reakci posouvá vyšší koncentrace, nadbytek jedné látky nebo unikající plyn.'], nad: 'Elektrony odevzdané při oxidaci přenáší NAD<sup>+</sup> nebo FAD.' }
  };
  let L = param('jazyk'); if (L === 'sk' || L === 'cs') store('lang', L); else L = store('lang'); if (L !== 'sk' && L !== 'cs') L = /^cs/i.test(navigator.language || '') ? 'cs' : 'sk';
  let D, R, S, W = {}, T = TX[L], li = L === 'sk' ? 0 : 1, cur = null, scroll = 0, shown = [], done = 0, seen = null;
  const F = { q: '', t: '', d: 0, s: -1 }, V = Object.assign({ b: 1, s: 0, o: 0 }, store('rk')); V.i = 0; V.f = 0; // V: vyčíslené, skupenstvá, oxidačné čísla, iónový zápis v zozname, zápis na stránke reakcie
  const nrm = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), num = (v, d) => { const [a, b] = (d === undefined ? String(v) : v.toFixed(d)).replace('-', '−').split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + (b ? ',' + b : ''); };

  /* ---------- zápis vzorcov a rovníc ---------- */
  const ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'], val = s => { const [a, b] = s.split('/'); return a / (b || 1); };
  const one = s => { const [a, b] = s.split('/'), g = a > 0 ? '+' : a < 0 ? '−' : ''; return !b ? g + ROM[Math.abs(a)] : b <= 10 ? `${g}${Math.abs(a)}/${b}` : g + Math.abs(a / b).toFixed(2).replace('.', ','); }, cls = z => { const v = z.split(',').map(val); return v.every(x => x > 0) ? 'p' : v.every(x => x < 0) ? 'n' : 'z'; };
  function fm(f, z) { // vzorec; z sú oxidačné čísla nad značkami
    const [b, q] = f.replace(/\{[^}]*\}/g, '').split('^'), d = z ? z.split(' ') : null; if (b === 'e') return 'e<sup>−</sup>'; let i = 0, k = 0, h = '', pre = '';
    while (i < b.length) {
      const r = b.slice(i); let m = /^([A-Z][a-z]?)(\d*)/.exec(r);
      if (m) { const s = m[1] + (m[2] ? `<sub>${m[2]}</sub>` : ''), v = d && d[k++]; h += v ? `<span class="on ${cls(v)}${v.length > 3 ? ' w' : ''}"><i>${v.split(',').map(one).join(', ')}</i><span>${s}</span></span>` : s; }
      else if ((m = /^\d+/.exec(r))) h += /[)\]]/.test(pre) ? `<sub>${m[0]}</sub>` : m[0];
      else { m = [r[0]]; h += r[0] === 'n' && pre === ']' ? '<sub>n</sub>' : r[0] === '·' ? ' · ' : esc(r[0]); }
      pre = m[0].slice(-1); i += m[0].length;
    }
    return h + (q ? `<sup>${q.replace('-', '−')}</sup>` : '');
  }
  const side = s => s.split(' ').map(t => { const m = /^(\d*)(n?)\.(\d+)([slgar]?)$/.exec(t); return { c: +(m[1] || 1), n: !!m[2], i: +m[3], s: m[4] }; }), parts = e => e.split('>').map(side), STN = { a: 'aq', r: 'sln' };
  const coef = x => (x.c > 1 ? x.c : '') + (x.n ? 'n' : ''), term = (x, o) => { const y = S[x.i], c = o.b ? coef(x) : ''; return `<span class="sp${y.f.length > 15 ? ' lng' : ''}">${c ? `<b>${c}</b>` : ''}${o.o && y.z ? `<span class="rxf">${fm(y.f, y.z)}</span>` : fm(y.f)}${o.s && x.s ? `<small class="sst">(${STN[x.s] || x.s})</small>` : ''}</span>`; };
  const arrow = (rev, c) => `<span class="rar${rev ? ' rv' : ''}">${c ? `<small>${c}</small>` : ''}<i aria-label="${rev ? '⇌' : '→'}" role="img"></i></span>`;
  const eq = (e, o, rev, c) => { const [l, r] = parts(e), j = X => X.map(x => term(x, o)).join('<span class="pl">+</span>'); return `${j(l)}${arrow(rev, c)}${j(r)}`; };
  const nb = s => s.replace(/(^|[\s(>])([aiouvszkAIOUVSZK]) /g, '$1$2\u00a0'); // jednopísmenové slovo neostane na konci riadka
  const txt = s => nb(s).replace(/\{([^}]+)\}/g, (m, f) => `<span class="nw">${fm(f)}</span>`);

  /* ---------- údaje ---------- */
  function init(d) {
    D = d; S = d.sp.map(x => ({ f: x[0], n: [x[1], x[2]], c: x[3], z: x[4], r: [], k: x[0].replace(/\{[^}]*\}/g, '').replace(/[^A-Za-z0-9]/g, '') }));
    R = d.r.map((x, i) => ({ i, id: x[0], ch: x[1], k: x[2].split(' ').filter(Boolean), u: x[3].split(' ').filter(Boolean), d: x[4], c: x[5], fl: x[6], e: x[7], ef: x[8], en: x[9], x: x[10], h: x[11], z: x[12].split(' '), n: [x[13], x[14]], a: x[15] }));
    R.forEach(r => { r.s = [...new Set(parts(r.e).flat().map(x => x.i))]; r.s.forEach(i => S[i].r.push(r.i)); });
    const g = {}; S.forEach((s, i) => { s.g = s.n[0] ? g[s.n[0]] = g[s.n[0]] || [] : []; s.g.push(i); }); for (const k in g) if (g[k].length > 1) { const r = [...new Set(g[k].flatMap(i => S[i].r))].sort((a, b) => a - b); g[k].forEach(i => { S[i].r = r; }); } // tá istá látka zapísaná dvoma vzorcami
  }
  const TRIV = { 'NH3': 'čpavok čpavek', 'CaCO3': 'vápenec mramor krieda křída kalcit', 'CaO': 'pálené vápno', 'Ca(OH)2': 'hasené hašené vápno', 'NaCl': 'kuchynská soľ kuchyňská sůl', 'CuSO4·5H2O': 'modrá skalica skalice', 'CH3CH2OH': 'lieh líh alkohol', 'C2H5OH': 'lieh líh alkohol', 'CH3COOH': 'ocot ocet', 'NaOH': 'lúh louh', 'KOH': 'lúh louh', 'Na2CO3': 'sóda soda', 'Na2CO3·10H2O': 'kryštálová krystalová sóda soda', 'NaHCO3': 'jedlá sóda soda', 'HCl': 'kyselina soľná solná', 'KMnO4': 'hypermangán hypermangan', 'NH4Cl': 'salmiak', 'N2O': 'rajský plyn', 'CaSO4·2H2O': 'sadrovec sádrovec', '(CaSO4)2·H2O': 'sadra sádra', 'Na2S2O3': 'ustaľovač ustalovač', 'K2CO3': 'potaš', 'KNO3': 'liadok ledek', 'NaNO3': 'liadok ledek', 'HCHO': 'formalín', 'SiO2': 'kremeň piesok křemen písek', 'Fe2O3': 'hrdza rez hematit', 'Fe3O4': 'magnetit', 'FeS2': 'pyrit', 'PbS': 'galenit', 'ZnS': 'sfalerit', 'HgS': 'rumelka cinabarit', 'Al2O3': 'korund', 'MnO2': 'burel', 'CaC2': 'karbid', 'TiO2': 'titánová titanová beloba běloba', 'CaF2': 'kazivec', 'BaSO4': 'baryt', 'Na2SiO3': 'vodné vodní sklo', 'C6H5OH': 'karbol', 'C12H22O11': 'cukor cukr', 'C6H12O6': 'cukor cukr' }; // bežné názvy, podľa ktorých sa hľadá
  const words = s => nrm(s).split(/[^a-z0-9]+/).filter(Boolean);
  function index() { // slová: názov, látky, druhy a ďalšie výrazy; obidva jazyky
    if (R[0].w) return; const kw = {}; for (const k in D.k) kw[k] = words(D.k[k][0] + ' ' + D.k[k][1]); for (const k in D.u) kw[k] = words(D.u[k][1] + ' ' + D.u[k][2]); S.forEach(s => { s.w = [...new Set(words(s.n[0] + ' ' + s.n[1] + ' ' + (TRIV[s.f] || '')))]; s.kl = s.k.toLowerCase(); });
    R.forEach(r => { r.w = [words(r.n[0]), words(r.n[1])]; r.l = parts(r.e)[0].map(x => x.i); r.si = [r.ef, r.en].filter(Boolean).flatMap(e => parts(e).flat().map(x => x.i)); r.w2 = [...new Set(r.s.flatMap(i => S[i].w))]; r.w3 = [...new Set([...r.a.split(' '), ...r.k.concat(r.u).flatMap(k => kw[k])])]; });
  }
  const STOP = new Set('a s so se v vo ve z zo ze do k ku ke na o i alebo nebo reakcia reakcie reakce reakci rovnica rovnice'.split(' '));
  function search(q, base) {
    index(); const raw = q.replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).split(/[\s,;]+|(?:^|\s)[+=→⇌](?=\s|$)|->/).map(x => x.replace(/^[+=]+|[=→⇌]+$/g, '')).filter(Boolean), full = words(q).join(' ');
    let tk = raw.flatMap(x => /\d|^[A-Z(\[]/.test(x) && /^[A-Za-z0-9()[\]·^+\-−]+$/.test(x) ? x.split(/\+(?=[A-Z(\[])/) : [x]).map(x => ({ x: x.replace(/\^?\d*[+−-]+$/, m => m.replace(/[^0-9]/g, '')).replace(/[^A-Za-z0-9]/g, ''), n: words(x), up: /^[(\[]?[A-Z]/.test(x) })).filter(t => t.x || t.n.length); const cut = tk.filter(t => t.up && t.x.length < 3 || t.n.some(w => !STOP.has(w))); if (cut.length) tk = cut; if (!tk.length) return base;
    const run = loose => { const hit = (ws, t) => ws.some(w => w.startsWith(t) || loose && t.length > 3 && (w.startsWith(t.slice(0, Math.max(4, t.length - 2))) || w.length > 2 && t.startsWith(w) && t.length - w.length < 3)), out = [];
      const stem = t => t.length > 3 ? t.replace(/[aeiouy]+$/, '') : t, near = (ws, t) => { const s = stem(t); return s.length > 2 && ws.some(w => w.startsWith(s) && w.length - s.length < 3); }; // iný pád toho istého slova
      const fs = tk.map(t => { const l = t.x.toLowerCase(), ex = new Set(), pr = new Set(); if (l) S.forEach((s, i) => { if (t.up && t.x.length < 4 ? s.k === t.x : s.kl === l) ex.add(i); else if (l.length > 2 && /\d/.test(l) && s.kl.startsWith(l)) pr.add(i); }); if (!ex.size && l.length < 3) S.forEach((s, i) => { if (s.kl === l) ex.add(i); }); [...ex].forEach(i => S[i].g.forEach(j => ex.add(j))); return { ex, pr, only: l.length < 3 && ex.size > 0 }; });
      for (const r of base) { let sum = 0, ok = true, name = false; for (let j = 0; j < tk.length && ok; j++) { const t = tk[j], f = fs[j]; let p = r.s.some(i => f.ex.has(i)) ? 4 : r.si.some(i => f.ex.has(i)) ? 3 : 0;
        if (!f.only && t.n.length) { const all = (h, ws) => t.n.every(w => h(ws, w)); let q = all(near, r.w[li]) ? 5 : all(hit, r.w[li]) ? 4 : all(near, r.w[1 - li]) ? 4.5 : all(hit, r.w[1 - li]) ? 3.5 : 0; if (q) name = true; if (t.n.every(w => w.length > 2 && r.w2.includes(w))) q = Math.max(q, 2.5) + 2.5; else if (!q) q = all(hit, r.w2) ? 2.5 : all(hit, r.w3) ? 2 : 0; p = Math.max(p, q); }
        if (!p && r.s.some(i => f.pr.has(i))) p = 1; if (!p) ok = false; sum += p; if (r.l.some(i => f.ex.has(i))) sum += .3; }
        if (ok) { const nm = r.w[li].join(' '); if (full && nm.startsWith(full)) sum += 6; if (full && nm === full) sum += 6; out.push([sum - (name ? r.n[li].length / 200 : 0), r]); } }
      return out.sort((a, b) => b[0] - a[0] || a[1].i - b[1].i).map(x => x[1]); };
    const a = run(false); return a.length ? a : run(true);
  }
  const pass = (r, skip) => (skip === 'd' || !F.d || r.d === F.d - 1) && (skip === 't' || !F.t || r.k.includes(F.t)) && (F.s < 0 || r.s.some(i => S[F.s].g.includes(i))) && (!V.i || r.en);

  /* ---------- zoznam ---------- */
  const seg = (k, o, v, l) => `<div class="seg" role="group" aria-label="${l}">${o.map((n, i) => `<button type="button" data-${k}="${i}" aria-pressed="${i === v}">${n}</button>`).join('')}</div>`, tog = (k, n) => `<button type="button" class="tgl" data-g="${k}" aria-pressed="${!!V[k]}">${n}</button>`;
  const kn = k => D.k[k][li], head = k => D.k[k][4 + li] || kn(k);
  const opt = () => ({ b: V.b, s: V.s, o: V.o });
  const row = (r, o) => `<li><a href="#${r.id}" data-r="${r.i}"><b>${esc(r.n[li])}</b><span class="rqs">${o ? eq(r.e, o, r.fl & 1) : eq(V.i ? r.en : r.e, opt(), r.fl & 1)}</span></a></li>`;
  function side0() { // druhy s počtami pre zvolený odbor a hľadanie
    const base = R.filter(r => pass(r, 't')), pool = F.q ? search(F.q, base) : base, n = {}; pool.forEach(r => r.k.forEach(k => { n[k] = (n[k] || 0) + 1; }));
    $('rkt').innerHTML = `<button type="button" data-t="" aria-pressed="${!F.t}"><span>${T.any}</span><i>${num(pool.length)}</i></button>` + D.g.map(g => { const ks = g[3].filter(k => n[k] || k === F.t); return ks.length ? `<h3>${g[1 + li]}</h3>${ks.map(k => `<button type="button" data-t="${k}" aria-pressed="${k === F.t}"><span>${kn(k)}</span><i>${num(n[k] || 0)}</i></button>`).join('')}` : ''; }).join('');
    $('rks').innerHTML = `<option value="">${T.any} (${num(pool.length)})</option>` + D.g.map(g => { const ks = g[3].filter(k => n[k] || k === F.t); return ks.length ? `<optgroup label="${g[1 + li]}">${ks.map(k => `<option value="${k}"${k === F.t ? ' selected' : ''}>${kn(k)} (${num(n[k] || 0)})</option>`).join('')}</optgroup>` : ''; }).join('');
    return F.t ? pool.filter(r => r.k.includes(F.t)) : pool;
  }
  function more() { // riadky sa dopĺňajú pri posúvaní
    const el = $('rkl'), end = Math.min(shown.length, done + 60); let h = '', open = done > 0 && !F.q; for (; done < end; done++) { const r = shown[done], c = !F.q && (!done || shown[done - 1].ch !== r.ch); if (c) { if (h) { put(el, h); h = ''; } el.insertAdjacentHTML('beforeend', `<h3>${D.ch[r.ch][li]}</h3><ul class="rkr"></ul>`); } else if (F.q && !done) el.insertAdjacentHTML('beforeend', '<ul class="rkr"></ul>'); h += row(r); } if (h) put(el, h); $('rkm').hidden = done >= shown.length;
  }
  const put = (el, h) => el.querySelector('.rkr:last-of-type').insertAdjacentHTML('beforeend', h);
  function list(keep) {
    shown = side0(); done = 0; $('rkl').innerHTML = shown.length ? '' : `<p class="muted">${T.none}</p>`; more();
    $('rkh').innerHTML = `<div class="rhh"><h2>${F.s >= 0 ? `${T.wth} ${esc(S[F.s].n[li] || S[F.s].f)}` : F.t ? head(F.t) : F.q ? T.fnd : T.all}</h2><p class="muted">${T.n(shown.length)}</p>${F.s >= 0 ? `<button type="button" class="link" data-clr>${T.clr}</button>` : ''}</div>${F.t && F.s < 0 ? `<p class="rth">${nb(D.k[F.t][2 + li])}</p>` : ''}`;
    $('rkv').innerHTML = seg('b', T.bal, V.b ? 0 : 1, T.balL) + tog('s', T.st) + tog('o', T.ox) + tog('i', T.ion); $('rkd').innerHTML = T.dom.map((n, i) => `<button type="button" data-d="${i}" aria-pressed="${i === F.d}">${n}</button>`).join('');
    if (!keep) top(); $('rkl').classList.toggle('hasox', !!V.o);
  }
  const top = (y = 0) => { $('main').scrollTop = y; scrollTo(0, y); }, pos = () => Math.max($('main').scrollTop, scrollY);
  const query = () => { const p = new URLSearchParams(); if (param('jazyk')) p.set('jazyk', L); if (F.d) p.set('odbor', ['', 'anorganicka', 'organicka'][F.d]); if (F.t) p.set('druh', F.t); if (F.s >= 0) p.set('latka', S[F.s].f); if (F.q) p.set('hladaj', F.q); const s = p.toString(); return s ? '?' + s : ''; };
  const url = h => BASE + query() + (h ? '#' + h : ''), sync = () => history.replaceState(history.state, '', url(cur ? cur.id : ''));
  function readUrl() { F.d = { anorganicka: 1, organicka: 2 }[param('odbor')] || 0; F.t = D.k[param('druh')] ? param('druh') : ''; F.s = param('latka') ? S.findIndex(s => s.f === param('latka')) : -1; F.q = param('hladaj').trim(); $('rkq').value = F.q; }

  /* ---------- jedna reakcia ---------- */
  const card = (s, h) => { const j = param('jazyk') ? '?jazyk=' + L : ''; return s.c ? `<a href="${DIR}latka/${j}#${encodeURIComponent(s.c)}">${h}</a>` : /^[A-Z][a-z]?$/.test(s.f) ? `<a href="${DIR}periodicka-tabulka/${j}#${s.f}">${h}</a>` : h; };
  function equation(r) {
    const fs = r.en ? [r.e, r.ef, r.en] : [r.e]; if (!fs[V.f]) V.f = V.f && r.en ? 2 : 0; const e = fs[V.f], sts = [...new Set(parts(e).flat().map(x => x.s))].filter(Boolean), c = r.c && D.c[r.c][li];
    const nt = V.o ? r.fl & 2 ? T.formal : !r.k.includes('red') ? T.same : '' : '';
    $('req').innerHTML = `<div class="eqn${V.o ? ' eox' : ''}">${eq(e, opt(), r.fl & 1, c)}</div>`;
    { const q = $('req').firstChild, X = [...q.children], wrap = () => X.some(x => x.classList.contains('sp') && x.getBoundingClientRect().top > X[0].getBoundingClientRect().bottom); if (wrap()) { q.classList.add('esm'); if (wrap()) q.classList.remove('esm'); } } // dlhšia rovnica sa zmenší, ak sa tak zmestí do jedného riadka
    $('rnt').innerHTML = (V.s ? `<p class="rlg">${['s', 'l', 'g', 'a', 'r'].filter(x => sts.includes(x)).map(x => `<span><b>(${STN[x] || x})</b> ${T.states[x]}</span>`).join('')}</p>` : '') + (nt ? `<p>${nt}</p>` : '');
    $('rop').innerHTML = (r.en ? `<div class="seg fsg" role="group" aria-label="${T.formL}">${T.form.map((n, i) => fs[i] ? `<button type="button" data-f="${i}" aria-pressed="${i === V.f}">${i === 2 && !r.ef ? T.ion : n}</button>` : '').join('')}</div>` : '') + `<div class="rog">${seg('b', T.bal1, V.b ? 0 : 1, T.balL)}${tog('s', T.st)}${tog('o', T.ox)}</div>`;
  }
  const NAD = [['NAD', 'NAD<sup>+</sup> + H<sup>+</sup> + 2 e<sup>−</sup>', 'NADH'], ['FAD', 'FAD + 2 H<sup>+</sup> + 2 e<sup>−</sup>', 'FADH<sub>2</sub>']];
  function electrons(r) {
    if (r.fl & 4) return `<section class="pn"><h3>${T.el}</h3><p>${T.nad}</p>${NAD.filter(x => r.s.some(i => S[i].f.startsWith(x[0]))).map(x => `<p class="hf">${x[1]} ${arrow(0)} ${x[2]}</p>`).join('')}</section>`;
    if (!r.x) return ''; const c = r.x.split(';').map(y => { const [e, a, b, n, d, by] = y.split(','); return { e, a, b, n: +n, d: +d, by: by.split('.').map(Number) }; }), el = v => `${Math.abs(v) === 1 ? '' : num(Math.round(Math.abs(v) * 100) / 100) + ' '}e<sup>−</sup>`, at = (n, e, o) => `<span class="nw">${n > 1 ? num(n) + ' ' : ''}${e}<sup class="${cls(o)}o">${one(o)}</sup></span>`;
    const ln = (X, up) => X.map(y => `<p class="hf">${at(y.n, y.e, y.a)}${up ? '' : ` + ${el(y.d)}`} ${arrow(0)} ${at(y.n, y.e, y.b)}${up ? ` + ${el(y.d)}` : ''}</p>`).join(''), up = c.filter(y => y.d > 0), dn = c.filter(y => y.d < 0), ag = X => [...new Set(X.flatMap(y => y.by))].map(i => `<span class="nw">${fm(S[i].f)}</span>`).join(', ');
    return `<section class="pn"><h3>${T.el}</h3><div class="hfs"><div><h4>${T.oxi}</h4>${ln(up, 1)}<p class="muted">${T.ra}: ${ag(up)}</p></div><div><h4>${T.red}</h4>${ln(dn, 0)}<p class="muted">${T.oa}: ${ag(dn)}</p></div></div></section>`;
  }
  function related(r) { const sc = {}; r.s.forEach(i => { const w = 1 / Math.sqrt(S[i].r.length); if (S[i].r.length < 150) S[i].r.forEach(j => { sc[j] = (sc[j] || 0) + w; }); }); delete sc[r.i]; return Object.keys(sc).map(j => { const y = R[j]; return [sc[j] * (1 + .5 * y.k.filter(k => r.k.includes(k)).length) + (y.k[0] === r.k[0] ? .05 : 0), y]; }).sort((a, b) => b[0] - a[0] || a[1].i - b[1].i).slice(0, 6).map(x => x[1]); }
  function show(r) {
    if (!cur) scroll = pos(); cur = r; $('rlist').hidden = true; const el = $('rdet'); el.hidden = false; document.title = `${r.n[li]} | ChemSymmetry`;
    const [l, q] = parts(r.e), sb = [...l, ...q].filter((x, i, a) => a.findIndex(y => y.i === x.i) === i), gen = [...new Set(['red', 'aci', 'zra', 'kom', 'sub', 'adi', 'eli', 'pre', 'pol', 'kon', 'est', 'hyd', 'syn', 'roz'].filter(k => r.k.includes(k)))].slice(0, 2), h = r.h && r.h.split(',').map(Number), sg = v => (v > 0 ? '+' : '') + num(v, 1);
    const tags = [...r.u.map(k => [D.u[k][0], D.u[k][1 + li]]), ...r.k.filter(k => !r.u.some(u => D.u[u][0] === k)).map(k => [k, kn(k)])].sort((a, b) => r.k.indexOf(a[0]) - r.k.indexOf(b[0]));
    el.innerHTML = `<a class="bk" href="${esc(url(''))}" data-back>${F.q || F.t || F.d || F.s >= 0 ? T.backL : T.back}</a><h2 tabindex="-1" id="rnm">${esc(r.n[li])}</h2><ul class="rtg">${tags.map(([k, n]) => `<li><a href="${BASE}?druh=${k}${param('jazyk') ? '&amp;jazyk=' + L : ''}" data-k="${k}">${n}</a></li>`).join('')}</ul>
<section class="pn hero c rkp"><div id="req" class="reqv" aria-live="polite"></div><div id="rnt" class="muted"></div><div id="rop"></div></section>
<div class="rcols"><div class="col"><section class="pn rwhy"><h3>${T.why}</h3><p class="big1" id="rwh"></p>${gen.map(k => `<p class="gen"><b>${head(k)}.</b> ${nb(D.k[k][2 + li])}</p>`).join('')}</section>${electrons(r)}${h ? `<section class="pn rinf"><h3>${T.en}</h3><dl><div><dt>Δ<sub>r</sub>H°</dt><dd>${sg(h[1])} kJ</dd></div><div><dt>Δ<sub>r</sub>S°</dt><dd>${sg(h[2])} J/K</dd></div><div><dt>Δ<sub>r</sub>G°</dt><dd>${sg(h[3])} kJ</dd></div></dl><p>${Math.abs(h[1]) > .5 ? cap(h[1] < 0 ? T.exo : T.endo) + '. ' : ''}${nb(T.hk[h[0]])}</p><p class="muted">${T.per}</p></section>` : ''}</div>
<div class="col"><section class="pn"><h3>${T.sub}</h3><ul class="rsb">${sb.map(x => { const s = S[x.i], n = s.r.length; return `<li><span class="rf">${fm(s.f)}</span><span class="rn">${card(s, esc(x.s === 'a' && HX[s.f] ? HX[s.f][li] : s.n[li]))}<small>${T.states[x.s] || ''}</small></span>${n > 1 ? `<a class="rc" href="${esc(`${BASE}?${param('jazyk') ? 'jazyk=' + L + '&' : ''}latka=${encodeURIComponent(s.f)}`)}" data-s="${x.i}">${T.n(n)}</a>` : ''}</li>`; }).join('')}</ul></section>
<section class="pn rinf">${r.c ? `<h3>${T.cond}</h3><p>${nb(cap(D.c[r.c][2 + li]))}.</p>` : ''}<h3>${r.z.length > 1 ? T.srcs : T.src}</h3><ul class="rsr">${r.z.map(z => { const y = D.z[z]; return `<li>${y[2] ? `<a href="${y[2]}" target="_blank" rel="noopener">${esc(y[li])}</a>` : esc(y[li])}</li>`; }).join('')}</ul></section></div></div>
<section class="rrel"><h3>${T.rel}</h3><ul class="rkr">${related(r).map(y => row(y, { b: 1 })).join('')}</ul></section>${r.fl & 8 ? '' : `<p class="rst"><a class="btn" href="${DIR}pomocky/${param('jazyk') ? '?jazyk=' + L : ''}#rovnice/${encodeURIComponent(plain(r.e))}">${T.step}</a></p>`}`;
    equation(r); const w = W[L]; if (w) $('rwh').innerHTML = txt(w[r.i]); else why(L).then(x => { if (cur === r) $('rwh').innerHTML = txt(x[r.i]); }); top();
  }
  const HX = { HF: ['kyselina fluorovodíková', 'kyselina fluorovodíková'], HCl: ['kyselina chlorovodíková', 'kyselina chlorovodíková'], HBr: ['kyselina bromovodíková', 'kyselina bromovodíková'], HI: ['kyselina jodovodíková', 'kyselina jodovodíková'], HCN: ['kyselina kyanovodíková', 'kyselina kyanovodíková'] };
  const cap = s => s[0].toUpperCase() + s.slice(1), plain = e => parts(e).map(X => X.map(x => S[x.i].f.replace(/\{[^}]*\}/g, '')).join(' + ')).join(' = ');
  const why = l => fetch(`${DIR}reakcie-${l}.json${VER}`).then(r => r.json()).then(x => (W[l] = x));
  function route(focus) {
    const id = decodeURIComponent(location.hash.slice(1)), r = id && R.find(x => x.id === id); if (r) { show(r); if (focus) $('rnm').focus({ preventScroll: true }); return; }
    const was = cur; cur = null; $('rdet').hidden = true; $('rlist').hidden = false; document.title = `${F.t ? head(F.t) : T.t} | ChemSymmetry`; if (was) top(scroll);
  }
  function lang() {
    T = TX[L]; li = L === 'sk' ? 0 : 1; document.documentElement.lang = L; $('homel').href = DIR + (L === 'cs' ? '../cs/' : '../'); document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L)); NAVI($('tabs'), 'rea', L, DIR);
    $('rkq').placeholder = innerWidth < 600 ? T.phs : T.ph; $('rkq').setAttribute('aria-label', T.find); $('rkt').setAttribute('aria-label', T.type); $('rks').setAttribute('aria-label', T.type); $('rkd').setAttribute('aria-label', T.domL); if (!W[L]) why(L); list(true); const c = cur; cur = null; route(); if (c) scroll = scroll || 0;
  }

  /* ---------- ovládanie ---------- */
  $('lang').onclick = e => { const l = e.target.dataset.l; if (l && l !== L) { L = l; store('lang', L); const y = pos(); lang(); if (param('jazyk')) sync(); top(y); } };
  const setF = o => { Object.assign(F, o); sync(); list(); document.title = `${F.t ? head(F.t) : T.t} | ChemSymmetry`; };
  const plainClick = e => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button);
  $('main').addEventListener('click', e => {
    const b = e.target.closest('button,a'); if (!b) return; const x = b.dataset;
    if (b.tagName === 'A') {
      if (!plainClick(e)) return;
      if (x.r !== undefined) { e.preventDefault(); if (!cur) scroll = pos(); const d = cur ? history.state && history.state.rk ? history.state.rk + 1 : 0 : 1; history.pushState({ rk: d }, '', url(R[x.r].id)); route(true); }
      else if (x.back !== undefined) { e.preventDefault(); if (history.state && history.state.rk) history.go(-history.state.rk); else { history.pushState({ rk: 0 }, '', url('')); route(); } }
      else if (x.k !== undefined || x.s !== undefined) { e.preventDefault(); Object.assign(F, { q: '', d: 0, t: x.k || '', s: x.s !== undefined ? +x.s : -1 }); V.i = 0; $('rkq').value = ''; history.pushState({ rk: 0 }, '', url('')); cur = null; scroll = 0; list(); route(); top(); }
      return;
    }
    if (x.t !== undefined) setF({ t: x.t }); else if (x.d !== undefined) setF({ d: +x.d }); else if (x.clr !== undefined) setF({ s: -1 });
    else if (x.b !== undefined || x.g || x.f !== undefined) { if (x.b !== undefined) V.b = x.b === '0' ? 1 : 0; else if (x.g) V[x.g] = V[x.g] ? 0 : 1; else V.f = +x.f; store('rk', { b: V.b, s: V.s, o: V.o }); const sel = x.b !== undefined ? `[data-b="${x.b}"]` : x.g ? `[data-g="${x.g}"]` : `[data-f="${x.f}"]`; if (cur) { equation(cur); relist = true; $('rop').querySelector(sel).focus({ preventScroll: true }); } else { const y = pos(), n = done; list(true); if (x.g !== 'i') { while (done < n && done < shown.length) more(); top(y); } $('rkv').querySelector(sel).focus({ preventScroll: true }); } }
  });
  let relist = false, tm; addEventListener('popstate', () => { const p = JSON.stringify(F); readUrl(); if (p !== JSON.stringify(F) || relist && !location.hash.slice(1)) { const n = done; list(true); while (done < n && done < shown.length) more(); relist = false; } route(); }); addEventListener('hashchange', () => { if (!cur || cur.id !== decodeURIComponent(location.hash.slice(1))) route(); });
  $('rkq').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(() => setF({ q: $('rkq').value.trim() }), 120); }); $('rkf').addEventListener('submit', e => { e.preventDefault(); clearTimeout(tm); setF({ q: $('rkq').value.trim() }); $('rkq').blur(); });
  $('rks').addEventListener('change', e => setF({ t: e.target.value }));
  fetch(`${DIR}reakcie.json${VER}`).then(r => r.json()).then(d => { init(d); readUrl(); lang(); seen = new IntersectionObserver(x => { if (x.some(y => y.isIntersecting)) more(); }, { rootMargin: '800px' }); seen.observe($('rkm')); });
})();
