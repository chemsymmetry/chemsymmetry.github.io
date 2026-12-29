// Vytvorí statické stránky webu: node tools/build.js
// Pri zmene adresy stačí upraviť BASE.
const BASE = 'https://chemsymmetry.github.io/', REPO = 'https://github.com/chemsymmetry/chemsymmetry.github.io', DATE = process.env.DATE || new Date().toISOString().slice(0, 10);
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), A = path.join(root, 'aplikacia/');
const C = require('./content.js'), Sym = require(A + 'engine.js'), Lewis = require(A + 'lewis.js'), { T, LIG, SOURCES, MORE } = require(A + 'i18n.js'), M = JSON.parse(fs.readFileSync(A + 'molecules.json', 'utf8')), N = M.length, SO = JSON.parse(fs.readFileSync(A + 'soli.json', 'utf8')).s, NS = SO.length, by = Object.fromEntries(M.map(x => [x.id, x]));
const ver = f => '?v=' + require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8); // aby prehliadač po zmene nepoužil starý súbor
const get = id => { if (!by[id]) throw Error('chýba molekula ' + id); return by[id]; };
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const chem = f => { const [a, q] = f.split('^'); return esc(a).replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>') + (q ? `<sup>${q.replace('-', '−')}</sup>` : ''); };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', nm = s => esc(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+(,[⁰¹²³⁴⁵⁶⁷⁸⁹]+)*/g, (x, _, i, a) => a[i - 1] === 'η' ? x : `<sup>${x.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUP.indexOf(c))}</sup>`);
const grp = g => `${g[0]}<sub>${g.slice(1)}</sub>`, sup = s => s.replace(/<sub>|<\/sub>/g, '');
const irrep = n => { const m = /^([A-ZΣΠ])([\dgu]*)(['⁺]*)$/.exec(n); return m ? m[1] + (m[2] ? `<sub>${m[2]}</sub>` : '') + m[3] : n; };
const col = l => l.replace(/^([CS])(\d+)/, '$1<sub>$2</sub>').replace(/^σ([hvd])/, 'σ<sub>$1</sub>');
const num = x => { const r = Math.round(x); return Math.abs(x - r) < 1e-6 ? String(r).replace('-', '−') : x.toFixed(3).replace('.', ',').replace('-', '−'); };
const table = (h, rows, cls = '') => `<div class="scroll" tabindex="0" role="region" aria-label="${esc(sup(h[0]))}"><table class="${cls}"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${cls.includes('grps') ? ` data-l="${esc(sup(h[i]))}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><path class="l1" d="M28.5 10 11 20v24l17.5 10z"/><path class="l2" d="M35.5 10 53 20v24L35.5 54"/><path class="l3" d="M32 3v58"/></svg>';

/* ---------- tabuľka charakterov a Lewisov vzorec ---------- */
function charTable(g, t) {
  const T0 = Sym.TABLES[g], h = T0.cols.reduce((a, c) => a + c.c, 0), pair = T0.irr.some(r => T0.cols.reduce((a, c, i) => a + c.c * r.ch[i] ** 2, 0) > 1.5 * h);
  return { pair, html: table([grp(g), ...T0.cols.map(c => (c.c > 1 ? c.c + ' ' : '') + col(c.l)), t.lin, t.quad], T0.irr.map(r => [irrep(r.n), ...r.ch.map(num), r.a.replace(/R([xyz])/g, 'R<sub>$1</sub>'), r.b]), 'ch') };
}
const lw = (id, k = 0, scale = 1.25, t) => { const d = Lewis.draw(get(id).l, { k, label: t }); return d.svg.replace('<svg ', `<svg style="width:${Math.round(d.w * scale)}px" `); };

/* ---------- vibrácie vody: model a šípky zo súradníc v aplikácii ---------- */
const img = f => `assets/m/${f}.webp${ver(path.join(root, 'assets/m', f + '.webp'))}`;
function mode(k, up, label) {
  const [O, , ] = get('voda').a, H = get('voda').a.slice(1), P = a => [120 + a[2] * 100, 120 - a[3] * 100], o = P(O), h = H.map(P), f = x => x.toFixed(1), arr = [];
  const arrow = (p, d, r, l) => { const n = Math.hypot(...d), u = [d[0] / n, d[1] / n], a = [p[0] + u[0] * r, p[1] + u[1] * r], b = [a[0] + u[0] * l, a[1] + u[1] * l], w = [-u[1] * 7, u[0] * 7], c = [b[0] - u[0] * 9, b[1] - u[1] * 9]; arr.push(`M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}M${f(c[0] + w[0])} ${f(c[1] + w[1])}L${f(b[0])} ${f(b[1])}L${f(c[0] - w[0])} ${f(c[1] - w[1])}`); };
  h.forEach((p, i) => { const d = [p[0] - o[0], p[1] - o[1]], s = Math.sign(p[0] - 120); if (k === 1) arrow(p, [-s * Math.abs(d[1]), Math.abs(d[0])], 31, 26); else { const g = k === 2 && s > 0 ? -1 : 1; arrow(p, [d[0] * g, d[1] * g], 31, g < 0 ? 19 : 26); } });
  if (k === 0) arrow(o, [0, -1], 40, 16); if (k === 1) arrow(o, [0, -1], 40, 16); if (k === 2) arrow(o, [1, 0], 40, 16);
  return `<svg viewBox="-12 28 264 190" role="img" aria-label="${esc(label)}"><image href="${up}${img('voda')}" width="240" height="240"/><path class="a" d="${arr.join('')}"/></svg>`;
}
const askF = (c, up, l) => `<form class="ask" action="${up}aplikacia/" role="search"><label for="h">${c.home.ask}</label><div><input id="h" name="hladaj" type="search" autocomplete="off" spellcheck="false" placeholder="${c.home.ph}">${l === 'cs' ? '<input type="hidden" name="jazyk" value="cs">' : ''}<button class="go">${c.home.find}</button></div></form>`;

/* ---------- kostra stránky ---------- */
const pages = [], KEYS = ['mol', 'grp', 'lew', 'nam', 'abo'];
function page(l, key, title, desc, body, extra = '') {
  const c = C[l], url = c.paths[key], up = '../'.repeat(url.split('/').length - 1), o = l === 'sk' ? 'cs' : 'sk', app = h => `${up}aplikacia/${l === 'cs' ? '?jazyk=cs' : ''}${h || ''}`, to = (k, ll = l) => up + C[ll].paths[k] || './';
  const crumb = key === 'home' ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'ChemSymmetry', item: BASE + c.paths.home }, { '@type': 'ListItem', position: 2, name: c.nav[key], item: BASE + url }] })}</script>\n`;
  const nav = KEYS.map(k => `<a href="${to(k)}"${k === key ? ' aria-current="page"' : ''}>${c.nav[k]}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE + url}">
