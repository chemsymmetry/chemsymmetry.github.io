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
  const ICON = { sym: 'M12 3v18M9 7 4 9.5v5L9 17zM15 7l5 2.5v5L15 17', lew: 'M9 12h6M5 9.5v5M19 9.5v5M4 6h3M4 18h3M17 6h3M17 18h3', nam: 'M3.5 18 8.5 6l5 12M5.2 14h6.6M20.5 11v7M20.5 14.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0' }; // ikony spodnej lišty na telefóne
  // tri samostatné časti: každá má svoju adresu, svoje karty a iba látky, ktoré do nej patria
  const SECS = { sym: { dir: 'symetria', tabs: ['prvky', 'urcenie', 'vibracie'], has: x => !!x.tol || !!x.g && x.g !== 'C1' }, lew: { dir: 'lewisove-vzorce', tabs: ['lewis'], has: x => !!x.l }, nam: { dir: 'nazvoslovie', tabs: ['nazvy'], has: x => !x.tol } }, SK = Object.keys(SECS);
  const DIR = document.currentScript && document.currentScript.src ? new URL('.', document.currentScript.src).href : './';
  const secOf = tab => SK.find(k => SECS[k].tabs.includes(tab)), here = () => SK.find(k => location.pathname.includes('/' + SECS[k].dir + '/')), bestSec = x => SK.find(k => SECS[k].has(x));
  const TABS = SK.flatMap(k => SECS[k].tabs), ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  let list = [], salts = [], STY = {}, salt = null, H = [], drawn = 0, pools = {}, L = (/[?&]jazyk=(sk|cs)\b/.exec(location.search) || [])[1], t, li, m, s; if (L) store('lang', L); else L = store('lang'); const cache = new Map();
  if (L !== 'sk' && L !== 'cs') L = /^cs/i.test(navigator.language || '') ? 'cs' : 'sk';
  const S = { mol: 'voda', tab: 'prvky', row: -1, el: 0, total: null, hist: [], step: 0, msg: '', wrong: 0, sol: null, solved: store('solved') || [], by: {}, ...(store('last') || {}) };
  const F = { q: '', c: '', g: '' }, W = { k: 0, oct: false, dots: !!store('dots'), d3: false };
  if (!Array.isArray(S.solved)) S.solved = []; if (!TABS.includes(S.tab)) S.tab = 'prvky'; if (!S.by || typeof S.by !== 'object') S.by = {};
  const sec = () => secOf(S.tab), pool = (k = sec()) => pools[k] || (pools[k] = all().filter(SECS[k].has));
  const sym = x => { if (!cache.has(x)) cache.set(x, Sym.analyze(x.a, x.tol || .02)); return cache.get(x); };
  const name = (x, l = L) => x[l] ? x[l][0] : x.name;
  const say = h => { $('say').innerHTML = h; };
  const hash = (tab, id) => '#' + [SECS[secOf(tab)].tabs.length > 1 && tab, id !== 'vlastna' && encodeURIComponent(id)].filter(Boolean).join('/'), url = (tab, id) => DIR + SECS[secOf(tab)].dir + '/' + hash(tab, id);
  const visit = (how, u) => { try { history[how](null, '', u); } catch (e) { /* mimo webu sa adresa nemení */ } };
  const save = () => { S.by[sec()] = cur(); store('last', { mol: S.mol, tab: S.tab, by: S.by }); visit('replaceState', url(S.tab, cur())); };
  const cur = () => salt ? salt.id : S.mol, all = () => list.concat(salts), isSalt = id => salts.find(x => x.id === id);
  const fromUrl = () => { // časť je v adrese stránky, za # je karta a látka; látka, ktorá do časti nepatrí, sa otvorí tam, kde je
    let [a, b] = location.hash.slice(1).split('/'), h = here(); if (!TABS.includes(a)) { b = a; a = null; } try { b = decodeURIComponent(b || ''); } catch (e) { /* neplatná adresa */ }
    const x = all().find(y => y.id === b); let tab = a || (h ? (secOf(S.tab) === h ? S.tab : SECS[h].tabs[0]) : null); if (x && !SECS[secOf(tab || 'prvky')].has(x)) tab = SECS[bestSec(x)].tabs[0];
    return { tab, id: x ? x.id : null };
  };

  /* ---------- zoznam molekúl ---------- */
  const norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const sub = f => { const [a, q] = f.split('^'); return a + (q ? ' ' + q : ''); };
  function index(x) {
    x.s = x.z ? [...new Set([...x.sk, ...x.cs].flatMap((n, i) => i % 3 === 2 ? n.replace(/minerál /g, '').split(', ') : n))].filter(Boolean).map(norm) : x.sk ? [...new Set([...x.sk.slice(0, 2), ...x.cs.slice(0, 2)])].filter(Boolean).map(norm) : [norm(x.name)];
    x.sf = norm(sub(x.f || '')).replace(/[[\]() ·]/g, '');
  }
  function hits(k = sec()) {
    const q = norm(F.q.trim()), qf = q.replace(/[₀-₉]/g, d => LOW.indexOf(d)).replace(/[\s()^[\]·.*]/g, '');
    const base = pool(k).filter(x => (!F.c || x.c === F.c) && (!F.g || x.g === F.g)); if (!q) return base;
    const rank = x => x.sf === qf ? 0 : x.s.some(n => n === q) ? 1 : x.s.some(n => n.startsWith(q)) ? 2 : k === 'sym' && x.g && norm(x.g) === qf ? 3 : x.sf.startsWith(qf) ? 4 : x.s.some(n => n.includes(q)) ? 5 : /\d/.test(qf) && x.sf.includes(qf) ? 6 : 9;
    return base.map(x => [rank(x), x]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  const catN = c => c.startsWith('s-') ? t.sol.h + ': ' + t.sol.cat[c.slice(2)].toLowerCase() : t.cat[c];
  function more(n = 150) { // zoznam sa dopĺňa po častiach, aby bol rýchly aj na telefóne
    const q = F.q.trim(), from = drawn, id = cur(); drawn = Math.min(H.length, drawn + n);
    $('items').insertAdjacentHTML('beforeend', H.slice(from, drawn).map((x, i) => `${!q && (!H[from + i - 1] || H[from + i - 1].c !== x.c) ? `<h3>${catN(x.c)}</h3>` : ''}<button data-id="${esc(x.id)}"${x.id === id ? ' aria-current="true"' : ''}><span>${nm(name(x))}<small>${x.f ? chem(x.f) : ''}</small></span>${sec() === 'sym' ? `<span class="g">${grp(x.g)}</span>` : ''}</button>`).join(''));
    if (q && drawn >= H.length) { // rovnaké hľadanie v ostatných častiach, iba látky, ktoré tu nie sú
      const o = SK.filter(k => k !== sec()).map(k => [k, hits(k).filter(x => !SECS[sec()].has(x)).length]).filter(x => x[1]);
      if (o.length) $('items').insertAdjacentHTML('beforeend', `<h3>${t.also}</h3>${o.map(([k, c]) => `<button data-go="${k}"><span>${t.sec[k][0]}</span><span class="g">${c}</span></button>`).join('')}`);
    }
  }
  function drawList() {
    H = hits(); drawn = 0; $('cnt').textContent = t.found(H.length, pool().length);
    $('items').innerHTML = ''; more(); if (!$('items').innerHTML) $('items').innerHTML = `<p>${t.none}</p><p><button id="fclr">${t.clear}</button></p>`;
  }
  const mark = scroll => { let b; const id = cur(), at = scroll ? H.findIndex(x => x.id === id) : -1; if (at >= drawn) more(at - drawn + 40); $('items').querySelectorAll('button[data-id]').forEach(x => { if (x.dataset.id === id) { x.setAttribute('aria-current', 'true'); b = x; } else x.removeAttribute('aria-current'); }); if (b && scroll && $('list').offsetParent) { const p = $('items'), y = b.offsetTop - p.offsetTop; if (y < p.scrollTop || y > p.scrollTop + p.clientHeight - 60) p.scrollTop = y - p.clientHeight / 3; } };
  function filters() {
    const cnt = k => pool().reduce((o, x) => { if (x[k]) o[x[k]] = (o[x[k]] || 0) + 1; return o; }, {}), c = cnt('c'), g = cnt('g');
    const key = x => { const r = /^(.)(∞|\d*)(.*)$/.exec(x); return [/^[TOI]/.test(x) ? 9 : r[2] === '∞' ? 8 : 'CSD'.indexOf(r[1]), +r[2] || 0, r[3]]; }, cmp = (a, b) => { const p = key(a), q = key(b); return p[0] - q[0] || p[1] - q[1] || (p[2] < q[2] ? -1 : 1); };
    $('fc').innerHTML = `<option value="">${t.allC}</option>` + Object.keys(t.cat).filter(k => c[k]).map(k => `<option value="${k}">${t.cat[k]} (${c[k]})</option>`).join('') + (sec() === 'nam' ? `<optgroup label="${t.sol.h}">${Object.keys(t.sol.cat).filter(k => c['s-' + k]).map(k => `<option value="s-${k}">${t.sol.cat[k]} (${c['s-' + k]})</option>`).join('')}</optgroup>` : '');
    $('fg').innerHTML = `<option value="">${t.allG}</option>` + Object.keys(g).sort(cmp).map(k => `<option value="${k}">${k} (${g[k]})</option>`).join('');
    $('fc').value = F.c; $('fg').value = F.g; $('fg').hidden = sec() !== 'sym'; $('own').hidden = sec() !== 'sym';
  }
  const openList = on => { $('list').classList.toggle('open', on); document.body.style.overflow = on ? 'hidden' : ''; if (on) { mark(true); $('lclose').focus(); } else if (getComputedStyle($('open')).display !== 'none') $('open').focus({ preventScroll: true }); };

  /* ---------- molekula a model ---------- */
  const elName = r => (r.t === 'C' || r.t === 'S' ? r.t + low(r.n) + r.sfx : '').replace(/\(.\)/, '');
  // čo sa kreslí: zaškrtnuté triedy prvkov; os Cn a Sn v tom istom smere sa spojí do jednej s oboma názvami
  const allRows = () => s.rows.map((_, i) => i), few = () => s.rows.reduce((a, r) => a + (r.t === 'S' ? 0 : r.els.length), 0) <= 16;
  const shown = () => {
    if (sec() !== 'sym' || S.tab === 'urcenie' && !S.finished) return [];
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
  const toTop = () => { $('side').scrollTop = 0; scrollTo(0, Math.min(scrollY, $('main').offsetTop)); }; // na telefóne sa posúva celá stránka
  const paint = () => View.show(shown());
  // poznámka k látke, mimo časti Symetria bez vety o symetrii
  const memo = () => { const n = m.note ? m.note[li] : ''; if (sec() === 'sym') return n; const r = n.replace(/^bez (atómov|atomů) H má kostra [^,]+(, )?/, ''); return /symetri[iue]|\bC1\b|grup[aeuy]/.test(r) ? '' : r; };
  const note = () => say(sec() === 'lew' && !W.d3 ? '' : salt ? (salt.i ? t.sol.model(chem(m.f)) : '') : memo() ? nm(memo()) : m.fx && sec() === 'sym' ? t.fx : matchMedia('(pointer: coarse)').matches ? t.touch : t.drag);
  function head() {
    const none = !!salt && !salt.i, k = sec(), x = salt || m; document.body.classList.toggle('nomol', none); $('nomol').innerHTML = none ? chem(salt.f) : ''; $('nomol').hidden = !none;
    $('links').innerHTML = SK.filter(o => o !== k && SECS[o].has(x)).map(o => `<a href="${url(SECS[o].tabs[0], x.id)}" data-go="${o}">${t.to[o]}</a>`).join('');
    $('main').dataset.view = k === 'lew' && !W.d3 ? 'lw' : none ? 'none' : '3d'; $('lwv').hidden = k !== 'lew'; $('lwv').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', !!b.dataset.d3 === W.d3));
    if (salt) { $('open').innerHTML = `<span><b>${chem(salt.f)}</b> ${nm(name(salt))}<small>${t.pickN(pool().length)}</small></span>`; $('formula').innerHTML = chem(salt.f); $('name').innerHTML = nm(name(salt)); $('group').innerHTML = ''; return; }
    $('open').innerHTML = `<span><b>${m.f ? chem(m.f) : esc(m.name)}</b> ${m.f ? nm(name(m)) : ''}<small>${t.pickN(pool().length)}</small></span>`;
    $('formula').innerHTML = m.f ? chem(m.f) : esc(m.name); $('name').innerHTML = m.f ? nm(name(m)) : '';
    $('group').innerHTML = k !== 'sym' ? '' : S.tab === 'urcenie' && !S.finished ? '?' : grp(s.group);
  }
  function load(id) {
    salt = isSalt(id) || null; if (salt) id = salt.i ? salt.i[0] : 'voda';
    S.mol = id; m = list.find(x => x.id === id); s = sym(m); S.row = -1; S.el = 0; S.one = false; S.vis = new Set(few() ? allRows() : []); home(); W.k = 0; W.oct = false; restart();
    View.set(salt && !salt.i ? [] : s.P, m.b && !m.tol ? m.b : null); render(); note(); mark(true); save(); toTop();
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
    ${s.rows.length ? `<p class="muted">${s.rows.some(r => r.t !== 'C') ? t.achiral : t.chiral}</p>
    <div class="row"><button id="all" aria-pressed="${S.vis.size === s.rows.length}">${t.all}</button>${movable() ? `<button id="back"${moved() ? '' : ' disabled'}>${t.back}</button>` : ''}</div>` : ''}
    <div>${s.rows.map((r, i) => {
      const on = S.row === i, e = r.els[on ? S.el : 0], n = r.els.length, nm1 = `${r.many ? '∞ ' : n > 1 ? n + ' ' : ''}${rowSym(r)}`, dead = e.ops.every(still);
      return `<div class="el ${on ? 'on' : ''}"><div class="top"><button class="sym" data-row="${i}" aria-expanded="${on}">${nm1} <small>${t.kind[r.t]}${r.note ? ', ' + t.note[r.note] : ''}</small></button>
      <label class="vis" title="${t.vis}"><input type="checkbox" data-vis="${i}" aria-label="${t.vis}: ${nm1.replace(/<[^>]*>/g, '')}"${S.vis.has(i) ? ' checked' : ''}></label></div>
      ${on ? `${n > 1 ? `<div class="row pickel"><span class="seg" role="group"><button data-one="" aria-pressed="${!S.one}">${t.every(n)}</button><button data-one="1" aria-pressed="${S.one}">${t.single}</button></span><span class="row step"><button data-step="-1" aria-label="${t.prevE}">‹</button>${S.el + 1} ${t.of} ${n}<button data-step="1" aria-label="${t.nextE}">›</button></span></div>${S.one ? '' : `<p class="muted">${t.act1}</p>`}` : ''}
      ${dead ? `<p class="muted">${t.still[r.many ? 'sv' : r.t]}</p>` : ''}<div class="row">${dead && s.linear ? '' : e.ops.map((o, k) => `<button class="go" data-op="${k}">${r.inf && (r.t === 'C' || r.t === 'S') ? t.turn72 + (r.t === 'S' ? t.mir : '') : t.doOp + ' ' + opSym(o)}</button>`).join('')}${r.t === 'i' ? '' : `<button data-look="1">${r.t === 's' ? t.side : t.along}</button>`}</div>` : ''}</div>`;
    }).join('')}</div>${m.src || m.tol ? `<p class="muted">${t.src[m.tol ? 'o' : m.src]}</p>` : ''}`;
  }

  /* ---------- určovanie grupy ---------- */
  function steps() {
    const g = s.group, q = t.q, has = f => s.rows.some(f), find = f => s.rows.findIndex(f), out = [], yn = (Q, v, row = -1) => ({ q: Q[0], o: [t.yes, t.no], a: v ? 0 : 1, why: Q[1], row });
    const C = r => r.t === 'C', P = r => r.t === 's', I = r => r.t === 'i';
    out.push(yn(q.lin, s.linear)); if (s.linear) return out.concat(yn(q.invL, s.hasI, find(I)));
    const cub = s.fam === 'cubic'; out.push(yn(q.cub, cub, find(r => C(r) && r.n > 2)));
    if (cub) {
      const mx = Math.max(...s.rows.filter(C).map(r => r.n)); out.push({ q: q.max[0], o: ['C₃', 'C₄', 'C₅'], a: mx - 3, why: q.max[1], row: find(r => C(r) && r.n === mx) });
      if (g[0] === 'T') { out.push(yn(q.tdm, has(P), find(P))); if (has(P)) out.push(yn(q.tdi, s.hasI, find(I))); } else out.push(yn(q.inv, s.hasI, find(I)));
      return out;
    }
    const cn = has(C); out.push(yn(q.cn, cn, find(C)));
    if (!cn) { const p = has(P); out.push(yn(q.sig, p, find(P))); if (!p) out.push(yn(q.inv, s.hasI, find(I))); return out; }
    const n = s.n, o = [...new Set([2, 3, 4, 5, 6, n])].sort((a, b) => a - b), main = find(C); out.push({ q: q.n[0], o: o.map(String), a: o.indexOf(n), why: q.n[1], row: main });
    const D = s.fam === 'D'; out.push(yn([q.d[0](n), q.d[1]], D, find((r, i) => C(r) && i !== main && r.n === 2)));
    const h = find(r => P(r) && (r.sfx === 'h' || r.sfx === '(xy)')); out.push(yn(q.sh, h >= 0, h));
    if (h < 0) { const v = find(P); out.push(yn([q.sv[0](n, pl), q.sv[1]], v >= 0, v)); if (v < 0 && !D) out.push(yn([q.s2n[0](low(2 * n)), q.s2n[1](360 / n / 2)], g[0] === 'S', find(r => r.t === 'S'))); }
    return out;
  }
  function flow() {
    const st = steps(), done = st.slice(0, S.step), c = st[S.step], score = `<p class="muted">${t.clean(S.solved.length)}</p>`;
    const hist = done.length ? `<ol class="done">${done.map(x => `<li><span>${x.q}</span><b>${x.o[x.a]}</b></li>`).join('')}</ol>` : '';
    if (!c) return `<h2>${t.pg}</h2><p class="huge">${grp(s.group)}</p><p class="${S.wrong ? '' : 'good'}">${S.wrong ? t.withErr(S.wrong, pl) : t.noErr}</p><div class="row"><button class="go" id="rnd">${t.rndN}</button><button id="again">${t.again}</button></div><p><a href="#prvky">${t.seeEl}</a></p>${hist}${score}`;
    return `<h2>${t.find}</h2><p class="muted">${t.stepN(S.step + 1)}</p><p class="q">${c.q}</p><div class="row">${c.o.map((x, i) => `<button data-ans="${i}">${x}</button>`).join('')}</div>${S.msg ? `<p class="bad" role="alert">${t.wrong}${c.why}</p>${c.row >= 0 ? `<button id="hint">${t.show}</button>` : ''}` : ''}${hist}<div class="row"><button id="rnd">${t.rndM}</button></div>${score}`;
  }

  /* ---------- charaktery a vibrácie ---------- */
  const num = x => { const r = Math.round(x); if (Math.abs(x - r) < 1e-6) return String(r).replace('-', '−'); return x.toFixed(3).replace('.', ',').replace('-', '−'); };
  const sum = l => l.map(x => (x.m > 1 ? x.m : '') + irrep(x.n)).join(' + ');
  function vibr() {
    const v = Sym.vibrations(s), hd = `<h2>${t.vib}</h2>`; if (!v) return hd + `<p>${t.noTab(grp(s.group))}</p>`;
    const cnt = f => v.list.filter(f).reduce((a, x) => a + x.m, 0);
    return hd + `<p>${s.linear ? '3N − 5' : '3N − 6'} = <b>${v.total}</b> ${t.nm(v.total, pl)} ${t.forN} = ${v.N}</p><p class="q">Γ<sub>vib</sub> = ${sum(v.list)}</p>
    <ul class="modes">${v.list.map(x => `<li><b>${x.m > 1 ? x.m : ''}${irrep(x.n)}</b><span class="muted">${t.deg(x.d)}</span><span>${x.ir ? `<span class="tag ir">${t.ir}</span>` : ''}${x.ra ? `<span class="tag">${t.ra}</span>` : ''}${x.ir || x.ra ? '' : `<span class="muted">${t.silent}</span>`}</span></li>`).join('')}</ul>
    <p>${t.act(cnt(x => x.ir), cnt(x => x.ra))}${s.hasI ? t.excl : ''}</p>` + table(v);
  }
  function table(v) {
    const T0 = Sym.TABLES[s.group], hd = `<h2>${t.ct} ${grp(s.group)}</h2>`; if (!T0) return s.linear ? hd + `<p>${t.ctInf}</p>` : '';
    const hit = new Set(v.list.map(x => x.n)), tr = (n, a) => `<tr><td>${n}</td>${a.map(x => `<td>${num(x)}</td>`).join('')}<td></td><td></td></tr>`;
    const h = T0.cols.reduce((a, c) => a + c.c, 0), pair = T0.irr.some(r => T0.cols.reduce((a, c, i) => a + c.c * r.ch[i] ** 2, 0) > 1.5 * h);
    return hd + `<div class="scroll" tabindex="0" role="region" aria-label="${t.ct}"><table><thead><tr><th>${grp(s.group)}</th>${T0.cols.map(c => `<th>${c.c > 1 ? c.c + ' ' : ''}${col(c.l)}</th>`).join('')}<th class="f">${t.lin}</th><th class="f">${t.quad}</th></tr></thead>
    <tbody>${T0.irr.map(r => `<tr class="${hit.has(r.n) ? 'hit' : ''}"><td>${irrep(r.n)}</td>${r.ch.map(x => `<td>${num(x)}</td>`).join('')}<td class="f">${r.a.replace(/R([xyz])/g, 'R<sub>$1</sub>')}</td><td class="f">${r.b}</td></tr>`).join('')}</tbody>
    <tfoot>${tr(t.unm, v.fixed)}${tr('χ(x, y, z)', v.xyz)}${tr('Γ<sub>3N</sub>', v.all)}${tr('Γ<sub>vib</sub>', v.vib)}</tfoot></table></div>
    <p class="muted">${t.hit}${pair ? t.pairE : ''}${s.group === 'C2v' ? t.c2v : s.group === 'D2h' ? t.d2h : t.zMain}</p>`;
  }

  /* ---------- Lewisov vzorec ---------- */
  const lwOpt = () => ({ k: W.k, octet: W.oct, dots: W.dots, label: `${t.lw}: ${name(m)}` });
  function lewis() {
    const l = m.l, d = Lewis.draw(l, lwOpt()), st = d.s, c = Lewis.count(l), can = Lewis.canOctet(l), sb = st.o.length + st.h.reduce((a, b) => a + b, 0), bp = st.o.reduce((a, b) => a + b, 0) + st.h.reduce((a, b) => a + b, 0), lp = st.f.reduce((a, x) => a + Math.floor(x / 2), 0);
    const seg = (k, v, a, b) => `<span class="seg" role="group"><button data-w="${k}" data-v="" aria-pressed="${!v}">${a}</button><button data-w="${k}" data-v="1" aria-pressed="${!!v}">${b}</button></span>`;
    const odd = {}; l.e.forEach((e, i) => { const n = st.over[i], full = e === 'H' ? 2 : 8; if (n !== full) odd[e + n] = [e, n, n < full]; });
    const sg = (x, y) => `AX<sub>${x}</sub>${y ? 'E' + (y > 1 ? `<sub>${Math.ceil(y)}</sub>` : '') : ''}`;
    $('lw').innerHTML = d.svg.replace('<svg ', `<svg style="width:min(100cqw,100cqh*${(d.w / d.h).toFixed(3)},${(d.w * 2.3).toFixed(0)}px)" `);
    $('lwt').innerHTML = `${l.r.length ? `<span class="row step" role="group" aria-label="${t.res}"><button data-res="-1" aria-label="${t.prevE}">‹</button><span>${W.k + 1} ${t.of} ${l.r.length + 1}</span><button data-res="1" aria-label="${t.nextE}">›</button></span>` : ''}<button id="big">${t.big}</button>`;
    return `<h2>${t.lw}</h2><div class="opt">${lp ? `<div><span>${t.lp}</span>${seg('dots', W.dots, t.line, t.dots)}</div>` : ''}
    ${can ? `<div><span>${t.octL}</span>${seg('oct', W.oct, t.ext, t.oct)}</div>` : ''}</div>
    ${l.r.length ? `<p class="muted">${t.resN(l.r.length + 1)} ${t.resT}</p>` : ''}${l.h && l.e.includes('C') ? `<p class="muted">${t.hc}</p>` : ''}
    <h3>${t.ve}</h3>
    <p>${c.val.map(([e, n, v]) => `${n > 1 ? n + ' · ' : ''}${v}\u00a0(${e})`).join(' + ')}${l.q ? ` ${l.q < 0 ? '+' : '−'} ${Math.abs(l.q)}\u00a0(${t.charge})` : ''} = <b>${c.total}</b></p>
    <p>${t.pairs(bp, lp, pl)} ${t.sp(sb, bp - sb)}${c.rad ? '. ' + t.rad(c.rad, pl) : ''}.</p>
    ${Object.values(odd).filter(x => !(c.rad && x[1] === 7)).map(([e, n, less]) => `<p>${(less ? t.oLess : t.oMore)(e, n)}</p>`).join('')}${m.ln ? `<p>${t.o2}</p>` : ''}
    ${st.c.some(x => x) ? `<p class="muted">${t.fc}</p>` : ''}
    ${l.v.length ? `<h3>${t.vs}</h3><table class="txt"><thead><tr><th>${t.at}</th><th>${t.type}</th><th>${t.shape}</th></tr></thead><tbody>${l.v.map(([e, X, E, fl, n]) => `<tr><td>${n > 1 ? n + ' × ' : ''}${e}</td><td>${sg(X, E)}</td><td>${fl ? t.planN : t.shapes[X + ',' + (X === 2 && E % 1 ? 1 : E)]}</td></tr>`).join('')}</tbody></table>` : ''}`;
  }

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
    <details><summary>${t.r1}</summary><div>${tbl(t.r1h, t.r1r, y => String(y).replace(/-[a-zá-ž]+/g, '<span class="nw">$&</span>'))}</div></details><details><summary>${t.r2}</summary><div><p>${t.r2t}</p></div></details><details><summary>${t.r3}</summary><div><p>${t.r3t}</p></div></details>
    <details><summary>${t.r4}</summary><div>${tbl(t.r4h, t.r4r, y => chem(y))}</div></details><details><summary>${t.r5}</summary><div><p>${t.r5t}</p></div></details>`;
  function names() {
    const x = m[L], o = m[L === 'sk' ? 'cs' : 'sk'], rules = rulesH();
    if (!x) return `<h2>${t.nm0}</h2><p>${t.nameOwn}</p>${rules}`;
    const sys = x[2] ? x[1] : x[0], tri = x[2] ? x[0] : x[1];
    return `<h2>${nm(x[0])}</h2><dl><dt>${t.sys}</dt><dd>${nm(sys)}</dd>${tri ? `<dt>${x[2] ? t.trivM : t.triv}</dt><dd>${nm(tri)}</dd>` : ''}<dt>${t.other}</dt><dd lang="${L === 'sk' ? 'cs' : 'sk'}">${nm(o[0])}${o[1] ? `, ${nm(o[1])}` : ''}</dd><dt>${t.formula}</dt><dd>${chem(m.f)}</dd><dt>${t.cls}</dt><dd>${t.cat[m.c]}</dd></dl>${derive()}${rules}`;
  }

  /* ---------- soli a tuhé látky ---------- */
  function saltCard() {
    const x = salt, o = L === 'sk' ? 'cs' : 'sk', v = x[L], T1 = t.sol, form = ['ox', 'su', 'ni', 'ka', 'po', 'mx'].includes(x.c.slice(2)), mono = /^([A-Z][a-z]?)\^(\d*)([+-])$/;
    const z = (x.z || []).map(i => { const k = mono.exec(i); return form && k ? `${k[1]} ${sgn((+k[2] || 1) * (k[3] === '-' ? -1 : 1))}` : chem(i); }), ox = form && (x.z || []).every(i => mono.test(i));
    const row = (a, b) => b ? `<dt>${a}</dt><dd>${b}</dd>` : '', st = STY[x.st], w = /·(\d*)H2O$/.exec(x.f), hyd = w && /^\S*hydr[aá]t\S*/.exec(v[0]);
    return `<h2>${nm(v[0])}</h2><dl>${row(t.triv, nm(v[1]))}${row(T1.triv, nm(v[2]))}<dt>${t.other}</dt><dd lang="${o}">${nm(x[o][0])}${x[o][1] ? `, ${nm(x[o][1])}` : ''}${x[o][2] && x[o][2] !== v[2] ? ` (${nm(x[o][2])})` : ''}</dd>${row(t.formula, chem(x.f))}${row(t.cls, T1.cat[x.c.slice(2)])}${row(ox ? T1.oxn : T1.ions, z.join(', '))}</dl>
    ${hyd ? `<p>${T1.wat(hyd[0], w[1] || 1)}</p>` : ''}
    <p>${x.n ? T1.aq : x.mk ? T1.mk(chem(x.mk)) : T1.info}</p>
    ${x.i ? `<h3>${T1.parts}</h3><div class="row">${x.i.map(i => list.find(y => y.id === i)).map(y => `<a class="btn" href="${hash('nazvy', y.id)}"><span>${chem(y.f)} ${nm(name(y))}</span></a>`).join('')}</div>` : ''}
    ${st ? `<details><summary>${T1.cr}</summary><div><dl>${[st[li], st[2 + li], st[4], grp(st[5])].map((y, i) => row(T1.crh[i], y.replace(/(\d)\u0304/g, '<span class="bar">$1</span>'))).join('')}</dl></div></details>` : ''}${rulesH()}`;
  }

  /* ---------- vykreslenie ---------- */
  function render() {
    const k = sec(); $('tabs').querySelectorAll('a').forEach(a => { const o = a.dataset.go, x = salt || m; a.href = url(o === k ? S.tab : SECS[o].tabs[0], o === k || SECS[o].has(x) ? x.id : def(o)); a.dataset.go === k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    S.finished = S.tab === 'urcenie' && S.step >= steps().length; head(); $('main').classList.toggle('wide', S.tab === 'vibracie'); $('main').dataset.tab = S.tab;
    $('side').innerHTML = salt ? saltCard() : (k === 'sym' ? `<div class="sub" role="navigation" aria-label="${t.subL}">${SECS.sym.tabs.map(x => `<a href="#${x}"${x === S.tab ? ' aria-current="page"' : ''}>${t.sub[x]}</a>`).join('')}</div>` : '') + (s.ok || k !== 'sym' ? '' : `<p class="bad">${t.bad}</p>`) + { prvky: elements, lewis, nazvy: names, urcenie: flow, vibracie: vibr }[S.tab](); paint();
  }
  function texts() {
    t = T[L]; li = L === 'sk' ? 0 : 1; document.documentElement.lang = L; $('homel').href = DIR + (L === 'sk' ? '../' : '../cs/'); document.title = `${t.secT[sec()]} | ChemSymmetry`; $('homel').title = L === 'sk' ? 'Úvodná stránka' : 'Úvodní stránka';
    const tx = { about: t.about, own: t.own, lclose: t.close, zclose: t.close, abclose: t.close, zt: t.lw, abh: t.ab, dt: t.ownT, dp: t.ownP, ln: t.name, lx: t.coords, lt: t.tol, iok: t.calc, ino: t.close }; for (const k in tx) $(k).textContent = tx[k];
    for (const k of ['nums', 'axes', 'home']) { $(k).querySelector('.l').textContent = $(k).title = t[k]; $(k).setAttribute('aria-label', t[k]); }
    const al = { tabs: t.parts, lwv: t.lwvL, q: t.searchL, fc: t.kindL, fg: t.groupL, prev: t.prev, next: t.next, zin: t.zin, zout: t.zout, c: t.canvas, stage: t.stage, list: t.mols, lang: t.lang, zoom: t.lw, ab: t.ab }; for (const k in al) $(k).setAttribute('aria-label', al[k]);
    $('q').placeholder = sec() === 'sym' ? t.search : t.searchN; $('lwv').querySelectorAll('button').forEach((b, i) => { b.textContent = t.lwv[i]; }); [...$('itol').options].forEach((o, i) => { o.textContent = t.tols[i]; });
    $('tabs').innerHTML = SK.map(k => `<a href="${DIR + SECS[k].dir}/" data-go="${k}"${k === sec() ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg><span class="l">${t.sec[k][0]}</span><span class="s">${t.sec[k][1]}</span></a>`).join('');
    $('lang').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L)); const w = $('wait').dataset.k; $('wait').textContent = w ? t[w] : t.load;
    $('foot').innerHTML = list.length ? `<span>${t.foot[sec()](pool().filter(x => !x.tol).length)}</span><button class="link" id="about2">${t.ab}</button>` : ''; if (list.length) { filters(); drawList(); }
    $('abbody').innerHTML = t.abT.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('') + `<h3>${t.srcs}</h3><ul>${SOURCES.map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul><p>${t.more} <a href="${MORE[1]}" target="_blank" rel="noopener">${esc(MORE[0])}</a>.</p>`;
  }

  /* ---------- ovládanie ---------- */
  const def = k => { const id = S.by[k]; return pool(k).some(x => x.id === id) ? id : 'voda'; };
  const into = (tab, id) => { const k = secOf(tab), was = sec(); S.tab = tab; if (k !== was) { F.c = ''; if (k !== 'sym') F.g = ''; texts(); } load(id); }; // prechod do inej časti
  const keep = k => SECS[k].has(salt || m) ? cur() : def(k); // tá istá látka, ak do časti patrí
  const go = k => { save(); const tab = SECS[k].tabs[0], id = keep(k); visit('pushState', url(tab, id)); into(tab, id); };
  const route = () => { if (!m) return; const { tab: h, id } = fromUrl(); if (!h) return; if (secOf(h) !== sec()) into(h, id || keep(secOf(h))); else if (id && id !== cur()) { S.tab = h; load(id); } else if (h !== S.tab) { S.tab = h; S.row = -1; restart(); View.reset(); home(); render(); note(); toTop(); } save(); };
  addEventListener('hashchange', route); addEventListener('popstate', route);
  document.addEventListener('click', e => { const a = e.target.closest('a[data-go]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return; e.preventDefault(); if (a.dataset.go !== sec()) go(a.dataset.go); });
  const random = () => { const o = pool('sym').filter(x => x.id !== S.mol), l = o.filter(x => !S.solved.includes(x.id)), p = l.length ? l : o; load(p[Math.floor(Math.random() * p.length)].id); };
  const focusOn = q => { const x = $('side').querySelector(q); x && x.focus({ preventScroll: true }); };
  const see = q => { const x = $('side').querySelector(q); x && x.scrollIntoView({ block: 'nearest' }); return x; };
  $('side').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.row) { const i = +d.row; S.row = S.row === i ? -1 : i; S.el = 0; S.one = false; if (S.row >= 0) S.vis = new Set([i]); render(); focusOn(`[data-row="${i}"]`); see('.el.on'); }
    else if (d.step) { const n = s.rows[S.row].els.length; S.el = (S.el + +d.step + n) % n; S.vis.add(S.row); render(); focusOn(`[data-step="${d.step}"]`); }
    else if (d.one !== undefined) { S.one = !!d.one; S.vis.add(S.row); render(); focusOn(`[data-one="${d.one}"]`); }
    else if (d.op) play(s.rows[S.row].els[S.el].ops[+d.op]);
    else if (d.look) { const r = s.rows[S.row]; View.look(r.els[S.el].axis, r.t === 's'); }
    else if (d.w) { W[d.w] = !!d.v; if (d.w === 'dots') store('dots', W.dots); render(); focusOn(`[data-w="${d.w}"][data-v="${d.v}"]`); }
    else if (d.ans) {
      if (+d.ans === steps()[S.step].a) { S.step++; S.msg = ''; if (S.step >= steps().length && !S.wrong && !S.solved.includes(S.mol)) { S.solved.push(S.mol); store('solved', S.solved); } }
      else { S.wrong++; S.msg = 'x'; }
      render(); focusOn('button'); see('.bad') || see('.q');
    }
    else if (b.id === 'all') { S.vis = new Set(S.vis.size === s.rows.length ? [] : allRows()); S.one = false; render(); focusOn('#all'); }
    else if (b.id === 'back') { View.back(); home(); b.disabled = true; say(t.back0); }
    else if (b.id === 'hint') { const r = s.rows[steps()[S.step].row]; View.show([{ ...r.els[0], name: elName(r) }]); }
    else if (b.id === 'rnd') random();
    else if (b.id === 'again') { restart(); render(); }
  });
  $('lwt').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.res) { const n = m.l.r.length + 1; W.k = (W.k + +b.dataset.res + n) % n; render(); $('lwt').querySelector(`[data-res="${b.dataset.res}"]`).focus({ preventScroll: true }); }
    else { const d = Lewis.draw(m.l, lwOpt()); $('zbody').innerHTML = d.svg.replace('<svg ', `<svg style="width:${Math.round(d.w * 2.6)}px" `); $('zoom').showModal(); }
  });
  $('lwv').onclick = e => { const b = e.target.closest('button'); if (b) { W.d3 = !!b.dataset.d3; head(); note(); } };
  $('side').addEventListener('change', e => { const i = e.target.dataset.vis; if (i === undefined) return; S.vis.has(+i) ? S.vis.delete(+i) : S.vis.add(+i); render(); focusOn(`[data-vis="${i}"]`); });
  const hop = d => { const l = H.length ? H : pool(), id = cur(), i = l.findIndex(x => x.id === id); load(l[i < 0 ? 0 : (i + d + l.length) % l.length].id); };
  $('items').addEventListener('scroll', e => { const x = e.target; if (drawn < H.length && x.scrollTop + x.clientHeight > x.scrollHeight - 900) more(); });
  $('prev').onclick = () => hop(-1); $('next').onclick = () => hop(1); $('open').onclick = () => openList(true); $('lclose').onclick = () => openList(false);
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('list').classList.contains('open')) openList(false); });
  $('q').oninput = e => { F.q = e.target.value; drawList(); $('items').scrollTop = 0; }; $('fc').onchange = e => { F.c = e.target.value; drawList(); $('items').scrollTop = 0; }; $('fg').onchange = e => { F.g = e.target.value; drawList(); $('items').scrollTop = 0; };
  $('items').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'fclr') { F.q = F.c = F.g = $('q').value = $('fc').value = $('fg').value = ''; drawList(); $('q').focus(); return; } if (b.dataset.go) { const k = b.dataset.go, f = hits(k).find(x => !SECS[sec()].has(x)); save(); visit('pushState', url(SECS[k].tabs[0], f.id)); into(SECS[k].tabs[0], f.id); return; } load(b.dataset.id); if ($('list').classList.contains('open')) openList(false); };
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
    store('own', { id: 'vlastna', f: '', name: o.name, atoms, tol: o.tol }); S.solved = S.solved.filter(x => x !== 'vlastna'); texts(); $('dlg').close(); if ($('list').classList.contains('open')) openList(false); load('vlastna');
  });

  /* ---------- štart ---------- */
  const redraw = () => { View.retheme && View.retheme(); if (m) paint(); };
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
  const FI = ['iname', 'ixyz', 'itol'], hot = window.claude && window.claude.hot; let kept = null;
  const start = async d => {
    d = d || kept; texts(); $('wait').hidden = false;
    let data, so; try { const get = async f => { const r = await fetch(DIR + f, { cache: 'no-cache' }); if (!r.ok) throw 0; return r.json(); }; [data, so] = await Promise.all([get('molecules.json'), get('soli.json')]); } catch (e) { kept = d; $('wait').innerHTML = `${t.loadE}<br><button id="retry">${t.retry}</button>`; $('retry').onclick = () => start(d); return; }
    so.s.forEach(x => { x.c = 's-' + x.c; }); data.forEach(index); so.s.forEach(index); list = data; salts = so.s; STY = so.st; pools = {}; if (!$('wait').dataset.k) $('wait').hidden = true;
    const own = store('own'); if (own && Array.isArray(own.atoms)) try { addOwn({ ...ownRec(own.name, own.atoms), tol: own.tol || .1 }); } catch (e) { /* uložená molekula sa nedá použiť */ }
    if (d) { if (d.lang) L = d.lang; if (d.mol) { S.mol = d.sol || d.mol; } if (TABS.includes(d.tab)) S.tab = d.tab; if (d.F) Object.assign(F, d.F); }
    const h = fromUrl(); if (h.tab) S.tab = h.tab; let id = h.id || (d && d.mol && SECS[sec()].has(all().find(x => x.id === S.mol) || {}) ? S.mol : def(sec())), wide = false;
    const ask = !d && !h.id && new URLSearchParams(location.search).get('hladaj'); if (ask) { // hľadanie z webu: najlepšia zhoda, ak do tejto časti nepatrí, otvorí sa tam, kde je; na telefóne aj zoznam
      F.q = ask; const q = norm(ask.trim()), qf = q.replace(/[\s()[\]·.^]/g, ''), exact = x => x.sf === qf || x.s.includes(q); let f = hits(); const w = hits('nam');
      if (w[0] && (!f.length || exact(w[0]) && !exact(f[0]))) { S.tab = SECS[bestSec(w[0])].tabs[0]; f = hits(); }
      if (f[0]) id = f[0].id; wide = !(f.length === 1 || f[0] && exact(f[0]));
    }
    $('q').value = F.q; texts(); load(id); if (wide && getComputedStyle($('open')).display !== 'none') openList(true);
    if (d && d.W) { Object.assign(W, d.W); S.step = d.step || 0; S.wrong = d.wrong || 0; render(); }
    if (d && d.f) { FI.forEach((k, i) => { $(k).value = d.f[i]; }); if (d.open) $('dlg').showModal(); }
  };
  if (hot && hot.snapshot) hot.snapshot(() => ({ lang: L, mol: S.mol, sol: salt && salt.id, tab: S.tab, step: S.step, wrong: S.wrong, W: { ...W }, F: { ...F }, open: $('dlg').open, f: FI.map(k => $(k).value) }));
  texts(); if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);
}
