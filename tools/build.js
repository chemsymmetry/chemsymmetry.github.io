// Vytvorí statické stránky webu: node tools/build.js
// Pri zmene adresy stačí upraviť BASE.
const BASE = 'https://chemsymmetry.github.io/', REPO = 'https://github.com/chemsymmetry/chemsymmetry.github.io', DATE = process.env.DATE || new Date().toISOString().slice(0, 10);
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), A = path.join(root, 'aplikacia/');
const C = require('./content.js'), Sym = require(A + 'engine.js'), Lewis = require(A + 'lewis.js'), { T, LIG, SOURCES, MORE } = require(A + 'i18n.js'), M = JSON.parse(fs.readFileSync(A + 'molecules.json', 'utf8')), N = M.length, SO = JSON.parse(fs.readFileSync(A + 'soli.json', 'utf8')).s, NS = SO.length, by = Object.fromEntries(M.map(x => [x.id, x]));
const ver = f => '?v=' + require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8); // aby prehliadač po zmene nepoužil starý súbor
const SYM = M.filter(x => x.g !== 'C1').length, LEW = M.filter(x => x.l).length, NAM = N + NS; // počty látok v troch častiach
const ICO = ver(path.join(root, 'assets/icon-192.png'));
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

const img = f => `assets/m/${f}.webp${ver(path.join(root, 'assets/m', f + '.webp'))}`;
const GLASS = '<svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
// tri časti aplikácie; stará spoločná adresa aplikacia/#karta/látka sa presmeruje
const DIRS = { sym: 'symetria', lew: 'lewisove-vzorce', nam: 'nazvoslovie' }, tabSec = h => /^#lewis\b/.test(h) ? 'lew' : /^#nazvy\b/.test(h) ? 'nam' : 'sym';
const home1 = x => x.g && x.g !== 'C1' ? '#prvky/' : x.l ? '#lewis/' : '#nazvy/'; // kde sa látka otvorí zo spoločného zoznamu
const askF = (c, up, l, k = 'sym') => `<form class="ask" action="${up}aplikacia/${DIRS[k]}/" role="search"><label class="vh" for="h">${c.home.ask}</label><div>${GLASS}<input id="h" name="hladaj" type="search" autocomplete="off" spellcheck="false" placeholder="${c.home.ph}">${l === 'cs' ? '<input type="hidden" name="jazyk" value="cs">' : ''}<button class="go">${c.home.find}</button></div></form>`;

/* ---------- kostra stránky ---------- */
const pages = [], KEYS = ['grp', 'lew', 'nam', 'mol', 'abo'];
function page(l, key, title, desc, body, extra = '') {
  const c = C[l], url = c.paths[key], up = '../'.repeat(url.split('/').length - 1), o = l === 'sk' ? 'cs' : 'sk', app = (h, k = h ? tabSec(h) : { lew: 'lew', nam: 'nam', sol: 'nam' }[key] || 'sym') => `${up}aplikacia/${DIRS[k]}/${l === 'cs' ? '?jazyk=cs' : ''}${(h || '').replace(/^#(lewis|nazvy)\/?/, '#')}`, to = (k, ll = l) => up + C[ll].paths[k] || './';
  const crumb = key === 'home' ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'ChemSymmetry', item: BASE + c.paths.home }, { '@type': 'ListItem', position: 2, name: c.nav[key], item: BASE + url }] })}</script>\n`;
  const nav = KEYS.map(k => `<a href="${to(k)}"${k === key ? ' aria-current="page"' : ''}>${c.nav[k]}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE + url}">