<link rel="alternate" hreflang="sk" href="${BASE + C.sk.paths[key]}"><link rel="alternate" hreflang="cs" href="${BASE + C.cs.paths[key]}"><link rel="alternate" hreflang="x-default" href="${BASE + C.sk.paths[key]}">
<link rel="icon" type="image/png" sizes="192x192" href="${up}assets/icon-192.png"><link rel="apple-touch-icon" href="${up}assets/icon-192.png">
<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE + url}"><meta property="og:image" content="${BASE}assets/og.png"><meta property="og:locale" content="${l === 'sk' ? 'sk_SK' : 'cs_CZ'}"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}assets/site.css${ver(path.join(root, 'assets/site.css'))}">
${crumb}${extra}<meta name="theme-color" content="#14474e"></head><body${key === 'home' ? ' class="home"' : ''}>
<a class="skip" href="#obsah">${c.skip}</a>
<header><div class="in">
  <a class="logo" href="${to('home')}" aria-label="${c.homeL}">${LOGO}<span>ChemSymmetry</span></a>
  <nav aria-label="${c.main}">${nav}</nav>
  <div class="lang" role="group" aria-label="${c.langL}"><a href="${to(key, 'sk')}" lang="sk" hreflang="sk"${l === 'sk' ? ' aria-current="true"' : ''}>SK</a><a href="${to(key, 'cs')}" lang="cs" hreflang="cs"${l === 'cs' ? ' aria-current="true"' : ''}>CZ</a></div>
  <a class="go" href="${app()}">${c.open}</a>
  <details class="menu"><summary>${c.menu}</summary><div>${nav}<a href="${app()}">${c.open}</a></div></details>
