// Živé 3D modely na úvodnej stránke: molekula za nadpisom a ukážka operácií symetrie.
(() => {
  const src = document.getElementById('modely'); if (!src || !window.THREE) return;
  const D = JSON.parse(src.textContent), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const COL = { H: '#b4b3af', C: '#101010', N: '#2d54ab', O: '#b83322', F: '#86ad62', S: '#d6a51d', Fe: '#b35c2b', Xe: '#5b98a8' }, RAD = { H: .31, C: .76, N: .71, O: .66, F: .57, S: 1.05, Fe: 1.32, Xe: 1.4 };
  const ball = e => .16 + .28 * Math.sqrt(RAD[e]) * (e === 'H' ? .75 : 1), V = a => new THREE.Vector3(a[0], a[1], a[2]), UP = new THREE.Vector3(0, 1, 0), lin = c => new THREE.Color(c).convertSRGBToLinear();
  const G = new THREE.SphereGeometry(1, 48, 32), ROD = new THREE.CylinderGeometry(1, 1, 1, 20), ease = t => t * t * (3 - 2 * t);

  function stage(cv, o) {
    let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return null; }
    R.outputEncoding = THREE.sRGBEncoding;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 200), world = new THREE.Group(), mol = new THREE.Group(), els = new THREE.Group(); scene.add(world); world.add(els, mol);
    { // mäkké svetlá, ktoré sa odrážajú v atómoch
      const e = new THREE.Scene(), p = (w, h, x, y, z, k, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
      e.background = new THREE.Color(.03, .03, .032); p(5, 4, -5, 6, 6, 9); p(3, 7, 9, 2, -5, 11, 0xffe9d2); p(2, 6, -9, 0, -4, 6, 0xdfe9ff); p(6, 2, 2, 9, -3, 5); p(2, 1.4, 4, -5, 7, 1.6);
      const g = new THREE.PMREMGenerator(R); scene.environment = g.fromScene(e, .02).texture; g.dispose();
    }
    const L = new THREE.DirectionalLight(0xffffff, .75); L.position.set(-4, 5, 6); scene.add(L);
    const mats = {}, mat = (c, r = .3) => mats[c] = mats[c] || new THREE.MeshPhysicalMaterial({ color: lin(c), roughness: r, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .5 });
    let atoms = [], bonds = [], pos = [], base = [], size = 3, run = false, last = 0, act = null, vx = 0, vy = 0, hold = false, next = 0, cur = null, seen = true;
    const span = (m, a, b, r) => { const d = b.clone().sub(a), l = d.length(); m.visible = l > .01; m.position.copy(a).addScaledVector(d, .5); m.scale.set(r, l, r); if (l > .01) m.quaternion.setFromUnitVectors(UP, d.normalize()); };
    const place = () => { atoms.forEach((a, i) => { a.m.position.copy(pos[i]); if (a.l) a.l.position.copy(pos[i]); }); bonds.forEach(b => span(b.m, pos[b.i], pos[b.j], .075)); };
    const label = t => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128; g.fillStyle = '#ffffffee'; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fill(); g.fillStyle = '#161616'; g.font = '600 62px Geist,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 64, 68); const x = new THREE.CanvasTexture(c); x.encoding = THREE.sRGBEncoding; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: x, depthTest: false, transparent: true })); s.scale.setScalar(.62); s.renderOrder = 9; return s; };
    const ring = (n, r, op) => { const p = []; for (let i = 0; i <= 160; i++) p.push(new THREE.Vector3(Math.cos(i / 80 * Math.PI) * r, Math.sin(i / 80 * Math.PI) * r, 0)); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), new THREE.LineBasicMaterial({ color: INK('#ffffff', '#000000'), transparent: true, opacity: op })); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(n)); return l; };
    const line = (u, r, op) => new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(u).multiplyScalar(-r), V(u).multiplyScalar(r)]), new THREE.LineBasicMaterial({ color: INK('#ffffff', '#000000'), transparent: true, opacity: op }));
    const draw = () => { const d = size * o.dist / Math.min(1, cam.aspect * o.slim); cam.position.set(0, 0, d); cam.near = d / 20; cam.far = d * 4; if (o.shift) cam.setViewOffset(cv.width, cv.height, 0, cv.height * o.shift(), cv.width, cv.height); cam.updateProjectionMatrix(); R.render(scene, cam); };
    const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(w, h, false); cam.aspect = w / h; draw(); };
    function set(id) {
      const m = D[id]; cur = m; act = null; while (mol.children.length) mol.remove(mol.children[0]); while (els.children.length) els.remove(els.children[0]);
      base = m.a.map(a => V(a.slice(1))); pos = base.map(p => p.clone()); size = Math.max(...m.a.map((a, i) => base[i].length() + ball(a[0])));
      atoms = m.a.map((a, i) => { const x = new THREE.Mesh(G, mat(COL[a[0]])); x.scale.setScalar(ball(a[0])); mol.add(x); const q = { m: x }; if (o.num && a[0] === 'F') { q.l = label(o.num.indexOf(i) + 1); mol.add(q.l); } return q; });
      bonds = []; m.a.forEach((a, i) => m.a.forEach((b, j) => { if (j > i && !(a[0] === 'H' && b[0] === 'H') && base[i].distanceTo(base[j]) < (RAD[a[0]] + RAD[b[0]]) * 1.25) { const x = new THREE.Mesh(ROD, mat('#6d7175', .4)); mol.add(x); bonds.push({ i, j, m: x }); } }));
      if (o.faint) { m.s.forEach(n => els.add(ring(n, size * 1.18, o.faint))); if (m.c) els.add(line(m.c[1], size * 1.42, o.faint * 1.6)); }
      world.quaternion.setFromEuler(new THREE.Euler(...(m.e || o.view))); place(); next = performance.now() + 2600; draw();
    }
    // zvýrazní prvok a vykoná operáciu
    function show(x) {
      while (els.children.length) els.remove(els.children[0]); const u = x.u, r = size * 1.12;
      if (x.t === 's' || x.t === 'S') { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 96), new THREE.MeshBasicMaterial({ color: INK('#ffffff', '#5b7591'), transparent: true, opacity: .13, side: THREE.DoubleSide, depthWrite: false })); d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(u)); els.add(d, ring(u, r, .75)); }
      if (x.t === 'C' || x.t === 'S') { const m = new THREE.Mesh(ROD, new THREE.MeshBasicMaterial({ color: INK('#ffffff', '#111111') })); span(m, V(u).multiplyScalar(-size * 1.2), V(u).multiplyScalar(size * 1.2), size * .012); els.add(m); }
      if (x.t === 'i') { const m = new THREE.Mesh(G, new THREE.MeshBasicMaterial({ color: INK('#ffffff', '#111111'), depthTest: false, transparent: true })); m.scale.setScalar(size * .05); m.renderOrder = 8; els.add(m); }
      draw();
    }
    function op(x, ms) {
      if (act) { pos = act.to; place(); } const from = pos.map(p => p.clone()), u = V(x.u), at = t => {
        const two = x.t === 'S', a = ease(Math.min(1, two ? t * 2 : t)), b = ease(Math.max(0, two ? t * 2 - 1 : t));
        return from.map(p => { const q = p.clone(); if (x.t === 'i') return q.multiplyScalar(1 - 2 * a); if (x.t !== 's') q.applyAxisAngle(u, 2 * Math.PI / x.n * a); if (x.t !== 'C') q.addScaledVector(u, -2 * b * q.dot(u)); return q; });
      };
      if (calm.matches) { pos = at(1); place(); draw(); return; }
      act = { at, to: at(1), t0: performance.now(), ms }; wake();
    }
    const Q = new THREE.Quaternion(), E = new THREE.Euler();
    function tick(now) {
      run = false; if (!seen) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      if (act) { const t = Math.min(1, (now - act.t0) / act.ms); pos = t < 1 ? act.at(t) : act.to; if (t === 1) act = null; place(); }
      if (!hold) { vx *= Math.exp(-dt * 2.2); vy *= Math.exp(-dt * 2.2); const s = calm.matches ? 0 : o.spin; world.quaternion.premultiply(Q.setFromEuler(E.set(vy * dt, (vx + s) * dt, 0))); }
      if (o.auto && !act && now > next && cur.c && !calm.matches) { op({ t: 'C', n: cur.c[0], u: cur.c[1] }, 1900); next = now + 6200; }
      draw(); if (act || hold || Math.abs(vx) + Math.abs(vy) > .01 || (o.spin && !calm.matches)) wake();
    }
    const wake = () => { if (!run && seen) { run = true; requestAnimationFrame(tick); } };
    new ResizeObserver(fit).observe(cv);
    new IntersectionObserver(e => { seen = e[0].isIntersecting; last = performance.now(); wake(); if (seen && o.enter) { o.enter(); o.enter = null; } }, { threshold: o.enter ? .5 : 0 }).observe(cv);
    let p = null;
    cv.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !o.touch) return; p = [e.clientX, e.clientY, e.timeStamp]; hold = true; cv.setPointerCapture(e.pointerId); wake(); });
    cv.addEventListener('pointermove', e => { if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1], dt = Math.max(8, e.timeStamp - p[2]) / 1000; world.quaternion.premultiply(Q.setFromEuler(E.set(dy * .008, dx * .008, 0))); vx = Math.max(-6, Math.min(6, dx * .008 / dt)); vy = Math.max(-6, Math.min(6, dy * .008 / dt)); p = [e.clientX, e.clientY, e.timeStamp]; o.drag && o.drag(true); });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { if (!p) return; p = null; hold = false; o.drag && o.drag(false); wake(); });
    return { set, show, op, fit };
  }

  /* molekula za nadpisom */
  const hero = document.querySelector('.hero'), hc = document.getElementById('hero3d'), now = document.getElementById('now');
  const H = stage(hc, { dist: 4.75, slim: 1.35, spin: .16, faint: .15, auto: true, view: [.35, .5, 0], drag: v => hero.classList.toggle('drag', v) });
  if (H) {
    let cur = 'ferocen', wait = 0; H.set(cur); hc.classList.add('on');
    const swap = id => { clearTimeout(wait); if (id === cur) return; wait = setTimeout(() => { cur = id; hc.classList.remove('on'); setTimeout(() => { H.set(id); now.innerHTML = D[id].h; now.href = now.href.replace(/#.*$/, '#' + id); hc.classList.add('on'); }, calm.matches ? 0 : 240); }, 90); };
    document.querySelectorAll('[data-m]').forEach(a => { a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') swap(a.dataset.m); }); a.addEventListener('pointerleave', () => clearTimeout(wait)); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) swap(a.dataset.m); }); });
  } else document.body.classList.add('no3d');

  /* ukážka operácií na fluoride xenoničitom */
  const oc = document.getElementById('ops3d'), B = [...document.querySelectorAll('[data-op]')], say = document.getElementById('opsay');
  const go = b => { const x = JSON.parse(b.dataset.op); B.forEach(y => y.setAttribute('aria-pressed', y === b)); say.innerHTML = b.dataset.say; O.show(x); O.op(x, x.t === 'S' ? 2400 : 1500); };
  const O = oc && stage(oc, { dist: 5.3, slim: 1, spin: 0, num: D.xef4.a.map((a, i) => a[0] === 'F' ? i : -1).filter(i => i >= 0), touch: false, view: [-1.12, 0, -.5], enter: () => go(B[0]) });
  if (O) { O.set('xef4'); B.forEach(b => { b.onclick = () => go(b); }); }
  document.fonts && document.fonts.ready.then(() => { if (O) O.set('xef4'); });
  document.addEventListener('tema', () => { if (O) { O.set('xef4'); const b = B.find(y => y.getAttribute('aria-pressed') === 'true'); if (b) O.show(JSON.parse(b.dataset.op)); } if (H) H.set(now.href.replace(/.*#/, '')); });
})();
