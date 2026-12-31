/* Druhy vzorcov tej istej látky (stechiometrický, molekulový, funkčný…) a molárna hmotnosť */
const Druhy = (() => {
  let AW = {}, V = {};
  const init = d => { AW = d.aw; V = d.v; };
  // poradie prvkov vo vzorci od najmenej po najviac elektronegatívny (IUPAC 2005, tabuľka VI)
  const ORD = 'Rn Xe Kr Ar Ne He Fr Cs Rb K Na Li Ra Ba Sr Ca Mg Be Lr No Md Fm Es Cf Bk Cm Am Pu Np U Pa Th Ac Lu Yb Tm Er Ho Dy Tb Gd Eu Sm Pm Nd Pr Ce La Y Sc Hf Zr Ti Ta Nb V W Mo Cr Re Tc Mn Os Ru Fe Ir Rh Co Pt Pd Ni Au Ag Cu Hg Cd Zn Tl In Ga Al B Pb Sn Ge Si C Bi Sb As P N H Po Te Se S O At I Br Cl F'.split(' ');
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; }, bare = f => f.split('^')[0], charge = f => { const k = /\^(\d*)([+-])$/.exec(f || ''); return k ? (+k[1] || 1) * (k[2] === '-' ? -1 : 1) : 0; };
  const AB = { en: 'C2H8N2', bpy: 'C10H8N2', phen: 'C12H8N2', gly: 'C2H4NO2', edta: 'C10H12N2O8', py: 'C5H5N', dmgH: 'C4H7N2O2', PPh3: 'C18H15P', acac: 'C5H7O2' };
  function parse(f) { // zátvorky, hranaté zátvorky, skratky ligandov a hydráty
    const at = {}; bare(f).replace(/^(cis|trans|fac|mer)-/, '').replace(/\((en|bpy|phen|gly|edta|py|dmgH|PPh3|acac)\)/g, (m, a) => `(${AB[a]})`).split('·').forEach(p => {
      const m0 = /^(\d*)(.*)$/.exec(p), st = [{}]; for (const t of m0[2].matchAll(/([A-Z][a-z]?)(\d*)|([([])|([)\]])(\d*)/g)) { const o = st[st.length - 1]; if (t[1]) o[t[1]] = (o[t[1]] || 0) + (+t[2] || 1); else if (t[3]) st.push({}); else { const g = st.pop(), u = st[st.length - 1]; for (const e in g) u[e] = (u[e] || 0) + g[e] * (+t[5] || 1); } }
      for (const e in st[0]) at[e] = (at[e] || 0) + st[0][e] * (+m0[1] || 1);
    }); return at;
  }
  const count = x => { if (!x.a) return parse(x.f); const o = {}; x.a.forEach(a => { o[a[0]] = (o[a[0]] || 0) + 1; }); return o; };
  const mass = x => { const c = count(x); let m = 0, ap = false; for (const e in c) { if (!AW[e]) return null; m += c[e] * +AW[e][0]; ap = ap || !!AW[e][4]; } return { m, ap }; };
  const massT = x => { const r = mass(x); return r && (r.ap ? '≈ ' + Math.round(r.m) : r.m.toFixed(2).replace('.', ',')); };
  const join = (c, k) => k.map(e => e + (c[e] > 1 ? c[e] : '')).join('');
  const simple = f => { const k = f.match(/[A-Z][a-z]?/g) || []; return !/[()[\]·^–-]|^\d/.test(f) && new Set(k).size === k.length; };
  const org = x => x.c === 's-og' || !!(V[x.id] && V[x.id].o), dom = x => org(x) ? 'o' : 'a';
  function order(c, f, x) { // poradie: organické látky podľa Hilla, ostatné podľa elektronegativity
    const k = Object.keys(c); if (f && simple(f)) return f.match(/[A-Z][a-z]?/g);
    if (c.C && k.length > 1 && (x.a || org(x))) return ['C', ...(c.H ? ['H'] : []), ...k.filter(e => e !== 'C' && e !== 'H').sort()];
    k.sort((a, b) => ORD.indexOf(a) - ORD.indexOf(b)); return x.c === 'acid' ? ['H', ...k.filter(e => e !== 'H')] : k; // kyseliny začínajú vodíkom
  }
  // textové druhy vzorcov
  function text(x) {
    const o = {}, c = count(x), k = order(c, bare(x.f || ''), x), q = charge(x.f), salt = !x.a, v = V[x.id] || {};
    if (!q && k.length > 1) { const g = k.map(e => c[e]).reduce(gcd), r = {}; k.forEach(e => { r[e] = c[e] / g; }); o.em = join(r, k); }
    if (!q && (!salt || x.mk)) o.mo = salt ? x.mk : join(c, k);
    if (v.ra) o.ra = v.ra; if (v.fu) o.fu = v.fu; else if (salt && x.f !== o.em && !x.mk) o.fu = x.f; else if (o.mo && x.f && x.c !== 'kom' && x.f !== o.mo && !simple(x.f)) o.fu = x.f;
    return o;
  }
  const draw = x => { const v = V[x.id] || {}, o = {}; if (x.l) { o.el = 1; if (x.l.e.length > 1 || x.l.h && x.l.h.some(n => n)) o.st = 1; } if (v.cx) { o.ge = 1; o.do = 1; } else if (v.gm) o.ge = 1; if (v.sk) o.sk = 1; return o; };
  // druhy látok v zozname: skupiny s nadpisom, rovnaké zlúčeniny (molekuly aj tuhé látky) sú spolu
  const KG = { a: [['zl', ['el', 'hyd', 'oxi', 's-po', 'su', 'hal', 'ni', 's-ka', 'klt']], ['ky', ['acid', 's-oh']], ['so', ['s-si', 's-no', 's-uh', 's-fo', 's-ha', 's-bo', 's-kv', 's-ps', 's-mx']], ['io', ['ion', 'kom', 's-ks']]], o: [['mo', ['uhl', 'aro', 'hdr', 'kys', 'dus', 'het']], ['is', ['ion', 's-og']]] };
  const KM = { 's-ox': 'oxi', 's-su': 'su', 's-hg': 'hal', 's-ni': 'ni' }, kind = x => { // starý kód skupiny z údajov na druh látky
    if (KM[x.c]) return KM[x.c]; if (x.c === 's-ka') return /fosfid/.test(x.sk[0]) ? 'ni' : x.c; if (x.c !== 'ox') return x.c;
    const n = x.sk.slice(0, 2).join(' '); return /nitrid/.test(n) ? 'ni' : /fluorid/.test(n) ? 'hal' : /O(?![a-z])/.test(x.f) ? 'oxi' : 'su';
  };
  const kindN = (k, t) => t.kn[k] || (k.startsWith('s-') ? t.sol.cat[k.slice(2)] : t.cat[k]), kindOld = k => k === 'ox' ? 'oxi' : KM[k] || k;
  return { init, count, mass, massT, text, draw, dom, org, charge, bare, KG, kind, kindN, kindOld, get V() { return V; }, get AW() { return AW; } };
})();
if (typeof module !== 'undefined') module.exports = Druhy;