</div></header>
<main id="obsah">
${body({ c, t: T[l], app, to, up, li: l === 'sk' ? 0 : 1, l })}
</main>
<footer><div class="in"><div><a class="logo" href="${to('home')}">${LOGO}<span>ChemSymmetry</span></a><p>${c.tag}</p></div><nav aria-label="${c.footL}">${nav}<a href="${to('sol')}">${c.nav.sol}</a><a href="${app()}">${c.open}</a><a href="${REPO}/issues">${c.report}</a></nav></div></footer>
</body></html>
`;
  fs.mkdirSync(path.join(root, url), { recursive: true }); fs.writeFileSync(path.join(root, url, 'index.html'), html); pages.push([url, l, key]);
}
const mast = (up, p, lead, pic, more = '') => `<div class="mast f${pic ? '' : ' no'}"><div class="in"><div class="t"><h1>${p}</h1><p class="lead">${lead}</p>${more}</div>${pic ? `<img src="${up}${img(pic)}" width="760" height="760" alt="">` : ''}</div></div>`;
const molL = (x, l, app, h = 'prvky', txt) => `<a href="${app(`#${h}/${x.id}`)}">${txt || chem(x.f)}</a>`;

for (const l of ['sk', 'cs']) {
  const c = C[l];
  /* úvod */
  page(l, 'home', c.home.title, c.home.desc(N), ({ t, app, to, up, li }) => {
    const h = c.home, r = h.rows, q = t.q, steps = [[q.lin[0], t.no], [q.cub[0], t.no], [q.cn[0], t.yes], [q.n[0], '4'], [q.d[0](4), t.yes], [q.sh[0], t.yes]];
    const txt = (k, tab, read) => `<div><h2>${r[k][0]}</h2><p>${r[k][1]}</p><p class="links"><a href="${app(tab)}">${h.try}</a>${read ? `<a href="${read}">${h.read}</a>` : ''}</p></div>`;
    const cmp = ['cr2o7m', 'trimetylamin', 'tiofen', 'benzen'].map(get), VI = ['A1', 'A1', 'B2'], water = Sym.vibrations(Sym.analyze(get('voda').a, .02));
    if (water.list.map(x => x.n + x.m).join() !== 'A12,B21' || !water.list.every(x => x.ir && x.ra)) throw Error('vibrácie vody');
    const TL = { voda: '#e9bba7', amoniak: '#bcd1dc', metan: '#e8e3d6', co2: '#d9d2df', benzen: '#f0d57a', sf6: '#cfdcc3', etanol: '#e6cbb4', kofein: '#c6dad6', ferocen: '#e9d9b2', c60: '#d3d8da', cyklohexan: '#e6c3bc', h2so4: '#efe0a4' };
    return `<section class="hero"><picture><source media="(max-width:699px)" srcset="${up}${img('hero-m')}"><img src="${up}${img('hero')}" width="2400" height="1350" alt="${esc(h.hero)}" fetchpriority="high"></picture><div class="in"><h1>${h.h1}</h1><p class="lead">${h.lead(N + NS)}</p>${askF(c, up, l)}<p class="sub">${h.or} <a href="${app()}">${h.second}</a>. ${h.free}</p></div><figcaption>${h.heroC}</figcaption></section>
