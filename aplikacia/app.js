{
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('chemsymmetry.' + k)); localStorage.setItem('chemsymmetry.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const LOW = '₀₁₂₃₄₅₆₇₈₉', low = x => String(x).replace(/\d/g, d => LOW[d]), pl = (n, a, b, c) => n === 1 ? a : n > 1 && n < 5 ? b : c;
  const chem = f => { const [a, q] = f.split('^'); return esc(a).replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>') + (q ? `<sup>${esc(q).replace('-', '−')}</sup>` : ''); };
  const nm = s => esc(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+(,[⁰¹²³⁴⁵⁶⁷⁸⁹]+)*/g, (x, _, i, a) => a[i - 1] === 'η' ? x : `<sup>${x.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c))}</sup>`);
  const grp = g => `${g[0]}<sub>${g.slice(1)}</sub>`;
  const irrep = n => { const m = /^([A-ZΣΠ])([\dgu]*)(['⁺]*)$/.exec(n); return m ? m[1] + (m[2] ? `<sub>${m[2]}</sub>` : '') + m[3] : n; };
  const col = l => l.replace(/^([CS])(\d+)/, '$1<sub>$2</sub>').replace(/^σ([hvd])/, 'σ<sub>$1</sub>');
  const sfx = (t, s) => t === 's' ? s.replace(/^([hvd])/, '<sub>$1</sub>') : s;
  const rowSym = r => r.t === 'i' ? 'i' : r.t === 's' ? 'σ' + sfx('s', r.sfx) : `${r.t}<sub>${r.n}</sub>${r.sfx}`;
  const kk = (o, t) => t === 'S' && o.n % 2 && o.k % 2 === 0 ? o.k + o.n : o.k; // S3⁵, nie S3²
  const opSym = o => { const t = Sym.kind(o); if (s.linear && (t === 'C' || t === 'S') && o.n === 5) return t + '<sub>∞</sub>'; return t === 'E' || t === 'i' ? t : t === 's' ? 'σ' + sfx('s', o.sfx || '') : `${t}<sub>${o.n}</sub>${o.sfx || ''}${kk(o, t) > 1 ? `<sup>${kk(o, t)}</sup>` : ''}`; };
  // záložky karty látky: každá má svoju adresu; látka má iba tie, ktoré pri nej majú obsah. kar je prehľad so všetkým naraz
  const SECS = { kar: { dir: 'latka', tabs: ['karta'], has: x => !x.tol }, sym: { dir: 'symetria', tabs: ['prvky', 'urcenie'], has: x => !!x.tol || !!x.g && x.g !== 'C1' }, lew: { dir: 'lewisove-vzorce', tabs: ['lewis'], has: x => !!x.l || !!(Druhy.V[x.id] && Druhy.V[x.id].cx) }, nam: { dir: 'nazvoslovie', tabs: ['nazvy'], has: x => !x.tol } }, SK = Object.keys(SECS);
  const DIR = document.currentScript && document.currentScript.src ? new URL('.', document.currentScript.src).href : './';
  const secOf = tab => SK.find(k => SECS[k].tabs.includes(tab)), here = () => SK.find(k => location.pathname.includes('/' + SECS[k].dir + '/')), bestSec = x => SK.find(k => SECS[k].has(x));
  const TABS = SK.flatMap(k => SECS[k].tabs), ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  let NX = {}, RE = {}, list = [], salts = [], STY = {}, salt = null, H = [], drawn = 0, pools = {}, L = (/[?&]jazyk=(sk|cs)\b/.exec(location.search) || [])[1], t, li, m, s; if (L) store('lang', L); else L = store('lang'); const cache = new Map();
  if (L !== 'sk' && L !== 'cs') L = /^cs/i.test(navigator.language || '') ? 'cs' : 'sk';
  const S = { mol: 'voda', tab: 'karta', row: -1, el: 0, total: null, hist: [], step: 0, msg: '', wrong: 0, sol: null, solved: store('solved') || [], ...(store('last') || {}) };
  if (!TABS.includes(S.tab)) S.tab = 'karta'; let want = S.tab; // want: záložka, ktorú si človek zvolil; látka bez nej ukáže prehľad a pri ďalšej sa záložka vráti
  const F = { q: '', d: '', c: '', f: {}, o: store('odbor') === 'o' ? 'o' : 'a' }, W = { k: 0, oct: false, dots: !!store('dots'), v: 'el', vc: 'ge', cs: 'k', kind: '' }; // F.o: odbor a = anorganická, o = organická; F.c: druh látky, F.f: zvolené filtre; F.d: odbor zvolený pri hľadaní, inak sa hľadá v oboch; W.v a W.vc: zobrazený vzorec molekuly a komplexu, W.kind: vzorec zvolený v názvosloví
  if (!Array.isArray(S.solved)) S.solved = [];
  const sec = () => secOf(S.tab), whole = (k = 'all') => pools[k] || (pools[k] = k === 'all' ? all() : all().filter(SECS[k].has)), tabFor = x => SECS[secOf(want)].has(x) ? want : SECS[bestSec(x)].tabs[0], domOf = x => x.tol ? F.o : Druhy.dom(x); // vlastná molekula patrí do oboch odborov
  const RANK = { a: Druhy.KG.a.flatMap(x => x[1]), o: Druhy.KG.o.flatMap(x => x[1]) }, kd = x => x.kd || (x.kd = Druhy.kind(x)); // poradie skupín v zozname
  const pool = (k = 'all', o = F.o) => pools[k + o] || (pools[k + o] = whole(k).filter(x => x.tol || Druhy.dom(x) === o).map((x, i) => [RANK[o].indexOf(kd(x)), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]));
  const sym = x => { if (!cache.has(x)) cache.set(x, Sym.analyze(x.a, x.tol || .02)); return cache.get(x); };
  const name = (x, l = L) => x[l] ? x[l][0] : x.name;
  const say = h => { $('say').innerHTML = h; };
  const hash = (tab, id) => '#' + [SECS[secOf(tab)].tabs.length > 1 && tab, encodeURIComponent(id)].filter(Boolean).join('/'), url = (tab, id) => DIR + SECS[secOf(tab)].dir + '/' + hash(tab, id);
  const visit = (how, u) => { try { history[how](null, '', u); } catch (e) { /* mimo webu sa adresa nemení */ } };
  let bro = false; // bro: zoznam cez celú stránku, bez otvorenej látky
  const save = () => { if (bro) return; store('last', { mol: S.mol, tab: S.tab }); visit('replaceState', url(S.tab, cur())); };
  const cur = () => bro ? '' : salt ? salt.id : S.mol, all = () => list.concat(salts), isSalt = id => salts.find(x => x.id === id);
  const fromUrl = () => { // záložka je v adrese stránky, za # je látka; látka, ktorá takú záložku nemá, sa otvorí v prehľade
    let [a, b, c] = location.hash.slice(1).split('/'), h = here(); if (a === 'vibracie') a = 'prvky'; if (!TABS.includes(a)) { c = b; b = a; a = null; } try { b = decodeURIComponent(b || ''); } catch (e) { /* neplatná adresa */ }
    const x = all().find(y => y.id === b); let tab = a || (h ? (secOf(S.tab) === h ? S.tab : SECS[h].tabs[0]) : null); if (tab) want = tab; if (x && !SECS[secOf(tab || 'karta')].has(x)) tab = SECS[bestSec(x)].tabs[0];
    if ((c === 'ox' || c === 'izo') && x) W.kind = W.v = W.vc = c; if (c === 'kr' && Krystal.has(x)) W.kind = c; return { tab, id: x ? x.id : null, ox: (c === 'ox' || c === 'izo' || c === 'kr') && !!x }; // …/ox otvorí rovno oxidačné čísla, …/izo izoméry, …/kr kryštál soli
  };

  /* ---------- zoznam molekúl ---------- */
  const norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const sub = f => { const [a, q] = f.split('^'); return a + (q ? ' ' + q : ''); };
  function index(x) {
    x.s = x.z ? [...new Set([...x.sk, ...x.cs].flatMap((n, i) => i % 3 === 2 ? n.replace(/minerál /g, '').split(', ') : n))].filter(Boolean).map(norm) : x.sk ? [...new Set([...x.sk.slice(0, 2), ...x.cs.slice(0, 2)])].filter(Boolean).map(norm) : [norm(x.name)];
    if (NX[x.id]) x.s = [...new Set([...x.s, ...NX[x.id].flat().map(n => norm(n[1]))])]; // aj ďalšie názvy
    x.sf = norm(sub(x.f || '')).replace(/[[\]() ·]/g, '');
  }
  const GRQ = /^([cd]\d+[vhd]|[cd]∞[vh]|t[dh]|oh|ih)$/; // hľadaná bodová grupa, ktorá sa nedá pomýliť so značkou prvku
  function hits(only, raw) { // zoznam je pre všetky záložky ten istý; hľadanie ide cez oba odbory, only: iba látky so záložkou, raw: bez filtrov
    const q = norm(F.q.trim()), qf = q.replace(/[₀-₉]/g, d => LOW.indexOf(d)).replace(/[\s()^[\]·.*]/g, ''), gr = sec() === 'sym' ? 3 : GRQ.test(qf) ? 7 : 0;
    const base = (q && !F.d ? [...new Set(pool('all', 'a').concat(pool('all', 'o')))] : pool('all', q ? F.d : F.o)).filter(x => (!F.c || kd(x) === F.c) && (raw || Filtre.ok(x, F.f)) && (!only || SECS[only].has(x))); if (!q) return base;
    const rank = x => x.sf === qf ? 0 : x.s.some(n => n === q) ? 1 : x.s.some(n => n.startsWith(q)) ? 2 : gr === 3 && x.g && norm(x.g) === qf ? 3 : x.sf.startsWith(qf) ? 4 : x.s.some(n => n.includes(q)) ? 5 : /\d/.test(qf) && x.sf.includes(qf) ? 6 : gr && x.g && norm(x.g) === qf ? 7 : 9;
    return base.map(x => [rank(x), x]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  function more(n = 150) { // zoznam sa dopĺňa po častiach, aby bol rýchly aj na telefóne
    const q = F.q.trim(), from = drawn, id = cur(); drawn = Math.min(H.length, drawn + n);
    $('items').insertAdjacentHTML('beforeend', H.slice(from, drawn).map((x, i) => `${!q && (!H[from + i - 1] || kd(H[from + i - 1]) !== kd(x)) ? `<h3>${Druhy.kindN(kd(x), t)}</h3>` : ''}<button data-id="${esc(x.id)}"${x.id === id ? ' aria-current="true"' : ''}><span>${nm(name(x))}<small>${x.f ? chem(x.f) : ''}${Druhy.massT(x) ? `<i>${Druhy.massT(x)}\u00a0g/mol</i>` : ''}</small></span>${sec() === 'sym' && x.g && x.g !== 'C1' ? `<span class="g">${grp(x.g)}</span>` : ''}</button>`).join(''));
  }
  const domB = () => $('dom').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.o === (F.q.trim() ? F.d : F.o)));
  function drawList() {
    domB();     H = hits(); drawn = 0; $('cnt').textContent = t.found(H.length, (F.q.trim() ? whole() : pool()).filter(x => !x.tol).length);
    $('items').innerHTML = ''; more(); if (!$('items').innerHTML) $('items').innerHTML = `<p>${t.none}</p><p><button id="fclr">${t.clear}</button></p>`;
  }
  const mark = scroll => { let b; const id = cur(), at = scroll ? H.findIndex(x => x.id === id) : -1; if (at >= drawn) more(at - drawn + 40); $('items').querySelectorAll('button[data-id]').forEach(x => { if (x.dataset.id === id) { x.setAttribute('aria-current', 'true'); b = x; } else x.removeAttribute('aria-current'); }); if (b && scroll && $('list').offsetParent) { const p = $('items'), y = b.offsetTop - p.offsetTop; if (y < p.scrollTop || y > p.scrollTop + p.clientHeight - 60) p.scrollTop = y - p.clientHeight / 3; } };
  const FX = () => ({ L, f: F.f, o: F.q.trim() && !F.d ? '' : F.o, base: hits(null, true), all: F.q.trim() ? whole() : pool(), chem, grp });
  function picks() { // zvolené filtre pod hľadaním a ich počet na tlačidle
    const n = Filtre.count(F.f); $('fs').innerHTML = n ? Filtre.picked(F.f, FX()) : ''; $('fb').classList.toggle('on', n > 0); const i = $('fb').querySelector('i'); i.hidden = !n; i.textContent = n;
  }
  const setF = (f, panel) => { F.f = f; picks(); drawList(); $('items').scrollTop = 0; if (panel) fpanel(); };
  function fpanel() { const T1 = Filtre.TX[L], y = $('fbody').scrollTop; $('fbody').innerHTML = Filtre.panel(FX()); $('fbody').scrollTop = y; $('f1').textContent = H.length ? T1.show(H.length) : T1.no; $('f1').disabled = !H.length; $('f0').disabled = !Filtre.count(F.f); }
  function filters() {
    const c = {}; pool().forEach(x => { c[kd(x)] = (c[kd(x)] || 0) + 1; }); const opt = k => `<option value="${k}">${Druhy.kindN(k, t)} (${c[k]})</option>`;
    $('fc').innerHTML = `<option value="">${t.allC}</option>${c.own ? opt('own') : ''}` + Druhy.KG[F.o].map(([g, l]) => `<optgroup label="${t.kg[g]}">${l.filter(k => c[k]).map(opt).join('')}</optgroup>`).join('');
    $('fc').value = F.c; picks();
  }
  const openList = on => { $('list').classList.toggle('open', on); document.body.style.overflow = on ? 'hidden' : ''; if (on) { mark(true); $('lclose').focus(); } else if (getComputedStyle($('open')).display !== 'none') $('open').focus({ preventScroll: true }); };

  /* ---------- molekula a model ---------- */
  const elName = r => (r.t === 'C' || r.t === 'S' ? r.t + low(r.n) + r.sfx : '').replace(/\(.\)/, '');
  // čo sa kreslí: zaškrtnuté triedy prvkov; os Cn a Sn v tom istom smere sa spojí do jednej s oboma názvami
  const allRows = () => s.rows.map((_, i) => i), few = () => s.rows.reduce((a, r) => a + (r.t === 'S' ? 0 : r.els.length), 0) <= 16;
  const shown = () => {
    if (!/sym|kar/.test(sec()) || salt || S.tab === 'urcenie' && !S.finished) return [];
    const out = [];
    s.rows.forEach((r, i) => {
      if (!S.vis.has(i)) return; const act = i === S.row, n = elName(r);
      (act && S.one ? [r.els[S.el]] : r.els).forEach(e => {
        const on = act && r.els.length > 1 && !S.one && e === r.els[S.el], same = (r.t === 'C' || r.t === 'S') && out.find(x => (x.t === 'C' || x.t === 'S') && Math.abs(Sym.dot(x.axis, e.axis)) > .998);
        if (!same) out.push({ ...e, name: n, on }); else { if (!same.name.split(', ').includes(n)) same.name += ', ' + n; same.on = same.on || on; if (act && r.t === 'S') same.t = 'S'; }
      });
    });
    return out;
  };
  const still = o => !!o.perm && o.perm.every((x, i) => x === i), movable = () => s.rows.some(r => r.els.some(e => e.ops.some(o => !still(o)))), moved = () => S.at.some((x, i) => x !== i);
  const home = () => { S.hist = []; S.at = s.P.map((_, i) => i); S.total = s.linear ? null : s.E; };
  const toTop = () => { $('side').scrollTop = 0; if (sec() === 'kar') $('main').scrollTop = 0; scrollTo(0, Math.min(scrollY, $('main').offsetTop)); }; // na telefóne sa posúva celá stránka
  const paint = () => View.show(shown());
  // poznámka k látke, mimo časti Symetria bez vety o symetrii
  const memo = () => { const n = m.note ? m.note[li] : ''; if (sec() === 'sym') return n; const r = n.replace(/^bez (atómov|atomů) H má kostra [^,]+(, )?/, ''); return /symetri[iue]|\bC1\b|grup[aeuy]/.test(r) ? '' : r; };
  const note = () => { const k = sec(), v = view(); if (v === '3d' && View.oxOn && k !== 'kar') return say(`${t.ox.at} ${Ox.rows(m).map(y => `${y.e}\u00a0${y.v.length < 4 ? y.v.map(z => Ox.text(z[0])).join(', ') : `${Ox.text(y.v[0][0])} … ${Ox.text(y.v[y.v.length - 1][0])}`}`).join('; ')}.`); say(v === 'izo' || v === 'kr' ? '' : k !== 'sym' && v !== '3d' ? kindT(v) : memo() ? nm(memo()) : m.fx && k === 'sym' ? t.fx : matchMedia('(pointer: coarse)').matches ? t.touch : t.drag); };
  /* ---------- druhy vzorcov ---------- */
  let IZ = {}; const izos = () => { const x = salt || m, k = x.id + L; return IZ[k] || (IZ = { [k]: Izo.sections(x, li) })[k]; }; // izoméry zobrazenej látky
  const vz = () => Druhy.V[m.id] || {}, isCx = () => !salt && !!vz().cx && !m.l, KD = ['em', 'mo', 'st', 'ra', 'sk', 'el', 'ge', 'do', 'fu'];
  const views = () => { const d = Druhy.draw(m), l = ['el', 'st', 'ge', 'do', 'sk'].filter(k => d[k]); if (Ox.has(m)) l.splice(2, 0, 'ox'); return l.concat(izos().length ? 'izo' : [], '3d'); }, isTxt = v => TXT.has(v) || v === 'izo' || v === 'kr' || v === 'ox' && (sec() === 'nam' || !m.l); // oxidačné čísla: pri molekule s Lewisovým vzorcom pri atómoch, inak nad vzorcom
  const view = () => { if (sec() === 'sym') return '3d'; if (sec() === 'kar') return !salt ? '3d' : Krystal.has(salt) ? 'kr' : ''; if (sec() === 'nam') return W.kind === 'izo' && !izos().length || W.kind === 'kr' && !Krystal.has(salt) ? '' : W.kind; const l = views(), w = isCx() ? W.vc : W.v; return l.includes(w) ? w : l[0]; }; // čo je práve na ploche
  const kindT = k => { // jedna veta o tom, čo zvolený vzorec ukazuje
    if (k === 'ox' && !isTxt(k)) return t.kdT.oxL; if (k !== 'ge') return t.kdT[k] || ''; const v = vz(); if (v.cx) return W.cs === 'r' && v.cx.p ? t.kdT.gr : v.cx.d.some(d => d[3]) ? t.kdT.gw : t.kdT.ge; const z = v.gm.b.map(b => b[3]); return z.includes(2) ? t.kdT.gb : z.some(x => x) ? t.kdT.gw : t.kdT.ge;
  };
  const art = (k, x = m) => { // nakreslí zvolený druh vzorca
    const v = Druhy.V[x.id] || {}, label = `${t.kd[k]}: ${name(x)}`, q = Druhy.charge(x.f);
    return k === 'ox' ? Lewis.draw(x.l, { pairs: false, label, octet: /^h?2?s2o3m?$/.test(x.id), tags: tagL(Ox.lew(x)) }) : k === 'el' ? Lewis.draw(x.l, { ...lwOpt(), label }) : k === 'st' ? Lewis.draw(x.l, { k: x === m ? W.k : 0, octet: W.oct, pairs: false, label }) : k === 'sk' ? Vzorce.skel(v.sk, { label }) : v.cx ? Vzorce.complex(v.cx, { st: k === 'do' ? 'd' : v.cx.p ? W.cs : 'k', q, label }) : Vzorce.geo(v.gm, { q, label });
  };
  const tagL = l => l && l.map(v => [Ox.text(v), Ox.cls(v)]);
  const fit = (d, z) => d.svg.replace('<svg ', `<svg style="width:min(100cqw,100cqh*${(d.w / d.h).toFixed(3)},${(d.w * z).toFixed(0)}px)" `);
  const res = () => view() === 'el' && m.l && m.l.r.length && !(W.oct && Lewis.same(m.l));
  function board() { // kresba a ovládanie pod ňou
    if (sec() === 'kar') { $('lw').innerHTML = ''; $('lwt').innerHTML = chips(); return; }
    const v = view(), on = v && v !== '3d' && !isTxt(v); $('lw').innerHTML = on ? fit(art(v), 2.3) : ''; if (!on) { $('lwt').innerHTML = ''; return; }
    const pl = v === 'ge' && vz().cx && vz().cx.p;
    $('lwt').innerHTML = `${res() ? `<span class="row step" role="group" aria-label="${t.res}"><button data-res="-1" aria-label="${t.prevE}">‹</button><span>${W.k + 1} ${t.of} ${m.l.r.length + 1}</span><button data-res="1" aria-label="${t.nextE}">›</button></span>` : ''}${pl ? `<span class="seg" role="group" aria-label="${t.csL}">${['k', 'r'].map((c, i) => `<button data-cs="${c}" aria-pressed="${W.cs === c}">${t.cs[i]}</button>`).join('')}</span>` : ''}<button id="big">${t.big}</button>`;
  }
  const TXT = new Set(['em', 'mo', 'ra', 'fu']), big = (f, cls = '') => { const n = f.replace('^', ' ').length; return `<p class="fbig${n > 20 ? ' lg' : ''}${n > 30 ? ' wrap' : ''}${cls}" style="--n:${Math.min(n, 30)}"><span>${chem(f).replace(/([–=≡])/g, '$1<wbr>')}</span></p>`; };
  const rn = n => `${n} ${n === 1 ? (li ? 'reakce' : 'reakcia') : n < 5 ? (li ? 'reakce' : 'reakcie') : li ? 'reakcí' : 'reakcií'}`; // v koľkých reakciách látka je
  const molar = x => { const M = Druhy.massT(x); return M ? `<span title="${t.Mt}"><i>M</i> = ${M}\u00a0g/mol</span>` : ''; };
  const tabsAt = () => { const b = $('lwv'), a = b.querySelector('[aria-pressed=true]'); if (a) { const l = a.offsetLeft - b.offsetLeft; if (l < b.scrollLeft || l + a.offsetWidth > b.scrollLeft + b.clientWidth) b.scrollLeft = l - b.clientWidth / 3; } more2(); }, more2 = () => $('lwv').classList.toggle('more', $('lwv').scrollLeft + $('lwv').clientWidth < $('lwv').scrollWidth - 4); // zvolená karta je vždy vidieť, okraj naznačí, že vpravo sú ďalšie
  let at = '', kv = null; // kv: otvorená plocha s kryštálom
  const crystal = x => { // kryštál soli na ploche; ostáva otvorený, kým sa nezmení látka alebo jazyk
    const k = x && x.id + L + (sec() === 'kar'); if (kv && kv.k === k) return; if (kv) { kv.s.off(); kv = null; } if (!x) return; const e = $('nomol'); e.innerHTML = ''; const s = Krystal.stage(e, L, { wheel: sec() !== 'kar' }); kv = { k, s }; Krystal.load(DIR).then(() => { if (kv && kv.s === s) s.show(x, salts); });
  };
  function tabs(x) { // záložky karty; iba tie, ktoré pri látke majú obsah
    const e = $('ks'), f = e.contains(document.activeElement); e.innerHTML = SK.filter(o => SECS[o].has(x)).map(o => { const [l, s1] = o === 'lew' && !x.l ? t.ksX : t.ks[o]; return `<a href="${url(o === sec() ? S.tab : SECS[o].tabs[0], x.id)}" data-go="${o}"${o === sec() ? ' aria-current="page"' : ''}><span class="l">${l}</span><span class="s">${s1}</span></a>`; }).join(''); if (f) e.querySelector('[aria-current]').focus({ preventScroll: true });
  }
  function head() {
    const x = salt || m, k = sec(), v = view(), txt = /nam|kar/.test(k) && !v || k !== 'sym' && isTxt(v); document.body.classList.toggle('nomol', txt);
    document.body.classList.toggle('kry', v === 'kr'); $('nomol').classList.toggle('krn', v === 'kr'); crystal(v === 'kr' ? x : null); if (v !== 'kr') $('nomol').innerHTML = txt ? v === 'izo' ? Izo.html(izos(), li, id => url(S.tab, id) + '/izo') : v === 'ox' ? oxBig(x) : v ? big(Druhy.text(x)[v]) : split(x) : ''; $('nomol').hidden = !txt; document.body.classList.toggle('izo', txt && v === 'izo'); $('nomol').classList.toggle('izv', txt && v === 'izo'); if (at !== x.id + v) { at = x.id + v; $('nomol').scrollTop = 0; }
    $('links').innerHTML = k === 'sym' && !x.tol && izos().length ? `<a href="${url('nazvy', x.id)}/izo" data-go="nam" data-izo>${izT().link}</a>` : ''; tabs(x);
    $('main').dataset.view = txt ? 'none' : v === '3d' ? '3d' : 'lw'; $('main').dataset.sec = k; const nv = [['', 'vz'], ['ox', 'ox'], ['izo', 'izo'], ['kr', 'kr']].filter(([y]) => y === 'ox' ? Ox.has(x) : y === 'izo' ? izos().length : y === 'kr' ? Krystal.has(salt) : true); $('lwv').hidden = k !== 'lew' && !(k === 'nam' && nv.length > 1);
    if (k === 'nam') $('lwv').innerHTML = nv.map(([y, n]) => `<button data-v="${y}" aria-pressed="${y === v}">${t.kdS[n]}</button>`).join('');
    if (k === 'lew') $('lwv').innerHTML = views().map(y => `<button data-v="${y}" aria-pressed="${y === v}">${y === 'ge' && isCx() ? t.kdS.gc : t.kdS[y]}</button>`).join(''); $('lwv').classList.toggle('many', $('lwv').children.length > 5); tabsAt();
    board();
    $('open').innerHTML = k === 'kar' ? `<span>${t.kar.pick}<small>${t.kar.n(whole('kar').length)}</small></span>` : `<span><b>${x.f ? chem(x.f) : esc(x.name)}</b> ${x.f ? nm(name(x)) : ''}<small>${Druhy.massT(x) ? `${Druhy.massT(x)}\u00a0g/mol · ` : ''}${t.pickN(whole('kar').length)}</small></span>`;
    $('formula').innerHTML = x.f ? chem(x.f) : esc(x.name); $('name').innerHTML = x.f ? k === 'kar' ? brk(nm(name(x))) : nm(name(x)) : ''; $('mm').innerHTML = k === 'kar' ? `${molar(x)}<span class="kcat">${Druhy.kindN(kd(x), t)}</span>${RE[x.id] ? `<a class="kre" href="${DIR}reakcie/?latka=${encodeURIComponent(RE[x.id][0])}">${rn(RE[x.id][1])}</a>` : ''}` : molar(x);
    $('group').innerHTML = k !== 'sym' ? '' : S.tab === 'urcenie' && !S.finished ? '?' : grp(s.group);
  }
  function load(id) {
    if (bro) { bro = false; document.body.classList.remove('browse'); document.title = `${t.secT[sec()]} | ChemSymmetry`; }
    salt = isSalt(id) || null; const x = salt || list.find(y => y.id === id); if (salt) id = 'voda';
    if (domOf(x) !== F.o) { F.o = domOf(x); F.c = ''; F.f = {}; if (!hits().includes(x)) F.q = F.d = $('q').value = ''; filters(); drawList(); } // odbor sa riadi podľa otvorenej látky
    S.mol = id; m = list.find(x => x.id === id); s = sym(m); S.row = -1; S.el = 0; S.one = false; S.vis = new Set(sec() !== 'kar' && few() ? allRows() : []); home(); W.k = 0; W.oct = false; W.kind = W.kind === 'ox' && Ox.has(salt || m) || W.kind === 'izo' && izos().length || W.kind === 'kr' && Krystal.has(salt) ? W.kind : ''; restart();
    { const no3 = salt || sec() === 'nam'; View.set(no3 ? [] : s.P, !no3 && m.b && !m.tol ? m.b : null, no3 || !Ox.has(m) ? null : tagL(Ox.atoms(m))); } render(); note(); mark(true); save(); toTop();
  }
  function restart() { S.step = 0; S.msg = ''; S.wrong = 0; S.finished = false; }
  const same = (a, b) => a.every((r, i) => r.every((c, j) => Math.abs(c - b[i][j]) < .06));
  function play(o) {
    if (!o) return; View.stop();
    const total = S.total ? s.ops.find(x => same(x.m, Sym.mm(o.m, S.total.m))) : null; if (S.total) S.total = total || S.total;
    S.hist.push(opSym(o)); const fixed = o.perm.filter((x, i) => x === i).length, went = o.perm.length - fixed; S.at = S.at.map(x => o.perm[x]); const bk = $('back'); if (bk) bk.disabled = !moved();
    View.play(o, () => {
      let h = t.moved(opSym(o), fixed, went, pl);
      if (S.hist.length > 1 && total) h += `<br>${t.comp}: ${S.hist.length > 6 ? '… · ' : ''}${S.hist.slice(-6).reverse().join(' · ')} = <b>${opSym(total)}</b> (${t.rtl})`;
      say(h);
    });
  }

  /* ---------- prvky a operácie ---------- */
  function elements() {
    return `<h2>${t.elems}</h2>
    <p>${s.rows.length ? t.order(s.linear ? t.inf : s.h, s.linear ? '' : t.ops(s.h, pl)) : t.noEl}</p>
    ${s.rows.length ? `<div class="row"><button id="all" aria-pressed="${S.vis.size === s.rows.length}">${t.all}</button>${movable() ? `<button id="back"${moved() ? '' : ' disabled'}>${t.back}</button>` : ''}</div>` : ''}
    <div>${s.rows.map((r, i) => {
      const on = S.row === i, e = r.els[on ? S.el : 0], n = r.els.length, nm1 = `${r.many ? '∞ ' : n > 1 ? n + ' ' : ''}${rowSym(r)}`, dead = e.ops.every(still);
      return `<div class="el ${on ? 'on' : ''}"><div class="top"><button class="sym" data-row="${i}" aria-expanded="${on}">${nm1} <small>${t.kind[r.t]}${r.note ? ', ' + t.note[r.note] : ''}</small></button>
      <label class="vis" title="${t.vis}"><input type="checkbox" data-vis="${i}" aria-label="${t.vis}: ${nm1.replace(/<[^>]*>/g, '')}"${S.vis.has(i) ? ' checked' : ''}></label></div>
      ${on ? `${n > 1 ? `<div class="row pickel"><span class="seg" role="group"><button data-one="" aria-pressed="${!S.one}">${t.every(n)}</button><button data-one="1" aria-pressed="${S.one}">${t.single}</button></span><span class="row step"><button data-step="-1" aria-label="${t.prevE}">‹</button>${S.el + 1} ${t.of} ${n}<button data-step="1" aria-label="${t.nextE}">›</button></span></div>${S.one ? '' : `<p class="muted">${t.act1}</p>`}` : ''}
      ${dead ? `<p class="muted">${t.still[r.many ? 'sv' : r.t]}</p>` : ''}` : ''}<div class="row acts">${dead && s.linear ? '' : e.ops.map((o, k) => `<button${on ? ' class="go"' : ''} data-op="${k}" data-i="${i}">${r.inf && (r.t === 'C' || r.t === 'S') ? t.turn72 + (r.t === 'S' ? t.mir : '') : t.doOp + ' ' + opSym(o)}</button>`).join('')}${r.t === 'i' ? '' : `<button data-look="1" data-i="${i}">${r.t === 's' ? t.side : t.along}</button>`}</div></div>`;
    }).join('')}</div>${s.rows.length ? `<p class="muted">${s.rows.some(r => r.t !== 'C') ? t.achiral : t.chiral}</p>` : ''}${s.ok ? table() : ''}${m.src || m.tol ? `<p class="muted">${t.src[m.tol ? 'o' : m.src]}</p>` : ''}`;
  }

  /* ---------- určovanie grupy ---------- */
  function steps() {
    const g = s.group, q = t.q, has = f => s.rows.some(f), find = f => s.rows.findIndex(f), out = [], yn = (Q, v, row = -1) => out.push({ q: Q[0], o: [t.yes, t.no], a: v ? 0 : 1, why: Q[v ? 1 : 2], row: v ? row : -1 });
    const C = r => r.t === 'C', P = r => r.t === 's', I = r => r.t === 'i', deg = n => String(+(360 / n).toFixed(1)).replace('.', ','), hi = Math.max(0, ...s.rows.filter(C).map(r => r.n));
    const flat = s.rows.some(r => P(r) && r.els.some(e => s.P.every(a => Math.abs(Sym.dot(a.p, e.axis)) < .06))); // rovinná molekula
    const inv = () => { const x = s.hasI ? 0 : s.P.find(a => !s.P.some(b => b.el === a.el && Math.hypot(...a.p.map((c, i) => c + b.p[i])) < .1)); yn([q.inv[0], q.inv[1], x ? q.inv[2](x.el) : ''], s.hasI, find(I)); };
    const sig = () => yn([q.sig[0], q.sig[flat ? 3 : 1], q.sig[2]], has(P), flat ? find(r => P(r) && r.els.some(e => s.P.every(a => Math.abs(Sym.dot(a.p, e.axis)) < .06))) : find(P));
    yn(q.lin, s.linear); if (s.linear) { inv(); return out; }
    const cub = s.fam === 'cubic', ax = [5, 4, 3].map(n => [n, s.rows.filter(r => C(r) && r.n === n).reduce((a, r) => a + r.els.length, 0)]).filter(x => x[1]);
    yn([q.cub[0], cub ? q.cub[1](ax.map(([n, k]) => `${k} ${pl(k, li ? 'osu' : 'os', li ? 'osy' : 'osi', li ? 'os' : 'osí')} C${low(n)}`).join(t.and)) : '', q.cub[2](hi)], cub, find(r => C(r) && r.n > 2));
    if (cub) {
      out.push({ q: q.max[0], o: ['C₃', 'C₄', 'C₅'], a: hi - 3, why: q.max[1](low(hi), deg(hi)), row: find(r => C(r) && r.n === hi) });
      if (g[0] === 'T') { sig(); if (has(P)) inv(); } else inv();
      return out;
    }
    const cn = has(C); yn([q.cn[0], cn ? q.cn[1](low(hi), deg(hi)) : '', q.cn[2]], cn, find(C));
    if (!cn) { sig(); if (!has(P)) inv(); return out; }
    const n = s.n, o = [...new Set([2, 3, 4, 5, 6, n])].sort((a, b) => a - b), main = find(C); out.push({ q: q.n[0], o: o.map(String), a: o.indexOf(n), why: q.n[1](n, deg(n)), row: main });
    const D = s.fam === 'D'; yn([q.d[0](n), q.d[1], q.d[2]], D, find((r, i) => C(r) && i !== main && r.n === 2));
    const h = find(r => P(r) && (r.sfx === 'h' || r.sfx === '(xy)')), hf = h >= 0 && s.P.every(a => Math.abs(Sym.dot(a.p, s.rows[h].els[0].axis)) < .06); yn([q.sh[0], q.sh[hf ? 3 : 1], q.sh[2]], h >= 0, h);
    if (h < 0) { const v = find(P); yn([q.sv[0](n, pl), q.sv[1], q.sv[2]], v >= 0, v); if (v < 0 && !D) { const a = deg(2 * n); yn([q.s2n[0](low(2 * n)), q.s2n[1](a), q.s2n[2](a)], g[0] === 'S', find(r => r.t === 'S')); } }
    return out;
  }
  const skel = x => /kostra/.test(x.note ? x.note[0] : ''); // symetriu kostry menia až vodíky
  function flow() {
    const st = steps(), done = st.slice(0, S.step), c = st[S.step], score = `<p class="muted">${t.clean(S.solved.length)}</p>`;
    const hist = done.length ? `<ol class="done">${done.map(x => `<li><span>${x.q}</span><b>${x.o[x.a]}</b><small>${x.why}</small></li>`).join('')}</ol>` : '';
    if (!c) return `<h2>${t.pg}</h2><p class="huge">${grp(s.group)}</p><p class="${S.wrong ? '' : 'good'}">${S.wrong ? t.withErr(S.wrong, pl) : t.noErr}</p><div class="row"><button class="go" id="rnd">${t.rndN}</button><button id="again">${t.again}</button></div><p><a href="${url('prvky', cur())}">${t.seeEl}</a></p>${hist}${score}`;
    return `<h2>${t.find}</h2><p class="muted">${t.stepN(S.step + 1)}</p><p class="q">${c.q}</p>${S.msg ? `<p class="bad" role="alert">${t.wrong(c.o[c.a])}${c.why}</p><div class="row"><button class="go" id="nxt">${t.nextQ}</button>${c.row >= 0 ? `<button id="hint">${t.show}</button>` : ''}</div>` : `<div class="row">${c.o.map((x, i) => `<button data-ans="${i}">${x}</button>`).join('')}</div>`}${skel(m) && m.a.some(a => a[0] === 'H') ? `<p class="muted">${t.withH}</p>` : ''}${hist}<div class="row"><button id="rnd">${t.rndM}</button></div>${score}`;
  }

  /* ---------- tabuľka charakterov ---------- */
  const num = x => { const r = Math.round(x); if (Math.abs(x - r) < 1e-6) return String(r).replace('-', '−'); return x.toFixed(3).replace('.', ',').replace('-', '−'); };
  function table() {
    const T0 = Sym.TABLES[s.group], I0 = Sym.INF[s.group], rr = x => x.replace(/R([xyz])/g, 'R<sub>$1</sub>');
    if (I0) return `<details><summary><span>${t.ct} ${grp(s.group)}</span></summary><div><div class="scroll" tabindex="0" role="region" aria-label="${t.ct}"><table><thead><tr><th>${grp(s.group)}</th>${I0.cols.map(c => `<th>${c}</th>`).join('')}<th class="f">${t.lin}</th><th class="f">${t.quad}</th></tr></thead><tbody>${I0.irr.map(r => `<tr><td>${r[0]}${r[1] ? ` (${irrep(r[1])})` : ''}</td>${r[2].map(x => `<td>${x}</td>`).join('')}<td class="f">${rr(r[3])}</td><td class="f">${r[4]}</td></tr>`).join('')}</tbody></table></div><p class="muted">${t.ctInf}</p></div></details>`;
    if (!T0) return '';
    const h = T0.cols.reduce((a, c) => a + c.c, 0), pair = T0.irr.some(r => T0.cols.reduce((a, c, i) => a + c.c * r.ch[i] ** 2, 0) > 1.5 * h);
    return `<details><summary><span>${t.ct} ${grp(s.group)}</span></summary><div><div class="scroll" tabindex="0" role="region" aria-label="${t.ct}"><table><thead><tr><th>${grp(s.group)}</th>${T0.cols.map(c => `<th>${c.c > 1 ? c.c + ' ' : ''}${col(c.l)}</th>`).join('')}<th class="f">${t.lin}</th><th class="f">${t.quad}</th></tr></thead>
    <tbody>${T0.irr.map(r => `<tr><td>${irrep(r.n)}</td>${r.ch.map(x => `<td>${num(x)}</td>`).join('')}<td class="f">${r.a.replace(/R([xyz])/g, 'R<sub>$1</sub>')}</td><td class="f">${r.b}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted">${s.group === 'C2v' ? t.c2v : s.group === 'D2h' ? t.d2h : t.zMain} ${pair ? t.pairE : ''}</p></div></details>`;
  }

  /* ---------- Lewisov vzorec ---------- */
  const lwOpt = () => ({ k: W.k, octet: W.oct, dots: W.dots });
  function lewis() {
    if (view() === 'ox') return oxCard(m, 'h2') + lewis0(); return lewis0() + oxCard(m); // pri zobrazených oxidačných číslach je ich tabuľka hore
  }
  function lewis0() {
    if (!m.l) return complexH();
    const l = m.l, one = W.oct && Lewis.same(l), many = l.r.length && !one, d = Lewis.draw(l, lwOpt()), st = d.s, c = Lewis.count(l), can = Lewis.canOctet(l), sb = st.o.length + st.h.reduce((a, b) => a + b, 0), bp = st.o.reduce((a, b) => a + b, 0) + st.h.reduce((a, b) => a + b, 0), lp = st.f.reduce((a, x) => a + Math.floor(x / 2), 0);
    const seg = (k, v, a, b) => `<span class="seg" role="group"><button data-w="${k}" data-v="" aria-pressed="${!v}">${a}</button><button data-w="${k}" data-v="1" aria-pressed="${!!v}">${b}</button></span>`;
    const odd = {}; l.e.forEach((e, i) => { const n = st.over[i], full = e === 'H' ? 2 : 8; if (n !== full) odd[e + n] = [e, n, n < full]; });
    const sg = (x, y) => `AX<sub>${x}</sub>${y ? 'E' + (y > 1 ? `<sub>${Math.ceil(y)}</sub>` : '') : ''}`;
    return `<h2>${t.lw}</h2><div class="opt">${lp ? `<div><span>${t.lp}</span>${seg('dots', W.dots, t.line, t.dots)}</div>` : ''}
    ${can ? `<div><span>${t.octL}</span>${seg('oct', W.oct, t.ext, t.oct)}</div>` : ''}</div>${can ? `<p class="muted">${t.octT}</p>` : ''}
    ${many ? `<p class="muted">${t.resN(l.r.length + 1)} ${t.resT} ${l.ne ? t.resD : t.resE}${!l.ne && !W.oct && l.m && l.m.length ? ' ' + t.mean(l.m.map(([b, v]) => `${b} ${String(v).replace('.', ',')}`).join(', ')) : ''}</p>` : ''}${l.h && l.e.includes('C') ? `<p class="muted">${t.hc}</p>` : ''}
    <h3>${t.ve}</h3>
    <p>${c.val.map(([e, n, v]) => `${n > 1 ? n + ' · ' : ''}${v}\u00a0(${e})`).join(' + ')}${l.q ? ` ${l.q < 0 ? '+' : '−'} ${Math.abs(l.q)}\u00a0(${t.charge})` : ''} = <b>${c.total}</b></p>
    <p>${t.pairs(bp, lp, pl)} ${t.sp(sb, bp - sb)}${c.rad ? '. ' + t.rad(c.rad, pl) : ''}.</p>
    ${Object.values(odd).filter(x => !(c.rad && x[1] === 7)).map(([e, n, less]) => `<p>${(less ? t.oLess : t.oMore)(e, n)}</p>`).join('')}${m.ln ? `<p>${t.o2}</p>` : ''}
    ${st.c.some(x => x) ? `<p class="muted">${t.fc}</p>` : ''}
    ${l.v.length ? `<h3>${t.vs}</h3><table class="txt"><thead><tr><th>${t.at}</th><th>${t.type}</th><th>${t.shape}</th></tr></thead><tbody>${l.v.map(([e, X, E, fl, n]) => `<tr><td>${n > 1 ? n + ' × ' : ''}${e}</td><td>${sg(X, E)}</td><td>${fl ? t.planN : t.shapes[X + ',' + (X === 2 && E % 1 ? 1 : E)]}</td></tr>`).join('')}</tbody></table><p class="muted">${t.axe}</p>` : ''}${!l.q && !m.fx && l.e.length > 1 ? `<p>${t.dip[0]}: ${t.dip[/^C(\d+v?|∞v|s)$/.test(m.g) ? 2 : 1]}.</p>` : ''}${vz().cx ? complexH() : ''}`;
  }

  /* ---------- väzby v komplexe ---------- */
  const DON = { NH3: 'N', H2O: 'O', CO: 'C', CN: 'C', OH: 'O', en: 'N, N', NO2: 'N', acac: 'O, O', NCS: 'N', C2O4: 'O, O', NO: 'N', bpy: 'N, N', phen: 'N, N', edta: 'N, N, O, O, O, O', gly: 'N, O', PF3: 'P', PPh3: 'P', CH3: 'C', N3: 'N', ONO: 'O', dmgH: 'N, N', CH3COO: 'O', N2: 'N', S2O3: 'S', SCN: 'S' }, HAP = { C5H5: 5, C6H6: 6, C8H8: 8, C2H4: 2 };
  const COV = { CO: 2, NO: 3, CN: 1, Cl: 1, Br: 1, I: 1, F: 1, H: 1, CH3: 1, C5H5: 5, C6H6: 6, C8H8: 8, C2H4: 2, N2: 2, PF3: 2, PPh3: 2, NH3: 2, H2O: 2 }; // elektróny, ktoré ligand prináša pri počítaní neutrálnych častí
  const ligF = l => /^(en|acac|bpy|phen|edta|gly|dmgH)$/.test(l) ? l : chem(l), ligQ = q => q ? `<sup>${Math.abs(q) > 1 ? Math.abs(q) : ''}${q < 0 ? '−' : '+'}</sup>` : '';
  const LINK = { NH3: 'NH3', H2O: 'H2O', CO: 'CO', CN: 'CN^-', OH: 'OH^-', NO2: 'NO2^-', ONO: 'NO2^-', NCS: 'SCN^-', SCN: 'SCN^-', C2O4: 'C2O4^2-', N3: 'N3^-', S2O3: 'S2O3^2-', PF3: 'PF3', NO3: 'NO3^-', CO3: 'CO3^2-', C6H6: 'C6H6', C5H5: 'C5H5^-', C2H4: 'C2H4', CH3COO: 'CH3COO^-', en: 'C2H4(NH2)2', bpy: 'C10H8N2', phen: 'C12H8N2', PPh3: 'P(C6H5)3', O2: 'O2^2-', NO: 'NO', N2: 'N2' };
  function sites(d, cx) { // počet väzieb jedného ligandu; pri NO3 a CO3 podľa počtu nakreslených donorov
    const o = {}; let rest = cx.d.length, amb = []; d.l.forEach(([l, , n]) => { const h = HAP[l], k = h ? 0 : l === 'O2' ? 2 : DON[l] ? DON[l].split(', ').length : /^(NO3|CO3)$/.test(l) ? 0 : 1; if (/^(NO3|CO3)$/.test(l)) amb.push([l, n]); else o[l] = k; rest -= k * n; });
    amb.forEach(([l, n]) => { o[l] = amb.length === 1 ? Math.round(rest / n) : 1; }); return o;
  }
  function complexH(bare0) {
    const cx = vz().cx, d = m.d || {}, T1 = t.cx, row = (a, b) => b || b === 0 ? `<dt>${a}</dt><dd>${b}</dd>` : '', el = d.el || cx.m[0], G = (Druhy.AW[el] || [])[3], ox = d.ox, whole1 = Number.isInteger(ox), dn = G >= 3 && G <= 12 && whole1 ? G - ox : null, iso = bare0 ? '' : isomers(), n = d.n || 1;
    let h = `<h2>${T1.h}</h2>`;
    if (!d.l || d.l.some(x => !LIG[x[0]])) return h + `<p class="muted">${T1.arrow}</p>${iso}`;
    const st = sites(d, cx), hap = d.l.some(x => HAP[x[0]]), cn = n === 1 && !hap ? d.l.reduce((a, x) => a + st[x[0]] * x[2], 0) : null, per = d.l.filter(x => HAP[x[0]]).map(x => `η<sup>${HAP[x[0]]}</sup>`);
    h += `<dl>${row(T1.c, `<b>${el}</b>${Druhy.AW[el] ? ', ' + Druhy.AW[el][1 + li] : ''}${n > 1 ? ` (${n} ${T1.at})` : ''}`)}${row(T1.ox, whole1 ? sgn(ox) : '')}${row(T1.cn, cn)}${row(T1.dn, dn !== null && dn >= 0 && dn <= 10 ? `d<sup>${dn}</sup>` : '')}${row(T1.geo, T1.g[cx.t])}</dl>
    <h3>${T1.lig}</h3><div class="scroll"><table class="txt"><thead><tr>${T1.th.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${[...d.l].sort((a, b) => LIG[a[0]][li].localeCompare(LIG[b[0]][li], L)).map(([l, q, c]) => { const f = LINK[l] && list.find(y => y.f === LINK[l] && y.l), nmL = LIG[l][li].replace(/ \(\w+\)$/, ''); return `<tr><td>${c > 1 ? c + ' × ' : ''}${ligF(l)}${ligQ(q)}</td><td>${f ? `<a href="#${encodeURIComponent(f.id)}" data-id="${esc(f.id)}">${nmL}</a>` : nmL}</td><td>${HAP[l] ? `C, η<sup>${HAP[l]}</sup>` : l === 'O2' ? 'O, O' : /^(NO3|CO3)$/.test(l) ? Array(st[l]).fill('O').join(', ') : DON[l] || l}</td></tr>`; }).join('')}</tbody></table></div>
    <p class="muted">${d.l.some(x => !HAP[x[0]]) ? T1.arrow : ''} ${hap ? T1.hap : ''} ${['O', 'N'].filter(e => d.l.some(x => x[0] === e)).map(e => T1[e]).join(' ')}</p>`;
    const orgm = d.l.some(x => ['CO', 'NO', 'C5H5', 'C6H6', 'C8H8', 'C2H4', 'PF3'].includes(x[0])) && d.l.every(x => COV[x[0]]) && G >= 3 && G <= 12;
    if (orgm) { // elektrónový počet
      const q = Druhy.charge(m.f), mm = (cx.mm || []).reduce((a, x) => a + (x[2] || 1), 0) * 2 / n, tot = (G * n - q + d.l.reduce((a, x) => a + COV[x[0]] * x[2], 0)) / n + mm, sum = [`${n > 1 ? n + ' · ' : ''}${G} (${el})`, ...d.l.map(x => `${x[2] > 1 ? x[2] + ' · ' : ''}${COV[x[0]]} (${ligF(x[0])})`)].join(' + ') + (q ? ` ${q < 0 ? '+' : '−'} ${Math.abs(q)} (${t.charge})` : '');
      h += `<h3>${T1.ve}</h3><p>${n > 1 ? `(${sum}) / ${n}` : sum}${mm ? ` + ${mm} (${T1.mm})` : ''} = <b>${String(+tot.toFixed(1)).replace('.', ',')}</b></p><p class="muted">${tot === 18 ? T1.v18 : T1.vx(String(+tot.toFixed(1)).replace('.', ','))}</p>`;
    }
    return h + iso;
  }
  // blok s izomériou v bočnom paneli; samotné izoméry sú na ploche
  const izT = () => Izo.X[L]; function isomers() { const l = izos(); if (!l.length) return ''; const n = Izo.count(l); return `<h3>${t.izH}</h3><ul class="izl">${l.map(x => `<li>${x.h}${x.i.length ? ` <span>${Izo.count([x])}</span>` : ''}</li>`).join('')}</ul><button data-izo aria-pressed="${view() === 'izo'}">${n ? izT().show(n) : izT().h}</button>`; }

  /* ---------- názvoslovie ---------- */
  const sgn = n => (n > 0 ? '+' : n < 0 ? '−' : '') + (ROM[Math.abs(n)] || Math.abs(n)), arab = n => n < 0 ? `(−${Math.abs(n)})` : n;
  function derive() {
    const d = m.d; if (!d) return ''; const out = [], li2 = x => out.push(`<li>${x}</li>`);
    if (d.t === 'spec') return `<h3>${t.how}</h3><p>${t.spec[d.k]}</p>`;
    if (d.t === 'org') return `<h3>${t.how}</h3><p>${t.orgT}</p><ul class="parts">${d[L].filter(p => !/^[-() ]$/.test(p[0])).map(([w, i]) => `<li><b>${nm(w.trim())}</b><span class="muted">${i < 0 ? t.loc : chem(TOKENS[i][3 + li])}</span></li>`).join('')}</ul>`;
    if (d.t !== 'mul') {
      const eq = `${d.n > 1 ? d.n : ''}x${d.l.filter(x => x[1]).map(x => ` + ${x[2] > 1 ? x[2] + ' · ' : ''}${arab(x[1])}`).join('')} = ${d.q < 0 ? '−' + -d.q : d.q}, x = <b>${sgn(d.ox)}</b>`, e = EL[d.el][li], w = d.w[li], sx = d.s[li];
      if (d.t === 'bin') { const neg = d.l.filter(x => x[1] < 0 && t.neg[x[0]]); if (neg.length) li2(t.negT(neg.map(x => `${x[0]} → <b>${t.neg[x[0]]}</b>`).join(', '))); }
      if (d.t === 'kom') li2(t.ligT([...d.l].sort((a, b) => LIG[a[0]][li].localeCompare(LIG[b[0]][li], L)).map(x => `${x[2]} × <b>${LIG[x[0]][li]}</b>${x[1] ? ` (${x[1] < 0 ? '−' : '+'}${Math.abs(x[1]) > 1 ? Math.abs(x[1]) : ''}1)`.replace(/(\d)1\)/, '$1)') : ''}`).join(', ')));
      li2(t.oxT(e, eq) + (d.avg ? t.avg : ''));
      if (!w) li2(d.ox < 0 ? t.idT : t.zeroT); else li2((d.t === 'acid' ? t.acT : /an$/.test(sx) ? t.anT : t.sufT)(sgn(d.ox), sx, nm(w)));
    }
    if (d.m) { const u = {}; d.m.forEach(([w, n]) => { u[w] = n; }); li2(t.mulT(Object.entries(u).map(([w, n]) => `<b>${w}-</b> = ${n}`).join(', '))); }
    return `<h3>${t.how}</h3><ol class="steps">${out.join('')}</ol>`;
  }
  const tbl = (h, r, f = x => x) => `<div class="scroll"><table class="txt"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr>${x.map(y => `<td>${f(y)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const rulesH = () => `<h2>${t.rules}</h2>
    <details><summary><span>${t.r1}</span></summary><div>${tbl(t.r1h, t.r1r, y => String(y).replace(/-[a-zá-ž]+/g, '<span class="nw">$&</span>'))}</div></details><details><summary><span>${t.r2}</span></summary><div><p>${t.r2t}</p></div></details><details><summary><span>${t.r3}</span></summary><div><p>${t.r3t}</p></div></details>
    <details><summary><span>${t.r4}</span></summary><div>${tbl(t.r4h, t.r4r, y => chem(y))}</div></details><details><summary><span>${t.r5}</span></summary><div><p>${t.r5t}</p></div></details>
    <details><summary><span>${t.r6}</span></summary><div><p>${t.r6t}</p><dl class="nkh">${Object.keys(t.nkH).map(k => `<dt>${t.nk[k]}</dt><dd>${t.nkH[k]}</dd>`).join('')}</dl></div></details>`;
  const brk = s => s.replace(/((?:ox|hydrox|sulf|fluor|chlor|brom|j[oó]d|kyan)ido)(?=[a-zá-ž])/g, '$1&shy;').replace(/\((?=[a-zá-ž]{6})/g, '(<wbr>'); // miesta, kde sa dlhý názov smie zalomiť
  const alt = (x, l = L) => { const a = (NX[x.id] || [])[l === 'sk' ? 0 : 1] || []; return a.length ? `<ul class="alt${l === L ? '' : ' of'}">${a.map(([k, n]) => `<li>${brk(nm(n))} <small${l === L ? '' : ` lang="${L}"`}>${t.nk[k]}</small></li>`).join('')}</ul>` : ''; }, altRow = x => alt(x) && `<dt>${t.nmore}</dt><dd>${alt(x)}</dd>`; // ďalšie správne názvy s druhom názvu
  function names() {
    const x = m[L], o = m[L === 'sk' ? 'cs' : 'sk'], rules = rulesH();
    if (!x) return `<h2>${t.nm0}</h2><p>${t.nameOwn}</p>${rules}`;
    const sys = x[2] ? x[1] : x[0], tri = x[2] ? x[0] : x[1];
    return `<h2>${nm(x[0])}</h2><dl><dt>${t.sys}</dt><dd>${nm(sys)}</dd>${tri ? `<dt>${x[2] ? t.trivM : t.triv}</dt><dd>${nm(tri)}</dd>` : ''}${altRow(m)}<dt>${t.other}</dt><dd lang="${L === 'sk' ? 'cs' : 'sk'}">${nm(o[0])}${o[1] ? `, ${nm(o[1])}` : ''}${alt(m, L === 'sk' ? 'cs' : 'sk')}</dd><dt>${t.formula}</dt><dd>${chem(m.f)}</dd><dt>${t.cls}</dt><dd>${Druhy.kindN(kd(m), t)}</dd><dt>${t.Mt}</dt><dd>${Druhy.massT(m)}\u00a0g/mol</dd></dl>${kinds()}${oxCard(m)}${derive()}${isomers()}${rules}`;
  }

  /* ---------- soli a tuhé látky ---------- */
  const isEl = f => /^[A-Z][a-z]?\^/.test(f), qOf = f => { const k = /\^(\d*)([+-])$/.exec(f); return k ? (+k[1] || 1) * (k[2] === '-' ? -1 : 1) : 0; }, byOx = x => ['ox', 'su', 'ni', 'ka', 'po', 'mx'].includes(x.c.slice(2)) && x.p[0].concat(x.p[1]).every(y => isEl(y[0])), bare = f => f.split('^')[0];
  const inName = (x, a) => { const at = y => x[L][0].indexOf(y[2 + li]); return a.slice().sort((y, z) => at(y) - at(z)); }; // anióny v poradí, v akom sú v názve
  const oxS = f => chem(bare(f)) + (qOf(f) ? `<sup>${sgn(qOf(f))}</sup>` : ''); // prvok s oxidačným číslom
  const cell = (k, f, a) => `<li><b>${k > 1 ? `<i>${k}</i>` : ''}${f}</b><small>${a ? nm(a) : ''}</small></li>`, elN = e => Druhy.AW[e] ? Druhy.AW[e][1 + li] : '';
  function split(x) { // veľký vzorec a pod ním časti, z ktorých vzniká názov: ióny, ligandy, prvky s oxidačným číslom alebo skupiny
    let c = '', sub1 = ''; const el = () => { const n = Druhy.count(x), k = Object.keys(n); return k.length > 1 || n[k[0]] > 1 ? [...new Set(Druhy.bare(x.f || k.join('')).replace(/\((en|bpy|phen|gly|edta|dmgH)\)/g, '').match(/[A-Z][a-z]?/g).concat(k))].filter(e => n[e]).map(e => cell(n[e], e, elN(e))).join('') : ''; };
    if (salt) { const ox = byOx(x), w = x.p[2]; c = x.p[0].concat(inName(x, x.p[1])).map(y => cell(y[1], ox ? oxS(y[0]) : chem(y[0]), y[2 + li])).join('') + (w ? cell(w[0], chem('H2O'), w[1 + li]) : ''); }
    else {
      const d = m.d, sup = (e, q) => e + (q ? `<sup>${sgn(q)}</sup>` : '');
      if (d && d.t === 'kom') c = cell(d.n, sup(d.el, d.ox) || d.el, t.centre) + [...d.l].sort((a, b) => LIG[a[0]][li].localeCompare(LIG[b[0]][li], L)).map(([l, q, n]) => cell(n, ligF(l) + ligQ(q), LIG[l][li].replace(/ \(\w+\)$/, ''))).join('');
      else if (d && /^(bin|acid|ion|cat)$/.test(d.t) && Number.isInteger(d.ox) && d.l.every(l => Number.isInteger(l[1]))) {
        const seq = Druhy.bare(x.f).match(/[A-Z][a-z]?/g), pos = e => seq.indexOf(e[0].match(/[A-Z][a-z]?/)[0]), P = [[d.el, d.ox, d.n, d.w[li]], ...d.l.map(([l, q, n]) => [l, q, n, d.t === 'bin' && q < 0 && t.neg[l] || (d.t !== 'acid' && l !== 'O' && LIG[l] ? LIG[l][li] : elN(l))])];
        c = P.sort((a, b) => pos(a) - pos(b)).map(([e, q, n, w]) => cell(n, /^[A-Z][a-z]?$/.test(e) ? sup(e, q) : chem(e) + ligQ(q), w)).join('');
      } else if (d && d.t === 'org') { // časti systematického názvu
        let k = 1, full = true; const o = []; d[L].forEach(([w, i]) => { if (i < 0) return; const T0 = TOKENS[i][3], g = /^(\d)×$/.exec(T0), f = /(?:^|\s)([–=][^ ]+|C[≡=–]C|C=O)/.exec(T0), a = /^atóm ([A-Z][a-z]?)$/.exec(T0), n = /^(\d+) atóm[yov]* C$/.exec(T0); if (g) { k = +g[1]; return; } if (f || a || n) o.push([k, f ? f[1] : a ? a[1] : n[1] === '1' ? 'C' : 'C' + n[1], w.trim()]); else if (TOKENS[i][0] !== 'X') full = false; k = 1; });
        full = full && o.length > 1; c = full ? o.map(y => cell(y[0], chem(y[1]).replace(/^–(.*)–$/, '–$1–'), y[2])).join('') : el(); const v = x[L], sys = v[2] ? v[1] : v[0]; if (full && sys && sys !== v[0]) sub1 = `<p class="sysn">${nm(sys)}</p>`;
      } else c = el();
    }
    return big(x.f || '') + sub1 + (c ? `<ul>${c}</ul>` : '');
  }
  /* ---------- oxidačné čísla ---------- */
  const oxV = y => y.avg !== null ? `<em class="${Ox.cls(y.avg)}">${Ox.text(y.avg)}</em>` : y.v.map(z => `<em class="${Ox.cls(z[0])}">${Ox.text(z[0])}</em>`).join(', ');
  function oxBig(x) { // veľký vzorec s číslami nad značkami a pod ním prvky
    const n = Ox.width(x);
    return `<p class="fbig oxf${n > 20 ? ' lg' : ''}${n > 30 ? ' wrap' : ''}" style="--n:${Math.min(n, 30)}"><span>${Ox.formula(x)}</span></p><ul>${Ox.rows(x).map(y => `<li><b>${y.e} ${oxV(y)}</b><small>${elN(y.e)}${y.avg !== null ? `, ${t.ox.avg}` : ''}</small></li>`).join('')}</ul>`;
  }
  function oxCard(x, tag = 'h3') { // tabuľka so súčtom a vysvetlenie
    if (!Ox.has(x)) return ''; const o = t.ox, r = Ox.rows(x), q = Druhy.charge(x.f), num = v => { const a = Ox.val('' + v), k = String(Math.round(Math.abs(v) * 100) / 100).replace('.', ','); return (a > 0 ? '+' : a < 0 ? '−' : '') + k; }, el = r.length === 1, has = (e, v) => r.some(y => y.e === e && y.v.some(z => z[0] === v)), n = [];
    if (el && !q) n.push(o.el); else n.push(o.how);
    if (!el && has('O', '-1')) n.push(o.per); if (has('H', '-1')) n.push(o.hyd); if (r.some(y => y.avg !== null)) n.push(o.av); if (x.a && m.d && m.d.l && m.d.l.some(l => l[0] === 'NO') || /\(NO\)/.test(x.f)) n.push(o.no); if (/^(NH2Cl|NHCl2|NCl3)$/.test(x.f)) n.push(o.ncl); if (x.f === 'AgO') n.push(o.ago);
    { const k = /^(H3PO2|H3PO3|P2?H[24]|PH2\^-|PH4\^\+|H2PO2\^-|HPO3\^2-|AsH3|AsH4\^\+|SbH3|H2Te|HTe\^-)$/.test(x.f) && (r.find(y => ['P', 'As', 'Sb', 'Te'].includes(y.e)) || {}).e; if (k) n.push(o.hp(elN(k))); }
    return `<${tag}>${o.h}</${tag}><div class="scroll"><table class="txt oxt"><thead><tr>${o.th.map(y => `<th>${y}</th>`).join('')}</tr></thead><tbody>${r.map(y => `<tr><td>${y.e}</td><td>${y.avg !== null ? `${oxV(y)} <small>${o.avg}</small>` : ''}${y.v.length > 1 ? `${y.avg !== null ? '<small class="bl">' : ''}${y.v.map(z => `${y.avg !== null ? Ox.text(z[0]) : `<em class="${Ox.cls(z[0])}">${Ox.text(z[0])}</em>`}${y.avg !== null || y.v.length > 1 ? ` <small>(${z[1]}×)</small>` : ''}`).join(', ')}${y.avg !== null ? '</small>' : ''}` : oxV(y)}</td><td>${y.v.reduce((a, z) => a + z[1], 0)}</td><td>${num(y.t)}</td></tr>`).join('')}</tbody></table></div>
    <p>${q ? o.ion(`${q > 0 ? '+' : '−'}${Math.abs(q)}`) : el ? '' : o.zero}</p><p class="muted">${n.join(' ')} <a href="https://doi.org/10.1515/pac-2015-1204" target="_blank" rel="noopener">${o.src}</a></p>`;
  }
  // karty so všetkými druhmi vzorcov, ktoré má látka zmysel mať
  function kinds() {
    const x = salt || m, T0 = Druhy.text(x), D0 = salt ? {} : Druhy.draw(x), l = KD.filter(k => k !== 'do' && (T0[k] || D0[k])); if (!l.length) return '';
    return `<h3>${t.kdH}</h3><div class="kinds">${Ox.has(x) ? `<button data-kind="ox" aria-pressed="${W.kind === 'ox'}"${Ox.width(x) > 15 ? ' class="wide"' : ''}><small>${t.kd.ox}</small><b class="oxf">${Ox.formula(x)}</b></button>` : ''}${Krystal.has(salt) ? `<button data-kind="kr" aria-pressed="${W.kind === 'kr'}"><small>${t.kd.kr}</small><b>${esc(STY[salt.st][li])}</b></button>` : ''}${l.map(k => `<button data-kind="${k}" aria-pressed="${W.kind === k}"${T0[k] && T0[k].length > 26 ? ' class="wide"' : ''}><small>${k === 'ge' && isCx() ? t.kd.gc : t.kd[k]}</small>${T0[k] ? `<b>${chem(T0[k]).replace(/([–=≡])/g, '$1<wbr>')}</b>` : art(k).svg}</button>`).join('')}</div>`;
  }
  function saltHow() { // postup, ako z iónov vznikne názov
    const NUM = ['', '', 'di', 'tri', 'tetra', 'penta', 'hexa'], x = salt, T1 = t.sol, [c, a, w] = x.p, all1 = c.concat(a), ox = byOx(x), out = [], f = y => ox ? chem(bare(y[0])) : chem(y[0]);
    if (all1.some(y => !qOf(y[0]))) return `<h3>${t.how}</h3><p>${T1.num}</p>`;
    const acid = c[0][0] === 'H^+'; if (acid) out.push(T1.acid);
    inName(x, a).forEach(y => { if (!acid) out.push((ox ? T1.anE : T1.an)(f(y), nm(y[2 + li]))); });
    out.push((ox ? T1.zeroO : T1.zero)(all1.map(y => { const q = qOf(y[0]); return `${y[1]} · (${q > 0 ? '+' : '−'}${Math.abs(q)})`; }).join(' + ')) + (x.pn ? ' ' + T1.two(chem(x.f)) : ''));
    if (!acid) c.forEach(y => { const v = y[2 + li], e = /(ičitý|ičelý|ičný|ečný|istý|natý|itý|ový|n[ýy])$/.exec(v), q = /^Hg2\^/.test(y[0]) ? 1 : qOf(y[0]); out.push((isEl(y[0]) || /^Hg2\^/.test(y[0])) && e ? T1.suf(bare(y[0]).replace(/\d/, ''), ROM[q], e[1].replace(/y$/, 'ý'), nm(v)) + (/ny$/.test(v) ? T1.short : '') : T1.ktn(chem(y[0]), nm(v)));
      const p = y[1] > 1 && (isEl(y[0]) || y[0] === 'NH4^+') && v.startsWith(NUM[y[1]]) && NUM[y[1]]; if (p) out.push(T1.cnt(p, chem(y[0]), y[1])); });
    if (w) out.push(T1.wat(w[1 + li], w[0], chem(x.f.replace(/·.*/, '').replace(/^\d+/, ''))));
    return `<h3>${t.how}</h3><ol class="steps">${out.map(y => `<li>${y}</li>`).join('')}</ol>`;
  }
  function saltCard() {
    const x = salt, o = L === 'sk' ? 'cs' : 'sk', v = x[L], T1 = t.sol, row = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : '', st = STY[x.st];
    return `<h2>${nm(v[0])}</h2><dl>${row(t.triv, nm(v[1]))}${row(T1.triv, nm(v[2]))}${altRow(x)}<dt>${t.other}</dt><dd lang="${o}">${nm(x[o][0])}${x[o][1] ? `, ${nm(x[o][1])}` : ''}${x[o][2] && x[o][2] !== v[2] ? ` (${nm(x[o][2])})` : ''}${alt(x, o)}</dd>${row(t.formula, chem(x.f))}${row(t.cls, Druhy.kindN(kd(x), t))}${row(t.Mt, Druhy.massT(x) + '\u00a0g/mol')}</dl>
    ${kinds()}${oxCard(x)}${saltHow()}
    <p class="muted">${x.n ? T1.aq : x.mk ? T1.mk(chem(x.mk)) : T1.info}</p>
    ${x.i ? `<h3>${T1.parts}</h3><div class="row">${x.i.map(i => list.find(y => y.id === i)).map(y => `<a class="btn" href="${url('karta', y.id)}" data-id="${esc(y.id)}"><span>${chem(y.f)} ${nm(name(y))}</span></a>`).join('')}</div>` : ''}
    ${st ? `<details id="krd"${W.kind === 'kr' ? ' open' : ''}><summary><span>${T1.cr}</span></summary><div><dl>${[st[li], st[2 + li], st[4], grp(st[5])].map((y, i) => row(T1.crh[i], y.replace(/(\d)\u0304/g, '<span class="bar">$1</span>'))).join('')}<span hidden></span></dl></div></details>` : ''}${rulesH()}`;
  }

  /* ---------- karta látky: všetko o jednej látke naraz ---------- */
  function chips() { // prvky symetrie, ktoré sa dajú zapnúť v modeli
    if (salt || !s.ok || !s.rows.length) return ''; return `<span class="kch" role="group" aria-label="${t.elems}"><span>${t.elems}</span>${s.rows.map((r, i) => `<button data-chip="${i}" aria-pressed="${S.vis.has(i)}" title="${t.kind[r.t]}">${r.many ? '∞ ' : r.els.length > 1 ? r.els.length + ' ' : ''}${rowSym(r)}</button>`).join('')}</span>`;
  }
  const crDl = x => { const st = STY[x.st], row = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : ''; return st ? `<dl>${[st[li], st[2 + li], st[4], grp(st[5])].map((y, i) => row(t.sol.crh[i], y.replace(/(\d)\u0304/g, '<span class="bar">$1</span>'))).join('')}<span hidden></span></dl>` : ''; };
  function card() {
    const x = salt || m, v = x[L], K = t.kar, o = L === 'sk' ? 'cs' : 'sk', row = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : '', tile = (h, b, c = '') => b ? `<section class="kt${c}">${h ? `<h3>${h}</h3>` : ''}${b}</section>` : '', lk = (h, w, g) => `<p class="ktl"><a href="${h}"${g ? ` data-go="${g}"` : ''}>${w}</a></p>`, own = b => b.replace(/^<h[23]>.*?<\/h[23]>/, '');
    const sys = salt ? v[0] : v[2] ? v[1] : v[0], tri = salt ? v[1] : v[2] ? v[0] : v[1], names1 = `<dl class="kn">${row(t.sys, nm(sys))}${row(!salt && v[2] ? t.trivM : t.triv, tri && nm(tri))}${salt && v[2] ? row(t.sol.triv, nm(v[2])) : ''}${altRow(x)}<dt>${t.other}</dt><dd lang="${o}">${nm(x[o][0])}${x[o][1] ? `, ${nm(x[o][1])}` : ''}${alt(x, o)}</dd></dl>`;
    const T0 = Druhy.text(x), D0 = salt ? {} : Druhy.draw(x), KL = KD.filter(k => k !== 'do' && (T0[k] || D0[k])), forms = KL.length ? `<div class="kinds">${KL.map(k => { const l = `<small>${k === 'ge' && !salt && isCx() ? t.kd.gc : t.kd[k]}</small>`; return T0[k] ? `<div${T0[k].length > 22 ? ' class="wide"' : ''}>${l}<b>${chem(T0[k]).replace(/([–=≡])/g, '$1<wbr>')}</b></div>` : `<button data-zoom="${k}">${l}${art(k).svg}</button>`; }).join('')}</div>` : '';
    const C0 = Druhy.count(x), seq = Druhy.bare(x.f).match(/[A-Z][a-z]?/g) || [], E0 = Object.keys(C0).sort((a, b) => (seq.indexOf(a) + 1 || 99) - (seq.indexOf(b) + 1 || 99)), M0 = (Druhy.mass(x) || {}).m, tool = !x.f.replace(/[A-Z][a-z]?/g, e => Druhy.AW[e] ? '' : '?').replace(/[\d()[\]·]/g, '');
    const mass = M0 ? `<p class="kbig">${Druhy.massT(x)}<small> g/mol</small></p>${E0.length > 1 ? `<table class="txt"><thead><tr>${K.th.map(y => `<th>${y}</th>`).join('')}</tr></thead><tbody>${E0.map(e => `<tr><td>${e}</td><td>${elN(e)}</td><td>${C0[e]}</td><td>${(100 * C0[e] * +Druhy.AW[e][0] / M0).toFixed(1).replace('.', ',')}\u00a0%</td></tr>`).join('')}</tbody></table>` : ''}${tool ? lk(`${DIR}pomocky/#hmotnost/${encodeURIComponent(x.f)}`, K.calc) : ''}` : '';
    const symT = salt || !s.ok ? '' : `<p class="kbig">${grp(s.group)}</p><p>${s.rows.length ? `${s.rows.map(r => `${r.many ? '∞ ' : r.els.length > 1 ? r.els.length + ' ' : ''}${rowSym(r)}`).join(', ')}` : t.noEl}</p>${s.rows.length ? `<p class="muted">${s.rows.some(r => r.t !== 'C') ? t.achiral : t.chiral}</p>` : ''}${m.fx || m.note ? `<p class="muted">${m.fx ? t.fx : nm(m.note[li])}</p>` : ''}${SECS.sym.has(x) ? lk(url('prvky', x.id), K.sym, 'sym') : ''}`;
    const oxT = Ox.has(x) ? `<p class="oxf kox">${Ox.formula(x)}</p>${own(oxCard(x)).replace(/<p class="muted">[\s\S]*$/, '')}` : '';
    let bond = ''; if (!salt && m.l) { const l = m.l, c = Lewis.count(l), st = Lewis.draw(l, lwOpt()).s, sb = st.o.length + st.h.reduce((a, b) => a + b, 0), bp = st.o.reduce((a, b) => a + b, 0) + st.h.reduce((a, b) => a + b, 0), lp = st.f.reduce((a, y) => a + Math.floor(y / 2), 0), sg = (a, b) => `AX<sub>${a}</sub>${b ? 'E' + (b > 1 ? `<sub>${Math.ceil(b)}</sub>` : '') : ''}`;
      bond = `<p>${t.ve}: <b>${c.total}</b>. ${t.pairs(bp, lp, pl)} ${t.sp(sb, bp - sb)}.</p>${l.v.length && l.v.length < 6 ? `<table class="txt"><thead><tr><th>${t.at}</th><th>${t.type}</th><th>${t.shape}</th></tr></thead><tbody>${l.v.map(([e, X, E, fl, n]) => `<tr><td>${n > 1 ? n + ' × ' : ''}${e}</td><td>${sg(X, E)}</td><td>${fl ? t.planN : t.shapes[X + ',' + (X === 2 && E % 1 ? 1 : E)]}</td></tr>`).join('')}</tbody></table>` : ''}${!l.q && !m.fx && l.e.length > 1 ? `<p>${t.dip[0]}: ${t.dip[/^C(\d+v?|∞v|s)$/.test(m.g) ? 2 : 1]}.</p>` : ''}${lk(url('lewis', x.id), K.lew, 'lew')}`; }
    const cxT = !salt && vz().cx ? own(complexH(true)).replace(/<(\/?)h3>/g, '<$1h4>') : '', how = (salt ? saltHow() : derive()), krT = salt ? crDl(x) : '';
    const I = izos(), n = Izo.count(I), ih = I.length ? Izo.html(I, li, id => url('karta', id)) : '';
    return `<div class="kg">${tile(K.names, names1)}${tile(K.forms, forms)}${tile(t.Mt, mass)}${tile(K.symH, symT)}${tile(t.sol.cr, krT, ' krd')}${tile(t.ox.h, oxT)}${tile(K.bond, bond)}${tile(t.cx.h, cxT)}${how ? `<section class="kt">${how}</section>` : ''}${salt && x.i ? tile(t.sol.parts, `<div class="row">${x.i.map(i => list.find(y => y.id === i)).map(y => `<a class="btn" href="${url('karta', y.id)}" data-id="${esc(y.id)}"><span>${chem(y.f)} ${nm(name(y))}</span></a>`).join('')}</div>`) : ''}</div>${ih ? `<div class="kiz"><h3>${t.izH}</h3>${n > 6 ? `<details><summary><span>${izT().show(n)}</span></summary><div>${ih}</div></details>` : ih}</div>` : ''}`;
  }

  // údaje z nameranej bunky sa doplnia do karty, keď sa načítajú
  const cellRows = () => { const x = salt; if (!Krystal.has(x)) return; Krystal.load(DIR).then(() => { const d = document.querySelector('#krd dl [hidden],.krd dl [hidden]'); if (!d || salt !== x) return; const I = Krystal.info(x, salts); if (I) d.outerHTML = Krystal.rows(I, L).map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join(''); }); };
  /* ---------- vykreslenie ---------- */
  function render() {
    const k = sec(); 
    S.finished = S.tab === 'urcenie' && S.step >= steps().length; head(); $('main').dataset.tab = S.tab;
    $('side').innerHTML = k === 'kar' ? card() : salt ? saltCard() : (k === 'sym' ? `<div class="seg sub" role="navigation" aria-label="${t.subL}">${SECS.sym.tabs.map(x => `<a href="${url(x, cur())}"${x === S.tab ? ' aria-current="page"' : ''}>${t.sub[x]}</a>`).join('')}</div>` : '') + (s.ok || k !== 'sym' ? '' : `<p class="bad">${t.bad}</p>`) + { prvky: elements, lewis, nazvy: names, urcenie: flow }[S.tab](); if (salt) cellRows(); paint();
  }
  const domT = () => $('dom').querySelectorAll('button').forEach((b, i) => { b.textContent = t.dom[i]; });
  function texts() {
    t = T[L]; li = L === 'sk' ? 0 : 1; document.documentElement.lang = L; $('homel').href = DIR + (L === 'sk' ? '../' : '../cs/'); document.title = `${bro ? t.secT.kar : t.secT[sec()]} | ChemSymmetry`; $('homel').title = L === 'sk' ? 'Úvodná stránka' : 'Úvodní stránka';
    const tx = { about: t.about, own: t.own, lclose: t.close, zclose: t.close, abclose: t.close, zt: t.lw, abh: t.ab, dt: t.ownT, dp: t.ownP, ln: t.name, lx: t.coords, lt: t.tol, iok: t.calc, ino: t.close }; for (const k in tx) $(k).textContent = tx[k];
    for (const k of ['nums', 'oxn', 'axes', 'home']) { const w = k === 'oxn' ? t.ox.tool : t[k]; $(k).querySelector('.l').textContent = $(k).title = w; $(k).setAttribute('aria-label', w); }
    const al = { tabs: t.parts, ks: t.ksL, dom: t.domL, lwv: t.lwvL, q: t.searchL, fc: t.kindL, prev: t.prev, next: t.next, zin: t.zin, zout: t.zout, c: t.canvas, stage: t.stage, list: t.mols, lang: t.lang, zoom: t.lw, ab: t.ab }; for (const k in al) $(k).setAttribute('aria-label', al[k]);
    $('q').placeholder = t.search; domT(); $('fb').querySelector('span').textContent = $('fh').textContent = Filtre.TX[L].h; $('f0').textContent = Filtre.TX[L].clear; $('fx').textContent = t.close; [...$('itol').options].forEach((o, i) => { o.textContent = t.tols[i]; });
    $('tabs').innerHTML = Object.keys(NAVS).map(k => NAVX(k, L, DIR, k === 'kar')).join('');
    $('lang').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L)); const w = $('wait').dataset.k; $('wait').textContent = w ? t[w] : t.load;
    $('foot').innerHTML = list.length ? bro ? `<span></span><button class="link" id="about2">${t.ab}</button>` : `<span>${t.foot[sec()](whole(sec()).filter(x => !x.tol).length)}</span><button class="link" id="about2">${t.ab}</button>` : ''; if (list.length) { filters(); drawList(); }
    $('abbody').innerHTML = t.abT.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('') + `<h3>${t.srcs}</h3><ul>${SOURCES.map(([n, u]) => `<li>${u ? `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>` : esc(n)}</li>`).join('')}</ul><p>${t.more} <a href="${MORE[1]}" target="_blank" rel="noopener">${esc(MORE[0])}</a>.</p>`;
  }

  /* ---------- ovládanie ---------- */
  const def = (k = 'kar') => (pool(k)[0] || whole(k)[0]).id;
  const browse = () => { bro = true; if (salt || m) View.stop(); crystal(null); document.body.classList.add('browse'); openList(false); texts(); }; // zoznam látok bez otvorenej látky
  const into = (tab, id) => { const k = secOf(tab), was = sec(); S.tab = tab; if (k !== was) { const y = all().find(z => z.id === id); if (y && domOf(y) !== F.o) { F.o = domOf(y); F.c = F.g = ''; } texts(); } load(id); }; // prechod na inú záložku
  const pick = id => { if (bro) visit('pushState', url('karta', id)); into(tabFor(all().find(x => x.id === id)), id); }; // látka zo zoznamu ostáva v zvolenej záložke, ak ju má
  const keep = k => SECS[k].has(salt || m) ? cur() : def(k); // tá istá látka, ak záložku má
  const go = k => { save(); const tab = want = SECS[k].tabs[0], id = keep(k); visit('pushState', url(tab, id)); into(tab, id); };
  const route = () => { if (!list.length) return; const { tab: h, id, ox } = fromUrl(); if (!id && (bro || !TABS.includes(location.hash.slice(1)))) { if (!bro) browse(); return; } if (bro) { into(h || 'karta', id); return; } if (!h) return; if (secOf(h) !== sec()) into(h, id || keep(secOf(h))); else if (id && id !== cur()) { S.tab = h; load(id); } else if (h !== S.tab) { S.tab = h; S.row = -1; restart(); View.reset(); home(); render(); note(); toTop(); } else if (ox) { render(); note(); } save(); };
  addEventListener('hashchange', route); addEventListener('popstate', route);
  const plain = e => !(e.ctrlKey || e.metaKey || e.shiftKey || e.button);
  $('tabs').addEventListener('click', e => { const a = e.target.closest('a'); if (!a || !plain(e) || !list.length || a !== $('tabs').firstElementChild) return; e.preventDefault(); if (!bro) { visit('pushState', a.href); browse(); } else { $('q').value = F.q = F.d = F.c = F.g = ''; filters(); drawList(); } $('items').scrollTop = 0; scrollTo(0, 0); }); // Látky v menu: celý zoznam
  document.addEventListener('click', e => { const a = e.target.closest('a[data-go]'); if (!a || !plain(e)) return; e.preventDefault(); if (a.dataset.go === sec()) { want = S.tab; return; } go(a.dataset.go); if (a.dataset.izo !== undefined) { W.kind = 'izo'; head(); note(); } });
  const zoom = v => { const d = art(v); $('zt').textContent = v === 'ge' && isCx() ? t.kd.gc : t.kd[v]; $('zbody').innerHTML = d.svg.replace('<svg ', `<svg style="width:${Math.round(d.w * 2.6)}px" `); $('zoom').showModal(); };
  const random = () => { const o = pool('sym').filter(x => x.id !== S.mol && !x.fx && !x.tol && !skel(x)), l = o.filter(x => !S.solved.includes(x.id)), p = l.length ? l : o; load(p[Math.floor(Math.random() * p.length)].id); };
  const focusOn = q => { const x = $('side').querySelector(q); x && x.focus({ preventScroll: true }); };
  const see = q => { const x = $('side').querySelector(q); x && x.scrollIntoView({ block: 'nearest' }); return x; };
  const active = (i, q) => { // tlačidlo pri prvku ho najprv zvolí, riadok ostane na tom istom mieste
    if (S.row === i) return; const top = () => $('side').querySelector(`[data-row="${i}"]`).getBoundingClientRect().top, y = top(); S.row = i; S.el = 0; S.one = false; S.vis = new Set([i]); render(); focusOn(`.el.on ${q}`);
    const d = top() - y, sc = $('side'); if (d) { if (sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY)) sc.scrollTop += d; else scrollBy(0, d); }
  };
  $('side').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.zoom) zoom(d.zoom);
    else if (d.izo !== undefined) { if (sec() === 'nam') W.kind = 'izo'; else W.v = W.vc = 'izo'; render(); note(); if (matchMedia('(max-width:999px)').matches) toTop(); }
    else if (d.kind) { W.kind = W.kind === d.kind ? '' : d.kind; head(); note(); $('side').querySelectorAll('[data-kind]').forEach(x => x.setAttribute('aria-pressed', x.dataset.kind === W.kind)); if (matchMedia('(max-width:999px)').matches) toTop(); }
    else if (d.row) { const i = +d.row; S.row = S.row === i ? -1 : i; S.el = 0; S.one = false; if (S.row >= 0) S.vis = new Set([i]); render(); focusOn(`[data-row="${i}"]`); see('.el.on'); }
    else if (d.step) { const n = s.rows[S.row].els.length; S.el = (S.el + +d.step + n) % n; S.vis.add(S.row); render(); focusOn(`[data-step="${d.step}"]`); }
    else if (d.one !== undefined) { S.one = !!d.one; S.vis.add(S.row); render(); focusOn(`[data-one="${d.one}"]`); }
    else if (d.op) { active(+d.i, `[data-op="${d.op}"]`); play(s.rows[S.row].els[S.el].ops[+d.op]); }
    else if (d.look) { active(+d.i, '[data-look]'); const r = s.rows[S.row]; View.look(r.els[S.el].axis, r.t === 's'); }
    else if (d.w) { W[d.w] = !!d.v; if (d.w === 'dots') store('dots', W.dots); { const v = view(); if (v !== 'el' && !(v === 'st' && d.w === 'oct') && views().includes('el')) { W[isCx() ? 'vc' : 'v'] = 'el'; if (v === 'ox') $('side').scrollTop = 0; } } render(); note(); focusOn(`[data-w="${d.w}"][data-v="${d.v}"]`); }
    else if (d.ans) {
      if (+d.ans === steps()[S.step].a) { S.step++; S.msg = ''; if (S.step >= steps().length && !S.wrong && !S.solved.includes(S.mol)) { S.solved.push(S.mol); store('solved', S.solved); } }
      else { S.wrong++; S.msg = 'x'; }
      render(); focusOn(S.msg ? '#nxt' : 'button'); see('.bad') || see('.q');
    }
    else if (b.id === 'all') { S.vis = new Set(S.vis.size === s.rows.length ? [] : allRows()); S.one = false; render(); focusOn('#all'); }
    else if (b.id === 'back') { View.back(); home(); b.disabled = true; say(t.back0); }
    else if (b.id === 'nxt') { S.step++; S.msg = ''; render(); focusOn('button'); see('.q'); }
    else if (b.id === 'hint') { const r = s.rows[steps()[S.step].row]; View.show([{ ...r.els[0], name: elName(r) }]); }
    else if (b.id === 'rnd') random();
    else if (b.id === 'again') { restart(); render(); }
  });
  for (const w of ['side', 'nomol']) $(w).addEventListener('click', e => { const a = e.target.closest('a[data-id]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); save(); const o = tabFor(all().find(x => x.id === a.dataset.id)); visit('pushState', url(o, a.dataset.id)); into(o, a.dataset.id); });
  $('lwt').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.chip) { const i = +b.dataset.chip; S.vis.has(i) ? S.vis.delete(i) : S.vis.add(i); b.setAttribute('aria-pressed', S.vis.has(i)); paint(); }
    else if (b.dataset.res) { const n = m.l.r.length + 1; W.k = (W.k + +b.dataset.res + n) % n; render(); $('lwt').querySelector(`[data-res="${b.dataset.res}"]`).focus({ preventScroll: true }); }
    else if (b.dataset.cs) { W.cs = b.dataset.cs; board(); note(); $('lwt').querySelector(`[data-cs="${W.cs}"]`).focus({ preventScroll: true }); }
    else zoom(view());
  });
  $('lwv').onclick = e => { const b = e.target.closest('button'); if (!b) return; const was = view(); if (sec() === 'nam') W.kind = b.dataset.v; else W[isCx() ? 'vc' : 'v'] = b.dataset.v; if (sec() === 'lew' && (was === 'ox') !== (view() === 'ox')) { render(); $('side').scrollTop = 0; } else head(); note(); $('side').querySelectorAll('[data-kind]').forEach(x => x.setAttribute('aria-pressed', x.dataset.kind === W.kind)); $('lwv').querySelector(`[data-v="${b.dataset.v}"]`).focus({ preventScroll: true }); if (view() === '3d') paint(); };
  $('lwv').addEventListener('scroll', more2, { passive: true }); addEventListener('resize', more2);
  $('oxn').onclick = () => { View.ox(!View.oxOn); note(); };
  const setDom = o => { if (F.q.trim()) { F.d = F.d === o ? '' : o; F.c = ''; F.f = {}; if (F.d) { F.o = o; store('odbor', o); } } else { if (o === F.o) return; F.o = o; store('odbor', o); F.c = ''; F.f = {}; } filters(); drawList(); $('items').scrollTop = 0; }; // prepne iba zoznam, otvorená látka ostáva
  $('dom').onclick = e => { const b = e.target.closest('button'); if (b) setDom(b.dataset.o); };
  $('side').addEventListener('change', e => { const i = e.target.dataset.vis; if (i === undefined) return; S.vis.has(+i) ? S.vis.delete(+i) : S.vis.add(+i); render(); focusOn(`[data-vis="${i}"]`); });
  const hop = d => { const k = secOf(want), h = (H.length ? H : pool()).filter(SECS[k].has), l = h.length ? h : pool(k), id = cur(), i = l.findIndex(x => x.id === id); pick(l[i < 0 ? 0 : (i + d + l.length) % l.length].id); }; // šípky ostávajú v zvolenej záložke
  $('items').addEventListener('scroll', e => { const x = e.target; if (drawn < H.length && x.scrollTop + x.clientHeight > x.scrollHeight - 900) more(); });
  $('prev').onclick = () => hop(-1); $('next').onclick = () => hop(1); $('open').onclick = () => openList(true); $('lclose').onclick = () => openList(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('list').classList.contains('open')) openList(false); });
  $('q').oninput = e => { F.q = e.target.value; if (!F.q.trim()) F.d = ''; drawList(); $('items').scrollTop = 0; }; $('fc').onchange = e => { F.c = e.target.value; drawList(); $('items').scrollTop = 0; };
  $('fb').onclick = () => { fpanel(); $('fbody').scrollTop = 0; $('flt').showModal(); }; $('fx').onclick = $('f1').onclick = () => $('flt').close(); $('f0').onclick = () => setF({}, true);
  $('flt').addEventListener('click', e => { if (e.target === $('flt')) $('flt').close(); });
  $('fbody').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { k, v } = b.dataset, i = b.closest('.ft') ? '.ft ' : ''; setF(Filtre.set(F.f, k, v), true); const x = $('fbody').querySelector(`${i}button[data-k="${k}"][data-v="${v}"]`); x && x.focus({ preventScroll: true }); };
  $('fbody').onchange = e => { const { k } = e.target.dataset, v = e.target.value; if (!k || k === 'pr' && !v) return; setF(Filtre.set(F.f, k, v, k !== 'pr'), true); const x = $('fbody').querySelector(`select[data-k="${k}"]`); x && x.focus({ preventScroll: true }); };
  $('fs').onclick = e => { const b = e.target.closest('button'); if (b) setF(Filtre.set(F.f, b.dataset.k, b.dataset.v)); };
  $('items').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'fclr') { F.q = F.d = F.c = $('q').value = $('fc').value = ''; F.f = {}; picks(); drawList(); $('q').focus(); return; } pick(b.dataset.id); if ($('list').classList.contains('open')) openList(false); };
  const setLang = l => { L = l; store('lang', l); texts(); if (m) { render(); note(); mark(true); } };
  $('lang').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.l !== L) setLang(b.dataset.l); };
  $('about').onclick = () => $('ab').showModal(); $('foot').onclick = e => { if (e.target.id === 'about2') $('ab').showModal(); }; $('abclose').onclick = () => $('ab').close(); $('zclose').onclick = () => $('zoom').close();

  /* ---------- vlastná molekula ---------- */
  $('own').onclick = () => { $('ierr').textContent = ''; $('dlg').showModal(); }; $('ino').onclick = () => $('dlg').close();
  const ownRec = (o, a) => { const c = {}; a.forEach(x => { c[x[0]] = (c[x[0]] || 0) + 1; }); return { id: 'vlastna', c: 'own', f: '', name: o, a, tol: .1 }; };
  const addOwn = o => { o.g = sym(o).group; index(o); const i = list.findIndex(x => x.id === 'vlastna'); if (i >= 0) list.splice(i, 1); list.unshift(o); pools = {}; };
  $('form').addEventListener('submit', e => {
    e.preventDefault(); const err = x => { $('ierr').textContent = x; }, lines = $('ixyz').value.split(/\r?\n/), atoms = [];
    let from = 0; while (from < lines.length && !lines[from].trim()) from++;
    if (/^\s*\d+\s*$/.test(lines[from] || '')) from += 2; // hlavička XYZ: počet a komentár
    for (let i = from; i < lines.length; i++) {
      if (!lines[i].trim()) continue; const p = lines[i].trim().split(/[\s;]+/), xyz = p.slice(1, 4).map(x => parseFloat(x.replace(',', '.')));
      if (!/^[A-Za-z]{1,2}$/.test(p[0]) || xyz.length < 3 || xyz.some(x => !isFinite(x))) return err(t.e1(i + 1));
      atoms.push([p[0][0].toUpperCase() + p[0].slice(1).toLowerCase(), ...xyz]);
    }
    if (atoms.length < 2) return err(t.e2); if (atoms.length > 150) return err(t.e3);
    if (atoms.some((a, i) => atoms.some((b, j) => j < i && Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]) < .3))) return err(t.e4);
    const o = { ...ownRec($('iname').value.trim() || t.ownT, atoms), tol: +$('itol').value };
    try { addOwn(o); } catch (x) { cache.delete(o); return err(t.e5); }
    store('own', { id: 'vlastna', f: '', name: o.name, atoms, tol: o.tol }); S.solved = S.solved.filter(x => x !== 'vlastna'); texts(); $('dlg').close(); if ($('list').classList.contains('open')) openList(false); want = 'prvky'; into('prvky', 'vlastna');
  });

  /* ---------- štart ---------- */
  const redraw = () => { View.retheme && View.retheme(); if (m) paint(); };
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
  const FI = ['iname', 'ixyz', 'itol'], hot = window.claude && window.claude.hot; let kept = null;
  const start = async d => {
    d = d || kept; texts(); $('wait').hidden = false;
    let data, so; try { const get = async f => { const r = await fetch(DIR + f, { cache: 'no-cache' }); if (!r.ok) throw 0; return r.json(); }; let vd, od, iz, fl; [data, so, vd, od, NX, iz, fl] = await Promise.all([get('molecules.json'), get('soli.json'), get('vzorce.json'), get('oxidacne.json'), get('nazvy.json'), get('izomery.json'), get('filtre.json')]); Druhy.init(vd); Filtre.init(fl); RE = fl.re || {}; Ox.init(od); Izo.init(iz, { list: () => list.filter(x => !x.tol), salts: () => salts, V: Druhy.V, nm: x => brk(nm(x)), chem }); } catch (e) { kept = d; $('wait').innerHTML = `${t.loadE}<br><button id="retry">${t.retry}</button>`; $('retry').onclick = () => start(d); return; }
    so.s.forEach(x => { x.c = 's-' + x.c; }); data.forEach(index); so.s.forEach(index); list = data; salts = so.s; STY = so.st; pools = {}; if (!$('wait').dataset.k) $('wait').hidden = true;
    const own = store('own'); if (own && Array.isArray(own.atoms)) try { addOwn({ ...ownRec(own.name, own.atoms), tol: own.tol || .1 }); } catch (e) { /* uložená molekula sa nedá použiť */ }
    if (d) { if (d.lang) L = d.lang; if (d.mol) { S.mol = d.sol || d.mol; } if (TABS.includes(d.tab)) S.tab = d.tab; if (d.F) Object.assign(F, d.F); }
    const h = fromUrl(); if (h.tab) S.tab = h.tab; let id = h.id || (d && d.mol && SECS[sec()].has(all().find(x => x.id === S.mol) || {}) ? S.mol : null); const at0 = i => { id = i; S.tab = tabFor(all().find(x => x.id === i)); };
    const P0 = new URLSearchParams(location.search), od = { anorganicka: 'a', organicka: 'o' }[P0.get('odbor')], dr = P0.get('druh') && Druhy.kindOld(P0.get('druh')); if (!d && !h.id && od) { // odkaz zo stránky odboru
      F.o = od; if (dr && pool().some(x => kd(x) === dr)) F.c = dr;
    }
    const ask = !d && !h.id && new URLSearchParams(location.search).get('hladaj'); if (ask) { // hľadanie z webu: presná zhoda otvorí látku, inak zoznam výsledkov
      F.q = ask; const q = norm(ask.trim()), qf = q.replace(/[\s()[\]·.^]/g, ''), f = hits(); if (f[0]) { F.o = domOf(f[0]); if (!P0.get('zoznam') && (f.length === 1 || f[0].sf === qf || f[0].s.includes(q))) at0(f[0].id); }
    }
    $('q').value = F.q; if (!id) { browse(); return; } texts(); load(id);
    if (d && d.W) { Object.assign(W, d.W); S.step = d.step || 0; S.wrong = d.wrong || 0; render(); }
    if (d && d.f) { FI.forEach((k, i) => { $(k).value = d.f[i]; }); if (d.open) $('dlg').showModal(); }
  };
  if (hot && hot.snapshot) hot.snapshot(() => ({ lang: L, mol: S.mol, sol: salt && salt.id, tab: S.tab, step: S.step, wrong: S.wrong, W: { ...W }, F: { ...F }, open: $('dlg').open, f: FI.map(k => $(k).value) }));
  texts(); if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
