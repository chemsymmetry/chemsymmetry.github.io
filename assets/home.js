// Hľadanie na úvode: látky, reakcie, prvky a pomôcky sa ukazujú hneď pri písaní, výber otvorí rovno ich stránku.
(() => {
  const me = document.currentScript, { app, v, j } = me.dataset, W = JSON.parse(me.dataset.w), form = document.querySelector('.ask'), inp = form && form.querySelector('input[type=search]'); if (!inp) return;
  const cs = document.documentElement.lang === 'cs', norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), LOW = '₀₁₂₃₄₅₆₇₈₉', SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const chem = f => { const [a, q] = f.split('^'); return esc(a).replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>') + (q ? `<sup>${esc(q).replace('-', '−')}</sup>` : ''); };
  const nm = s => esc(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+(,[⁰¹²³⁴⁵⁶⁷⁸⁹]+)*/g, (x, _, i, a) => a[i - 1] === 'η' ? x : `<sup>${x.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUP.indexOf(c))}</sup>`);
  const EL = [...document.querySelectorAll('.pt a')].map(a => ({ k: 'e', u: a.href, n: a.title, f: a.querySelector('b').textContent, s: a.dataset.n.split('|').map(norm) }));
  const PO = [...document.querySelectorAll('.cards a')].map(a => ({ k: 'p', u: a.href, n: a.querySelector('b').textContent, d: a.querySelector('span').textContent })); PO.forEach(x => { x.s = norm(x.n + ' ' + x.d); x.w = ` ${norm(x.n)}`; });
  let DB = null, RE = [], load = null, R = [], at = -1, last = '';
  const get = () => load || (load = fetch(`${app}hladat.json${v}`).then(r => { if (!r.ok) throw 0; return r.json(); }).then(d => { DB = d.map(x => ({ k: 's', id: x[0], f: x[1], n: x[cs ? 3 : 2], s: x[4].split('|'), sf: norm(x[1].replace('^', ' ')).replace(/[[\]() ·]/g, '') })); if (last) show(); fetch(`${app}hladat-reakcie.json${v}`).then(r => r.json()).then(d => { RE = d.map(x => ({ k: 'r', u: `${app}reakcie/${j}#${x[0]}`, n: x[cs ? 2 : 1], w: [x[1], x[2]].map(n => norm(n).split(/[^a-z0-9]+/)) })); if (last) show(); }).catch(() => {}); }).catch(() => { load = null; }));
  const box = document.createElement('ul'); box.id = 'sug'; box.className = 'sug'; box.hidden = true; box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', W.l); form.append(box);
  for (const [k, x] of Object.entries({ role: 'combobox', 'aria-expanded': 'false', 'aria-controls': 'sug', 'aria-autocomplete': 'list' })) inp.setAttribute(k, x);
  const stem = w => w.replace(/[aeiouy]+$/, ''); // iný pád toho istého slova
  function find(t) { // poradie ako v zozname látok: presný vzorec, presný názov, začiatok názvu, začiatok vzorca, časť názvu
    const q = norm(t.trim()), qf = q.replace(/[₀-₉]/g, d => LOW.indexOf(d)).replace(/[\s()^[\]·.*]/g, ''), out = [];
    EL.forEach(x => { const r = norm(x.f) === q ? 0 : x.s.includes(q) ? .5 : q.length > 1 && x.s.some(n => n.startsWith(q)) ? 2.5 : 9; if (r < 9) out.push([r, x]); });
    PO.forEach(x => { const r = q.length < 2 ? 9 : x.w.includes(' ' + q) ? 1.5 : q.length > 2 && ` ${x.s}`.includes(' ' + q) ? 3.5 : 9; if (r < 9) out.push([r, x]); });
    if (DB && qf) DB.forEach(x => { const r = x.sf === qf ? .2 : x.s.includes(q) ? 1 : x.s.some(n => n.startsWith(q)) ? 2 : x.sf.startsWith(qf) ? 4 : x.s.some(n => n.includes(q)) ? 5 : /\d/.test(qf) && x.sf.includes(qf) ? 6 : 9; if (r < 9) out.push([r, x]); });
    const qw = q.split(/[^a-z0-9]+/).filter(w => w.length > 2); if (qw.length) RE.forEach(x => { if (x.w.some(n => qw.every(w => n.some(y => y.startsWith(w) || w.length > 3 && y.startsWith(stem(w)) && y.length - stem(w).length < 3)))) out.push([(qw.length > 1 ? 1.2 : 2.2) + x.n.length / 1000, x]); }); // reakcie: všetky slová v názve
    return out.map((x, i) => [...x, i]).sort((a, b) => a[0] - b[0] || a[2] - b[2]).map(x => x[1]);
  }
  const url = x => x.u || `${app}latka/${j}#${encodeURIComponent(x.id)}`;
  const mark = i => { at = i; box.querySelectorAll('[role=option]').forEach((x, k) => { x.setAttribute('aria-selected', k === i); if (k === i) x.scrollIntoView({ block: 'nearest' }); }); if (i >= 0) inp.setAttribute('aria-activedescendant', 'o' + i); else inp.removeAttribute('aria-activedescendant'); };
  const close = () => { box.hidden = true; inp.setAttribute('aria-expanded', 'false'); mark(-1); };
  function show() {
    last = inp.value.trim(); if (!last) { box.innerHTML = ''; R = []; close(); return; } get();
    const all = find(last); if (!DB && !all.length) return; R = all.slice(0, 8).map(x => ({ u: url(x), h: `<b>${x.k === 'p' || x.k === 'r' ? esc(x.n) : nm(x.n)}</b>${x.k === 'r' ? '' : `<span>${x.k === 'p' ? esc(x.d) : chem(x.f)}</span>`}<i>${W[x.k]}</i>` }));
    if (all.some(x => x.k === 's') && all.length > 8) R.push({ u: `${app}latka/${j}${j ? '&' : '?'}hladaj=${encodeURIComponent(last)}&zoznam=1`, h: `<b>${W.all}</b>`, c: ' class="more"' });
    if (all.filter(x => x.k === 'r').length > 3) R.push({ u: `${app}reakcie/${j}${j ? '&' : '?'}hladaj=${encodeURIComponent(last)}`, h: `<b>${W.allR}</b>`, c: ' class="more"' });
    box.innerHTML = R.length ? R.map((x, i) => `<li role="option" id="o${i}" aria-selected="false"${x.c || ''}><a href="${esc(x.u)}" tabindex="-1">${x.h}</a></li>`).join('') : `<li class="none">${W.none}</li>`; box.hidden = false; inp.setAttribute('aria-expanded', 'true'); mark(-1);
  }
  inp.addEventListener('focus', () => { get(); if (inp.value.trim()) show(); }); inp.addEventListener('pointerenter', get, { once: true }); inp.addEventListener('input', show);
  inp.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !box.hidden) { e.preventDefault(); close(); } else if (/^Arrow(Up|Down)$/.test(e.key) && R.length) { e.preventDefault(); if (box.hidden) show(); const n = R.length; mark(e.key === 'ArrowDown' ? (at + 1) % n : (at - 1 + n) % n); }
  });
  form.addEventListener('submit', e => { if (!inp.value.trim()) { e.preventDefault(); inp.focus(); return; } if (at >= 0 || !box.hidden && R.length) { e.preventDefault(); location.href = R[Math.max(0, at)].u; } });
  document.addEventListener('pointerdown', e => { if (!form.contains(e.target)) close(); }); form.addEventListener('focusout', e => { if (e.relatedTarget && !form.contains(e.relatedTarget)) close(); });
  if (inp.value.trim()) show(); addEventListener('pageshow', e => { if (e.persisted) close(); });
})();