<section><div class="in head"><h2>${h.start}</h2><p class="links"><a href="${to('mol')}">${h.all(N)}</a><a href="${to('sol')}">${h.allS(NS)}</a></p></div>
<ul class="tiles">${Object.entries(TL).map(([i, bg]) => { const x = get(i); return `<li><a style="--t:${bg}" href="${app('#prvky/' + i)}"><img src="${up}${img('t-' + i)}" width="560" height="560" alt="" loading="lazy"><b>${chem(x.f)}</b><span>${nm(x[l][0].replace(/, zákryt.*/, ''))}</span><i>${grp(x.g)}</i></a></li>`; }).join('')}</ul></section>
<section class="band soft"><div class="in split flip">${txt('sym', '#prvky/xef4', to('grp'))}<img class="pic" src="${up}${img('prvky')}" width="900" height="900" alt="${esc(r.sym[2])}" loading="lazy"></div></section>
<section class="band f"><div class="in split">${txt('det', '#urcenie/xef4', to('grp'))}<ol class="qa">${steps.map(([a, b]) => `<li><span>${a.replace(/ (s|n|>) (?=n|>|\d)/g, m => '\u00a0' + m.trim() + '\u00a0')}</span><b>${b}</b></li>`).join('')}<li class="res"><span>${chem('XeF4')}</span><b>${grp('D4h')}</b></li></ol></div></section>
<section class="band"><div class="in split">${txt('lew', '#lewis/no3m', to('lew'))}<div class="trio">${[0, 1, 2].map(k => lw('no3m', k, 1, `${c.nav.lew}: ${get('no3m')[l][0]}`)).join('')}</div></div></section>
<section class="band sulf"><div class="in"><p class="word" aria-label="${get('xef4')[l][0]}">${r.nam[4].map(([a, b]) => `<span><b>${a}</b><small>${b}</small></span>`).join('')}</p><div class="split" style="margin-top:3rem">${txt('nam', '#nazvy/xef4', to('nam'))}${table(['', r.nam[2], r.nam[3]], cmp.map(x => [chem(x.f), nm(x.sk[0]), nm(x.cs[0])]), 'txt')}</div></div></section>
<section class="band"><div class="in split flip">${txt('vib', '#vibracie/voda', to('grp') + '#tabulky')}<ul class="modes">${r.vib[2].map((x, k) => `<li>${mode(k, up, x)}<b>${irrep(VI[k])}</b><span>${x}</span></li>`).join('')}</ul></div></section>
<section class="band soft"><div class="in"><ul class="nums">${[N, NS, M.filter(x => x.l).length, Object.keys(Sym.TABLES).length].map((x, i) => `<li><b>${x}</b><span>${h.nums[i]}</span></li>`).join('')}</ul><div class="src"><h2>${h.data}</h2><div><p>${h.dataT}</p><p><a href="${to('abo')}">${h.dataL}</a></p></div></div></div></section>`;
  }, l === 'sk' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'ChemSymmetry', alternateName: 'Chem Symmetry', url: BASE, inLanguage: ['sk', 'cs'] })}</script>
<script>if(/^#(prvky|lewis|nazvy|urcenie|vibracie)\\b/.test(location.hash))location.replace('aplikacia/'+location.hash)</script>
` : '');

  /* molekuly, soli a tuhé látky */
  const norm = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), key = x => norm([...x.sk.filter(v => typeof v === 'string'), ...x.cs.filter(v => typeof v === 'string'), x.f.replace('^', '').replace(/·/g, '.'), x.f.replace(/[^A-Za-z\d]/g, ''), x.g].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' '));
  const lib = (k, L0, names, item) => ({ app, to, up }) => {
    const p = c[k], cats = Object.keys(names).filter(n => L0.some(x => x.c === n)), o = k === 'mol' ? 'sol' : 'mol';
    return `${mast(up, p.h1, p.lead(L0.length), k === 'mol' ? 'kofein' : 'nacl', `<div class="ask" role="search"><label for="q">${p.find}</label><div><input id="q" type="search" autocomplete="off" spellcheck="false"></div></div><p class="links"><a href="${to(o)}">${o === 'sol' ? c.home.allS(NS) : c.home.all(N)}</a></p>`)}
<div class="in page"><p id="none" hidden>${c.mol.none}</p>
<nav class="chips" aria-label="${c.mol.cats}">${cats.map(n => `<a href="#${n}">${names[n]}</a>`).join('')}</nav>
${cats.map(n => `<section class="cat" id="${n}"><h2>${names[n]} <small>${L0.filter(x => x.c === n).length}</small></h2><ul class="mols">${L0.filter(x => x.c === n).map(x => `<li data-k="${esc(key(x))}"><a href="${app(item + encodeURIComponent(x.id))}"><b>${chem(x.f)}</b><span>${nm(x[l][0])}</span>${x.g ? `<i>${grp(x.g)}</i>` : ''}</a></li>`).join('')}</ul></section>`).join('\n')}
</div><script>(()=>{const q=document.getElementById('q'),L=[...document.querySelectorAll('.mols li')],S=[...document.querySelectorAll('.cat')],n=x=>x.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/[·*]/g,'.').trim();q.oninput=()=>{const v=n(q.value);L.forEach(x=>x.hidden=!!v&&!x.dataset.k.includes(v));let any=false;S.forEach(s=>{const o=[...s.querySelectorAll('li')].some(x=>!x.hidden);s.hidden=!o;any=any||o});document.getElementById('none').hidden=any;document.querySelector('.chips').hidden=!!v}})()</script>`;
  };
  page(l, 'mol', c.mol.title, c.mol.desc(N), x => lib('mol', M, x.t.cat, '#prvky/')(x));
  page(l, 'sol', c.sol.title, c.sol.desc(NS), x => lib('sol', SO, x.t.sol.cat, '#nazvy/')(x));

  /* bodové grupy */
  page(l, 'grp', c.grp.title, c.grp.desc, ({ t, app, up }) => {
    const g = c.grp, cnt = {}; M.forEach(x => (cnt[x.g] = cnt[x.g] || []).push(x));
    const key = x => { if (x === 'C1') return [-1, 0, '']; const r = /^(.)(∞|\d*)(.*)$/.exec(x); return [/^[TOI]/.test(x) ? 9 : r[2] === '∞' ? 8 : 'CSD'.indexOf(r[1]), +r[2] || 0, r[3]]; }, cmp = (a, b) => { const p = key(a), q = key(b); return p[0] - q[0] || p[1] - q[1] || (p[2] < q[2] ? -1 : p[2] > q[2] ? 1 : 0); };
    const EX = { C1: ['chfclbr'], Cs: ['hocl', 'toluen'], C2: ['peroxid', 'hydrazin'], C2h: ['trans', 'butadien'], C2v: ['voda', 'so2', 'fenol'], C3v: ['amoniak', 'chloroform'], C4v: ['brf5'], D2h: ['eten', 'b2h6'], D2d: ['allen', 'cyklobutan'], D3h: ['bf3', 'pf5'], D3d: ['etan', 'cyklohexan'], D4h: ['xef4', 'ptcl4m'], D5h: ['ferocen', 'if7'], D6h: ['benzen'], Td: ['metan', 'so4'], Oh: ['sf6', 'kuban'], Ih: ['c60', 'dodekaedran'], 'D∞h': ['co2', 'etin'], 'C∞v': ['hcn', 'co'], D3: ['coen3'] };
    const rows = Object.keys(cnt).sort(cmp).map(k => { const s = Sym.analyze(cnt[k][0].a, .02), want = (EX[k] || []).filter(i => by[i] && by[i].g === k).map(i => by[i]), ex = [...want, ...cnt[k].filter(x => !want.includes(x))].slice(0, 4); return [Sym.TABLES[k] ? `<a href="#${k}">${grp(k)}</a>` : grp(k), s.linear ? '∞' : s.h, cnt[k].length, ex.map(x => `${molL(x, l, app)} <span class="muted">${nm(x[l][0])}</span>`).join(', ')]; });
    const tabs = Object.keys(Sym.TABLES).sort(cmp);
    return `${mast(up, g.h1, g.lead, 'ferocen')}<div class="in page">
<section><h2>${g.el}</h2>${table(g.elh, g.els, 'txt')}<p>${g.chi}</p></section>
<section><h2>${g.how}</h2><ol class="steps">${g.steps.map(x => `<li>${x}</li>`).join('')}</ol><p><a class="go" href="${app('#urcenie/amoniak')}">${g.train}</a></p></section>
<section><h2>${g.ex}</h2>${table(g.exh, rows, 'txt grps')}</section>
<section id="tabulky"><h2>${g.ct}</h2><p>${g.ctT(tabs.length)} ${g.ctInf}</p><div class="tabs">${tabs.map(k => { const x = charTable(k, t); return `<details id="${k}"><summary><span>${grp(k)}</span></summary>${x.html}${x.pair ? `<p class="muted">${g.ctPair}</p>` : ''}${k === 'C2v' ? `<p class="muted">${t.c2v}</p>` : k === 'D2h' ? `<p class="muted">${t.d2h}</p>` : ''}</details>`; }).join('\n')}</div></section>
</div><script>(()=>{const o=()=>{const d=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(d&&d.tagName==='DETAILS'){d.open=true;d.scrollIntoView()}};addEventListener('hashchange',o);o()})()</script>`;
  });

  /* Lewisove vzorce */
  page(l, 'lew', c.lew.title, c.lew.desc, ({ t, app, up }) => {
    const w = c.lew, lt = w.less, ang = { '2,0': '180°', '3,0': '120°', '2,1': `${lt} 120°`, '4,0': '109,5°', '3,1': `${lt} 109,5°`, '2,2': `${lt} 109,5°`, '5,0': `120° ${w.and} 90°`, '4,1': `${lt} 120° ${w.and} ${lt} 90°`, '3,2': `${lt} 90°`, '2,3': '180°', '6,0': '90°', '5,1': `${lt} 90°`, '4,2': '90°', '7,0': `72° ${w.and} 90°`, '5,2': '72°' };
    const EX = { '2,0': ['co2', 'becl2'], '3,0': ['bf3', 'so3'], '2,1': ['so2', 'sncl2'], '4,0': ['metan', 'sih4'], '3,1': ['amoniak', 'pcl3'], '2,2': ['voda', 'h2s'], '5,0': ['pcl5', 'pf5'], '4,1': ['sf4'], '3,2': ['clf3', 'brf3'], '2,3': ['xef2', 'i3m'], '6,0': ['sf6', 'uf6'], '5,1': ['brf5', 'if5'], '4,2': ['xef4', 'icl4m'], '7,0': ['if7'], '5,2': ['xef5m'] };
    const rows = Object.keys(EX).map(k => { const [X, E] = k.split(','); EX[k].forEach(i => { if (!get(i).l.v.some(v => v[1] === +X && v[2] === +E)) throw Error('VSEPR ' + i + ' ' + k); }); return [`AX<sub>${X}</sub>${+E ? 'E' + (E > 1 ? `<sub>${E}</sub>` : '') : ''}`, t.shapes[k], ang[k], EX[k].map(i => molL(get(i), l, app, 'lewis')).join(', ')]; });
    return `${mast(up, w.h1, w.lead, 'pary')}<div class="in page">
<section><h2>${w.how}</h2><ol class="steps">${w.steps.map(x => `<li>${x}</li>`).join('')}</ol></section>
<section><h2>${w.res}</h2><p>${w.resT(Lewis.count(get('no3m').l).total)}</p><div class="trio box">${[0, 1, 2].map(k => lw('no3m', k, 1.2, get('no3m')[l][0])).join('')}</div><p><a href="${app('#lewis/no3m')}">${w.openL}</a></p></section>
<section><h2>${w.exc}</h2><div class="three">${Object.entries(w.excs).map(([i, [a, b]]) => `<div><div class="box">${lw(i, 0, 1.1, get(i)[l][0])}</div><h3>${a}</h3><p>${b}</p><p><a href="${app('#lewis/' + i)}">${chem(get(i).f)}</a></p></div>`).join('')}</div></section>
<section><h2>${w.vs}</h2><p>${w.vsT}</p>${table(w.vsh, rows, 'txt')}</section></div>`;
  });

  /* názvoslovie */
  page(l, 'nam', c.nam.title, c.nam.desc, ({ t, app, li, up }) => {
    const n = c.nam, nw = y => String(y).replace(/-[a-zá-ž]+/g, '<span class="nw">$&</span>');
    return `${mast(up, n.h1, n.lead, 'kobalt')}<div class="in page">
<section><h2>${t.r1}</h2><p>${n.r1i}</p>${table(t.r1h, t.r1r.map(r => r.map(nw)), 'txt')}</section>
<section><h2>${t.r2}</h2><p>${t.r2t}</p></section>
<section><h2>${n.lig}</h2><p>${n.ligT}</p>${table(n.ligh, Object.entries(LIG).filter(([k]) => k !== 'en').map(([k, v]) => [chem({ C8H8: 'C8H8^2-', C2O4: 'C2O4^2-', O: 'O^2-', N: 'N^3-', O2: 'O2^2-', CO3: 'CO3^2-', S2O3: 'S2O3^2-', edta: 'edta^4-', bpy: 'C10H8N2', phen: 'C12H8N2', acac: 'C5H7O2^-', gly: 'H2NCH2COO^-', dmgH: 'C4H7N2O2^-', PPh3: 'P(C6H5)3', C6H6: 'C6H6', en: 'en' }[k] || (/^(Cl|I|H|CN|C5H5|F|Br|OH|N3|NO2|ONO|NO3|NCS|SCN|CH3COO|CH3)$/.test(k) ? k + '^-' : k)), v[li]]), 'txt')}</section>
<section><h2>${t.r3}</h2><p>${t.r3t}</p></section>
<section><h2>${t.r4}</h2>${table(t.r4h, t.r4r.map(r => r.map(chem)), 'txt')}</section>
<section><h2>${n.cmp}</h2><p>${t.r5t}</p>${table(n.cmph, ['h3po4', 'cr2o7m', 'n2o5', 'ferocen', 'metanol', 'etanol', 'tiofen', 'benzen', 'trimetylamin', 'cyklohexan', 'kofein', 'etin'].map(get).map(x => [molL(x, l, app, 'nazvy'), nm(x.sk[0]), nm(x.cs[0])]), 'txt')}</section>
<section><h2>${n.srcs}</h2><ul>${SOURCES.slice(0, 7).map(([a, u]) => `<li><a href="${u}">${esc(a)}</a></li>`).join('')}</ul></section></div>`;
  });

  /* o aplikácii */
  page(l, 'abo', c.abo.title, c.abo.desc, ({ t, up }) => {
    const a = c.abo;
    return `${mast(up, a.h1, a.lead)}<div class="in page">
<section><h2>${a.ver}</h2>${t.abT.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('')}</section>
<section><h2>${t.srcs}</h2><ul>${SOURCES.map(([n, u]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ul><p>${t.more} <a href="${MORE[1]}">${esc(MORE[0])}</a>.</p></section>
<section><h2>${a.err}</h2><p>${a.errT}</p><p><a href="${REPO}/issues/new">${a.errL}</a></p></section>
<section><h2>${a.priv}</h2><p>${a.privT}</p></section>
<section><h2>${a.lic}</h2><p>${a.licT}</p></section></div>`;
  });
}

