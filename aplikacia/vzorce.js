/* Kreslenie ďalších druhov vzorcov (SVG): priestorové vzorce komplexov a molekúl, skeletové vzorce */
const Vzorce = (() => {
  const U = 62, f1 = x => x.toFixed(1), esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const W1 = { C: 12, H: 12, O: 13, N: 12.5, F: 10.5, S: 11.5, P: 11.5, B: 11.8, I: 5, K: 11.8, V: 12, U: 12.5, W: 16, h: 9.6, l: 4, r: 6.3, i: 4, e: 9.6, a: 9.3, s: 8.6, n: 9.6, u: 9.6, o: 9.8, d: 10, t: 6, b: 10, c: 9, g: 10, p: 10, m: 14.4, f: 5.6 }, wOf = s => [...s].reduce((a, c) => a + (/\d/.test(c) ? 7 : W1[c] || 11.5), 0);
  const parts = s => s.match(/[A-Z][a-z]?|\d+/g) || [];
  // popis atómu alebo ligandu: prvá časť je donor, ostatné sa píšu od neho vpravo alebo vľavo
  function label(tok, x, y, left, extra = '') {
    const T = tok.split('|'), a = T[0].replace(/\d+$/, ''), a2 = T[0].slice(a.length), rest = (left ? T.slice(1).reverse() : [a2, ...T.slice(1)]).join(''), wa = wOf(a), txt = (s, X, an) => { let dy = 0, o = ''; for (const p of parts(s)) { const d = /\d/.test(p); o += d ? `<tspan class="lw-s" dy="4">${p}</tspan>` : `<tspan${dy ? ' dy="-4"' : ''}>${p}</tspan>`; dy = d; } return `<text x="${f1(X)}" y="${f1(y + 5.6)}" text-anchor="${an}"${extra}>${o}</text>`; };
    if (left && a2) return { svg: txt(T[0], x + wa / 2, 'end'), l: wOf(T[0]) - wa / 2, r: wa / 2 };
    const w = wOf(rest); return { svg: `<text x="${f1(x)}" y="${f1(y + 5.6)}" text-anchor="middle"${extra}>${a}</text>` + (rest ? txt(rest, x + (left ? -1 : 1) * (wa / 2 + .4), left ? 'end' : 'start') : ''), l: wa / 2 + (left ? w : 0), r: wa / 2 + (left ? 0 : w) };
  }
  const box0 = () => { const b = [1e9, 1e9, -1e9, -1e9]; b.add = (x, y, l, r = l, v = l) => { b[0] = Math.min(b[0], x - l); b[2] = Math.max(b[2], x + r); b[1] = Math.min(b[1], y - v); b[3] = Math.max(b[3], y + v); }; return b; };
  const line = (x1, y1, x2, y2, c = '') => `<line${c ? ` class="${c}"` : ''} x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}"/>`;
  // väzba: z = 1 smeruje k pozorovateľovi (plný klin), −1 od neho (čiarkovaný klin)
  function bond(x1, y1, x2, y2, z = 0, o = 1, w = 5) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, c = (x2 - x1) / L, s = (y2 - y1) / L, P = (t, d) => f1(x1 + c * t - s * d) + ' ' + f1(y1 + s * t + c * d);
    if (o > 1) return (o === 2 ? [-2.7, 2.7] : o === 3 ? [-4.6, 0, 4.6] : [-6.9, -2.3, 2.3, 6.9]).map(d => line(x1 - s * d, y1 + c * d, x2 - s * d, y2 + c * d)).join('');
    if (z > 0) return `<path class="lw-w" d="M${P(0, -.7)}L${P(L, -w)}L${P(L, w)}L${P(0, .7)}Z"/>`;
    if (z < 0) { const n = Math.max(4, Math.round(L / 5)); let d = ''; for (let i = 0; i <= n; i++) { const t = L * i / n, h = .8 + (w - .8) * i / n; d += `M${P(t, -h)}L${P(t, h)}`; } return `<path class="lw-h" d="${d}"/>`; }
    return line(x1, y1, x2, y2);
  }
  // vzdialenosť okraja popisu od stredu donora v smere (c, s)
  const edge = (b, c, s) => { if (b.n) return 0; const X = c > 0 ? b.r : b.l, tx = Math.abs(c) > .01 ? (X + 3) / Math.abs(c) : 99, ty = Math.abs(s) > .01 ? 11.5 / Math.abs(s) : 99; return Math.max(10, Math.min(tx, ty, 34)); };
  const wrap = (b, out, lab, cls, p = 5) => { const w = b[2] - b[0] + 2 * p, h = b[3] - b[1] + 2 * p; return { svg: `<svg class="lw ${cls || ''}" viewBox="${f1(b[0] - p)} ${f1(b[1] - p)} ${f1(w)} ${f1(h)}" role="img" aria-label="${esc(lab || '')}">${out}</svg>`, w, h }; };
  const NAMES = { NO3: 'NO₃', CO3: 'CO₃' };

  // o = kresba z komplexy.json, st: 'k' kliny, 'r' čiarkovaná rovina, 'd' donorové väzby
  function complex(o, { st = 'k', q = 0, label: lab = '' } = {}) {
    const plane = st !== 'k' && o.p && o.d[0].length > 4, M = (o.mp || [[0, 0, 0]]).map(p => [p[0] * U, -p[1] * U]), b = box0(), bd = [], top = [];
    const Z = plane && st === 'd' ? 1.45 : 1, D = o.d.map(d => { const x = (plane ? d[4] : d[1]) * U * Z, y = -(plane ? d[5] : d[2]) * U * Z, left = x < -9; return { x, y, z: plane ? 0 : d[3], left, t: d[0], ...label(d[0], x, y, left) }; });
    const mR = o.m.map(m => ({ ...label(m, 0, 0, false) }));
    D.forEach(d => { top.push(d.svg); b.add(d.x, d.y, d.l, d.r, 12); });
    o.m.forEach((m, i) => { top.push(label(m, M[i][0], M[i][1], false, ' class="lw-m"').svg); b.add(M[i][0], M[i][1], 12); });
    const link = (i, j, z, dn, r = 1) => {
      const [x1, y1] = M[i], d = D[j], L = Math.hypot(d.x - x1, d.y - y1) || 1, c = (d.x - x1) / L, s = (d.y - y1) / L, a = edge(mR[i], c, s), e = L - edge(d, -c, -s);
      if (st === 'd' && dn) { const g = e - 3, P = (t, w) => f1(x1 + c * t - s * w) + ' ' + f1(y1 + s * t + c * w); bd.push(line(x1 + c * (a + 7), y1 + s * (a + 7), x1 + c * (g - 4), y1 + s * (g - 4)), `<path class="lw-w" d="M${P(a, 0)}L${P(a + 9, 4.2)}L${P(a + 9, -4.2)}Z"/>`, ...[-3.3, 3.3].map(w => `<circle class="lw-p" cx="${P(g, w).split(' ')[0]}" cy="${P(g, w).split(' ')[1]}" r="1.7"/>`)); }
      else bd.push(bond(x1 + c * a, y1 + s * a, x1 + c * e, y1 + s * e, z, r));
    };
    const oxo = o.d.map((d, i) => d[0] === 'O' && !(o.l || []).some(l => l.includes(i)) && !(o.a || []).some(l => l[0] === i || l[1] === i)), yl = oxo.some(x => x) && oxo.filter(x => x).length < 3 && D.every((d, i) => !oxo[i] || !d.z) && !o.mp; // oxidoligand má s kovom dvojitú väzbu
    const pair = new Set((o.l || []).filter(l => l[2] === 2).flatMap(l => l.slice(0, 2)));
    if (o.b) o.b.forEach(([i, j]) => link(i, j, D[j].z, true)); else D.forEach((d, j) => { if (!pair.has(j)) link(0, j, d.z, true, yl && oxo[j] ? 2 : 1); });
    (o.mm || []).forEach(([i, j, r]) => { const [x1, y1] = M[i], [x2, y2] = M[j], L = Math.hypot(x2 - x1, y2 - y1) || 1, c = (x2 - x1) / L, s = (y2 - y1) / L, a = edge(mR[i], c, s), e = L - edge(mR[j], -c, -s); if (e > a) bd.push(bond(x1 + c * a, y1 + s * a, x1 + c * e, y1 + s * e, 0, r || 1)); });
    (o.l || []).forEach(([i, j, r]) => { // väzba vnútri ligandu (O–O, C=C)
      const p = D[i], w = D[j], L = Math.hypot(w.x - p.x, w.y - p.y) || 1, c = (w.x - p.x) / L, s = (w.y - p.y) / L, a = edge(p, c, s), e = L - edge(w, -c, -s); if (e > a) bd.push(bond(p.x + c * a, p.y + s * a, p.x + c * e, p.y + s * e, 0, r));
      if (r === 2) { const mx = (p.x + w.x) / 2, my = (p.y + w.y) / 2, R = Math.hypot(mx, my) || 1, k = 1 - 6 / R; bd.push(line(mx / R * 13, my / R * 13, mx * k, my * k)); }
    });
    if (plane) { const P = o.p; P.forEach((i, k) => { const p = D[i], w = D[P[(k + 1) % P.length]], L = Math.hypot(w.x - p.x, w.y - p.y), c = (w.x - p.x) / L, s = (w.y - p.y) / L, a = edge(p, c, s) + 1, e = L - edge(w, -c, -s) - 1; if (e > a && !(o.a || []).some(r => r.includes(i) && r.includes(P[(k + 1) % P.length]))) bd.push(line(p.x + c * a, p.y + s * a, p.x + c * e, p.y + s * e, 'lw-pl')); }); }
    const cx = M.reduce((a, p) => a + p[0], 0) / M.length, cy = M.reduce((a, p) => a + p[1], 0) / M.length;
    (o.a || []).forEach(([i, j, n]) => { // chelátový kruh: oblúk medzi donormi
      const p = D[i], w = D[j], mx = (p.x + w.x) / 2 - cx, my = (p.y + w.y) / 2 - cy, R = Math.hypot(mx, my), dx = w.x - p.x, dy = w.y - p.y, L = Math.hypot(dx, dy) || 1; let nx = -dy / L, ny = dx / L; if (nx * mx + ny * my < 0) { nx = -nx; ny = -ny; }
      const bul = Math.min(34, 12 + L * .28), qx = cx + mx + nx * bul * 1.9, qy = cy + my + ny * bul * 1.9, tr = (d, X, Y) => { const l = Math.hypot(X - d.x, Y - d.y) || 1, c = (X - d.x) / l, s = (Y - d.y) / l, e = edge(d, c, s); return [d.x + c * e, d.y + s * e]; }, A = tr(p, qx, qy), B = tr(w, qx, qy);
      bd.push(`<path class="lw-a" d="M${f1(A[0])} ${f1(A[1])}Q${f1(qx)} ${f1(qy)} ${f1(B[0])} ${f1(B[1])}"/>`); const tx = cx + mx + nx * (bul + 12), ty = cy + my + ny * (bul + 9); b.add(tx, ty, 6);
      if (n && n !== 'edta') { const g = Math.abs(nx) > .5, an = g ? (nx > 0 ? 'start' : 'end') : 'middle', yy = ty + (g ? 4 : ny > 0 ? 10 : 0), sc = NAMES[n] || n, wN = sc.length * 7.5; top.push(`<text class="lw-n" x="${f1(tx)}" y="${f1(yy)}" text-anchor="${an}">${sc}</text>`); b.add(tx, yy - 4, an === 'end' ? wN : an === 'middle' ? wN / 2 : 2, an === 'start' ? wN : an === 'middle' ? wN / 2 : 2, 9); }
    });
    (o.r || []).forEach(r => { // aromatický kruh viazaný celou plochou
      const P = r.map(p => [p[0] * U, -p[1] * U, p[2]]), X = P.reduce((a, p) => a + p[0], 0) / P.length, Y = P.reduce((a, p) => a + p[1], 0) / P.length, in2 = P.map(p => f1(X + (p[0] - X) * .62) + ' ' + f1(Y + (p[1] - Y) * .62)), L = Math.hypot(X, Y), rx = Math.max(...P.map(p => Math.abs(p[0] - X))) * .56, ry = Math.max(...P.map(p => Math.abs(p[1] - Y))) * .56;
      P.forEach((p, i) => { const w = P[(i + 1) % P.length], f = p[2] + w[2] > .35; bd.push(line(p[0], p[1], w[0], w[1], f ? 'lw-f' : '')); b.add(p[0], p[1], 4); });
      const A = Math.atan2(P[0][1] - Y, P[0][0] - X); if (Math.min(rx, ry) > 3) { let d = ''; for (let k = 0; k <= 40; k++) { const g = k / 40 * P.length, i = Math.floor(g) % P.length, u = g - Math.floor(g), p = P[i], w = P[(i + 1) % P.length], n = P.length, a0 = Math.PI / n, sc = Math.cos(a0) / Math.cos(u * 2 * a0 - a0), k2 = .58 / sc * Math.cos(a0) * 1; d += (k ? 'L' : 'M') + f1(X + (p[0] + (w[0] - p[0]) * u - X) * k2) + ' ' + f1(Y + (p[1] + (w[1] - p[1]) * u - Y) * k2); } bd.push(`<path class="lw-a" d="${d}"/>`); }
      const c = X / L, s = Y / L, e = L - (Math.abs(s) > .8 ? 1 : 2); if (e > 16) { if (st === 'd') { const Q = (t, w) => f1(c * t - s * w) + ' ' + f1(s * t + c * w); bd.push(line(c * 21, s * 21, c * e, s * e), `<path class="lw-w" d="M${Q(13, 0)}L${Q(22, 4.2)}L${Q(22, -4.2)}Z"/>`); } else bd.push(line(c * 13, s * 13, c * e, s * e)); }
    });
    let br = '';
    if (q) { const p = 9, x0 = b[0] - p - 4, x1 = b[2] + p + 4, y0 = b[1] - p, y1 = b[3] + p, n = Math.abs(q), s = (n > 1 ? n : '') + (q > 0 ? '+' : '−'); br = `<path class="lw-br" d="M${f1(x0 + 7)} ${f1(y0)}H${f1(x0)}V${f1(y1)}h7M${f1(x1 - 7)} ${f1(y0)}H${f1(x1)}V${f1(y1)}h-7"/><text class="lw-e" x="${f1(x1 + 5)}" y="${f1(y0 + 7)}">${s}</text>`; b[0] = x0 - 1; b[1] = y0 - 6; b[2] = x1 + 9 + s.length * 8; b[3] = y1 + 1; }
    return wrap(b, `<g class="lw-b">${bd.join('')}</g>${top.join('')}${br}`, lab, 'cx');
  }

  // geometrický vzorec molekuly: g = { e: prvky, x: [[x, y]], b: [[i, j, rád, z]] }
  function geo(g, { q = 0, label: lab = '' } = {}) {
    const b = box0(), P = g.x.map(p => [p[0] * U * 1.04, -p[1] * U * 1.04]), bd = [], top = [], lf = P.map((p, i) => g.b.reduce((a, [m, n]) => m === i ? a + Math.sign(Math.round((P[n][0] - p[0]) / 8)) : n === i ? a + Math.sign(Math.round((P[m][0] - p[0]) / 8)) : a, 0) > 0), Q = P.map((p, i) => g.e[i] ? label(g.e[i], p[0], p[1], lf[i]) : { svg: '', l: 0, r: 0, n: 1 });
    g.b.forEach(([i, j, o, z]) => { const zz = z, a = i, c = j, [x1, y1] = P[a], [x2, y2] = P[c], L = Math.hypot(x2 - x1, y2 - y1) || 1, co = (x2 - x1) / L, s = (y2 - y1) / L, A = edge(Q[a], co, s), E = L - edge(Q[c], -co, -s); if (E - A > 2) bd.push(zz === 2 ? line(x1 + co * A, y1 + s * A, x1 + co * E, y1 + s * E, 'lw-f') : bond(x1 + co * A, y1 + s * A, x1 + co * E, y1 + s * E, zz, o)); });
    P.forEach(([x, y], i) => { top.push(Q[i].svg); b.add(x, y, Q[i].l, Q[i].r, 11); });
    let br = ''; if (q) { const p = 8, x0 = b[0] - p - 3, x1 = b[2] + p + 3, y0 = b[1] - p, y1 = b[3] + p, n = Math.abs(q), s = (n > 1 ? n : '') + (q > 0 ? '+' : '−'); br = `<path class="lw-br" d="M${f1(x0 + 7)} ${f1(y0)}H${f1(x0)}V${f1(y1)}h7M${f1(x1 - 7)} ${f1(y0)}H${f1(x1)}V${f1(y1)}h-7"/><text class="lw-e" x="${f1(x1 + 5)}" y="${f1(y0 + 7)}">${s}</text>`; b[0] = x0 - 1; b[1] = y0 - 6; b[2] = x1 + 9 + s.length * 8; b[3] = y1 + 1; }
    return wrap(b, `<g class="lw-b">${bd.join('')}</g>${top.join('')}${br}`, lab, 'gm');
  }

  // skeletový vzorec: s = { a: [[prvok alebo 0, x, y, H, náboj]], b: [[i, j, rád, klin, strana]] }
  function skel(s, { label: lab = '' } = {}) {
    const b = box0(), K = 44, A = s.a.map(a => ({ e: a[0] || '', x: a[1] * K, y: -a[2] * K, h: a[3] || 0, q: a[4] || 0 })), bd = [], top = [], nb = A.map(() => []); s.b.forEach(([i, j]) => { nb[i].push(j); nb[j].push(i); });
    A.forEach((a, i) => {
      b.add(a.x, a.y, 5); if (!a.e) return; const sx = nb[i].reduce((v, j) => v + Math.sign(Math.round((A[j].x - a.x) / 6)), 0), left = a.h > 0 && sx > 0; a.L = label(a.e + (a.h ? '|H' + (a.h > 1 ? a.h : '') : ''), a.x, a.y, left); a.svg = a.L.svg;
      if (a.q) { const n = Math.abs(a.q), t = (n > 1 ? n : '') + (a.q > 0 ? '+' : '−'), X = a.x + (left ? wOf(a.e) / 2 : a.L.r) + 1; a.svg += `<text class="lw-e sm" x="${f1(X)}" y="${f1(a.y - 4)}">${t}</text>`; b.add(X + 5, a.y - 6, 8); }
      top.push(a.svg); b.add(a.x, a.y, a.L.l, a.L.r, 11);
    });
    s.b.forEach(([i, j, o, z, sd]) => {
      const p = A[i], w = A[j], L = Math.hypot(w.x - p.x, w.y - p.y) || 1, c = (w.x - p.x) / L, v = (w.y - p.y) / L, a = p.L ? edge(p.L, c, v) : 0, e = L - (w.L ? edge(w.L, -c, -v) : 0), at = t => [p.x + c * t, p.y + v * t];
      if (o === 1) { bd.push(bond(...at(a), ...at(e), z || 0, 1, 4)); return; }
      if (o === 3) { bd.push(bond(...at(a), ...at(e), 0, 3)); return; }
      if (sd) { const d = 5.4 * sd, s1 = p.L ? a : 6, s2 = w.L ? e : L - 6; bd.push(line(...at(a), ...at(e)), line(p.x + c * s1 - v * d, p.y + v * s1 + c * d, p.x + c * s2 - v * d, p.y + v * s2 + c * d)); }
      else bd.push(bond(...at(a), ...at(e), 0, 2));
    });
    return wrap(b, `<g class="lw-b">${bd.join('')}</g>${top.join('')}`, lab, 'sk', 8);
  }
  // Fischerova projekcia: zvislý reťazec, H a OH vodorovne; f = [horná skupina, vzor R/L, dolná skupina, 0 | 1 = C=O | 2 = CH2 pod hornou skupinou]
  function fischer([top, pat, bot, mode], { label: lab = '' } = {}) {
    const b = box0(), H = 40, X = 40, bd = [], tx = [], T = { CHO: 'C|HO', CH2OH: 'C|H2|OH', COOH: 'C|OOH' }, put = (s, x, y, left) => { const l = label(s, x, y, left); tx.push(l.svg); b.add(x, y, l.l, l.r, 11); }; let y = 0; put(T[top], 0, 0);
    const down = () => { bd.push(line(0, y + 11, 0, y + H - 11)); y += H; }; let first = true;
    if (mode) { down(); put(mode === 1 ? 'C' : 'C|H2', 0, y); if (mode === 1) { bd.push(bond(9, y, X - 10, y, 0, 2)); put('O', X, y); } }
    for (const c of pat) { bd.push(line(0, y + (first ? 11 : 0), 0, y + H)); y += H; first = false; bd.push(line(-X + 9, y, X - 9, y)); put(c === 'R' ? 'O|H' : 'H', X, y); put(c === 'L' ? 'O|H' : 'H', -X, y, true); }
    bd.push(line(0, y, 0, y + H - 11)); y += H; put(T[bot], 0, y); return wrap(b, `<g class="lw-b">${bd.join('')}</g>${tx.join('')}`, lab, 'sk', 6);
  }
  return { complex, geo, skel, fischer };
})();
if (typeof module !== 'undefined') module.exports = Vzorce;