<link rel="alternate" hreflang="sk" href="${BASE + C.sk.paths[key]}"><link rel="alternate" hreflang="cs" href="${BASE + C.cs.paths[key]}"><link rel="alternate" hreflang="x-default" href="${BASE + C.sk.paths[key]}">
<link rel="icon" type="image/png" sizes="192x192" href="${up}assets/icon-192.png${ICO}"><link rel="apple-touch-icon" href="${up}assets/icon-192.png${ICO}">
<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE + url}"><meta property="og:image" content="${BASE}assets/og.png"><meta property="og:locale" content="${l === 'sk' ? 'sk_SK' : 'cs_CZ'}"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}assets/site.css${ver(path.join(root, 'assets/site.css'))}">
${crumb}${extra}<meta name="color-scheme" content="dark"><meta name="theme-color" content="#161616"></head><body${key === 'home' ? ' class="home"' : ''}>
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
const start = (c, up, l, app, k, n) => `${askF(c, up, l, k)}<p class="links"><a href="${app('', k)}">${c.start[k](n)}</a></p>`;
const mast = (up, p, lead, pic, more = '') => `<div class="mast">${pic ? `<img src="${up}${img('d-' + pic)}" width="640" height="640" alt="">` : ''}<div class="in"><h1>${p}</h1><p class="lead">${nb(lead)}</p>${more}</div></div>`;
/* poradie bodových grúp */
const gkey = x => { if (x === 'C1') return [-1, 0, '']; const r = /^(.)(∞|\d*)(.*)$/.exec(x); return [/^[TOI]/.test(x) ? 9 : r[2] === '∞' ? 8 : 'CSD'.indexOf(r[1]), +r[2] || 0, r[3]]; }, gcmp = (a, b) => { const p = gkey(a), q = gkey(b); return p[0] - q[0] || p[1] - q[1] || (p[2] < q[2] ? -1 : p[2] > q[2] ? 1 : 0); };
/* molekuly pre živé modely na úvode: atómy, hlavná os, roviny */
const nb = s => s.replace(/(^|[\s(])([aikosuvzAIKOSUVZ]) (?=\S)/g, '$1$2\u00a0'); // jednopísmenové slová nezostanú na konci riadka
const short = n => n.replace(/, zákryt.*/, '');
const VIEW = { ferocen: [-1.32, 0, 0], voda: [-1.45, 0, 0], sf6: [-1.25, 0, .3], benzen: [-.5, .35, 0], kofein: [-.45, .3, .2], etanol: [-.5, .4, 0] };
const model = (id, l) => { const x = get(id), s = Sym.analyze(x.a, .02), r3 = v => +(+v).toFixed(3), C = s.rows.filter(r => r.t === 'C')[0], P = s.rows.filter(r => r.t === 's').flatMap(r => r.els.map(e => e.axis.map(r3))); return { ...(VIEW[id] ? { e: VIEW[id] } : {}), a: s.P.map(a => [a.el, ...a.p.map(r3)]), ...(C ? { c: [C.n, C.els[0].axis.map(r3)] } : {}), s: P.length > 6 ? (s.rows.find(r => r.t === 's' && r.els.length <= 3) || { els: [] }).els.map(e => e.axis.map(r3)) : P, h: `<span>${nm(short(x[l][0]))}</span><span>${grp(x.g)}</span>` }; };
const molL = (x, l, app, h = 'prvky', txt) => `<a href="${app(`#${h}/${x.id}`)}">${txt || chem(x.f)}</a>`;

for (const l of ['sk', 'cs']) {
  const c = C[l];
  /* úvod */
  page(l, 'home', c.home.title, c.home.desc(N), ({ t, app, to, up, li }) => {
    const h = c.home, r = h.rows, q = t.q, X = get('xef4'), xs = Sym.analyze(X.a, .02), vib = Sym.vibrations(xs).irr.filter(x => x.m), lc = Lewis.count(X.l).total, steps = [[q.lin[0], t.no], [q.cub[0], t.no], [q.cn[0], t.yes], [q.n[0], '4'], [q.d[0](4), t.yes], [q.sh[0], t.yes]];
    if (vib.map(x => x.n).join() !== 'A1g,B1g,B2g,A2u,B2u,Eu' || lc !== 36 || X.g !== 'D4h') throw Error('XeF4');
    const two = a => `${a[0]} <em>${a[1]}</em>`, txt = k => `${r[k][0] ? `<h4>${r[k][0]}</h4>` : ''}<p>${nb(r[k][1])}</p>`, more = tab => `<p class="links"><a href="${app(tab)}">${h.try}</a></p>`;
    const part = (k, n, read) => `<section class="part" id="${DIRS[k]}"><div class="ph"><h3>${c.nav[read]}</h3><p>${h.partT[k](n)}</p><p class="links"><a class="go" href="${app('', k)}">${h.partO}</a><a href="${to(read)}">${h.read}</a></p></div>`;
    const TL = 'voda amoniak metan co2 benzen sf6 etanol kofein ferocen c60 cyklohexan h2so4'.split(' '), CH = ['kofein', 'benzen', 'voda', 'ferocen', 'sf6', 'etanol'];
    // operácie v ukážke: prvok z analýzy symetrie, nie ručne
    const el = (T, n, sfx) => { const w = xs.rows.find(y => y.t === T && (T === 'i' || T === 's' ? (T === 'i' || y.sfx === sfx) : y.n === n)); if (!w) throw Error('XeF4 ' + T + n); return { t: T, n: n || 1, u: w.els[0].axis ? w.els[0].axis.map(v => +v.toFixed(4)) : [0, 0, 1] }; };
    const OPS = [['C₄', el('C', 4)], ['σₕ', el('s', 0, 'h')], ['σᵥ', el('s', 0, 'v')], ['i', el('i')], ['S₄', el('S', 4)]];
    const data = Object.fromEntries([...CH, 'xef4'].map(i => [i, model(i, l)]));
    const idx = (L0, names, key) => `<ul>${Object.keys(names).filter(n => L0.some(x => x.c === n)).map(n => `<li><a href="${to(key)}#${n}"><span>${names[n]}</span><i>${L0.filter(x => x.c === n).length}</i></a></li>`).join('')}</ul>`;
    return `<section class="hero"><canvas id="hero3d" aria-hidden="true"></canvas><div class="in"><h1>${two(h.h1)}</h1><p class="lead">${nb(h.lead(N + NS))}</p>${askF(c, up, l)}
<ul class="pills">${CH.map(i => `<li><a data-m="${i}" href="${app('#prvky/' + i)}">${nm(short(get(i)[l][0]))}</a></li>`).join('')}</ul><p class="links secs">${['sym', 'lew', 'nam'].map(k => `<a href="${app('', k)}">${t.sec[k][0]}</a>`).join('')}</p></div><a class="now" id="now" href="${app('#prvky/ferocen')}">${data.ferocen.h}</a></section>
<section class="band"><div class="in"><h2>${two(h.start)}</h2>
<ul class="tiles">${TL.map(i => { const x = get(i); return `<li><a href="${app('#prvky/' + i)}"><img src="${up}${img('d-' + i)}" width="480" height="480" alt="" loading="lazy"><b>${nm(short(x[l][0])).replace('minster', 'minster&shy;')}</b><span>${chem(x.f)}</span><i>${grp(x.g)}</i></a></li>`; }).join('')}</ul></div></section>
<section class="band"><div class="in"><h2>${two(h.five)}</h2><p class="lead">${nb(h.fiveT)}</p>
${part('sym', SYM, 'grp')}<div class="bento">
<article class="c-sym"><div class="demo"><canvas id="ops3d" role="img" aria-label="${esc(r.sym[2])}"></canvas></div><div class="ops" role="group" aria-label="${esc(r.sym[3])}">${OPS.map(([a, o], k) => `<button data-op="${esc(JSON.stringify(o))}" data-say="${esc(r.sym[4][k])}" aria-pressed="false">${a}</button>`).join('')}</div><p id="opsay" aria-live="polite">${r.sym[4][0]}</p>${txt('sym')}${more('#prvky/xef4')}</article>
<article class="c-det">${txt('det')}<ol class="qa">${steps.map(([a, b]) => `<li><span>${a.replace(/ (s|n|>) (?=n|>|\d)/g, m => '\u00a0' + m.trim() + '\u00a0')}</span><b>${b}</b></li>`).join('')}<li class="res"><span>${r.det[2]}</span><b>${grp('D4h')}</b></li></ol>${more('#urcenie/xef4')}</article>
<article class="c-vib"><div>${txt('vib')}${more('#vibracie/xef4')}</div><ul class="irr">${vib.map(x => `<li><b>${x.m > 1 ? x.m : ''}${irrep(x.n)}</b><span>${x.ir ? 'IČ' : x.ra ? 'Raman' : h.none}</span></li>`).join('')}</ul></article></div></section>
${part('lew', LEW, 'lew')}<div class="bento"><article class="c-lew"><div>${txt('lew')}</div><div class="fig">${lw('xef4', 0, 1.6, `${c.nav.lew}: ${X[l][0]}`)}</div></article></div></section>
${part('nam', NAM, 'nam')}<div class="bento"><article class="c-nam"><div>${txt('nam')}</div><p class="word" aria-label="${X[l][0]}">${r.nam[2].map(([a, b]) => `<span><b>${a}</b><small>${b}</small></span>`).join('')}</p></article></div></section>
</div></section>
<section class="band"><div class="in"><h2>${two(h.index(N + NS))}</h2><div class="index"><div><h3><a href="${to('mol')}">${h.all(N)}</a></h3>${idx(M, t.cat, 'mol')}</div><div><h3><a href="${to('sol')}">${h.allS(NS)}</a></h3>${idx(SO, t.sol.cat, 'sol')}</div></div>
<h3 class="gh"><a href="${to('grp')}#tabulky">${h.tabs(Object.keys(Sym.TABLES).length)}</a></h3><ul class="pills left">${Object.keys(Sym.TABLES).sort(gcmp).map(g => `<li><a href="${to('grp')}#${g}">${grp(g)}</a></li>`).join('')}</ul></div></section>
<section class="band"><div class="in src"><h2>${h.data}</h2><div><p>${nb(h.dataT)}</p><p class="links"><a href="${to('abo')}">${h.dataL}</a></p></div></div></section>
<script type="application/json" id="modely">${JSON.stringify(data).replace(/</g, '\\u003c')}</script><script defer src="${up}aplikacia/three.min.js${ver(A + 'three.min.js')}"></script><script defer src="${up}assets/hero.js${ver(path.join(root, 'assets/hero.js'))}"></script>`;
  }, l === 'sk' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'ChemSymmetry', alternateName: 'Chem Symmetry', url: BASE, inLanguage: ['sk', 'cs'] })}</script>
