// 3D scéna: atómy, väzby, osi, roviny a animácia operácií.
const View = (() => {
  const $ = id => document.getElementById(id), cv = $('c'), css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), off = k => { $('wait').dataset.k = k; $('wait').hidden = false; return { set() {}, ox() {}, oxOn: false, show() {}, play(o, f) { f && f(); }, reset() {}, back() {}, look() {}, stop() {}, ok: false }; };
  // tlmené farby prvkov podľa zaužívaného CPK kľúča
  const COL = { H: '#d6d5d0', Be: '#a9b89a', B: '#d3a294', C: '#131313', N: '#2d54ab', O: '#b83322', F: '#86ad62', Mg: '#9fb48c', Al: '#a9a4ae', Si: '#bfa98a', P: '#c9742a', S: '#d6a51d', Cl: '#4f9a57', Ti: '#a3a9ae', V: '#9a9fae', Cr: '#8595a8', Mn: '#94809f', Fe: '#b35c2b', Co: '#bb8299', Ni: '#7fa285', Ge: '#8fa3a3', As: '#a68aad', Se: '#cc9c58', Br: '#934634', Kr: '#79b0bb', Mo: '#7fa6ab', Ru: '#6f959c', Ag: '#b9bfc4', Sn: '#8d9ea3', Sb: '#9379a3', Te: '#b98149', I: '#6f4896', Xe: '#5b98a8', W: '#6c93b3', Re: '#718aa3', Os: '#6d84a0', Pt: '#b3bac0', Hg: '#aab1bd', U: '#7ea267', Li: '#a58fc0', Ca: '#8fae86', Sc: '#b4b9bd', Y: '#8fb3b5', Zr: '#93b3b3', Hf: '#83a7bd', Nb: '#86a9b5', Ta: '#7e9cc0', Tc: '#77a0a5', Rh: '#5f8f9e', Ir: '#5d7ba0', Pd: '#6c93a0', Cu: '#bf8360', Au: '#d3b04f', Zn: '#8c90b5', Cd: '#c9b98c', Ga: '#b99a97', In: '#a98a88', Tl: '#a07a72', Pb: '#7d8189', Bi: '#9a71a8', La: '#8ec0c9', Ce: '#c4c19a', Pr: '#aec3a0', Nd: '#a6bfae', Eu: '#90bfb0', Er: '#7fb79c', Th: '#7bb0bd', Np: '#7391b8', Pu: '#7084b5' };
  const RAD = { H: .31, Be: .96, B: .84, C: .76, N: .71, O: .66, F: .57, Mg: 1.41, Al: 1.21, Si: 1.11, P: 1.07, S: 1.05, Cl: 1.02, Ti: 1.6, V: 1.53, Cr: 1.39, Mn: 1.39, Fe: 1.32, Co: 1.26, Ni: 1.24, Ge: 1.2, As: 1.19, Se: 1.2, Br: 1.2, Kr: 1.16, Mo: 1.54, Ru: 1.46, Ag: 1.45, Sn: 1.39, Sb: 1.39, Te: 1.38, I: 1.39, Xe: 1.4, W: 1.62, Re: 1.51, Os: 1.44, Pt: 1.36, Hg: 1.32, U: 1.96, Au: 1.36, Bi: 1.48, Ca: 1.76, Cd: 1.44, Ce: 2.04, Cu: 1.32, Er: 1.89, Eu: 1.98, Ga: 1.22, Hf: 1.75, In: 1.42, Ir: 1.41, La: 2.07, Li: 1.28, Nb: 1.64, Nd: 2.01, Np: 1.9, Pb: 1.46, Pd: 1.39, Pr: 2.03, Pu: 1.87, Rh: 1.42, Sc: 1.7, Ta: 1.7, Tc: 1.47, Th: 2.06, Tl: 1.45, Y: 1.9, Zn: 1.22, Zr: 1.75 }; // Cordero 2008
  const rad = e => RAD[e] || 1.35, ball = e => .16 + .28 * Math.sqrt(rad(e)) * (e === 'H' ? .75 : 1);
  if (!window.THREE) return off('no3');
  let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return off('noGl'); }
  $('wait').hidden = true;
  const V = a => new THREE.Vector3(...a), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 200), world = new THREE.Group(), mol = new THREE.Group(), els = new THREE.Group(), xyz = new THREE.Group();
  scene.add(world); world.add(mol, els, xyz);
  // mäkké svetlá, ktoré sa odrážajú v lesklých atómoch, a jedno hlavné svetlo zhora
  R.outputEncoding = THREE.sRGBEncoding; const lin = c => new THREE.Color(c).convertSRGBToLinear();
  { const e = new THREE.Scene(), p = (w, h, x, y, z, k, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new THREE.Color(.05, .05, .052); p(5, 4, -5, 6, 6, 9); p(3, 7, 9, 2, -5, 11, 0xffe9d2); p(2, 6, -9, 0, -4, 6, 0xdfe9ff); p(6, 2, 2, 9, -3, 5); p(2, 1.4, 4, -5, 7, 1.6);
    const g = new THREE.PMREMGenerator(R); scene.environment = g.fromScene(e, .02).texture; g.dispose(); const l = new THREE.DirectionalLight(0xffffff, .8); l.position.set(-4, 5, 6); scene.add(l); }
  const ballG = new THREE.SphereGeometry(1, 48, 32), stick = new THREE.CylinderGeometry(1, 1, 1, 18), up = new THREE.Vector3(0, 1, 0), mats = {};
  const mat = c => mats[c] = mats[c] || new THREE.MeshPhysicalMaterial({ color: lin(c), roughness: .3, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .5 });
  let size = 3, zoom = 1, atoms = [], bonds = [], pos = [], base = [], showN = false, tags = null, showO = false, raf = 0, anim = 0;
  const HOME = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.22, 0, -.6, 'XYZ'));
  world.quaternion.copy(HOME);

  const draw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; const d = size * 4.9 / zoom / Math.min(1, cam.aspect); cam.position.set(0, 0, d); cam.near = d / 50; cam.far = d * 5; cam.updateProjectionMatrix(); R.render(scene, cam); }); };
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; draw(); };
  const ro = new ResizeObserver(fit); ro.observe(cv);
  const label = (t, col, s, bg) => {
    const c = document.createElement('canvas'); const g = c.getContext('2d'), F = '500 ' + (bg ? 34 : 44) + 'px Geist,sans-serif'; g.font = F; const w = Math.max(64, Math.ceil(g.measureText(t).width / 2) + 14); c.width = w * 4; c.height = 128; g.scale(2, 2);
    if (bg) { const r = Math.max(27, g.measureText(t).width / 2 + 11); g.fillStyle = bg; g.beginPath(); g.arc(w - r + 27, 32, 27, Math.PI / 2, Math.PI * 1.5); g.arc(w + r - 27, 32, 27, -Math.PI / 2, Math.PI / 2); g.closePath(); g.fill(); }
    g.fillStyle = col; g.font = F; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w, 34);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: Object.assign(new THREE.CanvasTexture(c), { encoding: THREE.sRGBEncoding }), depthTest: false, transparent: true })); sp.scale.set(s * w / 32, s, 1); sp.renderOrder = 9; return sp;
  };
  const clear = g => { while (g.children.length) { const o = g.children[0]; g.remove(o); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } } };
  const span = (m, a, b, r) => { const d = b.clone().sub(a), l = d.length(); m.visible = l > .01; m.position.copy(a).addScaledVector(d, .5); m.scale.set(r, l, r); if (l > .01) m.quaternion.setFromUnitVectors(up, d.normalize()); };
  const place = () => {
    atoms.forEach((a, i) => { a.m.position.copy(pos[i]); if (a.l) a.l.position.copy(pos[i]); });
    bonds.forEach(b => { const p = pos[b.i], q = pos[b.j], c = p.clone().lerp(q, .5); span(b.a, p, c, b.r); span(b.b, c, q, b.r); });
    draw();
  };
  const nums = () => { atoms.forEach((a, i) => { if (a.l) { mol.remove(a.l); a.l.material.map.dispose(); a.l = null; } const o = showO && tags; if (o || showN) { a.l = o ? label(tags[i][0], '#16191c', size * .15, { p: '#f0c79a', n: '#a9cdf2', z: '#ffffff' }[tags[i][1]] + 'eb') : label(i + 1, '#16191c', size * .17, '#ffffffe6'); mol.add(a.l); } }); place(); };
  const setO = v => { showO = !!v; $('oxn').setAttribute('aria-pressed', showO && !!tags); if (showO && tags) { showN = false; $('nums').setAttribute('aria-pressed', false); } nums(); };
  let auto = false, hush = false; const setN = v => { showN = v; if (v && showO) { showO = false; $('oxn').setAttribute('aria-pressed', false); } $('nums').setAttribute('aria-pressed', v); nums(); };
  const sKey = o => Sym.kind(o);

  function set(P, own, tg = null) {
    tags = tg; $('oxn').hidden = !tags; $('oxn').setAttribute('aria-pressed', showO && !!tags); stop(); clear(mol); clear(els); size = Math.max(1.6, ...P.map(a => Sym.len(a.p) + .5)); base = P.map(a => V(a.p)); pos = base.map(p => p.clone());
    const many = P.length > 40;
    atoms = P.map(a => { const m = new THREE.Mesh(ballG, mat(COL[a.el] || '#a0a8ad')); m.scale.setScalar(ball(a.el) * (many ? .75 : 1)); mol.add(m); return { m }; });
    bonds = [];
    const link = (i, j) => { const mk = e => { const m = new THREE.Mesh(stick, mat('#777b7f')); mol.add(m); return m; }; bonds.push({ i, j, a: mk(P[i].el), b: mk(P[j].el), r: many ? .065 : .08 }); };
    if (own) own.forEach(([i, j]) => link(i, j));
    else P.forEach((a, i) => P.forEach((b, j) => { if (j > i && !(a.el === 'H' && b.el === 'H') && Sym.len(a.p.map((c, k) => c - b.p[k])) < (rad(a.el) + rad(b.el)) * 1.25) link(i, j); }));
    cancelAnimationFrame(lk); world.quaternion.copy(HOME); zoom = 1;
    if (auto) { auto = false; showN = false; $('nums').setAttribute('aria-pressed', false); }
    frame(); nums();
  }
  function frame() {
    clear(xyz); const on = xyz.userData.on; if (!on) return; const c = css('--fg'), L = size * 1.25;
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((v, i) => { const m = new THREE.Mesh(stick, new THREE.MeshBasicMaterial({ color: lin(c) })); span(m, V([0, 0, 0]), V(v).multiplyScalar(L), size * .008); const l = label('xyz'[i], c, size * .22); l.position.copy(V(v).multiplyScalar(L * 1.09)); xyz.add(m, l); });
  }
  // list: [{t, axis, name}]
  function show(list) {
    clear(els); const L = size * 1.2, many = list.length > 14, c = css('--axis'), pc = css('--plane');
    list.forEach(e => {
      const u = V(e.axis);
      if (e.t === 'C' || e.t === 'S') {
        const m = new THREE.Mesh(stick, new THREE.MeshBasicMaterial({ color: lin(c), transparent: true, opacity: e.on || !list.some(x => x.on) ? (many ? .6 : 1) : .45 })); span(m, u.clone().multiplyScalar(-L), u.clone().multiplyScalar(L), size * (many ? .005 : e.on ? .016 : .009)); els.add(m);
        if (!many) { const l = label(e.name, c, size * .24); l.position.copy(u).multiplyScalar(L * 1.07); els.add(l); }
      }
      if (e.t === 's' || e.t === 'S') {
        const s = size * (e.t === 'S' ? .8 : 1.08), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), u);
        const m = new THREE.Mesh(new THREE.CircleGeometry(s, 64), new THREE.MeshBasicMaterial({ color: lin(pc), transparent: true, opacity: e.on ? .2 : many ? .02 : list.length > 5 ? .04 : list.some(x => x.on) ? .04 : .09, side: THREE.DoubleSide, depthWrite: false }));
        const r = new THREE.Mesh(new THREE.TorusGeometry(s, size * .006, 6, 96), new THREE.MeshBasicMaterial({ color: lin(pc), transparent: true, opacity: e.on ? .95 : many ? .3 : .55 })); m.quaternion.copy(q); r.quaternion.copy(q); m.renderOrder = 2; m.userData.n = u; els.add(m, r);
      }
      if (e.t === 'i') { const m = new THREE.Mesh(ballG, new THREE.MeshBasicMaterial({ color: lin(pc), depthTest: false, transparent: true })); m.scale.setScalar(size * .055); m.renderOrder = 8; els.add(m); }
    });
    draw();
  }
  let finish = null;
  const stop = () => { if (anim) cancelAnimationFrame(anim); anim = 0; const f = finish; finish = null; if (f) f(); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  function play(o, done) {
    stop(); if (!showN && !hush && !(showO && tags) && atoms.length <= 40) { auto = true; setN(true); } // čísla ukážu, kam sa ktorý atóm presunul
    if (o.perm && o.perm.every((x, i) => x === i)) { // atómy ostávajú na mieste, zabliká iba rovina
      const f = els.children.filter(x => x.userData.n && Math.abs(x.userData.n.dot(V(o.axis))) > .998), a0 = f.map(x => x.material.opacity), T0 = performance.now();
      finish = () => { f.forEach((x, i) => { x.material.opacity = a0[i]; }); draw(); done && done(); };
      const tk = n => { const t = Math.min(1, (n - T0) / 900); f.forEach((x, i) => { x.material.opacity = a0[i] + .35 * Math.sin(Math.PI * t); }); draw(); if (t < 1) anim = requestAnimationFrame(tk); else { anim = 0; stop(); } };
      anim = requestAnimationFrame(tk); return;
    }
     const from = pos.map(p => p.clone()), u = V(o.axis), k = sKey(o), th = 2 * Math.PI * (o.k > o.n / 2 ? o.k - o.n : o.k) / o.n;
    const at = t => {
      const e = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, two = k === 'S', a = e(two ? t * 2 : t), b = e(two ? t * 2 - 1 : t);
      from.forEach((p, i) => {
        const q = p.clone();
        if (k === 'i') q.multiplyScalar(1 - 2 * a); else { if (k === 'C' || k === 'S') q.applyAxisAngle(u, th * a); if (k === 's' || k === 'S') q.addScaledVector(u, -2 * b * q.dot(u)); }
        pos[i] = q;
      }); place();
    };
    finish = () => { at(1); done && done(); };
    if (calm.matches) return stop();
    const T0 = performance.now(), D = k === 'S' ? 2400 : k === 'E' ? 300 : 1500, tick = n => { const t = Math.min(1, (n - T0) / D); at(t); if (t < 1) anim = requestAnimationFrame(tick); else { anim = 0; stop(); } };
    anim = requestAnimationFrame(tick);
  }
  // plynulý návrat každého atómu na jeho pôvodné miesto
  const back = () => {
    stop(); const from = pos.map(p => p.clone()), T0 = performance.now(), at = t => { const e = t * t * (3 - 2 * t); pos = from.map((p, i) => p.clone().lerp(base[i], e)); place(); };
    finish = () => at(1); if (calm.matches) return stop();
    const tk = n => { const t = Math.min(1, (n - T0) / 900); at(t); if (t < 1) anim = requestAnimationFrame(tk); else { anim = 0; stop(); } }; anim = requestAnimationFrame(tk);
  };
  const reset = () => { finish = null; stop(); pos = base.map(p => p.clone()); place(); };
  // pohľad: pozdĺž osi, pri rovine zboku
  let lk = 0; const look = (axis, side) => {
    const u = V(axis).applyQuaternion(world.quaternion).normalize(), to = side ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1); if (u.dot(to) < 0) to.negate(); // kratšia cesta, os nemá smer
    const q0 = world.quaternion.clone(), q1 = new THREE.Quaternion().setFromUnitVectors(u, to).multiply(q0), T0 = performance.now(), D = calm.matches ? 1 : 500; cancelAnimationFrame(lk);
    const tk = n => { const t = Math.min(1, (n - T0) / D); world.quaternion.copy(q0).slerp(q1, t * t * (3 - 2 * t)); draw(); if (t < 1) lk = requestAnimationFrame(tk); }; lk = requestAnimationFrame(tk);
  };

  const turn = (dx, dy) => { world.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(dy, dx, 0))); draw(); }, setZoom = f => { zoom = Math.max(.5, Math.min(4, zoom * f)); draw(); };
  const pts = new Map(); let pinch = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pinch = 0; cancelAnimationFrame(lk); });
  cv.addEventListener('pointermove', e => {
    const p = pts.get(e.pointerId); if (!p) return; const q = [e.clientX, e.clientY];
    if (pts.size === 1) turn((q[0] - p[0]) * .009, (q[1] - p[1]) * .009);
    pts.set(e.pointerId, q);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) setZoom(d / pinch); pinch = d; }
  });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, e => { pts.delete(e.pointerId); pinch = 0; });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && (document.documentElement.scrollHeight > innerHeight + 2 || cv.closest('[data-sec=kar]'))) return; // kde sa stránka posúva, koliesko nepribližuje
    e.preventDefault(); setZoom(Math.exp(-e.deltaY * .01)); }, { passive: false });
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key]; if (k) { e.preventDefault(); turn(...k); } });
  $('zin').onclick = () => setZoom(1.25); $('zout').onclick = () => setZoom(.8); $('home').onclick = () => { cancelAnimationFrame(lk); world.quaternion.copy(HOME); zoom = 1; draw(); };
  $('nums').onclick = () => { auto = false; hush = showN; setN(!showN); };
  $('axes').onclick = e => { xyz.userData.on = !xyz.userData.on; e.currentTarget.setAttribute('aria-pressed', xyz.userData.on); frame(); draw(); };
  return { set, ox: v => setO(v), get oxOn() { return showO && !!tags; }, show, play, reset, back, look, stop, ok: true, busy: () => !!finish, retheme: frame };
})();
