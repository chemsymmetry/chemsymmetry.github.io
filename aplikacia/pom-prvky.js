// Trénovanie prvkov: umiestňovanie do prázdnej periodickej tabuľky, výber z možností a písanie
{
  // odtiene druhov prvkov, rovnaké ako v prvky.js
  const TINT = { alk: '#a34a45', alk2: '#9a6130', d: '#45638d', pm: '#4a7361', semi: '#7f7435', non: '#207b80', hal: '#45824a', ng: '#7457a3', lan: '#76506f', act: '#8d4560', unk: '#3d3d3d' };
  const La = x => x.z > 56 && x.z < 72, Ac = x => x.z > 88 && x.z < 104, fb = x => La(x) || Ac(x), col = x => La(x) ? x.z - 54 : Ac(x) ? x.z - 86 : x.g, row = x => La(x) ? 9 : Ac(x) ? 10 : x.p;
  const SETS = { p3: x => x.p < 4, p4: x => x.p < 5, hl: x => !fb(x) && (x.g < 3 || x.g > 12), d: x => !fb(x) && x.g > 2 && x.g < 13, p6: x => x.p < 7 && !fb(x), f: fb, all: () => true };
  const TX = {
    sk: { n: 'Trénovanie prvkov', s: 'Prázdna periodická tabuľka, čas a skóre', d: 'Umiestňovanie prvkov do prázdnej periodickej tabuľky, výber z možností a písanie názvov a značiek.',
      mode: 'Spôsob', m: { tab: 'Umiestniť', pick: 'Vybrať', type: 'Napísať' }, set: 'Ktoré prvky', ask: 'Zadanie', a1: { sn: 'Značka a názov', s: 'Iba značka', n: 'Iba názov' }, a2: { s: 'Názov podľa značky', n: 'Značka podľa názvu', p: 'Názov podľa miesta' }, num: 'Protónové čísla',
      sets: { p3: '1. až 3. perióda', p4: '1. až 4. perióda', hl: 'Skupiny 1, 2 a 13 až 18', d: 'Skupiny 3 až 12', p6: '1. až 6. perióda bez lantanoidov', f: 'Lantanoidy a aktinoidy', all: 'Celá tabuľka' },
      ok: 'Správne', bad: 'Chyby', left: 'Zostáva', time: 'Čas', re: 'Začať odznova', skip: 'Preskočiť', next: 'Ďalej', go: 'Skontrolovať', grid: 'Periodická tabuľka',
      h1: 'Kliknite na miesto, kam prvok patrí.', h2: 'Položte prst na tabuľku, posuňte ho na správne miesto a pustite.', q: 'Ktorý prvok je na označenom mieste?', in1: 'Názov prvku', in2: 'Značka prvku',
      yes: (s, n) => `Správne, ${s} je ${n}.`, here: (s, n) => `Na tomto mieste je ${n} (${s}).`, see: 'Správne miesto je označené.', is: (s, n) => `Správne je ${n} (${s}).`, up: 'Prvé písmeno značky je veľké, druhé malé.',
      per: n => `${n}. perióda`, grp: n => `${n}. skupina`, fr: a => a ? 'lantanoidy' : 'aktinoidy', first: (a, b) => `${a} z ${b} na prvý pokus`, best: 'Najlepší výsledok', nb: 'Toto je váš najlepší výsledok.', again: 'Znova', only: n => `Iba chyby (${n})`, rep: 'Zopakujte si' },
    cs: { n: 'Trénování prvků', s: 'Prázdná periodická tabulka, čas a skóre', d: 'Umisťování prvků do prázdné periodické tabulky, výběr z možností a psaní názvů a značek.',
      mode: 'Způsob', m: { tab: 'Umístit', pick: 'Vybrat', type: 'Napsat' }, set: 'Které prvky', ask: 'Zadání', a1: { sn: 'Značka a název', s: 'Jen značka', n: 'Jen název' }, a2: { s: 'Název podle značky', n: 'Značka podle názvu', p: 'Název podle místa' }, num: 'Protonová čísla',
      sets: { p3: '1. až 3. perioda', p4: '1. až 4. perioda', hl: 'Skupiny 1, 2 a 13 až 18', d: 'Skupiny 3 až 12', p6: '1. až 6. perioda bez lanthanoidů', f: 'Lanthanoidy a aktinoidy', all: 'Celá tabulka' },
      ok: 'Správně', bad: 'Chyby', left: 'Zbývá', time: 'Čas', re: 'Začít znovu', skip: 'Přeskočit', next: 'Dále', go: 'Zkontrolovat', grid: 'Periodická tabulka',
      h1: 'Klikněte na místo, kam prvek patří.', h2: 'Položte prst na tabulku, posuňte ho na správné místo a pusťte.', q: 'Který prvek je na označeném místě?', in1: 'Název prvku', in2: 'Značka prvku',
      yes: (s, n) => `Správně, ${s} je ${n}.`, here: (s, n) => `Na tomto místě je ${n} (${s}).`, see: 'Správné místo je označené.', is: (s, n) => `Správně je ${n} (${s}).`, up: 'První písmeno značky je velké, druhé malé.',
      per: n => `${n}. perioda`, grp: n => `${n}. skupina`, fr: a => a ? 'lanthanoidy' : 'aktinoidy', first: (a, b) => `${a} z ${b} na první pokus`, best: 'Nejlepší výsledek', nb: 'Toto je váš nejlepší výsledek.', again: 'Znovu', only: n => `Jen chyby (${n})`, rep: 'Zopakujte si' }
  };
  const S = { mode: 'tab', set: 'p4', ask: 'sn', ask2: 's', num: true }, ALT = { W: ['wolfram', 'volfram'] }, plain = s => s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, clock = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  let G = null; // rozohratá hra zostáva pri zmene jazyka
  POM.add({
    id: 'prvky', n: { sk: TX.sk.n, cs: TX.cs.n }, d: { sk: TX.sk.d, cs: TX.cs.d }, s: { sk: TX.sk.s, cs: TX.cs.s },
    mount(el, L, arg, C) {
      const t = TX[L], E = C.E, by = z => E[z - 1], nm = x => x[L]; if (!G) Object.assign(S, C.store('prvkyS') || {}); if (!SETS[S.set]) S.set = 'p4'; if (SETS[arg] && arg !== S.set) { S.set = arg; G = null; }
      const act = document.getElementById('act'), ask = () => S.mode === 'tab' ? S.ask : S.ask2;
      act.innerHTML = C.seg('m', Object.entries(t.m), S.mode, t.mode);
      el.innerHTML = `<div class="eq"><div class="set"></div><div class="pn"><div class="qb"><span class="n1"><i>✓</i><em>${t.ok}</em> <b></b></span><span class="n2"><i>✕</i><em>${t.bad}</em> <b></b></span><span class="n3"><em class="k">${t.left}</em> <b></b></span><time aria-label="${t.time}"></time><button class="sk">${t.skip}</button><button class="re" aria-label="${t.re}" title="${t.re}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v5h5M5.6 10a7.5 7.5 0 1 1-.9 5"/></svg></button></div><div class="qv"><div class="qg" role="group" aria-label="${t.grid}"><div class="qc" aria-live="polite"></div>${Array.from({ length: 18 }, (_, i) => `<span class="h" style="grid-area:2/${i + 2}">${i + 1}</span>`).join('')}${Array.from({ length: 7 }, (_, i) => `<span class="h v" style="grid-area:${i + 3}/1">${i + 1}</span>`).join('')}<span class="h r" style="grid-area:8/4">57–71</span><span class="h r" style="grid-area:9/4">89–103</span>${E.map(x => `<button class="q" data-z="${x.z}" style="grid-area:${row(x) + 2}/${col(x) + 1};--t:${TINT[x.c]}"><i>${x.z}</i><b></b></button>`).join('')}</div><div class="lp" hidden></div></div><div class="qr"></div></div></div>`;
      const $ = s => el.querySelector(s), grid = $('.qg'), card = $('.qc'), lp = $('.lp'), cells = {}; grid.querySelectorAll('.q').forEach(b => { cells[b.dataset.z] = b; });
      const small = () => Math.min(cells[1].offsetWidth, cells[1].offsetHeight) < 34, save = () => C.store('prvkyS', S), key = () => [S.mode, ask(), S.set, G.num ? 1 : 0].join('.');
      const tick = on => { const now = Date.now(); if (G.on) { G.t += now - G.on; G.on = 0; } if (on && !G.done) G.on = now; }, time = () => { $('time').textContent = clock(G.t + (G.on ? Date.now() - G.on : 0)); };
      function start(list) {
        const z = list || E.filter(SETS[S.set]).map(x => x.z); G = { all: z, q: mix(z.slice()), cur: 0, bad: new Set(), put: new Map(), err: 0, tr: 0, t: 0, on: 0, num: S.num, part: !!list, msg: '', done: false, a: null, n: 0 }; next(); draw();
      }
      function next() {
        G.cur = G.q.shift() || 0; G.tr = 0; G.a = null; if (!G.cur) return end();
        if (S.mode === 'pick') { const x = by(G.cur), P = mix(E.filter(y => y !== x && SETS[S.set](y))), like = P.filter(y => y.s[0] === x.s[0]).slice(0, 2), kin = P.filter(y => y.c === x.c && !like.includes(y)); G.o = mix([x, ...new Set([...like, ...kin, ...P])].slice(0, 4)).map(y => y.z); }
      }
      function end() {
        tick(false); G.done = true; G.msg = ''; if (G.part) return; const B = C.store('prvkyB') || {}, k = key(), o = B[k], a = G.all.length - G.bad.size; G.old = o; G.rec = !o || a > o[0] || a === o[0] && G.t < o[1]; if (G.rec) { B[k] = [a, G.t]; C.store('prvkyB', B); }
      }
      const place = x => fb(x) ? `${t.per(x.p)}, ${t.fr(La(x))}` : `${t.per(x.p)}, ${t.grp(x.g)}`;
      function draw() {
        const ok = [...G.put.values()].filter(Boolean).length; $('.n1 b').textContent = ok; $('.n2 b').textContent = G.err; $('.n3 b').textContent = G.all.length - G.put.size; time(); $('.sk').hidden = G.done || !G.q.length || !!G.a; grid.classList.toggle('nn', !S.num); grid.classList.toggle('up', S.mode !== 'tab');
        const inn = new Set(G.all), quiz = S.mode !== 'tab'; for (const x of E) { const b = cells[x.z], p = G.put.get(x.z), on = quiz && x.z === G.cur && !G.a; b.className = 'q' + (p !== undefined ? p ? ' y' : ' y n' : inn.has(x.z) ? on ? ' on' : '' : ' off') + (!quiz && x.z === G.cur && G.tr > 1 ? ' hint' : ''); b.lastChild.textContent = p !== undefined ? x.s : ''; b.disabled = quiz || G.done || !inn.has(x.z) || p !== undefined; b.setAttribute('aria-label', p !== undefined ? `${x.s} ${nm(x)}` : `${S.num ? x.z + ', ' : ''}${place(x)}`); }
        if (!quiz && !G.done && !grid.querySelector('.q[tabindex="0"]:not(:disabled)')) { const f = cells[G.all.find(z => !G.put.has(z))]; grid.querySelectorAll('.q').forEach(b => { b.tabIndex = -1; }); if (f) f.tabIndex = 0; }
        face();
      }
      function face() {
        const x = by(G.cur), m = `<p class="ms${G.no ? ' bad' : ''}">${G.msg}</p>`; card.className = 'qc' + (G.done ? ' end' : ''); $('.qr').innerHTML = '';
        if (G.done) {
          const a = G.all.length - G.bad.size, w = [...G.bad].sort((p, q) => p - q); card.innerHTML = `<h3>${t.first(a, G.all.length)}</h3><p>${t.time} ${clock(G.t)}. ${G.part ? '' : `<span class="muted">${G.rec ? t.nb : `${t.best}: ${G.old[0]}, ${clock(G.old[1])}`}</span>`}</p><div class="row"><button class="btn pri" data-again="1">${t.again}</button>${w.length ? `<button class="btn" data-only="1">${t.only(w.length)}</button>` : ''}</div>`;
          if (w.length) $('.qr').innerHTML = `<h3>${t.rep}</h3><ul>${w.map(by).map(y => `<li><a href="${C.DIR}periodicka-tabulka/#${y.s}"><b>${y.s}</b> ${nm(y)}<small>${place(y)}</small></a></li>`).join('')}</ul>`; return;
        }
        if (S.mode === 'tab') { card.innerHTML = `<div class="el${S.ask === 'n' ? ' w' : ''}">${S.ask !== 'n' ? `<b>${x.s}</b>` : ''}${S.ask !== 's' ? `<span>${nm(x)}</span>` : ''}</div>${G.n ? m : `<p class="ms">${small() && matchMedia('(pointer:coarse)').matches ? t.h2 : t.h1}</p>`}`; return; }
        const k = S.ask2, big = `<p class="bg${k === 's' ? '' : ' w'}">${k === 's' ? x.s : k === 'n' ? nm(x) : t.q}</p>`, lab = y => k === 'n' ? y.s : nm(y), nx = G.a && !G.a.ok ? `<button class="btn pri" data-next="1">${t.next}</button>` : '';
        if (S.mode === 'pick') card.innerHTML = `${big}<div class="op">${G.o.map(z => `<button data-o="${z}"${G.a ? ' disabled' : ''} class="${G.a ? z === G.cur ? 'yes' : z === G.a.z ? 'nope' : '' : ''}">${lab(by(z))}</button>`).join('')}</div><div class="fx">${m}${nx}</div>`;
        else card.innerHTML = `${big}<form><input aria-label="${k === 'n' ? t.in2 : t.in1}" placeholder="${k === 'n' ? t.in2 : t.in1}" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="${k === 'n' ? 'words' : 'none'}"${k === 'n' ? ' maxlength="3"' : ''}${G.a ? ` disabled value="${G.a.v.replace(/[&"<]/g, c => `&#${c.charCodeAt(0)};`)}"` : ''}>${nx || `<button class="btn pri">${t.go}</button>`}</form>${m}`;
        const f = card.querySelector('[data-next]') || card.querySelector('input'); if (f && (G.n || f.dataset.next) && el.contains(document.activeElement) | G.foc) f.focus({ preventScroll: true }); G.foc = 0;
      }
      let fl = 0, wait = 0;
      function hit(z) {
        const b = cells[z]; if (!b || b.disabled || G.done || S.mode !== 'tab') return; if (!G.on) tick(true); G.n++; const x = by(z);
        if (z === G.cur) { G.put.set(z, !G.bad.has(z)); G.no = 0; G.msg = t.yes(x.s, nm(x)); const foc = document.activeElement === b; next(); draw(); if (foc && !G.done) { b.disabled = false; const o = near(z); b.disabled = true; if (o) { roll(o); o.focus(); } } return; }
        G.err++; G.tr++; G.bad.add(G.cur); G.no = 1; G.msg = t.here(x.s, nm(x)) + (G.tr > 1 ? ' ' + t.see : ''); draw(); b.classList.add('no'); b.lastChild.textContent = x.s; clearTimeout(fl); fl = setTimeout(draw, 1500);
      }
      function reply(ok, a) {
        if (!G.on) tick(true); G.n++; const x = by(G.cur); G.put.set(G.cur, ok); G.a = { ok, ...a }; G.no = !ok; G.msg = ok ? t.yes(x.s, nm(x)) : t.is(x.s, nm(x)); if (!ok) { G.err++; G.bad.add(G.cur); } G.foc = 1; draw(); if (ok) { clearTimeout(wait); wait = setTimeout(on, 750); }
      }
      const on = () => { clearTimeout(wait); if (!G.a) return; G.foc = 1; const m = G.msg, no = G.no; next(); if (!G.done && !no) G.msg = m; else G.msg = ''; G.no = 0; draw(); };
      // šípky: najbližšie voľné miesto v danom smere
      const near = (z, dx = 0, dy = 0) => { const a = by(z), r = row(a), c = col(a); let o = null, d = 1e9; for (const y of E) { const b = cells[y.z]; if (y === a || b.disabled) continue; const v = row(y) - r, h = col(y) - c; if (dx && (Math.sign(h) !== dx || Math.abs(v) > Math.abs(h)) || dy && (Math.sign(v) !== dy || Math.abs(h) > Math.abs(v) * 3)) continue; const k = dx ? Math.abs(h) + 20 * Math.abs(v) : dy ? Math.abs(v) + 3 * Math.abs(h) : Math.abs(v) + Math.abs(h); if (k < d) { d = k; o = b; } } return o; }, roll = o => { grid.querySelectorAll('[tabindex="0"]').forEach(b => { b.tabIndex = -1; }); o.tabIndex = 0; };
      grid.addEventListener('keydown', e => { const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], b = e.target.closest('.q'); if (!D || !b) return; e.preventDefault(); const o = near(+b.dataset.z, ...D); if (o) { roll(o); o.focus(); } });
      // malé bunky na dotykovej obrazovke: prst sa dá posunúť, nad ním je lupa a odpoveď platí až po pustení
      let touch = null, mute = 0; const at = e => { const b = document.elementFromPoint(e.clientX, e.clientY); return b && b.closest('.q') && grid.contains(b) ? b.closest('.q') : null; }, clear = () => { if (touch) touch.classList.remove('hv'); touch = null; lp.hidden = true; };
      const show = e => { const b = at(e); if (b !== touch) { clear(); if (b && !b.disabled) { touch = b; b.classList.add('hv'); } } if (!touch) return; const x = by(+touch.dataset.z), v = $('.qv').getBoundingClientRect(), r = touch.getBoundingClientRect(); lp.innerHTML = (S.num ? `<b>${x.z}</b>` : '') + `<span>${place(x).replace(', ', '<br>')}</span>`; lp.hidden = false; lp.style.left = Math.max(52, Math.min(v.width - 52, r.left + r.width / 2 - v.left)) + 'px'; lp.style.top = r.top - v.top - 12 + 'px'; };
      grid.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && small() && S.mode === 'tab' && !G.done && e.target.closest('.q')) { mute = 1; show(e); } });
      grid.addEventListener('pointermove', e => { if (mute === 1 && e.pointerType !== 'mouse') show(e); });
      grid.addEventListener('pointercancel', () => { mute = 0; clear(); });
      grid.addEventListener('pointerup', e => { if (mute !== 1 || e.pointerType === 'mouse') return; const b = touch; clear(); mute = Date.now(); if (b) hit(+b.dataset.z); });
      grid.addEventListener('click', e => { const b = e.target.closest('.q'); if (!b || mute === 1 || Date.now() - mute < 500 && e.detail) return; hit(+b.dataset.z); });
      card.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.o) reply(+b.dataset.o === G.cur, { z: +b.dataset.o }); else if (b.dataset.next) on(); else if (b.dataset.again) { G.foc = 1; start(G.part ? G.all : null); } else if (b.dataset.only) start([...G.bad]); });
      card.addEventListener('input', () => { if (!G.on) tick(true); });
      card.addEventListener('submit', e => {
        e.preventDefault(); if (G.a) return on(); const v = card.querySelector('input').value.trim(), x = by(G.cur); if (!v) return;
        if (S.ask2 === 'n') { if (v !== x.s && v.toLowerCase() === x.s.toLowerCase()) { card.querySelector('.ms').textContent = t.up; return; } return reply(v === x.s, { v }); }
        const p = plain(v); reply(p === plain(nm(x)) || (ALT[x.s] || []).includes(p), { v });
      });
      const opts = () => { const A = S.mode === 'tab' ? t.a1 : t.a2; $('.set').innerHTML = `<select aria-label="${t.set}">${Object.keys(SETS).map(k => `<option value="${k}"${k === S.set ? ' selected' : ''}>${t.sets[k]} (${E.filter(SETS[k]).length})</option>`).join('')}</select>${C.seg('a', Object.entries(A), ask(), t.ask)}<button class="btn nu" aria-pressed="${S.num}">${t.num}</button>`; };
      $('.set').addEventListener('change', e => { S.set = e.target.value; save(); C.go('prvky/' + S.set); start(); });
      $('.set').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) { if (b.dataset.a === ask()) return; S[S.mode === 'tab' ? 'ask' : 'ask2'] = b.dataset.a; save(); opts(); start(); } else { S.num = !S.num; if (S.num) G.num = true; save(); b.setAttribute('aria-pressed', S.num); draw(); } });
      act.onclick = e => { const m = e.target.dataset.m; if (!m || m === S.mode) return; S.mode = m; save(); act.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); opts(); start(); };
      $('.re').onclick = () => start(G.part ? G.all : null); $('.sk').onclick = () => { if (!G.q.length) return; G.q.push(G.cur); G.msg = ''; G.no = 0; next(); draw(); };
      const vis = () => { if (!G.t && !G.on) return; tick(!document.hidden); }, iv = setInterval(time, 250); document.addEventListener('visibilitychange', vis);
      opts(); if (!G) start(); else { G.msg = ''; if (G.a) next(); draw(); if (G.t && !G.done) tick(true); }
      return () => { clearInterval(iv); clearTimeout(fl); clearTimeout(wait); document.removeEventListener('visibilitychange', vis); tick(false); };
    }
  });
}
