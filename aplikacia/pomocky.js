// Pomôcky: spoločná kostra. Každá pomôcka sa prihlási cez POM.add({ id, n názov, s krátky popis, mount }) v súbore pom-*.js
const POM = {
  list: [], add(x) { this.list.push(x); }, by: id => POM.list.find(x => x.id === id),
  // skupiny na prehľade; pomôcka s viacerými časťami (parts) je v zozname raz, stará adresa jej časti platí ďalej
  groups: [['train', ['test', 'prvky', 'nazvy', 'skupiny']], ['look', ['izomeria', 'orbitaly', 'prekryv', 'mo', 'krystalove-pole', 'krystaly']], ['calc', ['rovnice', 'hmotnost', 'zrazanie', 'ph', 'teplo', 'potencialy', 'pourbaix']]],
  alias: { nenasytenost: 'hmotnost' }, main: () => POM.groups.flatMap(g => g[1]).map(POM.by).filter(Boolean), owner: t => POM.list.find(x => (x.parts || []).some(p => p[0] === t.id)) || t
};
POM.start = () => {
  const $ = id => document.getElementById(id), store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('chemsymmetry.' + k)); localStorage.setItem('chemsymmetry.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const me = document.querySelector('script[data-v]'), DIR = new URL('.', me.src).href, VER = me.dataset.v || '', T = { sk: { t: 'Pomôcky', back: 'Všetky pomôcky', more: 'Ďalšie pomôcky', allB: 'Zobraziť celý zoznam', last: 'Naposledy použité', first: 'Na začiatok', n: k => k < 5 ? `${k} pomôcky` : `${k} pomôcok`, tem: ['Ako to funguje, vysvetľujú', 'Témy chémie', '../temy/'], g: { train: 'Trénovať', look: 'Pozrieť si', calc: 'Vypočítať' } }, cs: { t: 'Pomůcky', back: 'Všechny pomůcky', more: 'Další pomůcky', allB: 'Zobrazit celý seznam', last: 'Naposledy použité', first: 'Na začátek', n: k => k < 5 ? `${k} pomůcky` : `${k} pomůcek`, tem: ['Jak to funguje, vysvětlují', 'Témata chemie', '../cs/temata/'], g: { train: 'Trénovat', look: 'Podívat se', calc: 'Vypočítat' } } };
  let L = (/[?&]jazyk=(sk|cs)\b/.exec(location.search) || [])[1], cur, off = null; if (L) store('lang', L); else L = store('lang'); if (L !== 'sk' && L !== 'cs') L = /^cs/i.test(navigator.language || '') ? 'cs' : 'sk';
  const cache = {}, C = POM.ctx = { get L() { return L; }, DIR, store, load: f => cache[f] || (cache[f] = fetch(DIR + f + VER).then(r => r.json())), script: f => cache[f] || (cache[f] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + f + VER; s.onload = ok; s.onerror = no; document.head.append(s); })), go: (h, push) => { try { history[push ? 'pushState' : 'replaceState'](null, '', h ? '#' + h : location.pathname + location.search); } catch (e) { /* mimo webu sa adresa nemení */ } } };
  // čísla podľa slovenského zápisu
  C.num = (v, d) => { let s = d === undefined ? String(v) : v.toFixed(d); const [a, b] = s.replace('-', '−').split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, a.replace('−', '').length > 4 ? '\u00a0' : '') + (b ? ',' + b : ''); };
  C.sig = (v, n = 4) => { if (!isFinite(v)) return ''; if (!v) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); if (e < -3 || e > 6) { let m = +(v / 10 ** e).toPrecision(n), k = e; if (Math.abs(m) >= 10) { m /= 10; k++; } return `${C.num(m)}·10<sup>${String(k).replace('-', '−')}</sup>`; } return C.num(+v.toPrecision(n)); };
  C.read = s => { s = String(s).trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'.indexOf(c) > 9 ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-').replace(/[·*x×]10\^?/i, 'e'); return s === '' || isNaN(+s) ? null : +s; };
  // prepínač, karta s hodnotou, rozbaľovacie vysvetlenie
  C.seg = (k, o, v, l) => `<div class="seg" role="group"${l ? ` aria-label="${l}"` : ''}>${o.map(([x, n]) => `<button type="button" data-${k}="${x}" aria-pressed="${x === v}">${n}</button>`).join('')}</div>`;
  C.tabs = (o, v) => `<div class="tabs" role="tablist">${o.map(([x, n]) => `<button type="button" role="tab" data-tab="${x}" aria-selected="${x === v}">${n}</button>`).join('')}</div>`;
  // dlhý zoznam: na telefóne sa ukáže iba začiatok a tlačidlo
  C.cut = e => { e.classList.add('cut'); const b = document.createElement('button'); b.className = 'mc'; b.textContent = T[L].allB; b.onclick = () => e.classList.remove('cut'); e.after(b); };
  C.stat = (l, v, s) => `<div class="stat"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
  // vzorec s oxidačnými číslami: hodnoty z databázy, inak vypočítané zo vzorca; ak sa nedajú priradiť, iba vzorec
  C.oxf = (f, tok) => {
    if (!tok) { let o; try { o = Chem.ox(Chem.parse(f)); } catch (e) { if (!e.k) throw e; return Chem.html(f); } const s = f.split('^')[0].match(/[A-Z][a-z]?/g) || [], v = e => o.filter(x => x.e === e); if (s.some(e => !v(e).length || v(e).length > 1 && s.filter(x => x === e).length > 1)) return Chem.html(f); tok = s.map(e => v(e).map(x => x.o.join('/')).join(',')).join(' '); }
    return `<span class="oxf">${Ox.fmt(f, tok)}</span>`;
  };
  C.why = (t, h) => `<details class="why"><summary><span>${t}</span></summary><div>${h}</div></details>`;
  const GR = POM.groups, by = id => POM.by(POM.alias[id] || id);
  function route() {
    const [id, ...a] = decodeURIComponent(location.hash.slice(1)).split('/'), t = by(id); if (t) show(t, a.join('/')); else home();
  }
  const stop = () => { if (off) { off(); off = null; } }, top = () => { $('main').scrollTop = 0; scrollTo(0, 0); }, card = t => `<li><a href="#${t.id}" data-id="${t.id}">${POM.artSvg(t.id)}<b>${t.n[L]}</b><span>${t.s[L]}</span></a></li>`;
  // prehľad: hore naposledy použité (kto ešte žiadnu neotvoril, vidí štyri na začiatok), ostatné sú zbalené v skupinách; otvorené skupiny sa pamätajú do zatvorenia karty
  const START = ['rovnice', 'hmotnost', 'orbitaly', 'prvky'], recent = () => (store('pom') || []).filter(i => POM.main().some(t => t.id === i)).slice(0, 4);
  const open = v => { try { if (v) sessionStorage.setItem('chemsymmetry.pom', v.join()); else return (sessionStorage.getItem('chemsymmetry.pom') || '').split(','); } catch (e) { return []; } };
  function home() {
    stop(); const same = cur === null; cur = null; document.title = `${T[L].t} | ChemSymmetry`; const el = $('tool'); el.className = 'wrap all'; el.innerHTML = `<h2>${T[L].t}</h2>${(r => `<section class="rc"><h3>${r.length ? T[L].last : T[L].first}</h3><ul class="cards">${(r.length ? r : START).map(by).map(card).join('')}</ul></section>`)(recent())}<div class="gs">${GR.map(([g, ids]) => { const A = ids.map(by).filter(Boolean); return `<details data-g="${g}"${open().includes(g) ? ' open' : ''}><summary><h3>${T[L].g[g]}</h3><small>${T[L].n(A.length)}</small><span>${A.map(t => t.n[L]).join(', ')}</span></summary><ul class="cards">${A.map(card).join('')}</ul></details>`; }).join('')}</div><p class="tml">${T[L].tem[0]} <a href="${DIR + T[L].tem[2]}">${T[L].tem[1]}</a>.</p>`; el.querySelectorAll('details').forEach(d => { d.ontoggle = () => open([...el.querySelectorAll('details[open]')].map(x => x.dataset.g)); }); if (!same) top();
  }
  function show(t, arg) {
    stop(); const m = POM.owner(t), same = cur === m; cur = m; store('pom', [m.id].concat((store('pom') || []).filter(i => i !== m.id)).slice(0, 8)); document.title = `${m.n[L]} | ChemSymmetry`; const el = $('tool'), rest = GR.find(g => g[1].includes(m.id))[1].filter(i => i !== m.id && by(i)), more = rest.concat(GR.flatMap(g => g[1]).filter(i => i !== m.id && !rest.includes(i) && by(i))).slice(0, 4);
    el.className = 'wrap t-' + t.id; el.innerHTML = `<div class="th"><a class="bk" href="#" data-id="">${T[L].back}</a><h2>${m.n[L]}</h2><div class="act" id="act"></div></div>${m.parts ? `<div class="tabs pt" role="navigation">${m.parts.map(([i, n]) => `<a href="#${i}" data-id="${i}"${i === t.id ? ' aria-current="page"' : ''}>${n[L]}</a>`).join('')}</div>` : ''}<div class="tb"></div><section class="next"><h3>${T[L].more}</h3><ul class="cards sm">${more.map(by).map(card).join('')}</ul></section>`; if (!same) top(); off = t.mount(el.querySelector('.tb'), L, arg || '', C) || null;
  }
  function lang() {
    document.documentElement.lang = L; $('homel').href = DIR + (L === 'cs' ? '../cs/' : '../'); document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L)); NAVI($('tabs'), 'pom', L, DIR); route();
  }
  $('lang').onclick = e => { const l = e.target.dataset.l; if (l && l !== L) { L = l; store('lang', L); lang(); } };
  $('main').addEventListener('click', e => { const a = e.target.closest('a[data-id]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); C.go(a.dataset.id, true); route(); $('tool').focus({ preventScroll: true }); });
  addEventListener('popstate', route); addEventListener('hashchange', route);
  C.load('prvky.json').then(E => { Chem.init(E); C.E = E; lang(); });
};
