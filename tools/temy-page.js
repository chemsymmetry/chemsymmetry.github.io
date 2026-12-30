// Stránky tém chémie: prehľad temy/ a jedna stránka na tému. Texty sú v temy.js, obrázky v temy-fig.js.
const { G, T } = require('./temy.js');
const UI = {
  sk: { nav: 'Témy', dir: 'temy/', title: 'Témy chémie: krátke vysvetlenia s príkladmi', desc: 'Atóm, chemická väzba, tvary molekúl, kyseliny a zásady, redoxné reakcie, soli, komplexy, organická chémia a izoméria. Krátke vysvetlenia, príklady látok a otázky.', h1: 'Témy chémie', lead: 'Každá téma je na jednej stránke: krátke vysvetlenie, príklady látok, pomôcky, ktoré k nej patria, a pár otázok.', home: ['Témy chémie,', 'každá na jednej stránke'], homeT: 'Vyberte si, čo vás zaujíma. Pri téme je krátke vysvetlenie, príklady látok a pomôcky, ktoré k nej patria.', ex: 'Príklady látok', tools: 'Pomôcky k téme', quiz: 'Vyskúšajte si', src: 'Zdroje', all: 'Všetky témy', next: 'Ďalšia téma', prev: 'Predošlá téma', ok: 'Správne.', no: 'Nie je to tak.', more: n => `Viac na stránke ${n}`, mm: 'M = ', suffix: 'Chémia' },
  cs: { nav: 'Témata', dir: 'cs/temata/', title: 'Témata chemie: krátká vysvětlení s příklady', desc: 'Atom, chemická vazba, tvary molekul, kyseliny a zásady, redoxní reakce, soli, komplexy, organická chemie a izomerie. Krátká vysvětlení, příklady látek a otázky.', h1: 'Témata chemie', lead: 'Každé téma je na jedné stránce: krátké vysvětlení, příklady látek, pomůcky, které k němu patří, a pár otázek.', home: ['Témata chemie,', 'každé na jedné stránce'], homeT: 'Vyberte si, co vás zajímá. U tématu je krátké vysvětlení, příklady látek a pomůcky, které k němu patří.', ex: 'Příklady látek', tools: 'Pomůcky k tématu', quiz: 'Vyzkoušejte si', src: 'Zdroje', all: 'Všechna témata', next: 'Další téma', prev: 'Předchozí téma', ok: 'Správně.', no: 'Tak to není.', more: n => `Více na stránce ${n}`, mm: 'M = ', suffix: 'Chemie' }
};
// časti aplikácie, ktoré nie sú samostatnou pomôckou
const PART = {
  tab: [['Periodická tabuľka v 3D', 'Periodická tabulka ve 3D'], ['Údaje o 118 prvkoch a 14 trendov', 'Údaje o 118 prvcích a 14 trendů']],
  sym: [['Symetria v 3D', 'Symetrie ve 3D'], ['Osi, roviny a stred symetrie v modeli', 'Osy, roviny a střed symetrie v modelu']],
  urc: [['Určenie bodovej grupy', 'Určení bodové grupy'], ['Otázky krok za krokom', 'Otázky krok za krokem']],
  lew: [['Lewisove vzorce', 'Lewisovy vzorce'], ['Väzby, voľné páry a tvar molekuly', 'Vazby, volné páry a tvar molekuly']],
  nam: [['Názvoslovie', 'Názvosloví'], ['Názov každej látky a ako vznikol', 'Název každé látky a jak vznikl']],
  sol: [['Soli a tuhé látky', 'Soli a pevné látky'], ['Vzorce a názvy podľa druhu', 'Vzorce a názvy podle druhu']]
};
const key = t => 't-' + t.id;
module.exports = {
  G, T, UI, key,
  paths(C) { for (const [i, l] of ['sk', 'cs'].entries()) { const u = UI[l]; C[l].paths.tem = u.dir; C[l].nav.tem = u.nav; for (const t of T) { C[l].paths[key(t)] = u.dir + t.slug[i] + '/'; C[l].nav[key(t)] = t.n[i]; } } },
  tiles(l, to, cls = '') { const i = l === 'sk' ? 0 : 1; return t => `<li><a href="${to(key(t))}"><b>${t.n[i]}</b><span>${t.s[i]}</span></a></li>`; },
  pages(x) {
    const { page, l, C, chem, nm, nb, mast, table, get, ALL, EL, Druhy, POM, TAB, POMD, cardL, home1, src, ver, figs, esc } = x, i = l === 'sk' ? 0 : 1, u = UI[l], q = l === 'cs' ? '?jazyk=cs' : '', c = C[l];
    const F = s => nb(String(s)).replace(/(\d) (?=(V|°C|kJ|g|mol|nm|%|K|l|ml)(?![\wá-ž]))/g, '$1\u00a0').replace(/\{([^{}]+)\}/g, (_, f) => `<span class="nw">${/^[=–]|=/.test(f) ? f.replace(/([A-Z)])(\d+)/g, '$1<sub>$2</sub>') : chem(f)}</span>`), plain = s => String(s).replace(/<[^>]+>/g, '');
    const find = id => { const y = ALL.find(z => z.id === id); if (!y) throw Error('téma, látka ' + id); return y; };
    page(l, 'tem', u.title, u.desc, ({ to, up }) => `${mast(up, u.h1, u.lead, '')}<div class="in page">${G.map(([g, n]) => `<section><h2>${n[i]}</h2><ul class="tl three3">${T.filter(t => t.g === g).map(this.tiles(l, to)).join('')}</ul></section>`).join('')}</div>`);
    T.forEach((t, k) => {
      const title = `${t.n[i]}: ${t.s[i][0].toLowerCase() === 'v' && /^VSEPR/.test(t.s[i]) ? t.s[i] : t.s[i][0].toLowerCase() + t.s[i].slice(1)}`;
      page(l, key(t), title, plain(t.lead[i]).replace(/[{}^]/g, ''), ({ to, up, app }) => {
        const D = figs({ up, app, l, li: i, PT: up + TAB + q, POM: up + POMD + q }), fig = f => { if (!D[f]) throw Error('obrázok témy ' + f); return D[f](); };
        const body = v => v == null ? '' : Array.isArray(v[i]) ? `<ol>${v[i].map(s => `<li>${F(s)}</li>`).join('')}</ol>` : `<p>${F(v[i])}</p>`;
        const ex = ([id, s]) => { if (id.startsWith('el:')) { const e = EL.find(y => y.s === id.slice(3)); return `<li><a href="${up + TAB}${q}#${e.s}"><b>${e.s}</b><span>${e[l]}</span><small>${F(s[i])}</small></a></li>`; } const y = find(id), m = s ? F(s[i]) : `${u.mm}${Druhy.massT(y)}${/g\/mol/.test(Druhy.massT(y)) ? '' : ' g/mol'}`; return `<li><a href="${cardL(y, app, up, q)}"><b>${chem(y.f)}</b><span>${nm(y[l][0])}</span><small>${m}</small></a></li>`; };
        const tool = id => { let h, n, s; if (id.startsWith('pom:')) { const p = POM.by(id.slice(4)); if (!p) throw Error('téma, pomôcka ' + id); const o = POM.owner(p), part = (o.parts || []).find(y => y[0] === p.id); h = up + POMD + q + '#' + p.id; n = p.id === 'precvicit-izomeriu' ? ['Precvičiť izomériu', 'Procvičit izomerii'][i] : p !== o && part ? part[1][l] : p.n[l]; s = p !== o && part ? '' : p.s[l]; } else { if (!PART[id]) throw Error('téma, časť ' + id); h = { tab: up + TAB + q, sym: app('', 'sym'), urc: app('#urcenie/voda'), lew: app('', 'lew'), nam: app('', 'nam'), sol: to('sol') }[id]; [n, s] = PART[id].map(y => y[i]); } return `<li><a href="${h}"><b>${n}</b>${s ? `<small>${s}</small>` : ''}</a></li>`; };
        const quiz = t.q.map(([a, o, r, w], n) => `<li data-r="${r}"><p id="q${n}">${F(a[i])}</p><div role="group" aria-labelledby="q${n}">${o.map(z => `<button type="button">${F(Array.isArray(z) ? z[i] : z)}</button>`).join('')}</div><p class="ans" aria-live="polite" hidden><b data-ok="${u.ok}" data-no="${u.no}"></b> ${F(w[i])}</p></li>`).join('');
        const P = T[k - 1], N = T[k + 1], nav = (y, h, cls) => y ? `<a class="${cls}" href="${to(key(y))}"><small>${h}</small><b>${y.n[i]}</b></a>` : '<span></span>';
        return `<div class="in topic"><article><p class="bk"><a href="${to('tem')}">${u.all}</a></p><h1>${t.n[i]}</h1><p class="lead">${F(t.lead[i])}</p>${t.fig ? fig(t.fig) : ''}
${t.sec.map(([h, p, f]) => `<section><h2>${F(h[i])}</h2>${body(p)}${f ? fig(f) : ''}</section>`).join('\n')}</article>
<aside><h2>${u.ex}</h2><ul class="exs">${t.ex.map(ex).join('')}</ul><h2>${u.tools}</h2><ul class="tls">${t.t.map(tool).join('')}${t.more ? `<li><a href="${to(t.more)}"><b>${u.more(c.dom && t.more === 'org' ? c.dom.o.nav : c.nav[t.more])}</b></a></li>` : ''}</ul></aside>
<div class="rest"><section class="quiz" id="otazky"><h2>${u.quiz}</h2><ol>${quiz}</ol></section>
<section class="srcs"><h2>${u.src}</h2><ul>${t.src.map(([n, h, z]) => `<li>${h ? `<a href="${h}">${esc(l === 'cs' && z || n)}</a>` : esc(l === 'cs' && z || n)}</li>`).join('')}</ul></section></div>
<nav class="pn" aria-label="${u.nav}">${nav(P, u.prev, 'pv')}${nav(N, u.next, 'nx')}</nav></div><script defer src="${up}assets/temy.js${ver}"></script>`;
      });
    });
  }
};
