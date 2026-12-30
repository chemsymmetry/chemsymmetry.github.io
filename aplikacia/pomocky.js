// Pomôcky: spoločná kostra. Každá pomôcka sa prihlási cez POM.add({ id, n, s, d, mount }) v súbore pom-*.js
const POM = { list: [], add(x) { this.list.push(x); } };
POM.start = () => {
  const $ = id => document.getElementById(id), store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('chemsymmetry.' + k)); localStorage.setItem('chemsymmetry.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const me = document.querySelector('script[data-v]'), DIR = new URL('.', me.src).href, VER = me.dataset.v || '', T = { sk: { t: 'Pomôcky', nav: 'Zoznam pomôcok' }, cs: { t: 'Pomůcky', nav: 'Seznam pomůcek' } };
  let L = (/[?&]jazyk=(sk|cs)\b/.exec(location.search) || [])[1], cur = null, off = null; if (L) store('lang', L); else L = store('lang'); if (L !== 'sk' && L !== 'cs') L = /^cs/i.test(navigator.language || '') ? 'cs' : 'sk';
  const cache = {}, C = POM.ctx = { get L() { return L; }, DIR, store, load: f => cache[f] || (cache[f] = fetch(DIR + f + VER).then(r => r.json())), script: f => cache[f] || (cache[f] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = DIR + f + VER; s.onload = ok; s.onerror = no; document.head.append(s); })), go: (h, push) => { try { history[push ? 'pushState' : 'replaceState'](null, '', '#' + h); } catch (e) { /* mimo webu sa adresa nemení */ } } };
  // čísla podľa slovenského zápisu
  C.num = (v, d) => { let s = d === undefined ? String(v) : v.toFixed(d); const [a, b] = s.replace('-', '−').split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, a.replace('−', '').length > 4 ? '\u00a0' : '') + (b ? ',' + b : ''); };
  C.sig = (v, n = 4) => { if (!isFinite(v)) return ''; if (!v) return '0'; const e = Math.floor(Math.log10(Math.abs(v))); if (e < -3 || e > 6) { let m = +(v / 10 ** e).toPrecision(n), k = e; if (Math.abs(m) >= 10) { m /= 10; k++; } return `${C.num(m)}·10<sup>${String(k).replace('-', '−')}</sup>`; } return C.num(+v.toPrecision(n)); };
  C.read = s => { s = String(s).trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'.indexOf(c) > 9 ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-').replace(/[·*x×]10\^?/i, 'e'); return s === '' || isNaN(+s) ? null : +s; };
  function route() {
    const [id, ...a] = decodeURIComponent(location.hash.slice(1)).split('/'), t = POM.list.find(x => x.id === id) || POM.list[0]; show(t, a.join('/'));
  }
  function show(t, arg) {
    if (off) { off(); off = null; } const same = cur === t; cur = t; $('tools').querySelectorAll('a').forEach(a => { if (a.dataset.id === t.id) { a.setAttribute('aria-current', 'page'); const n = $('tools'); if (n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2; } else a.removeAttribute('aria-current'); });
    document.title = `${t.n[L]} | ChemSymmetry`; const el = $('tool'); el.className = 'tool t-' + t.id; el.innerHTML = `<div class="th"><h2>${t.n[L]}</h2><p>${t.d[L]}</p></div><div class="tb"></div>`; if (!same) { el.scrollTop = 0; $('main').scrollTop = 0; } off = t.mount(el.lastChild, L, arg || '', C) || null;
  }
  function lang() {
    document.documentElement.lang = L; $('homel').href = DIR + (L === 'cs' ? '../cs/' : '../'); document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L)); NAVI($('tabs'), 'pom', L, DIR);
    $('tools').setAttribute('aria-label', T[L].nav); $('tools').innerHTML = POM.list.map(t => `<a href="#${t.id}" data-id="${t.id}"><b>${t.n[L]}</b></a>`).join(''); route();
  }
  $('lang').onclick = e => { const l = e.target.dataset.l; if (l && l !== L) { L = l; store('lang', L); lang(); } };
  $('tools').onclick = e => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); C.go(a.dataset.id, true); route(); };
  addEventListener('popstate', route); addEventListener('hashchange', route);
  C.load('prvky.json').then(E => { Chem.init(E); C.E = E; lang(); });
};