/* ---------- aplikácia, chybová stránka, mapa stránky ---------- */
const appT = 'Aplikácia ChemSymmetry: molekuly v 3D', appD = `Otočte si ${N} molekúl a iónov v 3D, spustite operácie symetrie, určite bodovú grupu, pozrite si Lewisov vzorec, vibrácie a názov. K tomu ${NS} solí a tuhých látok. V slovenčine a češtine.`;
fs.writeFileSync(A + 'index.html', `<!DOCTYPE html>
<html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${appT}</title>
<meta name="description" content="${appD}">
<link rel="canonical" href="${BASE}aplikacia/">
<link rel="icon" type="image/png" sizes="192x192" href="../assets/icon-192.png"><link rel="apple-touch-icon" href="../assets/icon-192.png">
<meta name="apple-mobile-web-app-title" content="ChemSymmetry">
<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${appT}"><meta property="og:description" content="${appD}"><meta property="og:url" content="${BASE}aplikacia/"><meta property="og:image" content="${BASE}assets/og.png">
<link rel="stylesheet" href="style.css${ver(A + 'style.css')}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'ChemSymmetry', url: BASE + 'aplikacia/', image: BASE + 'assets/icon-1024.png', inLanguage: ['sk', 'cs'], applicationCategory: 'EducationalApplication', operatingSystem: 'Web', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, description: appD })}</script>
</head><body>
${fs.readFileSync(path.join(__dirname, 'app-body.html'), 'utf8').replace(/src="([\w.]+\.js)"/g, (x, f) => `src="${f}${ver(A + f)}"`)}`);
const nf = C.sk.nf, nfc = C.cs.nf;
fs.writeFileSync(path.join(root, '404.html'), `<!DOCTYPE html>
<html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${nf[0]} | ChemSymmetry</title><link rel="stylesheet" href="${BASE}assets/site.css"></head><body>
<main class="f"><div class="in page"><h1>${nf[0]}</h1><p class="lead">${nf[1]}</p><p style="margin:2rem 0"><a class="go" href="${BASE}">${nf[2]}</a></p><p lang="cs">${nfc[0]}. <a href="${BASE}cs/">${nfc[2]}</a></p></div></main></body></html>
`);
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.map(p => p[0]), 'aplikacia/'].map(u => `  <url><loc>${BASE + u}</loc><lastmod>${DATE}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(pages.length + 1, 'stránok');
