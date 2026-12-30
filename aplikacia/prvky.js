{
  // Periodická tabuľka: plochá (HTML) aj v 3D (three.js), údaje v prvky.json, texty v prvky-i18n.js
  const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('chemsymmetry.' + k)); localStorage.setItem('chemsymmetry.' + k, JSON.stringify(v)); } catch (e) { return null; } };
  const DIR = new URL('.', document.currentScript.src).href, VER = document.currentScript.dataset.v || '', calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width:499px),(max-width:699px) and (orientation:portrait),(max-width:699px) and (min-height:500px)');
  const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹', ROM = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'], norm = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const up = n => String(n).replace(/\d/g, d => UP[d]), rom = n => n === 0 ? '0' : (n > 0 ? '+' : '−') + ROM[Math.abs(n)], num = (v, n) => { let s = n === undefined ? String(v) : v.toFixed(n); const [a, b] = s.replace('-', '−').split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, a.replace('−', '').length > 3 ? '\u00a0' : '') + (b ? ',' + b : ''); };
  const conf = s => s.split(' ').filter(Boolean).map(x => x.replace(/^(\d[spdf])(\d+)$/, (_, a, b) => `${a}<sup>${b}</sup>`)).join(' ');
  const nob = nc => nc ? `[${nc}]` : '';
  const chem = f => { const [a, q] = f.split('^'); return esc(a).replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>') + (q ? `<sup>${esc(q).replace('-', '−')}</sup>` : ''); };
  const nm = s => esc(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+(,[⁰¹²³⁴⁵⁶⁷⁸⁹]+)*/g, (x, _, i, a) => a[i - 1] === 'η' ? x : `<sup>${x.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => UP.indexOf(c))}</sup>`);
  // tlmené odtiene druhov prvkov; značka a legenda ich vždy pomenujú, farba nie je jediné rozlíšenie
  const TINT = { alk: '#a34a45', alk2: '#9a6130', d: '#45638d', pm: '#4a7361', semi: '#7f7435', non: '#207b80', hal: '#45824a', ng: '#7457a3', lan: '#76506f', act: '#8d4560', unk: '#3d3d3d' }, CATS = ['alk', 'alk2', 'd', 'pm', 'semi', 'non', 'hal', 'ng', 'lan', 'act', 'unk'];
  const KEYS = ['cat', 'en', 'rc', 'ie', 'ea', 'ze', 'ox', 'u', 'e0', 'mp', 'bp', 'd', 'rm', 'cr', 'y'], SLUG = { cat: 'skupiny', en: 'elektronegativita', rc: 'polomer', ie: 'ionizacna-energia', ea: 'elektronova-afinita', ze: 'efektivny-naboj', ox: 'oxidacne-cislo', u: 'nesparovane-elektrony', e0: 'potencial', mp: 'teplota-topenia', bp: 'teplota-varu', d: 'hustota', rm: 'kovovy-polomer', cr: 'vyskyt', y: 'rok-objavu' };
  const VAL = { en: x => x.en, rc: x => x.z < 104 ? x.rc : null, ie: x => x.ie[0], ea: x => x.ea, ze: x => x.ze, ox: x => x.om.length ? Math.max(...x.om, ...x.oo) : null, u: x => x.pr ? null : x.u, e0: x => x.e0 ? x.e0[0][1] : null, mp: x => x.mp, bp: x => x.bp, d: x => x.d == null ? null : x.st === 'g' ? x.d / 1000 : x.d, rm: x => x.rm, cr: x => x.cr, y: x => x.y };
  const DEC = { en: 2, ze: 2, e0: 2 };
  let E = [], by = {}, LINKS = {}, t, L = (/[?&]jazyk=(sk|cs)\b/.exec(location.search) || [])[1]; if (L) store('lang', L); else L = store('lang');
  if (L !== 'sk' && L !== 'cs') L = /^cs/i.test(navigator.language || '') ? 'cs' : 'sk';
  const S = { p: 'cat', el: null, side: 'tr', sc: null, d3: store('pt3d') }; // vlastnosť, prvok, panel, výber periódy alebo skupiny
  const name = x => x[L], P = (k = S.p) => t.P[k], short = k => t.P[k].s || t.P[k].n;
  const val = (x, k = S.p) => k === 'cat' ? null : VAL[k](x), has = v => v !== null && v !== undefined;
  const fmt = (v, k = S.p) => !has(v) ? '' : k === 'ox' ? rom(v) : k === 'cr' ? (v >= 1 ? num(+v.toPrecision(3)) : v >= .001 ? num(+v.toPrecision(2)) : num(+(v / 10 ** Math.floor(Math.log10(v))).toFixed(1)) + '·10⁻' + up(-Math.floor(Math.log10(v)))) : k === 'y' ? String(v) : k === 'd' ? (v < .01 ? num(+(v).toPrecision(2)) : num(v)) : k === 'ie' ? num(Math.round(v)) : k === 'ea' ? num(v, Math.abs(v) < 100 ? 1 : 0) : k === 'mp' || k === 'bp' ? num(Math.round(v)) : DEC[k] ? num(v, DEC[k]) : num(v);
  const unit = k => t.P[k].u ? '\u00a0' + t.P[k].u : '', full = (x, k = S.p) => { const v = val(x, k); return has(v) ? fmt(v, k) + unit(k) : k === 'ea' && x.ns ? t.ns : t.nov; };
  // mierka 0 až 1; výskyt logaritmicky
  const RNG = {}, range = k => RNG[k] || (RNG[k] = (() => { const v = E.map(x => val(x, k)).filter(has), f = k === 'cr' ? Math.log10 : a => a, a = f(Math.min(...v)), b = f(Math.max(...v)); return { a, b, f }; })()), frac = (x, k = S.p) => { const v = val(x, k); if (!has(v)) return null; const r = range(k); return (r.f(v) - r.a) / (r.b - r.a); };
  // farebná stupnica trendov: svetlosť rastie rovnomerne s hodnotou, preto je čitateľná aj pri farbosleposti; potenciál má stred v nule
  const RAMP = ['#2c3064', '#2f4a8f', '#2666a2', '#1a8ead', '#3ab0a4', '#70cf94', '#bde07b', '#f6f093'], DIV = ['#3faff3', '#3786c3', '#365e86', '#4a4a4a', '#8a542d', '#ca792a', '#f2af48'], RGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const along = (P, f) => { const u = Math.max(0, Math.min(1, f)) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(u)), a = RGB(P[i]), b = RGB(P[i + 1]); return a.map((v, j) => Math.round(v + (b[j] - v) * (u - i))); };
  const zeroAt = k => { const r = range(k); return -r.a / (r.b - r.a); }, isDiv = k => k === 'e0', tone = (f, k = S.p) => { if (!isDiv(k)) return along(RAMP, f); const z = zeroAt(k), m = Math.max(z, 1 - z); return along(DIV, .5 + (f - z) / m / 2); };
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const css = c => `rgb(${c})`, stops = (k = S.p) => Array.from({ length: 13 }, (_, i) => css(tone(i / 12, k)));
  const color = x => S.p === 'cat' ? TINT[x.c] : has(val(x)) ? css(tone(frac(x))) : '#1d1d1d', ink = x => S.p !== 'cat' && has(val(x)) && lum(tone(frac(x))) > .19 ? '#101010' : has(val(x)) || S.p === 'cat' ? '#fff' : '#9a9a9a';
  const col = x => x.z > 56 && x.z < 72 ? x.z - 54 : x.z > 88 && x.z < 104 ? x.z - 86 : x.g, row = x => x.z > 56 && x.z < 72 ? 9 : x.z > 88 && x.z < 104 ? 10 : x.p; // riadky 9 a 10 sú lantanoidy a aktinoidy
  const inSc = x => !S.sc ? true : S.sc[0] === 'g' ? x.g === S.sc[1] : S.sc[0] === 'p' ? x.p === S.sc[1] : x.c === S.sc[1];
  const scName = () => S.sc[0] === 'g' ? t.grp(S.sc[1]) : S.sc[0] === 'p' ? t.per(S.sc[1]) : t.cat[S.sc[1]];

  /* ---------- plochá tabuľka ---------- */
  function flat() {
    $('slot').append($('leg')); $('grid').innerHTML = Array.from({ length: 18 }, (_, i) => `<button class="hd" data-g="${i + 1}" style="grid-area:1/${i + 2}" aria-label="${t.grp(i + 1)}">${i + 1}</button>`).join('') + Array.from({ length: 7 }, (_, i) => `<button class="hd pr" data-p="${i + 1}" style="grid-area:${i + 2}/1" aria-label="${t.per(i + 1)}">${i + 1}</button>`).join('') +
      E.map(x => `<button class="e" data-z="${x.z}" tabindex="-1" style="grid-area:${row(x) + 1}/${col(x) + 1}"><i>${x.z}</i><b>${x.s}</b><small></small></button>`).join('') + `<span class="gap" style="grid-area:7/4">57–71</span><span class="gap" style="grid-area:8/4">89–103</span>`;
  }
  function paint() {
    const sel = S.el, cat = S.p === 'cat'; $('grid').querySelectorAll('.e').forEach(b => { const x = E[b.dataset.z - 1], v = val(x); b.style.background = color(x); b.style.color = ink(x); b.lastChild.textContent = cat ? (x.aw ? num(+x.aw, (x.aw.split('.')[1] || '').length) : `(${x.mn})`) : has(v) ? fmt(v) : S.p === 'ea' && x.ns ? '< 0' : ''; b.classList.toggle('off', !inSc(x)); b.setAttribute('aria-label', `${x.z} ${name(x)}, ${cat ? t.cat1[x.c] : full(x)}`); if (x === sel) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); b.tabIndex = x === (sel || E[0]) ? 0 : -1; });
    $('grid').querySelectorAll('.hd').forEach(b => b.setAttribute('aria-pressed', !!S.sc && (S.sc[0] === 'g' ? +b.dataset.g === S.sc[1] : +b.dataset.p === S.sc[1])));
    $('props').querySelectorAll('button').forEach(b => { const on = b.dataset.k === S.p; b.setAttribute('aria-pressed', on); if (on && $('props').scrollWidth > $('props').clientWidth) { const l = b.offsetLeft - $('props').offsetLeft; if (l < $('props').scrollLeft || l + b.offsetWidth > $('props').scrollLeft + $('props').clientWidth) $('props').scrollLeft = l - 40; } });
    legend(); T3.paint(); chart();
  }
  function legend() {
    if (S.p === 'cat') { $('leg').className = 'cats'; $('leg').innerHTML = CATS.map(c => `<button data-c="${c}" aria-pressed="${!!S.sc && S.sc[0] === 'c' && S.sc[1] === c}"><i style="background:${TINT[c]}"></i>${t.cat[c]}</button>`).join(''); return; }
    const r = range(S.p), p = P(), g = f => S.p === 'cr' ? 10 ** f : f;
    $('leg').className = 'scale'; $('leg').innerHTML = `<p><b>${p.n}</b>${p.u ? `, ${p.u}` : ''}</p><div class="ramp"><span>${fmt(g(r.a))}</span><i style="background:linear-gradient(90deg,${stops()})"></i><span>${fmt(g(r.b))}</span></div>${p.p ? `<p class="dir"><span>${t.inP} ${p.p}.</span> <span>${t.inG} ${p.g}.</span></p>` : ''}`;
  }

  /* ---------- graf vlastnosti podľa protónového čísla ---------- */
  const END = [2, 10, 18, 36, 54, 86, 118]; let CH = null;
  function chart() {
    const box = $('chart'), w = box.clientWidth, h = box.clientHeight; box.hidden = S.p === 'cat'; if (S.p === 'cat' || !w || !h) { if (S.p !== 'cat' && !box.clientWidth) requestAnimationFrame(() => box.clientWidth && chart()); box.querySelector('svg').innerHTML = ''; CH = null; return; }
    const m = { l: S.p === 'cr' ? 66 : 48, r: 12, t: 20, b: 20 }, r = range(S.p), x = z => m.l + (z - 1) / 117 * (w - m.l - m.r), y = x0 => h - m.b - frac(x0) * (h - m.t - m.b), pts = E.filter(e => has(val(e)));
    let d = ''; E.forEach((e, i) => { if (has(val(e))) d += `${i && has(val(E[i - 1])) ? 'L' : 'M'}${x(e.z).toFixed(1)} ${y(e).toFixed(1)}`; });
    const g = f => S.p === 'cr' ? 10 ** f : f, tick = S.p === 'cr' ? [r.a, (r.a + r.b) / 2, r.b] : [r.a, r.b], lab = new Set();
    const zero = r.a < 0 && r.b > 0 ? h - m.b + r.a / (r.b - r.a) * (h - m.t - m.b) : null;
    let a = 0; END.forEach(b => { const q = pts.filter(e => e.z > a && e.z <= b && inSc(e)); if (q.length > 1) { const hi = q.reduce((u, v) => val(v) > val(u) ? v : u); lab.add(hi); } a = b; });
    if (S.sc) { lab.clear(); pts.filter(inSc).forEach(e => { if (S.sc[0] === 'g' || (b => b[1] - b[0])([0, 9])) lab.add(e); }); if (lab.size > 12) [...lab].forEach((e, i) => { if (i % Math.ceil(lab.size / 9)) lab.delete(e); }); }
    let lx = -99; const tx = [...lab].sort((p, q) => p.z - q.z).filter(e => { const ok = x(e.z) - lx > 15; if (ok) lx = x(e.z); return ok; }).map(e => `<text x="${x(e.z)}" y="${Math.max(11, y(e) - 7)}" class="lb">${e.s}</text>`).join('');
    box.querySelector('svg').setAttribute('viewBox', `0 0 ${w} ${h}`);
    box.querySelector('svg').innerHTML = `${END.slice(0, 6).map(z => `<line class="gr" x1="${x(z + .5)}" x2="${x(z + .5)}" y1="${m.t}" y2="${h - m.b}"/>`).join('')}${END.map((z, i) => { const s = i ? END[i - 1] : 0, c = x((s + z + 1) / 2); return i > 0 || w > 500 ? `<text class="ax" x="${c}" y="${h - 5}">${i + 1}</text>` : ''; }).join('')}${zero ? `<line class="gr z0" x1="${m.l}" x2="${w - m.r}" y1="${zero}" y2="${zero}"/>` : ''}
      ${tick.map(f => `<text class="ay" x="${m.l - 8}" y="${h - m.b - (f - r.a) / (r.b - r.a) * (h - m.t - m.b) + 4}">${fmt(g(f))}</text>`).join('')}<defs><linearGradient id="lg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${h - m.b}" y2="${m.t}">${stops().map((c, i, a) => `<stop offset="${(i / (a.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join('')}</linearGradient></defs><path d="${d}" class="ln${S.sc ? ' dim' : ''}"/>${S.sc ? '' : pts.filter(e => !(E[e.z - 2] && has(val(E[e.z - 2]))) && !(E[e.z] && has(val(E[e.z])))).map(e => `<circle r="2.5" cx="${x(e.z).toFixed(1)}" cy="${y(e).toFixed(1)}" fill="${css(tone(frac(e)))}"/>`).join('')}${S.sc ? pts.filter(inSc).map(e => `<circle class="pt" style="fill:${css(tone(frac(e)))}" cx="${x(e.z)}" cy="${y(e)}" r="4.5"/>`).join('') : ''}${tx}<g id="cur"></g>`;
    CH = { x, y, m, w, h, at: px => { let b = null, k = 1e9; pts.forEach(e => { const q = Math.abs(x(e.z) - px); if (q < k) { k = q; b = e; } }); return b; } }; cursor(S.el);
  }
  function cursor(e, tip) {
    const c = document.getElementById('cur'); if (!c || !CH) return; if (!e || !has(val(e))) { c.innerHTML = ''; $('tip').hidden = true; return; }
    const x = CH.x(e.z), y = CH.y(e); c.innerHTML = `<line class="cr" x1="${x}" x2="${x}" y1="${CH.m.t}" y2="${CH.h - CH.m.b}"/><circle class="on" cx="${x}" cy="${y}" r="5"/>`;
    $('tip').hidden = !tip; if (tip) { $('tip').innerHTML = `<b>${full(e)}</b> ${name(e)}`; const w = $('tip').offsetWidth; $('tip').style.left = Math.max(4, Math.min(CH.w - w - 4, x - w / 2)) + 'px'; }
  }

  /* ---------- 3D tabuľka: výška stĺpca je hodnota vlastnosti ---------- */
  const T3 = (() => {
    const cv = $('c'), nil = { ok: false, on() {}, paint() {}, hover() {}, reset() {}, zoom() {} }; let api = null;
    function make() {
      if (!window.THREE) return nil; let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return nil; }
      R.outputEncoding = THREE.sRGBEncoding; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .5, 300), N = E.length, TW = 11, PX = 176, lin = c => new THREE.Color(c).convertSRGBToLinear();
      scene.add(new THREE.HemisphereLight(0xffffff, 0x303034, .75)); const sun = new THREE.DirectionalLight(0xffffff, .75); sun.position.set(-7, 16, 9); scene.add(sun);
      const geo = new THREE.BoxGeometry(.93, 1, .93); geo.translate(0, .5, 0); const box = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: .62, metalness: .04 }), N); box.frustumCulled = false; scene.add(box);
      const X = x => col(x) - 9.5, Z = x => (row(x) > 8 ? row(x) - .55 : row(x)) - 5.1;
      // popisky na vrchu stĺpcov: jeden obrázok so všetkými značkami
      const at = document.createElement('canvas'); at.width = at.height = TW * PX; const c2 = at.getContext('2d'), tex = new THREE.CanvasTexture(at); tex.encoding = THREE.sRGBEncoding; tex.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
      const top = new THREE.BufferGeometry(), pos = new Float32Array(N * 12), uv = new Float32Array(N * 8), idx = []; E.forEach((x, i) => { const u = i % TW, v = Math.floor(i / TW), a = u / TW, b = 1 - v / TW, s = 1 / TW; uv.set([a, b, a + s, b, a, b - s, a + s, b - s], i * 8); const k = i * 4; idx.push(k, k + 2, k + 1, k + 2, k + 3, k + 1); });
      top.setAttribute('position', new THREE.BufferAttribute(pos, 3)); top.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); top.setIndex(idx); const tm = new THREE.Mesh(top, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); tm.frustumCulled = false; scene.add(tm);
      // čísla skupín a periód na podlahe
      const heads = []; const head = (txt, x, z, sc) => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.font = '500 52px Geist,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#b9b9b9'; g.fillText(txt, 48, 50); const m = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), new THREE.MeshBasicMaterial({ map: Object.assign(new THREE.CanvasTexture(c), { encoding: THREE.sRGBEncoding }), transparent: true })); m.rotation.x = -Math.PI / 2; m.position.set(x, .01, z); m.userData.sc = sc; scene.add(m); heads.push(m); };
      for (let g = 1; g < 19; g++) head(g, g - 9.5, [1, 18].includes(g) ? -5 : g === 2 || g > 12 ? -4 : -2, ['g', g]); for (let p = 1; p < 8; p++) head(p, -9.4, p - 5.1, ['p', p]);
      const edge = c => { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: c, depthTest: true })); l.visible = false; l.frustumCulled = false; scene.add(l); return l; }, eS = edge(0xffffff), eH = edge(0xb5b5b5);
      const H = E.map(() => .02), to = H.slice(), C0 = E.map(() => new THREE.Color(.05, .05, .05)), C1 = C0.map(c => c.clone()), M = new THREE.Matrix4(); const A0 = -.2, P0 = .66; let hov = null, az = A0, pol = P0, zm = 1, pan = new THREE.Vector3(), raf = 0, an = 0, F = null, mix = 0;
      const place = () => { E.forEach((x, i) => { const h = H[i], a = X(x), b = Z(x), s = .455; M.makeScale(1, h, 1).setPosition(a, 0, b); box.setMatrixAt(i, M); box.setColorAt(i, C0[i]); pos.set([a - s, h + .004, b - s, a + s, h + .004, b - s, a - s, h + .004, b + s, a + s, h + .004, b + s], i * 12); }); box.instanceMatrix.needsUpdate = true; box.instanceColor.needsUpdate = true; top.attributes.position.needsUpdate = true; mark(); };
      const mark = () => { [[eS, S.el], [eH, hov]].forEach(([l, x]) => { l.visible = !!x; if (x) { l.position.set(X(x), 0, Z(x)); l.scale.set(1.03, H[x.z - 1] + .01, 1.03); } }); };
      const look = (c, d, a = az, p = pol) => { cam.position.set(c.x + d * Math.sin(p) * Math.sin(a), c.y + d * Math.cos(p), c.z + d * Math.sin(p) * Math.cos(a)); cam.lookAt(c); cam.updateMatrixWorld(); };
      const frame = top => { const q = E.flatMap(x => [0, top].flatMap(h => [-.5, .5].flatMap(i => [-.5, .5].map(j => new THREE.Vector3(X(x) + i, h, Z(x) + j))))).concat([1, 4, 7].map(p => new THREE.Vector3(-9.8, 0, p - 5.1))), c = new THREE.Vector3(), v = new THREE.Vector3(), r = new THREE.Vector3(), u = new THREE.Vector3(); let d = 30; for (let i = 0; i < 14; i++) { look(c, d, A0, P0); let a = 9, b = -9, e = 9, f = -9; q.forEach(y => { v.copy(y).project(cam); a = Math.min(a, v.x); b = Math.max(b, v.x); e = Math.min(e, v.y); f = Math.max(f, v.y); }); const t = d * Math.tan(cam.fov * Math.PI / 360); cam.matrixWorld.extractBasis(r, u, v); c.addScaledVector(r, (a + b) / 2 * t * cam.aspect).addScaledVector(u, (e + f) / 2 * t); d *= Math.max(b - a, f - e) / 2 / .97; } return { c, d }; };
      const draw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!cv.clientWidth || !F) return; const c = F[0].c.clone().lerp(F[1].c, mix).add(pan); look(c, (F[0].d + (F[1].d - F[0].d) * mix) / zm); R.render(scene, cam); }); };
      const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); F = [frame(.46), frame(3.3)]; draw(); }; new ResizeObserver(fit).observe(cv);
      const labels = () => { c2.clearRect(0, 0, at.width, at.height); E.forEach((x, i) => { const u = i % TW * PX, v = Math.floor(i / TW) * PX, a = inSc(x) ? 1 : .3; c2.globalAlpha = a; c2.fillStyle = ink(x); c2.textAlign = 'left'; c2.textBaseline = 'alphabetic'; c2.font = '500 32px Geist,sans-serif'; c2.fillText(x.z, u + 16, v + 42); c2.textAlign = 'center'; c2.font = '600 74px Geist,sans-serif'; c2.fillText(x.s, u + PX / 2, v + 112); const s = S.p === 'cat' ? (x.aw ? num(+(+x.aw).toFixed(2)) : `(${x.mn})`) : S.p === 'ea' && x.ns ? '< 0' : fmt(val(x)); c2.font = `500 ${s.length > 7 ? 30 : 37}px Geist,sans-serif`; c2.fillText(s, u + PX / 2, v + 155); }); c2.globalAlpha = 1; tex.needsUpdate = true; };
      const paint3 = () => { E.forEach((x, i) => { const f = S.p === 'cat' ? .22 : frac(x); to[i] = S.p === 'cat' ? .45 : f === null ? .06 : .16 + f * 3.1; const c = lin(color(x)); if (!inSc(x)) c.multiplyScalar(.22); C1[i] = c; }); labels(); const m0 = mix, m1 = S.p === 'cat' ? 0 : 1, h0 = H.slice(), c0 = C0.map(c => c.clone()), T0 = performance.now(); cancelAnimationFrame(an); const run = n => { const q = calm.matches ? 1 : Math.min(1, (n - T0) / 700), e = 1 - (1 - q) ** 3; H.forEach((_, i) => { H[i] = h0[i] + (to[i] - h0[i]) * e; C0[i].copy(c0[i]).lerp(C1[i], e); }); mix = m0 + (m1 - m0) * e; place(); draw(); if (q < 1) an = requestAnimationFrame(run); }; run(T0); };
      const ray = new THREE.Raycaster(), pick = e => { const r = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); box.boundingSphere = null; const a = ray.intersectObject(box)[0], b = ray.intersectObjects(heads)[0]; return a && (!b || a.distance < b.distance) ? { x: E[a.instanceId] } : b ? { sc: b.object.userData.sc } : null; };
      const pts = new Map(); let mv = 0, pin = 0, mid = null;
      const slide = (dx, dy) => { const k = F[0].d * .54 / cv.clientHeight / zm; pan.x = Math.max(-8, Math.min(8, pan.x - (dx * Math.cos(az) + dy * Math.sin(az)) * k)); pan.z = Math.max(-5, Math.min(5, pan.z - (-dx * Math.sin(az) + dy * Math.cos(az)) * k)); };
      cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); mv = pts.size > 1 ? 99 : 0; pin = 0; mid = null; });
      cv.addEventListener('pointermove', e => {
        const p = pts.get(e.pointerId); if (!p) { if (e.pointerType === 'mouse') { const h = pick(e); api.hover(h && h.x); cv.style.cursor = h ? 'pointer' : ''; cursor(h && h.x || S.el, h && h.x); } return; }
        const dx = e.clientX - p[0], dy = e.clientY - p[1]; mv += Math.abs(dx) + Math.abs(dy); pts.set(e.pointerId, [e.clientX, e.clientY]);
        if (pts.size === 2) { const [a, b] = [...pts.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (pin) zm = Math.max(.8, Math.min(5, zm * q / pin)); if (mid) slide(c[0] - mid[0], c[1] - mid[1]); pin = q; mid = c; draw(); }
        else if (mv > 5) { if (e.buttons === 2 || e.shiftKey) slide(dx, dy); else { az = Math.max(-1.35, Math.min(1.35, az - dx * .006)); pol = Math.max(.04, Math.min(1.42, pol - dy * .006)); } draw(); }
      });
      const end = e => { if (!pts.delete(e.pointerId)) return; pin = 0; mid = null; if (e.type === 'pointerup' && mv <= 5) { const h = pick(e); if (h) h.x ? open(h.x) : scope(h.sc); } }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end); cv.addEventListener('pointerleave', () => { api.hover(null); cursor(S.el); }); cv.addEventListener('contextmenu', e => e.preventDefault());
      cv.addEventListener('wheel', e => { e.preventDefault(); zm = Math.max(.8, Math.min(5, zm * Math.exp(-e.deltaY * .0015))); draw(); }, { passive: false });
      cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key]; if (!k) return; e.preventDefault(); az = Math.max(-1.35, Math.min(1.35, az + k[0])); pol = Math.max(.04, Math.min(1.42, pol + k[1])); draw(); });
      return { ok: true, on: fit, paint: paint3, hover(x) { if (hov === x) return; hov = x || null; mark(); draw(); }, reset() { az = A0; pol = P0; zm = 1; pan.set(0, 0, 0); draw(); }, zoom(f) { zm = Math.max(.8, Math.min(5, zm * f)); draw(); }, sel() { mark(); draw(); }, at: () => [az, pol, zm] };
    }
    return { get ok() { return api && api.ok; }, show() { if (!api) { api = make(); } if (api.ok) { api.on(); api.paint(); } return api.ok; }, paint() { if (api && api.ok && S.d3) api.paint(); }, sel() { if (api && api.ok) api.sel(); }, hover(x) { if (api && api.ok) api.hover(x); }, reset() { api && api.reset(); }, zoom(f) { api && api.zoom(f); }, at: () => api && api.at && api.at() };
  })();
  const put = () => { const to = phone.matches ? $('slot') : S.d3 ? $('three') : $('grid'); if ($('leg').parentNode !== to) to.append($('leg')); }; // legenda je v prázdnom mieste tabuľky, na telefóne nad ňou
  function mode(d3, keep) {
    S.d3 = d3; if (d3 && !T3.show()) { S.d3 = false; $('m3').disabled = true; $('m3').title = t.nogl; } if (keep) store('pt3d', S.d3);
    $('view').dataset.m = S.d3 ? '3' : '2'; $('m2').setAttribute('aria-pressed', !S.d3); $('m3').setAttribute('aria-pressed', S.d3); $('grid').hidden = S.d3; $('three').hidden = !S.d3; put(); if (S.d3) T3.show(); chart();
  }

  /* ---------- panel: prvok ---------- */
  const boxes = (nc, e) => { const o = { s: 1, p: 3, d: 5, f: 7 }; return `<div class="orb">${e.split(' ').filter(Boolean).map(x => { const m = /^(\d)([spdf])(\d+)$/.exec(x), k = o[m[2]], n = +m[3]; return `<div><span class="bx">${Array.from({ length: k }, (_, i) => `<i>${i < n ? '↑' : ''}${i < n - k ? '↓' : ''}</i>`).join('')}</span><small>${m[1]}${m[2]}</small></div>`; }).join('')}</div>`; };
  const half = h => { const [a, v, u, ap] = h, w = t.un1[u]; if (v === null) return t.ord[u]; const big = v >= 1e9 ? [v / 1e9, t.mld] : v >= 1e6 ? [v / 1e6, t.mil] : [v, '']; const n = +big[0].toPrecision(4), wd = typeof w === 'string' ? w : big[1] ? w[2] : !Number.isInteger(n) ? (L === 'sk' ? w[1] : w[1]) : n === 1 ? w[0] : n < 5 ? w[1] : w[2]; return (ap ? t.ap + ' ' : '') + num(n) + '\u00a0' + (big[1] ? big[1] + '\u00a0' : '') + (u === 'y' && !Number.isInteger(n) ? (L === 'sk' ? 'roka' : 'roku') : u === 'd' && !Number.isInteger(n) ? (L === 'sk' ? 'dňa' : 'dne') : u === 'h' && !Number.isInteger(n) ? 'hodiny' : wd); };
  const valence = x => x.c === 'lan' || x.c === 'act' ? null : x.g < 3 ? x.g : x.g > 12 ? (x.z === 2 ? 2 : x.g - 10) : x.g;
  function element(x) {
    const li = L === 'sk' ? 0 : 1, dl = [], add = (a, b) => dl.push(`<dt>${a}</dt><dd>${b}</dd>`), pro = KEYS.filter(k => !['cat', 'ox', 'u', 'mp', 'bp', 'd', 'cr', 'y', 'e0'].includes(k) && has(val(x, k)));
    add(t.z, x.z); add(x.aw ? t.aw : t.mn, x.aw ? num(+x.aw, (x.aw.split('.')[1] || '').length) : `(${x.mn})`); add(t.pos, t.posT(x.c === 'lan' || x.c === 'act' ? null : x.g, x.p, x.b) + (x.z === 71 || x.z === 103 ? `<br><small>${t.posF}</small>` : '')); add(t.st, t.sts[x.st || 'n']);
    if (x.sub) add(t.mp, `${t.sub} ${num(x.sub)}\u00a0°C`); else if (x.st) add(t.mp, x.z === 2 ? t.mpHe : has(x.mp) ? num(x.mp) + '\u00a0°C' : t.nm);
    if (!x.sub && x.st) add(t.bp, has(x.bp) ? num(x.bp) + '\u00a0°C' : t.nm); if (x.st) add(t.d, has(x.d) ? num(x.d) + (x.st === 'g' ? '\u00a0g/dm³' : '\u00a0g/cm³') : t.nm); if (x.l) add(t.lat, t.lats[x.l]); if (has(x.cr)) add(t.cr, fmt(x.cr, 'cr') + '\u00a0mg/kg'); if (valence(x)) add(t.ve, valence(x));
    const ox = x.om.length ? `<p class="oxs">${[...x.om].sort((a, b) => b - a).map(n => `<b>${rom(n)}</b>`).join('')}${x.oo.length ? `<span>${t.oxo}: ${[...x.oo].sort((a, b) => b - a).map(rom).join(', ')}</span>` : ''}</p>` : `<p>${x.oq ? t.oxq : x.z === 2 ? t.oxHe : t.oxn}</p>`;
    const ie = x.ie.length > 1 ? (() => { const mx = Math.max(...x.ie), n = valence(x), sho = n && (x.g < 3 || x.g > 12) && x.ie.length > n && x.g < 18, big = x.ie.slice(1).map((v, i) => v / x.ie[i]), at = big.indexOf(Math.max(...big)) + 1; return `<h3>${t.ies}</h3><div class="bars">${x.ie.map((v, i) => `<div><span>${i + 1}.</span><i style="--w:${(v / mx * 100).toFixed(1)}%"></i><b>${num(Math.round(v))}</b></div>`).join('')}</div>${sho && at === n ? `<p class="muted">${t.iesT(n, x.s)}</p>` : ''}`; })() : '';
    const lk = LINKS[x.s], ions = x.io && x.io.length ? `<h3>${t.ions}</h3><table class="txt"><thead><tr>${t.ionsH.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${x.io.map(i => `<tr><td>${x.s}<sup>${Math.abs(i.q) > 1 ? Math.abs(i.q) : ''}${i.q > 0 ? '+' : '−'}</sup></td><td>${nob(i.nc)} ${conf(i.e)}</td><td>${i.r ? (i.r.length > 1 ? `${num(i.r[0])}\u00a0pm <small>${t.hs}</small><br>${num(i.r[1])}\u00a0pm <small>${t.ls}</small>` : `${num(i.r[0])}\u00a0pm${i.n !== 'VI' && i.n ? ` <small>${t.cnx(ROM.indexOf(i.n) > 0 ? ROM.indexOf(i.n) : i.n)}</small>` : ''}`) : ''}</td></tr>`).join('')}</tbody></table>${x.io.some(i => i.r) ? `<p class="muted">${x.io.some(i => i.r && (i.n === 'VI' || !i.n)) ? t.cn : t.cn0}.</p>` : ''}` : '';
    const core = { He: '1s2', Ne: '1s2 2s2 2p6', Ar: '1s2 2s2 2p6 3s2 3p6', Kr: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6', Xe: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6', Rn: '1s2 2s2 2p6 3s2 3p6 4s2 3d10 4p6 5s2 4d10 5p6 6s2 4f14 5d10 6p6' };
    return `<div class="ehd"><span class="tile" style="background:${TINT[x.c]}"><i>${x.z}</i><b>${x.s}</b></span><div><h2>${name(x)}</h2><p class="muted">${t.cat1[x.c]}</p></div><span class="row nowrap step"><button data-nx="-1" aria-label="${t.prev}"${x.z === 1 ? ' disabled' : ''}>‹</button><button data-nx="1" aria-label="${t.next}"${x.z === 118 ? ' disabled' : ''}>›</button></span></div>
    <p class="muted lat">${t.cz} ${x[L === 'sk' ? 'cs' : 'sk']}, latinsky ${x.la}</p><p>${x.t[li]}</p><dl>${dl.join('')}</dl>${x.aw ? '' : `<p class="muted">${t.mnT}</p>`}
    <h3>${t.cfg}</h3><p class="cfg">${nob(x.nc)} ${conf(x.e)}</p>${boxes(x.nc, x.e)}<p>${t.un(x.u)}${x.x ? ' ' + t.cfgX : ''}${x.pr ? ' ' + t.cfgP : ''}${x.s === 'Ce' ? ' ' + t.cfgCe : ''}</p>${x.nc ? `<details><summary>${t.full}</summary><div class="cfg sm">${conf(core[x.nc] + ' ' + x.e)}</div></details>` : ''}${ions}
    <h3>${t.ox}</h3>${ox}
    ${pro.length ? `<h3>${t.props}</h3><p class="muted">${t.propsT}</p><div class="prs">${pro.map(k => `<button data-k="${k}"><span>${t.P[k].n}</span><i style="--w:${(4 + frac(x, k) * 96).toFixed(1)}%;background:${css(tone(frac(x, k), k))}"></i><b>${full(x, k)}${k === 'ea' && x.eae ? ' *' : ''}</b></button>`).join('')}</div>${x.eae ? `<p class="muted">* ${L === 'sk' ? 'vypočítaná alebo odhadnutá hodnota' : 'vypočtená nebo odhadnutá hodnota'}</p>` : ''}` : ''}${ie}
    ${x.e0 ? `<h3>${t.e0}</h3><table class="txt"><tbody>${x.e0.map(([a, v]) => `<tr><td>${a}</td><td>${num(v, 2)}\u00a0V</td></tr>`).join('')}</tbody></table>${'F Cl Br I O H'.split(' ').includes(x.s) ? '' : `<p class="muted">${x.e0[0][1] < 0 ? t.e0N : t.e0P}</p>`}` : ''}
    ${x.is.length ? `<h3>${t.iso}</h3><table class="txt"><thead><tr>${t.isoH.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${x.is.map(([a, v, r]) => `<tr><td><sup>${a}</sup>${x.s}${r ? ` <small>${t.isoR}</small>` : ''}</td><td>${num(v)}\u00a0%</td></tr>`).join('')}</tbody></table>` : ''}${x.hl ? `<h3>${t.hl}</h3><p>${t.hlT(`<sup>${x.hl[0]}</sup>${x.s}`, half(x.hl))}</p>` : ''}
    <h3>${t.rec}</h3><p>${[x.y, esc(x.w[li])].filter(Boolean).join(', ') || t.anc}</p>
    ${lk ? `<h3>${t.cmp(lk[0])}</h3><ul class="lks">${lk[1].map(([id, f, a, b, sec]) => `<li><a href="${DIR + sec}/#${sec === 'symetria' ? 'prvky/' : ''}${encodeURIComponent(id)}"><b>${chem(f)}</b><span>${nm(L === 'sk' ? a : b)}</span></a></li>`).join('')}</ul>` : ''}`;
  }

  /* ---------- panel: vlastnosť a precvičovanie ---------- */
  let Q = null; const score = { ok: 0, n: 0 };
  function task() {
    const k = S.p, ok = x => has(val(x)) && !(k === 'ea' && x.eae); let best = null;
    for (let i = 0; i < 400 && !best; i++) {
      const g = Math.random() < .5, n = g ? [1, 2, 13, 14, 15, 16, 17, 18][Math.random() * 8 | 0] : 2 + (Math.random() * 5 | 0), L0 = E.filter(x => ok(x) && x.z < 87 && x.c !== 'lan' && (g ? x.g === n : x.p === n && (x.g < 3 || x.g > 12 || Math.random() < .15))); if (L0.length < 4) continue;
      const q = L0.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(x => x[1]), v = q.map(x => val(x)).sort((a, b) => a - b), r = range(k), gap = Math.min(...v.slice(1).map((a, j) => k === 'cr' ? Math.log10(a) - Math.log10(v[j]) : a - v[j])); if (gap < (k === 'cr' ? .15 : k === 'ox' || k === 'u' ? 1 : (r.b - r.a) * .012)) continue;
      const s = q.slice().sort((a, b) => a.z - b.z).map(x => val(x)), up = s.every((a, j) => !j || a > s[j - 1]), dn = s.every((a, j) => !j || a < s[j - 1]); best = { q, g, n, ex: !up && !dn, a: [], done: false };
    }
    return best;
  }
  const canQ = k => ['en', 'rc', 'ie', 'ea', 'ze', 'mp', 'bp', 'd', 'rm'].includes(k);
  function quiz() {
    if (!Q || Q.k !== S.p) { Q = task(); if (!Q) return ''; Q.k = S.p; } const right = Q.q.slice().sort((a, b) => val(a) - val(b)), ok = Q.done && Q.a.every((x, i) => x === right[i]), n = P().n[0].toLowerCase() + P().n.slice(1);
    return `<h3>${t.pr}</h3><p>${t.prT(n)} ${Q.g ? t.prG(Q.n) : t.prP(Q.n)}</p><div class="qz">${Q.q.map(x => { const i = Q.a.indexOf(x); return `<button data-q="${x.z}"${i >= 0 ? ' disabled' : ''}><b>${x.s}</b>${i >= 0 ? `<i>${i + 1}</i>` : ''}</button>`; }).join('')}</div>${Q.done ? `<p class="${ok ? 'good' : 'bad'}">${ok ? t.prOk : t.prNo}</p><p>${right.map(x => `${x.s}\u00a0${fmt(val(x))}`).join(' &lt; ')}${unit(S.p)}</p>${Q.ex ? `<p>${t.prEx}</p>` : ''}<div class="row between"><button class="go" data-new="1">${t.prNew}</button><span class="muted">${t.score(score.ok, score.n)}</span></div>` : Q.a.length ? `<button class="link" data-undo="1">${t.prUndo}</button>` : ''}`;
  }
  const barsOf = L0 => { const r = range(S.p); return `<div class="bars nm">${L0.map(x => `<button data-z="${x.z}"><span>${x.s}</span><i style="--w:${(3 + frac(x) * 97).toFixed(1)}%;background:${css(tone(frac(x)))}"></i><b>${fmt(val(x))}</b></button>`).join('')}</div>`; };
  function trend() {
    const p = P(), back = S.sc ? `<p><button class="link" data-all="1">${t.cancel}</button></p>` : '';
    if (S.p === 'cat') {
      if (S.sc && S.sc[0] !== 'c') { const [a, n] = S.sc, L0 = E.filter(inSc); return `<h2>${scName()}</h2>${a === 'g' && t.gN[n] ? `<p>${t.grpN}: ${t.gN[n]}.</p>` : ''}<p>${a === 'g' ? t.grpC(n) : t.perC(n)}</p><ul class="els">${L0.map(x => `<li><button data-z="${x.z}"><b>${x.s}</b><span>${name(x)}</span></button></li>`).join('')}</ul>${back}`; }
      const one = S.sc ? [S.sc[1]] : CATS; return `<h2>${S.sc ? cap(t.cat[S.sc[1]]) : t.title}</h2>${S.sc ? '' : `<p>${t.hint}</p><p><a class="tq" href="${DIR}pomocky/#prvky">${t.train}</a></p>`}${S.sc ? `<p>${t.catT[S.sc[1]]}</p><ul class="els">${E.filter(inSc).map(x => `<li><button data-z="${x.z}"><b>${x.s}</b><span>${name(x)}</span></button></li>`).join('')}</ul>${back}` : `<div class="ctl">${one.map(c => `<div><button class="sym" data-c="${c}"><i style="background:${TINT[c]}"></i>${cap(t.cat[c])}</button><p>${t.catT[c]}</p></div>`).join('')}</div>`}`;
    }
    const have = E.filter(x => has(val(x)) && inSc(x)), srt = have.slice().sort((a, b) => val(b) - val(a));
    return `<h2>${p.n}</h2><p>${p.d}</p>${p.p ? `<dl class="dirs"><dt>${t.inP}</dt><dd>${p.p}</dd><dt>${t.inG}</dt><dd>${p.g}</dd></dl>` : ''}
    ${S.sc ? `<h3>${cap(scName())}</h3>${barsOf(have)}${back}` : `<h3>${t.top}${p.u ? ` <small>${p.u}</small>` : ''}</h3>${barsOf(srt.slice(0, 5))}<h3>${t.bot}${p.u ? ` <small>${p.u}</small>` : ''}</h3>${barsOf(srt.slice(-5).reverse())}`}
    <h3>${t.why}</h3><p>${p.w}</p>${p.x ? `<h3>${t.exc}</h3><p>${p.x}</p>` : ''}${canQ(S.p) ? `<div id="qz">${quiz()}</div>` : ''}<p class="muted">${t.src}: ${p.o}.</p>`;
  }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function side(keep) {
    const el = S.side === 'el' && S.el; document.body.classList.toggle('sheet', !!el); $('side').innerHTML = `<div class="sub"><a href="#" data-t="tr"${el ? '' : ' aria-current="true"'}>${t.tr}</a>${S.el ? `<a href="#" data-t="el"${el ? ' aria-current="true"' : ''}>${cap(name(S.el))}</a>` : ''}</div><button class="ghost" id="shut">${t.back}</button>${el ? element(S.el) : trend()}`; if (!keep) $('side').scrollTop = 0; document.body.style.overflow = el && phone.matches ? 'hidden' : '';
  }

  /* ---------- akcie ---------- */
  const addr = push => { const h = '#' + [S.p !== 'cat' && SLUG[S.p], S.side === 'el' && S.el && S.el.s].filter(Boolean).join('/'); if (h === (location.hash || '#')) return; try { history[push ? 'pushState' : 'replaceState'](null, '', h === '#' ? location.pathname + location.search : h); } catch (e) { /* mimo webu sa adresa nemení */ } };
  const reveal = x => { const b = $('grid').querySelector(`[data-z="${x.z}"]`), v = $('view'); if (b && !S.d3 && v.scrollWidth > v.clientWidth) { const l = b.offsetLeft; if (l < v.scrollLeft + 30 || l + b.offsetWidth > v.scrollLeft + v.clientWidth - 10) v.scrollLeft = l - v.clientWidth / 2; } };
  function open(x, how = true) { const was = document.body.classList.contains('sheet'); S.el = x; S.side = 'el'; paint(); side(); reveal(x); addr(how && !was); T3.sel(); if (phone.matches) $('shut').focus({ preventScroll: true }); }
  function prop(k) { S.p = k; S.side = 'tr'; if (S.sc && S.sc[0] === 'c' && k !== 'cat') S.sc = null; Q = null; paint(); side(); addr(); }
  function scope(s) { S.sc = s && S.sc && S.sc[0] === s[0] && S.sc[1] === s[1] ? null : s; S.side = 'tr'; paint(); side(); addr(); }
  function shut() { S.side = 'tr'; side(); addr(); }
  function route() { let [a, b] = decodeURIComponent(location.hash.slice(1)).split('/'); const k = KEYS.find(x => SLUG[x] === a), e = by[b || a]; if (k) S.p = k; else if (!e || !b) S.p = k || (e ? S.p : 'cat'); if (e) { S.el = e; S.side = 'el'; } else S.side = 'tr'; paint(); side(); if (e) reveal(e); T3.sel(); }
  const find = v => { const q = norm(v.trim()); if (!q) return []; const r = x => x.s.toLowerCase() === q ? 0 : String(x.z) === q ? 0 : norm(name(x)) === q ? 1 : norm(name(x)).startsWith(q) ? 2 : norm(x.sk).startsWith(q) || norm(x.cs).startsWith(q) || norm(x.la).startsWith(q) ? 3 : x.s.toLowerCase().startsWith(q) ? 4 : 9; return E.map(x => [r(x), x]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1].z - b[1].z).slice(0, 6).map(x => x[1]); };
  function hits() { const v = $('q').value, h = find(v); $('hits').hidden = !v.trim(); $('hits').innerHTML = h.length ? h.map(x => `<button data-z="${x.z}"><b>${x.s}</b><span>${name(x)}</span><small>${x.z}</small></button>`).join('') : `<p>${t.none}</p>`; }

  function lang() {
    t = PTX[L]; document.documentElement.lang = L; document.title = `${t.title} | ChemSymmetry`; $('homel').href = DIR + (L === 'cs' ? '../cs/' : '../'); document.querySelectorAll('#lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === L));
    $('props').innerHTML = KEYS.map(k => `<button data-k="${k}">${short(k)}</button>`).join(''); $('props').setAttribute('aria-label', t.colour); $('q').placeholder = t.find; $('q').setAttribute('aria-label', t.findL); $('m2').textContent = t.flat; $('m3').textContent = t.d3; $('c').setAttribute('aria-label', t.table3d); $('grid').setAttribute('aria-label', t.title);
    $('zin').setAttribute('aria-label', t.zin); $('zout').setAttribute('aria-label', t.zout); $('home').setAttribute('aria-label', t.reset); $('say').textContent = matchMedia('(pointer: coarse)').matches ? t.touch : t.drag; NAVI($('tabs'), 'tab', L, DIR); flat(); put(); paint(); side();
  }
  const press = e => { const b = e.target.closest('button,a'); if (!b) return; const d = b.dataset;
    if (d.z) open(E[d.z - 1]); else if (d.nx) { open(E[S.el.z - 1 + +d.nx], false); } else if (d.k) prop(d.k); else if (d.c) { S.p = 'cat'; scope(['c', d.c]); } else if (d.g) scope(['g', +d.g]); else if (d.p) scope(['p', +d.p]); else if (d.all) scope(null); else if (d.t) { e.preventDefault(); S.side = d.t; side(); addr(); }
    else if (b.id === 'shut') { if (history.state === null && !S.pushed) shut(); else shut(); } else if (d.q) { Q.a.push(E[d.q - 1]); if (Q.a.length === 4) { Q.done = true; const r = Q.q.slice().sort((a, b) => val(a) - val(b)); score.n++; if (Q.a.every((x, i) => x === r[i])) score.ok++; } $('qz').innerHTML = quiz(); } else if (d.new) { Q = null; $('qz').innerHTML = quiz(); } else if (d.undo) { Q.a = []; $('qz').innerHTML = quiz(); } };
  $('side').onclick = press; $('grid').onclick = press; $('props').onclick = press; $('leg').onclick = e => { e.stopPropagation(); press(e); }; $('hits').onclick = e => { press(e); if (e.target.closest('button')) { $('q').value = ''; $('hits').hidden = true; } };
  $('q').oninput = hits; $('q').onkeydown = e => { if (e.key === 'Enter') { const h = find($('q').value)[0]; if (h) { open(h); $('q').value = ''; $('hits').hidden = true; $('q').blur(); } } else if (e.key === 'Escape') { $('q').value = ''; $('hits').hidden = true; } }; $('q').onblur = () => setTimeout(() => { if (!$('hits').contains(document.activeElement)) $('hits').hidden = true; }, 150); $('q').onfocus = () => { if ($('q').value) hits(); };
  $('grid').onkeydown = e => { const b = e.target.closest('.e'), k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!b || !k) return; e.preventDefault(); let x = E[b.dataset.z - 1], c = col(x), r = row(x), n = null; for (let i = 0; i < 18 && !n; i++) { c += k[0]; r += k[1]; n = E.find(y => col(y) === c && row(y) === r); } if (n) { const q = $('grid').querySelector(`[data-z="${n.z}"]`); q.focus(); } };
  $('grid').addEventListener('pointerover', e => { const b = e.target.closest('.e'); if (e.pointerType === 'mouse') cursor(b ? E[b.dataset.z - 1] : S.el, !!b); }); $('grid').addEventListener('pointerleave', () => cursor(S.el));
  $('chart').addEventListener('pointermove', e => { if (!CH) return; const r = $('chart').getBoundingClientRect(), x = CH.at(e.clientX - r.left); cursor(x, true); T3.hover(x); }); $('chart').addEventListener('pointerleave', () => { cursor(S.el); T3.hover(null); }); $('chart').onclick = e => { if (!CH) return; open(CH.at(e.clientX - $('chart').getBoundingClientRect().left)); };
  $('m2').onclick = () => mode(false, true); $('m3').onclick = () => mode(true, true); $('home').onclick = () => T3.reset(); $('zin').onclick = () => T3.zoom(1.3); $('zout').onclick = () => T3.zoom(1 / 1.3);
  $('lang').onclick = e => { const l = e.target.dataset.l; if (l) { L = l; store('lang', L); lang(); } }; addEventListener('popstate', route); addEventListener('hashchange', route); addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('sheet') && phone.matches) shut(); });
  new ResizeObserver(() => chart()).observe($('chart')); phone.addEventListener('change', () => { put(); document.body.style.overflow = document.body.classList.contains('sheet') && phone.matches ? 'hidden' : ''; });
  Promise.all([fetch(DIR + 'prvky.json' + VER).then(r => r.json()), fetch(DIR + 'prvky-latky.json' + VER).then(r => r.json()).catch(() => ({}))]).then(([a, b]) => { E = a; LINKS = b; E.forEach(x => { by[x.s] = x; }); if (S.d3 === null || S.d3 === undefined) S.d3 = innerWidth >= 1000 && !matchMedia('(pointer: coarse)').matches; lang(); route(); document.fonts.ready.then(() => mode(S.d3)); });
}