<script>if(/^#(prvky|lewis|nazvy|urcenie|vibracie)\\b/.test(location.hash))location.replace('aplikacia/'+location.hash)</script>
` : '');

  /* molekuly, soli a tuhé látky */
  const norm = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), key = x => norm([...x.sk.filter(v => typeof v === 'string'), ...x.cs.filter(v => typeof v === 'string'), x.f.replace('^', '').replace(/·/g, '.'), x.f.replace(/[^A-Za-z\d]/g, ''), x.g !== 'C1' && x.g].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' '));
  const lib = (k, L0, names) => ({ app, to, up }) => {
    const p = c[k], cats = Object.keys(names).filter(n => L0.some(x => x.c === n)), o = k === 'mol' ? 'sol' : 'mol';
    return `${mast(up, p.h1, p.lead(L0.length), k === 'mol' ? 'kofein' : 'nacl', `<div class="ask" role="search"><label class="vh" for="q">${p.find}</label><div>${GLASS}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="${p.ph}"></div></div><p class="links"><a href="${to(o)}">${o === 'sol' ? c.home.allS(NS) : c.home.all(N)}</a></p>`)}
<div class="in page"><p id="none" hidden>${c.mol.none}</p>
<nav class="chips" aria-label="${c.mol.cats}">${cats.map(n => `<a href="#${n}">${names[n]}</a>`).join('')}</nav>
${cats.map(n => `<section class="cat" id="${n}"><h2>${names[n]} <small>${L0.filter(x => x.c === n).length}</small></h2><ul class="mols">${L0.filter(x => x.c === n).map(x => `<li data-k="${esc(key(x))}"><a href="${app((k === 'mol' ? home1(x) : '#nazvy/') + encodeURIComponent(x.id))}"><b>${chem(x.f)}</b><span>${nm(x[l][0])}</span>${x.g && x.g !== 'C1' ? `<i>${grp(x.g)}</i>` : ''}</a></li>`).join('')}</ul></section>`).join('\n')}
</div><script>(()=>{const q=document.getElementById('q'),L=[...document.querySelectorAll('.mols li')],S=[...document.querySelectorAll('.cat')],n=x=>x.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/[·*]/g,'.').trim();q.oninput=()=>{const v=n(q.value);L.forEach(x=>x.hidden=!!v&&!x.dataset.k.includes(v));let any=false;S.forEach(s=>{const o=[...s.querySelectorAll('li')].some(x=>!x.hidden);s.hidden=!o;any=any||o});document.getElementById('none').hidden=any;document.querySelector('.chips').hidden=!!v}})()</script>`;
  };
  page(l, 'mol', c.mol.title, c.mol.desc(N), x => lib('mol', M, x.t.cat)(x));
  page(l, 'sol', c.sol.title, c.sol.desc(NS), x => lib('sol', SO, x.t.sol.cat)(x));

  /* bodové grupy */
  page(l, 'grp', c.grp.title, c.grp.desc, ({ t, app, up }) => {
    const g = c.grp, cnt = {}; M.filter(x => x.g !== 'C1').forEach(x => (cnt[x.g] = cnt[x.g] || []).push(x));
    const cmp = gcmp;
    const EX = { Cs: ['hocl', 'toluen'], C2: ['peroxid', 'hydrazin'], C2h: ['trans', 'butadien'], C2v: ['voda', 'so2', 'fenol'], C3v: ['amoniak', 'chloroform'], C4v: ['brf5'], D2h: ['eten', 'b2h6'], D2d: ['allen', 'cyklobutan'], D3h: ['bf3', 'pf5'], D3d: ['etan', 'cyklohexan'], D4h: ['xef4', 'ptcl4m'], D5h: ['ferocen', 'if7'], D6h: ['benzen'], Td: ['metan', 'so4'], Oh: ['sf6', 'kuban'], Ih: ['c60', 'dodekaedran'], 'D∞h': ['co2', 'etin'], 'C∞v': ['hcn', 'co'], D3: ['coen3'] };
    const rows = Object.keys(cnt).sort(cmp).map(k => { const s = Sym.analyze(cnt[k][0].a, .02), want = (EX[k] || []).filter(i => by[i] && by[i].g === k).map(i => by[i]), ex = [...want, ...cnt[k].filter(x => !want.includes(x))].slice(0, 4); return [Sym.TABLES[k] ? `<a href="#${k}">${grp(k)}</a>` : grp(k), s.linear ? '∞' : s.h, cnt[k].length, ex.map(x => `${molL(x, l, app)} <span class="muted">${nm(x[l][0])}</span>`).join(', ')]; });
    const tabs = Object.keys(Sym.TABLES).sort(cmp);
    return `${mast(up, g.h1, g.lead, 'ferocen', start(c, up, l, app, 'sym', SYM))}<div class="in page">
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
    return `${mast(up, w.h1, w.lead, 'voda', start(c, up, l, app, 'lew', LEW))}<div class="in page">
<section><h2>${w.how}</h2><ol class="steps">${w.steps.map(x => `<li>${x}</li>`).join('')}</ol></section>
<section><h2>${w.res}</h2><p>${w.resT(Lewis.count(get('no3m').l).total)}</p><div class="trio box">${[0, 1, 2].map(k => lw('no3m', k, 1.2, get('no3m')[l][0])).join('')}</div><p><a href="${app('#lewis/no3m')}">${w.openL}</a></p></section>
<section><h2>${w.exc}</h2><div class="three">${Object.entries(w.excs).map(([i, [a, b]]) => `<div><div class="box">${lw(i, 0, 1.1, get(i)[l][0])}</div><h3>${a}</h3><p>${b}</p><p><a href="${app('#lewis/' + i)}">${chem(get(i).f)}</a></p></div>`).join('')}</div></section>
<section><h2>${w.vs}</h2><p>${w.vsT}</p>${table(w.vsh, rows, 'txt')}</section></div>`;
  });

  /* názvoslovie */
  page(l, 'nam', c.nam.title, c.nam.desc, ({ t, app, li, up }) => {
    const n = c.nam, nw = y => String(y).replace(/-[a-zá-ž]+/g, '<span class="nw">$&</span>');
    return `${mast(up, n.h1, n.lead, 'cocl5', start(c, up, l, app, 'nam', NAM))}<div class="in page">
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
    return `${mast(up, a.h1, a.lead, 'c60')}<div class="in page">
<section><h2>${a.ver}</h2>${t.abT.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('')}</section>
<section><h2>${t.srcs}</h2><ul>${SOURCES.map(([n, u]) => `<li><a href="${u}">${esc(n)}</a></li>`).join('')}</ul><p>${t.more} <a href="${MORE[1]}">${esc(MORE[0])}</a>.</p></section>
<section><h2>${a.err}</h2><p>${a.errT}</p><p><a href="${REPO}/issues/new">${a.errL}</a></p></section>
<section><h2>${a.priv}</h2><p>${a.privT}</p></section>
<section><h2>${a.lic}</h2><p>${a.licT}</p></section></div>`;
  });
}

/* ---------- aplikácia, chybová stránka, mapa stránky ---------- */
const APP = {
  sym: ['Symetria molekúl v 3D', `Prvky a operácie symetrie, určenie bodovej grupy a vibrácie ${SYM} molekúl a iónov v 3D. V slovenčine a češtine.`],
  lew: ['Lewisove vzorce molekúl a iónov', `${LEW} Lewisových vzorcov s voľnými pármi, formálnymi nábojmi, rezonančnými štruktúrami a tvarom podľa VSEPR. V slovenčine a češtine.`],
  nam: ['Chemické názvoslovie: názvy a vzorce látok', `Slovenské a české názvy ${NAM} molekúl, iónov, solí a tuhých látok, pri väčšine aj s vysvetlením, ako názov vzniká.`]
};
const headA = (T1, D1, u, up) => `<!DOCTYPE html>
<html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${T1} | ChemSymmetry</title>
<meta name="description" content="${D1}">
<link rel="canonical" href="${BASE + u}">
<link rel="icon" type="image/png" sizes="192x192" href="${up}assets/icon-192.png${ICO}"><link rel="apple-touch-icon" href="${up}assets/icon-192.png${ICO}">
<meta name="apple-mobile-web-app-title" content="ChemSymmetry">
`;
const bodyA = fs.readFileSync(path.join(__dirname, 'app-body.html'), 'utf8').replace(/src="([\w.]+\.js)"/g, (x, f) => `src="../${f}${ver(A + f)}"`);
for (const k in APP) {
  const [h, d] = APP[k], u = `aplikacia/${DIRS[k]}/`; fs.mkdirSync(path.join(root, u), { recursive: true });
  fs.writeFileSync(path.join(root, u, 'index.html'), `${headA(h, d, u, '../../')}<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${h}"><meta property="og:description" content="${d}"><meta property="og:url" content="${BASE + u}"><meta property="og:image" content="${BASE}assets/og.png">
<link rel="stylesheet" href="../style.css${ver(A + 'style.css')}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'ChemSymmetry: ' + C.sk.nav[{ sym: 'grp' }[k] || k], url: BASE + u, image: BASE + 'assets/icon-1024.png', inLanguage: ['sk', 'cs'], applicationCategory: 'EducationalApplication', operatingSystem: 'Web', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, description: d })}</script>
</head><body>
${bodyA.replace('{{h}}', h).replace('{{p}}', d)}`);
}
// stará adresa aplikacia/ a odkazy aplikacia/#karta/látka
fs.writeFileSync(A + 'index.html', `${headA('Aplikácia ChemSymmetry', APP.sym[1], `aplikacia/${DIRS.sym}/`, '../')}<link rel="stylesheet" href="../assets/site.css${ver(path.join(root, 'assets/site.css'))}">
<script>(()=>{const h=location.hash,k=/^#lewis\\b/.test(h)?'${DIRS.lew}':/^#nazvy\\b/.test(h)?'${DIRS.nam}':'${DIRS.sym}';location.replace(k+'/'+location.search+h.replace(/^#(lewis|nazvy)\\/?/,'#'))})()</script>
</head><body><main><div class="mast"><div class="in"><h1>ChemSymmetry</h1><p class="links">${Object.keys(DIRS).map(k => `<a href="${DIRS[k]}/">${C.sk.nav[{ sym: 'grp' }[k] || k]}</a>`).join('')}</p></div></div></main></body></html>
`);
const nf = C.sk.nf, nfc = C.cs.nf;
fs.writeFileSync(path.join(root, '404.html'), `<!DOCTYPE html>
<html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${nf[0]} | ChemSymmetry</title><link rel="stylesheet" href="${BASE}assets/site.css"></head><body>
<main><div class="mast"><div class="in"><h1>${nf[0]}</h1><p class="lead">${nf[1]}</p><p style="margin:2rem 0"><a class="go" href="${BASE}">${nf[2]}</a></p><p lang="cs" class="muted">${nfc[0]}. <a href="${BASE}cs/">${nfc[2]}</a></p></div></div></main></body></html>
`);
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.map(p => p[0]), ...Object.values(DIRS).map(d => `aplikacia/${d}/`)].map(u => `  <url><loc>${BASE + u}</loc><lastmod>${DATE}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(pages.length + 3, 'stránok');
