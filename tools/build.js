// Vytvorí statické stránky webu: node tools/build.js
// Pri zmene adresy stačí upraviť BASE.
const BASE = 'https://chemsymmetry.github.io/', REPO = 'https://github.com/chemsymmetry/chemsymmetry.github.io', DATE = process.env.DATE || new Date().toISOString().slice(0, 10);
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), A = path.join(root, 'aplikacia/');
const C = require('./content.js'), Sym = require(A + 'engine.js'), Lewis = require(A + 'lewis.js'), Vz = require(A + 'vzorce.js'), Druhy = require(A + 'druhy.js'), Ox = require(A + 'oxidacne.js'), { T, LIG, SOURCES, MORE } = require(A + 'i18n.js'), M = JSON.parse(fs.readFileSync(A + 'molecules.json', 'utf8')), N = M.length, SO = JSON.parse(fs.readFileSync(A + 'soli.json', 'utf8')).s, NS = SO.length, by = Object.fromEntries(M.map(x => [x.id, x]));
global.Druhy = Druhy; Ox.init(JSON.parse(fs.readFileSync(A + 'oxidacne.json', 'utf8')));
const ver = f => '?v=' + require('crypto').createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8); // aby prehliadač po zmene nepoužil starý súbor
Druhy.init(JSON.parse(fs.readFileSync(A + 'vzorce.json', 'utf8')));
const isSym = x => !x.salt && x.g !== 'C1', isLew = x => !x.salt && !!(x.l || (Druhy.V[x.id] || {}).cx);
const NX = JSON.parse(fs.readFileSync(A + 'nazvy.json', 'utf8')), NXE = { i: 'NaCl', s: 'pcl3', o: 'benzamid', n: 'ccl4', d: 'kumen', f: 'aceton', l: 'cuen2', y: 'seocl2', x: 'h5io6', k: 'b5h9', p: '2nitrofenol', z: 'amoniak', a: 'h3po4', v: 'hcl', b: 'thf' }; // ďalšie názvy a látka, na ktorej sa druh názvu ukáže
const ALL = [...M, ...SO.map(x => ({ ...x, c: 's-' + x.c, salt: 1 }))]; ALL.forEach(x => { x.o = Druhy.dom(x); });
const SYM = M.filter(isSym).length, LEW = M.filter(isLew).length, NAM = N + NS; // počty látok v troch častiach
const DOM = { ano: 'a', org: 'o' }, DOMS = { a: 'anorganicka', o: 'organicka' }, domL = o => ALL.filter(x => x.o === o);
// skupiny látok v poradí ako v aplikácii a známe látky na ukážku
const GRP = { a: ['hyd', 'ox', 'hal', 'acid', 'el', 'ion', 'kom', 'klt', 's-ox', 's-oh', 's-hg', 's-su', 's-si', 's-no', 's-uh', 's-fo', 's-ha', 's-kv', 's-ks', 's-ni', 's-ka', 's-ps', 's-bo', 's-po', 's-mx'], o: ['uhl', 'aro', 'hdr', 'kys', 'dus', 'het', 'ion', 's-og'] };
const GEX = { 'a.el': 'O2 O3 P4 S8', 'a.hyd': 'H2O NH3 H2O2 H2S', 'a.oxi': 'CO2 SO2 CaO Fe2O3', 'a.hal': 'NaCl CaF2 BF3 SF6', 'a.acid': 'H2SO4 HNO3 H3PO4 HClO4', 'a.ion': 'SO4^2- NO3^- NH4^+ MnO4^-', 'a.kom': '[Co(NH3)6]^3+ [Fe(CN)6]^4- [PtCl4]^2-', 'a.klt': 'B4H10 B5H9 B10H14', 'a.s-oh': 'NaOH Ca(OH)2 Al(OH)3', 'a.su': 'FeS2 ZnS CS2', 'a.s-si': 'Na2SO4 BaSO4 CuSO4·5H2O', 'a.s-no': 'KNO3 AgNO3 NaNO2', 'a.s-uh': 'CaCO3 Na2CO3 NaHCO3', 'a.s-fo': 'Ca3(PO4)2 Na2HPO4 KH2PO4', 'a.s-ha': 'KClO3 NaClO KIO3', 'a.s-kv': 'KMnO4 K2Cr2O7 PbCrO4', 'a.s-ks': 'K4[Fe(CN)6] K2[PtCl6]', 'a.ni': 'Mg3N2 GaAs NaN3', 'a.s-ka': 'CaC2 NaH SiC', 'a.s-ps': 'KCN KSCN', 'a.s-bo': 'NaBO2 ZrSiO4', 'a.s-po': 'BaTiO3 MgAl2O4', 'a.s-mx': 'BiOCl', 'o.uhl': 'CH4 C2H4 C2H2 C6H12', 'o.aro': 'C6H6 C6H5OH C10H8', 'o.hdr': 'CHCl3 CH2Cl2 CF4', 'o.kys': 'CH3COOH C2H5OH HCOOH', 'o.dus': 'CH3NH2 CO(NH2)2 CH3CN', 'o.het': 'C5H5N C4H4S C4H4O', 'o.ion': 'CH3COO^- C2O4^2-', 'o.s-og': 'CH3COONa CaC2O4' };
const ICO = ver(path.join(root, 'assets/icon-192.png'));
const get = id => { if (!by[id]) throw Error('chýba molekula ' + id); return by[id]; };
const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const chem = f => { const [a, q] = f.split('^'); return esc(a).replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>') + (q ? `<sup>${q.replace('-', '−')}</sup>` : ''); };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', nm = s => esc(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+(,[⁰¹²³⁴⁵⁶⁷⁸⁹]+)*/g, (x, _, i, a) => a[i - 1] === 'η' ? x : `<sup>${x.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, c => SUP.indexOf(c))}</sup>`);
const grp = g => `${g[0]}<sub>${g.slice(1)}</sub>`, sup = s => s.replace(/<sub>|<\/sub>/g, '');
const irrep = n => { const m = /^([A-ZΣΠ])([\dgu]*)(['⁺]*)$/.exec(n); return m ? m[1] + (m[2] ? `<sub>${m[2]}</sub>` : '') + m[3] : n; };
const col = l => l.replace(/^([CS])(\d+)/, '$1<sub>$2</sub>').replace(/^σ([hvd])/, 'σ<sub>$1</sub>');
const num = x => { const r = Math.round(x); return Math.abs(x - r) < 1e-6 ? String(r).replace('-', '−') : x.toFixed(3).replace('.', ',').replace('-', '−'); };
const table = (h, rows, cls = '') => `<div class="scroll" tabindex="0" role="region" aria-label="${esc(sup(h[0]))}"><table class="${cls}"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => `<td${cls.includes('grps') ? ` data-l="${esc(sup(h[i]))}"` : ''}>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true"><path class="l1" d="M28.5 10 11 20v24l17.5 10z"/><path class="l2" d="M35.5 10 53 20v24L35.5 54"/><path class="l3" d="M32 3v58"/></svg>';

/* ---------- tabuľka charakterov a Lewisov vzorec ---------- */
function charTable(g, t) {
  const I0 = Sym.INF[g]; if (I0) return { inf: true, html: table([grp(g), ...I0.cols, t.lin, t.quad], I0.irr.map(r => [r[0] + (r[1] ? ` (${irrep(r[1])})` : ''), ...r[2], r[3].replace(/R([xyz])/g, 'R<sub>$1</sub>'), r[4]]), 'ch') };
  const T0 = Sym.TABLES[g], h = T0.cols.reduce((a, c) => a + c.c, 0), pair = T0.irr.some(r => T0.cols.reduce((a, c, i) => a + c.c * r.ch[i] ** 2, 0) > 1.5 * h);
  return { pair, html: table([grp(g), ...T0.cols.map(c => (c.c > 1 ? c.c + ' ' : '') + col(c.l)), t.lin, t.quad], T0.irr.map(r => [irrep(r.n), ...r.ch.map(num), r.a.replace(/R([xyz])/g, 'R<sub>$1</sub>'), r.b]), 'ch') };
}
const lw = (id, k = 0, scale = 1.25, t, ox) => { const d = Lewis.draw(get(id).l, { k, label: t, ...(ox ? { pairs: false, tags: Ox.lew(get(id)).map(v => [Ox.text(v), Ox.cls(v)]) } : {}) }); return d.svg.replace('<svg ', `<svg style="width:${Math.round(d.w * scale)}px" `); };

const img = f => `assets/m/${f}.webp${ver(path.join(root, 'assets/m', f + '.webp'))}`;
const GLASS = '<svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
// tri časti aplikácie; stará spoločná adresa aplikacia/#karta/látka sa presmeruje
const DIRS = { kar: 'latka', sym: 'symetria', lew: 'lewisove-vzorce', nam: 'nazvoslovie' }, TAB = 'aplikacia/periodicka-tabulka/', POMD = 'aplikacia/pomocky/', REAK = 'aplikacia/reakcie/', tabSec = h => /^#lewis\b/.test(h) ? 'lew' : /^#nazvy\b/.test(h) ? 'nam' : 'sym';
const home1 = x => x.g && x.g !== 'C1' ? '#prvky/' : isLew(x) ? '#lewis/' : '#nazvy/'; // kde sa látka otvorí zo spoločného zoznamu
const cardL = (x, app, up, q) => `${up}aplikacia/${DIRS.kar}/${q}#${encodeURIComponent(x.id)}`;
const askF = (c, up, l, k = 'kar') => `<form class="ask" action="${up}aplikacia/${DIRS[k]}/" role="search"><label class="vh" for="h">${c.home.ask}</label><div>${GLASS}<input id="h" name="hladaj" type="search" autocomplete="off" spellcheck="false" placeholder="${c.home.ph}">${l === 'cs' ? '<input type="hidden" name="jazyk" value="cs">' : ''}<button class="go">${c.home.find}</button></div></form>`;

/* ---------- kostra stránky ---------- */
const ELS = [['CIAAW, IUPAC: štandardné atómové hmotnosti', 'https://ciaaw.org/atomic-weights.htm'], ['IUPAC: Periodic Table of Elements', 'https://iupac.org/what-we-do/periodic-table-of-elements/'], ['NIST: ionizačné energie a základné stavy atómov', 'https://physics.nist.gov/PhysRefData/ASD/ionEnergy.html'], ['P. Pyykkö, M. Atsumi: Molecular Single-Bond Covalent Radii for Elements 1–118 (2009)', 'https://doi.org/10.1002/chem.200800987'], ['R. D. Shannon: Revised effective ionic radii (1976)', 'https://doi.org/10.1107/S0567739476001551'], ['C. Ning a kol.: Electron Affinities in the Periodic Table (2023), namerané hodnoty', 'https://info.phys.tsinghua.edu.cn/henucl/ning/155.pdf'], ['T. Andersen, H. K. Haugen, H. Hotop: Binding Energies in Atomic Negative Ions III (NIST, 1999)', 'https://srd.nist.gov/jpcrdreprint/1.556047.pdf'], ['Royal Society of Chemistry: oxidačné čísla a objav prvkov', 'https://periodic-table.rsc.org/'], ['PubChem (NIH): Periodic Table of Elements', 'https://pubchem.ncbi.nlm.nih.gov/periodic-table'], ['IUPAC a IUPAP: Discovery of the Transfermium Elements (1993)', 'https://joomla.iupac.org/publications/pac/1993/pdf/6508x1757.pdf'], ['G. Wang a kol.: irídium s oxidačným číslom +IX, Nature (2014)', 'https://doi.org/10.1038/nature13795'], ['A. L. Allred: Electronegativity values from thermochemical data (1961)', 'https://www.osti.gov/biblio/4040477'], ['E. Clementi, D. L. Raimondi: Atomic Screening Constants from SCF Functions (1963)', 'https://doi.org/10.1063/1.1733573'], ['CRC Handbook of Chemistry and Physics: teploty topenia a varu, hustoty, výskyt', 'https://hbcp.chemnetbase.com/']];
const ELC = { 'CIAAW, IUPAC: štandardné atómové hmotnosti': 'CIAAW, IUPAC: standardní atomové hmotnosti', 'NIST: ionizačné energie a základné stavy atómov': 'NIST: ionizační energie a základní stavy atomů', 'C. Ning a kol.: Electron Affinities in the Periodic Table (2023), namerané hodnoty': 'C. Ning a kol.: Electron Affinities in the Periodic Table (2023), naměřené hodnoty', 'Royal Society of Chemistry: oxidačné čísla a objav prvkov': 'Royal Society of Chemistry: oxidační čísla a objev prvků', 'G. Wang a kol.: irídium s oxidačným číslom +IX, Nature (2014)': 'G. Wang a kol.: iridium s oxidačním číslem +IX, Nature (2014)', 'CRC Handbook of Chemistry and Physics: teploty topenia a varu, hustoty, výskyt': 'CRC Handbook of Chemistry and Physics: teploty tání a varu, hustoty, výskyt' };
const PSRC = [['LibreTexts: Acid Dissociation Constants at 25 °C (CRC Handbook)', 'https://chem.libretexts.org/Ancillary_Materials/Reference/Reference_Tables/Equilibrium_Constants/E1:_Acid_Dissociation_Constants_at_25C'], ['NIST Standard Reference Database 46: konštanty stálosti a hydrolýza katiónov', 'https://www.nist.gov/srd/nist46', 'NIST Standard Reference Database 46: konstanty stability a hydrolýza kationtů'], ['PHREEQC (USGS), databázy MINTEQ v4 a Thermoddem s konštantami hydrolýzy', 'https://www.usgs.gov/software/PHREEQC-version-3', 'PHREEQC (USGS), databáze MINTEQ v4 a Thermoddem s konstantami hydrolýzy'], ['S. Bratsch: Standard Electrode Potentials in Water at 298.15 K (NIST, 1989), kontrola potenciálov', 'https://srd.nist.gov/jpcrdreprint/1.555839.pdf', 'S. Bratsch: Standard Electrode Potentials in Water at 298.15 K (NIST, 1989), kontrola potenciálů'], ['P. Vanýsek, CRC Handbook of Chemistry and Physics: Electrochemical Series', 'https://diverdi.colostate.edu/all_courses/CRC%20reference%20data/electrochemical%20series.pdf'], ['D. Harvey, Analytical Chemistry 2.1: Standard Reduction Potentials', 'https://chem.libretexts.org/Bookshelves/Analytical_Chemistry/Analytical_Chemistry_2.1_by_David_Harvey/Analytical_Chemistry_2.1_(Harvey)/16%3A_Appendix/16.13%3A_Standard_Reduction_Potentials'], ['OpenStax: Standard Electrode (Half-Cell) Potentials', 'https://chem.libretexts.org/Courses/Smith_College/advanced_general_chemistry/11%3A_Appendices/11.11%3A_Standard_Electrode_(Half-Cell)_Potentials'], ['NIST CCCBDB: namerané dĺžky väzieb dvojatómových molekúl', 'https://cccbdb.nist.gov/diatomicexpbondx.asp', 'NIST CCCBDB: naměřené délky vazeb dvouatomových molekul'], ['LibreTexts: Introduction to Crystal Field Theory', 'https://chem.libretexts.org/Bookshelves/Inorganic_Chemistry/Supplemental_Modules_and_Websites_(Inorganic_Chemistry)/Crystal_Field_Theory/Introduction_to_Crystal_Field_Theory']];
const OXE = ['H2SO4', 'KMnO4', 'K2Cr2O7', 'NH4NO3', 'H2O2', 'NaH', 'Fe3O4', 'CH3COOH', '[Co(NH3)6]Cl3', 'K4[Fe(CN)6]', 'NH4^+', 'ClO4^-']; // príklady na stránke Názvoslovie
const RK = require('./reakcie/data.js').build(A); // reakcie.json, reakcie-sk.json, reakcie-cs.json
const TEMA = require('./tema.js');
const { NAVS, TINT } = (() => { const x = {}, vm = require('vm'); vm.createContext(x); vm.runInContext(fs.readFileSync(A + 'nav.js', 'utf8') + '\nthis.NAVS = NAVS;' + /const TINT = \{[^}]*\}/.exec(fs.readFileSync(A + 'prvky.js', 'utf8'))[0] + ';this.TINT = TINT;', x); return x; })();
const SL = { en: 'elektronegativita', rc: 'polomer', ie: 'ionizacna-energia', ea: 'elektronova-afinita', ze: 'efektivny-naboj', ox: 'oxidacne-cislo', u: 'nesparovane-elektrony', e0: 'potencial', mp: 'teplota-topenia', bp: 'teplota-varu', d: 'hustota', rm: 'kovovy-polomer', cr: 'vyskyt', y: 'rok-objavu' }; // adresy trendov
const pages = [], KEYS = ['grp', 'lew', 'nam', 'tab', 'pom', 'ano', 'org', 'mol', 'sol', 'abo'], PTX = require(A + 'prvky-i18n.js'), EL = JSON.parse(fs.readFileSync(A + 'prvky.json', 'utf8'));
// pomôcky: názvy a údaje priamo z ich súborov
const PO = (() => { const files = [...fs.readFileSync(path.join(__dirname, 'pom-body.html'), 'utf8').matchAll(/src="(pom-[\w-]+\.js)"/g)].map(x => x[1]), vm = require('vm'), x = { window: {}, document: {}, Math, console }; vm.createContext(x); vm.runInContext(['chem.js', 'pomocky.js', ...files].map(f => fs.readFileSync(A + f, 'utf8')).join('\n') + '\nthis.POM = POM; this.Chem = Chem;', x); x.Chem.init(EL); return x; })();
const PEX = { krystaly: [['NaCl', 'NaCl'], ['CsCl', 'CsCl'], ['CaF2', 'CaF₂'], ['precvicit', 'precvičovanie']], prvky: [['p4', '1. až 4. perióda'], ['d', 'skupiny 3 až 12'], ['all', 'celá tabuľka']], rovnice: [['MnO4- + Fe2+ = Mn2+ + Fe3+', 'MnO₄⁻ + Fe²⁺'], ['K2Cr2O7 + FeSO4 + H2SO4 = Cr2(SO4)3 + Fe2(SO4)3 + K2SO4 + H2O', 'K₂Cr₂O₇ + FeSO₄'], ['Cu + HNO3 = Cu(NO3)2 + NO + H2O', 'Cu + HNO₃']], hmotnost: [['CuSO4·5H2O', 'CuSO₄·5H₂O'], ['K4[Fe(CN)6]', 'K₄[Fe(CN)₆]'], ['C6H6', 'C₆H₆']], orbitaly: [['3d.z2', '3d'], ['4f.xyz', '4f'], ['vrstvy', '1s až 7s v reze']], mo: [['O2', 'O₂'], ['CO', 'CO'], ['NO+', 'NO⁺'], ['HF', 'HF']], prekryv: [['px.px', 'prekryv π'], ['dxy.dxy', 'prekryv δ'], ['s.px', 'neúčinný prekryv']], 'krystalove-pole': [['Fe2.h', 'Fe²⁺ vysoký spin'], ['Co3.l', 'Co³⁺ nízky spin'], ['Ni2.sq', 'Ni²⁺ v štvorci'], ['Co2.tet', 'Co²⁺ v tetraédri']], ph: [['CH3COOH.0.0_1', 'CH₃COOH'], ['H3PO4.1.0_1.2.0_1', 'fosfátový tlmivý roztok'], ['Al3+', 'Al³⁺']], zrazanie: [['Pb.I', 'Pb²⁺ + I⁻'], ['Cu.OH', 'Cu²⁺ + OH⁻'], ['Ba.SO4', 'Ba²⁺ + SO₄²⁻']], teplo: [['N2 + H2 = NH3', 'výroba amoniaku'], ['CaCO3 = CaO + CO2', 'pálenie vápenca'], ['CH4 + O2 = CO2 + H2O(l)', 'horenie metánu']], izomeria: [['oct.Cl-2.NH3-4', '[MCl₂(NH₃)₄]'], ['oct.en-3', '[M(en)₃]'], ['sq.Cl-2.NH3-2', '[MCl₂(NH₃)₂]']], skupiny: [['cc', 'uhľovodíky'], ['o', 'kyslíkaté deriváty']], potencialy: [['a.57.38', 'MnO₄⁻ + Fe²⁺'], ['a.32.9', 'Cu²⁺ + Zn']], pourbaix: [['Fe.2', 'železo'], ['Cu.2', 'meď'], ['Al.4', 'hliník']] }, PXC = { '1s až 7s v reze': '1s až 7s v řezu', 'pálenie vápenca': 'pálení vápence', 'horenie metánu': 'hoření methanu', '1. až 4. perióda': '1. až 4. perioda', 'celá tabuľka': 'celá tabulka', 'uhľovodíky': 'uhlovodíky', 'Fe²⁺ vysoký spin': 'Fe²⁺ vysoký spin', 'Co³⁺ nízky spin': 'Co³⁺ nízký spin', 'meď': 'měď', 'prekryv π': 'překryv π', 'prekryv δ': 'překryv δ', 'neúčinný prekryv': 'neúčinný překryv', 'Ni²⁺ v štvorci': 'Ni²⁺ ve čtverci', 'Co²⁺ v tetraédri': 'Co²⁺ v tetraedru', 'fosfátový tlmivý roztok': 'fosfátový pufr' };
function page(l, key, title, desc, body, extra = '') {
  const c = C[l], url = c.paths[key], up = '../'.repeat(url.split('/').length - 1), o = l === 'sk' ? 'cs' : 'sk', app = (h, k = h ? tabSec(h) : { lew: 'lew', nam: 'nam', sol: 'nam' }[key] || 'sym') => `${up}aplikacia/${DIRS[k] || DIRS.kar}/${l === 'cs' ? '?jazyk=cs' : ''}${(h || '').replace(/^#(lewis|nazvy)\/?/, '#')}`, to = (k, ll = l) => up + C[ll].paths[k] || './';
  const crumb = key === 'home' ? '' : `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'ChemSymmetry', item: BASE + c.paths.home }, { '@type': 'ListItem', position: 2, name: DOM[key] ? c.dom[DOM[key]].nav : c.nav[key], item: BASE + url }] })}</script>\n`;
  const jz = l === 'cs' ? '?jazyk=cs' : '', top = Object.keys(NAVS).map(k => `<a href="${k === 'teo' ? to('teo') : `${up}aplikacia/${NAVS[k].dir}/${jz}`}"${k === 'teo' && key !== 'home' ? ` aria-current="${key === 'teo' ? 'page' : 'true'}"` : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${NAVS[k].i}"/></svg><span class="l">${NAVS[k][l][0]}</span><span class="s">${NAVS[k][l][1]}</span></a>`).join('');
  const nav = KEYS.map(k => `<a href="${to(k)}"${k === key ? ' aria-current="page"' : ''}>${c.foot[k] || c.nav[k]}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${TEMA.HEAD}
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE + url}">
<link rel="alternate" hreflang="sk" href="${BASE + C.sk.paths[key]}"><link rel="alternate" hreflang="cs" href="${BASE + C.cs.paths[key]}"><link rel="alternate" hreflang="x-default" href="${BASE + C.sk.paths[key]}">
<link rel="icon" type="image/png" sizes="192x192" href="${up}assets/icon-192.png${ICO}"><link rel="apple-touch-icon" href="${up}assets/icon-192.png${ICO}">
<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE + url}"><meta property="og:image" content="${BASE}assets/og.png"><meta property="og:locale" content="${l === 'sk' ? 'sk_SK' : 'cs_CZ'}"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="${up}assets/site.css${ver(path.join(root, 'assets/site.css'))}">
${crumb}${extra}</head><body${key === 'home' ? ' class="home"' : ''}>
<a class="skip" href="#obsah">${c.skip}</a>
<header><div class="in">
  <a class="logo" href="${to('home')}" aria-label="${c.homeL}">${LOGO}<span>ChemSymmetry</span></a>
  <nav aria-label="${c.main}">${top}</nav>
  <div class="lang" role="group" aria-label="${c.langL}"><a href="${to(key, 'sk')}" lang="sk" hreflang="sk"${l === 'sk' ? ' aria-current="true"' : ''}>SK</a><a href="${to(key, 'cs')}" lang="cs" hreflang="cs"${l === 'cs' ? ' aria-current="true"' : ''}>CZ</a></div>${TEMA.button(l)}
</div></header>
<main id="obsah">
${body({ c, t: T[l], app, to, up, li: l === 'sk' ? 0 : 1, l })}
</main>
<footer><div class="in"><div><a class="logo" href="${to('home')}">${LOGO}<span>ChemSymmetry</span></a><p>${c.tag}</p></div><nav aria-label="${c.footL}">${nav}<a href="${REPO}/issues">${c.report}</a></nav></div></footer>
</body></html>
`;
  fs.mkdirSync(path.join(root, url), { recursive: true }); fs.writeFileSync(path.join(root, url, 'index.html'), html); pages.push([url, l, key]);
}
const start = (c, up, l, app, k) => `${askF(c, up, l, k)}<p class="links"><a href="${app('', 'kar')}">${c.start}</a></p>`;
const mast = (up, p, lead, pic, more = '') => `<div class="mast${pic === 'tabulka' ? ' wide' : ''}">${pic ? `<img src="${up}${img('d-' + pic)}" width="${pic === 'tabulka' ? 1200 : 640}" height="${pic === 'tabulka' ? 727 : 640}" alt="">` : ''}<div class="in"><h1>${p}</h1><p class="lead">${nb(lead)}</p>${more}</div></div>`;
/* poradie bodových grúp */
const gkey = x => { if (x === 'C1') return [-1, 0, '']; const r = /^(.)(∞|\d*)(.*)$/.exec(x); return [/^[TOI]/.test(x) ? 9 : r[2] === '∞' ? 8 : 'CSD'.indexOf(r[1]), +r[2] || 0, r[3]]; }, gcmp = (a, b) => { const p = gkey(a), q = gkey(b); return p[0] - q[0] || p[1] - q[1] || (p[2] < q[2] ? -1 : p[2] > q[2] ? 1 : 0); };
/* molekuly pre živé modely na úvode: atómy, hlavná os, roviny */
const nb = s => s.replace(/(^|[\s(])([aikosuvzAIKOSUVZ]) (?=\S)/g, '$1$2\u00a0'); // jednopísmenové slová nezostanú na konci riadka
const short = n => n.replace(/, zákryt.*/, '');
const VIEW = { ferocen: [-1.32, 0, 0], voda: [-1.45, 0, 0], sf6: [-1.25, 0, .3], benzen: [-.5, .35, 0], kofein: [-.45, .3, .2], etanol: [-.5, .4, 0] };
const model = (id, l) => { const x = get(id), s = Sym.analyze(x.a, .02), r3 = v => +(+v).toFixed(3), C = s.rows.filter(r => r.t === 'C')[0], P = s.rows.filter(r => r.t === 's').flatMap(r => r.els.map(e => e.axis.map(r3))); return { ...(VIEW[id] ? { e: VIEW[id] } : {}), a: s.P.map(a => [a.el, ...a.p.map(r3)]), ...(C ? { c: [C.n, C.els[0].axis.map(r3)] } : {}), s: P.length > 6 ? (s.rows.find(r => r.t === 's' && r.els.length <= 3) || { els: [] }).els.map(e => e.axis.map(r3)) : P, h: `<span>${nm(short(x[l][0]))}</span><span>${grp(x.g)}</span>` }; };
const molL = (x, l, app, h = 'prvky', txt) => `<a href="${app(`#${h}/${x.id}`)}">${txt || chem(x.f)}</a>`;

// zoznam na hľadanie z úvodu: rovnaké názvy ako v aplikácii (app.js, index)
const nrm = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), names0 = x => [...new Set([...(x.z ? [...x.sk, ...x.cs].flatMap((n, i) => i % 3 === 2 ? n.replace(/minerál /g, '').split(', ') : n) : [...x.sk.slice(0, 2), ...x.cs.slice(0, 2)]), ...(NX[x.id] || []).flat().map(n => n[1])].filter(Boolean).map(nrm))];
{ // filtre zoznamu: druhy izomérie z tých istých oddielov, ktoré vidno na karte, a funkčné skupiny (tools/funkcne.json)
  global.Vzorce = Vz; global.Lewis = Lewis; const Izo = require(A + 'izomeria.js'), DI = JSON.parse(fs.readFileSync(A + 'izomery.json', 'utf8')), SA = ALL.filter(x => x.salt).map(({ salt, o, ...x }) => x), iz = {}; Izo.init(DI, { list: () => M, salts: () => SA, V: Druhy.V, nm: x => x, chem: x => x });
  const opt = l => l.every(x => x.e) || l.some(x => x.e && (x.cur || x.e.cur));
  for (const x of [...M, ...SA]) { const r = new Set(); for (const s of Izo.sections(x, 0)) { if (s.k === 'kon' || s.k === 'kon2') r.add('k'); if (s.k === 'cx') { if (s.i.length > 1) r.add('g'); if (opt(s.i)) r.add('o'); } if (s.k === 'st') { const k = DI.s[DI.r[x.id]].k; if (k === 'ez' || k === 'ret' || k.startsWith('kruh')) r.add('g'); if (opt(s.i)) r.add('o'); } if (s.k === 'n') { const c = DI.c[x.id]; if (c[0]) r.add('o'); if (c[1]) r.add('g'); } if (['ln', 'hyd', 'ion', 'coo', 'pol'].includes(s.k)) r.add('v'); } if (r.size) iz[x.id] = [...r].join(''); }
  const fg = JSON.parse(fs.readFileSync(path.join(__dirname, 'funkcne.json'), 'utf8')), bad = Object.keys(fg).find(i => !by[i] || !Druhy.org(by[i])); if (bad) throw Error('funkcne.json: ' + bad);
  // v koľkých reakciách je látka: pri karte látky a pri prvku
  const re = {}, pr = {}, by2 = {}; RK.J.sp.forEach((x, i) => { (by2[x[1] || i] = by2[x[1] || i] || []).push(i); }); const inR = RK.J.r.map(r => new Set(r[7].split(/[ >]/).map(y => +y.split('.')[1].replace(/[a-z]$/, ''))));
  for (const g of Object.values(by2)) { const n = inR.filter(r => g.some(i => r.has(i))).length; if (n) for (const i of g) { const [f, , , c] = RK.J.sp[i], e = /^([A-Z][a-z]?)\d*$/.exec(f); if (c) re[c] = [f, n]; if (e && (!pr[e[1]] || pr[e[1]][1] < n)) pr[e[1]] = [f, n]; } }
  RK.pr = pr; const zl = Object.keys(re).find(i => !by[i] && !ALL.some(x => x.id === i)); if (zl) throw Error('reakcie: karta ' + zl);
  fs.writeFileSync(A + 'filtre.json', JSON.stringify({ iz, fg, re }));
}
fs.writeFileSync(A + 'hladat.json', '[' + M.concat(SO).filter(x => x.sk && x.cs).map(x => JSON.stringify([x.id, x.f, x.sk[0], x.cs[0], names0(x).join('|')])).join(',\n') + ']'); fs.writeFileSync(A + 'hladat-reakcie.json', JSON.stringify(RK.J.r.map(r => [r[0], r[13], r[14]]))); const nt = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const VS = ver(A + 'hladat.json');
for (const l of ['sk', 'cs']) {
  const c = C[l];
  /* úvod: hľadanie, látky, periodická tabuľka a pomôcky, teda to, čo je v aplikácii */
  const jz = l === 'cs' ? '?jazyk=cs' : '';
  page(l, 'home', c.home.title, c.home.desc(N + NS, PO.POM.main().length, RK.J.r.length), ({ t, app, to, up }) => {
    const h = c.home, TL = { a: 'voda amoniak co2 h2so4 sf6 ferocen'.split(' '), o: 'metan etanol benzen cyklohexan kofein kysoctova'.split(' ') }, tab = `${up + TAB}${jz}`, pom = `${up + POMD}${jz}`, rea = `${up + REAK}${jz}`, lat = `${up}aplikacia/${DIRS.kar}/`, P = PTX[l], cats = [...new Set(EL.map(x => x.c))];
    const cell = x => { const f = x.z > 56 && x.z < 72 ? [9, x.z - 54] : x.z > 88 && x.z < 104 ? [10, x.z - 86] : [x.p, x.g]; if (!f[0] || !f[1]) throw Error('miesto prvku ' + x.s); return `<a href="${tab}#${x.s}" style="grid-area:${f.join('/')};--k:${TINT[x.c]}" data-n="${esc([...new Set([x[l], x.sk, x.cs, x.la])].join('|'))}" title="${x[l]}"><i>${x.z}</i><b>${x.s}</b></a>`; };
    if (EL.some(x => !TINT[x.c])) throw Error('farba prvku'); for (const o of ['a', 'o']) if (TL[o].some(i => get(i).o !== o)) throw Error('odbor na úvode ' + TL[o].filter(i => get(i).o !== o));
    // druhy látok sú rovnaké ako v zozname látok
    const dom = o => { const q = `?odbor=${DOMS[o]}${l === 'cs' ? '&amp;jazyk=cs' : ''}`; return `<section class="hb" id="${DOMS[o]}"><div class="in"><div class="hh"><h2><a href="${lat}${q}">${c.dom[o].nav}</a></h2><p class="links"><a href="${lat}${q}">${h.every(domL(o).length)}</a></p></div>
<ul class="tiles">${TL[o].map(i => { const x = get(i); return `<li><a href="${cardL(x, app, up, jz)}"><img src="${up}${img('d-' + i)}" width="480" height="480" alt=""><b>${nm(short(x[l][0]))}</b><span>${chem(x.f)}</span>${x.g ? `<i>${grp(x.g)}</i>` : ''}</a></li>`; }).join('')}</ul>
${Druhy.KG[o].map(([w, ks]) => `<div class="kn"><h3>${T[l].kg[w]}</h3><ul class="pills left" aria-label="${T[l].kg[w]}">${ks.map(k => { const n = ALL.filter(x => x.o === o && Druhy.kind(x) === k).length; if (!n) throw Error('prázdny druh ' + k); return `<li><a href="${lat}${q}&amp;druh=${k}">${Druhy.kindN(k, T[l])} <i>${n}</i></a></li>`; }).join('')}</ul></div>`).join('')}</div></section>`; };
    return `<section class="hm"><div class="in"><h1>${h.h1[0]} <em>${h.h1[1]}</em></h1>${askF(c, up, l)}
<p class="links facts"><a href="${lat}${jz}">${h.facts[0](N + NS)}</a><a href="${rea}">${h.facts[3](nt(RK.J.r.length))}</a><a href="${tab}">${h.facts[1](EL.length)}</a><a href="${pom}">${h.facts[2](PO.POM.main().length)}</a></p></div></section>
${dom('a')}
${dom('o')}
<section class="hb" id="reakcie"><div class="in"><div class="hh"><h2><a href="${rea}">${NAVS.rea[l][0]}</a></h2><p class="links"><a href="${rea}">${h.every(nt(RK.J.r.length))}</a></p></div>
${RK.J.g.map(g => `<div class="kn"><h3>${g[l === 'cs' ? 2 : 1]}</h3><ul class="pills left" aria-label="${g[l === 'cs' ? 2 : 1]}">${g[3].map(k => `<li><a href="${rea}${jz ? '&amp;' : '?'}druh=${k}">${RK.J.k[k][l === 'cs' ? 1 : 0]} <i>${RK.J.r.filter(r => r[2].split(' ').includes(k)).length}</i></a></li>`).join('')}</ul></div>`).join('')}</div></section>
<section class="hb" id="prvky"><div class="in"><div class="hh"><h2><a href="${tab}">${NAVS.tab[l][0]}</a></h2><p class="links">${['en', 'rc', 'ie', 'ox', 'mp'].map(k => `<a href="${tab}#${SL[k]}">${P.P[k].n}</a>`).join('')}</p></div>
<div class="pt" role="group" aria-label="${NAVS.tab[l][0]}">${EL.map(cell).join('')}<ul class="ptk" aria-label="${h.legend}">${cats.map(k => `<li style="--k:${TINT[k]}">${P.cat[k]}</li>`).join('')}</ul></div></div></section>
<section class="hb" id="pomocky"><div class="in"><div class="hh"><h2><a href="${pom}">${NAVS.pom[l][0]}</a></h2></div>${PO.POM.groups.map(([g, ids]) => `<h3>${h.pomG[g]}</h3><ul class="cards">${ids.map(i => PO.POM.by(i)).filter(Boolean).map(y => `<li><a href="${pom}#${y.id}">${PO.POM.artSvg(y.id)}<b>${y.n[l]}</b><span>${nb(y.s[l])}</span></a></li>`).join('')}</ul>`).join('')}</div></section>
<script defer src="${up}assets/home.js${ver(path.join(root, 'assets/home.js'))}" data-app="${up}aplikacia/" data-v="${VS}" data-j="${jz}" data-w="${esc(JSON.stringify(h.sug))}"></script>`;
  }, l === 'sk' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'ChemSymmetry', alternateName: 'Chem Symmetry', url: BASE, inLanguage: ['sk', 'cs'] })}</script>
<script>if(/^#(prvky|lewis|nazvy|urcenie|vibracie)\\b./.test(location.hash))location.replace('aplikacia/'+location.hash)</script>
` : '');

  /* teória: vysvetlenia k všetkému, čo je v aplikácii */
  page(l, 'teo', c.teo.title, c.teo.desc, ({ t, app, to, up }) => {
    const h = c.home, e = c.teo, jz = l === 'cs' ? '?jazyk=cs' : '', r = h.rows, q = t.q, X = get('xef4'), xs = Sym.analyze(X.a, .02), lc = Lewis.count(X.l).total, steps = [[q.lin[0], t.no], [q.cub[0], t.no], [q.cn[0], t.yes], [q.n[0], '4'], [q.d[0](4), t.yes], [q.sh[0], t.yes]];
    if (lc !== 36 || X.g !== 'D4h') throw Error('XeF4');
    const txt = k => `${r[k][0] ? `<h3>${r[k][0]}</h3>` : ''}<p>${nb(r[k][1])}</p>`, more = tab => `<p class="links"><a href="${app(tab)}">${h.try}</a></p>`;
    const part = (k, href, more1 = '') => `<section class="part" id="${k}"><div class="ph"><h2>${e.p[k][0]}</h2><p>${nb(e.p[k][1])}</p><p class="links">${href ? `<a class="go" href="${href}">${e.read}</a>` : ''}${more1}</p></div>`;
    // operácie v ukážke: prvok z analýzy symetrie, nie ručne
    const el = (T, n, sfx) => { const w = xs.rows.find(y => y.t === T && (T === 'i' || T === 's' ? (T === 'i' || y.sfx === sfx) : y.n === n)); if (!w) throw Error('XeF4 ' + T + n); return { t: T, n: n || 1, u: w.els[0].axis ? w.els[0].axis.map(v => +v.toFixed(4)) : [0, 0, 1] }; };
    const OPS = [['C₄', el('C', 4)], ['σₕ', el('s', 0, 'h')], ['σᵥ', el('s', 0, 'v')], ['i', el('i')], ['S₄', el('S', 4)]];
    return `<div class="in teo"><h1>${e.h1}</h1><p class="lead">${nb(e.lead)}</p><nav class="toc" aria-label="${e.toc}"><ul class="pills left">${Object.keys(e.p).map(k => `<li><a href="#${k}">${e.p[k][0]}</a></li>`).join('')}</ul></nav>
${part('symetria', to('grp'), `<a href="${to('grp')}#tabulky">${h.tabs(Object.keys(Sym.TABLES).length)}</a>`)}<div class="bento">
<article class="c-sym"><div class="demo"><canvas id="ops3d" role="img" aria-label="${esc(r.sym[2])}"></canvas></div><div class="ops" role="group" aria-label="${esc(r.sym[3])}">${OPS.map(([a, o], k) => `<button data-op="${esc(JSON.stringify(o))}" data-say="${esc(r.sym[4][k])}" aria-pressed="false">${a}</button>`).join('')}</div><p id="opsay" aria-live="polite">${r.sym[4][0]}</p>${txt('sym')}${more('#prvky/xef4')}</article>
<article class="c-det">${txt('det')}<ol class="qa">${steps.map(([a, b]) => `<li><span>${a.replace(/ (s|n|>) (?=n|>|\d)/g, m => '\u00a0' + m.trim() + '\u00a0')}</span><b>${b}</b></li>`).join('')}<li class="res"><span>${r.det[2]}</span><b>${grp('D4h')}</b></li></ol>${more('#urcenie/xef4')}</article></div></section>
${part('lewis', to('lew'))}<div class="bento"><article class="c-lew"><div>${txt('lew')}${more('#lewis/xef4')}</div><div class="fig">${lw('xef4', 0, 1.6, `${c.nav.lew}: ${X[l][0]}`)}</div></article></div></section>
${part('nazvoslovie', to('nam'))}<div class="bento"><article class="c-nam"><div>${txt('nam')}${more('#nazvy/xef4')}</div><p class="word" aria-label="${X[l][0]}">${r.nam[2].map(([a, b]) => `<span><b>${a}</b><small>${b}</small></span>`).join('')}</p></article></div></section>
${part('trendy', to('tab'))}<div class="bento"><article class="c-lew c-tab"><div><h3>${h.tab[0]}</h3><p>${nb(h.tab[1])}</p><p class="links"><a href="${up + TAB}${jz}">${h.try}</a></p></div><a class="fig" href="${up + TAB}${jz}#elektronegativita"><img src="${up}${img('d-tabulka')}" width="1200" height="727" alt="${esc(h.tab[2])}" loading="lazy"></a></article></div></section>
${part('odbory')}<div class="doms">${['ano', 'org'].map(k => { const o = DOM[k], w = c.dom[o]; return `<article><img src="${up}${img(o === 'a' ? 'd-cocl5' : 'd-kofein')}" width="640" height="640" alt="" loading="lazy"><h3><a href="${to(k)}">${w.nav}</a></h3><p>${nb(w.card)}</p></article>`; }).join('')}</div><p class="links dl"><a href="${to('mol')}">${h.all(N)}</a><a href="${to('sol')}">${h.allS(NS)}</a></p></section>
${part('pomocky', to('pom'))}<ul class="tl">${PO.POM.main().map(y => `<li><a href="${to('pom')}#${y.id}"><b>${y.n[l]}</b><span>${nb(y.s[l])}</span></a></li>`).join('')}</ul></section>
<section class="part src"><h2>${h.data}</h2><div><p>${nb(h.dataT)}</p><p class="links"><a href="${to('abo')}">${h.dataL}</a></p></div></section></div>
<script type="application/json" id="modely">${JSON.stringify({ xef4: model('xef4', l) })}</script><script defer src="${up}aplikacia/three.min.js${ver(A + 'three.min.js')}"></script><script defer src="${up}assets/hero.js${ver(path.join(root, 'assets/hero.js'))}"></script>`;
  });

  /* molekuly, soli a tuhé látky */
  const norm = v => v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), key = x => norm([...x.sk.filter(v => typeof v === 'string'), ...x.cs.filter(v => typeof v === 'string'), ...(NX[x.id] || []).flat().map(v => v[1]), x.f.replace('^', '').replace(/·/g, '.'), x.f.replace(/[^A-Za-z\d]/g, ''), x.g !== 'C1' && x.g].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join(' '));
  const dq = (o, dr) => `odbor=${DOMS[o]}${dr ? '&amp;druh=' + dr : ''}${l === 'cs' ? '&amp;jazyk=cs' : ''}`, secU = (up, k, o, dr) => `${up}aplikacia/${DIRS[k]}/?${dq(o, dr)}`;
  const catN = k => k.startsWith('s-') ? T[l].sol.cat[k.slice(2)] : T[l].cat[k];
  const groups = (up, o, K = GRP[o]) => `<ul class="tl gr">${K.map(k => { const L0 = ALL.filter(x => x.o === o && Druhy.kind(x) === k); if (!L0.length) throw Error('prázdna skupina ' + o + k); const ex = GEX[o + '.' + k].split(' ').map(f => { const x = L0.find(y => y.f === f); if (!x) throw Error('ukážka ' + k + ' ' + f); return chem(x.f); }); return `<li><a href="${secU(up, 'kar', o, k)}"><b>${Druhy.kindN(k, T[l])} <i>${L0.length}</i></b><span>${ex.join('<s></s>')}</span></a></li>`; }).join('')}</ul>`;
  if (ALL.some(x => !GRP[x.o].includes(x.c))) throw Error('skupina chýba v GRP: ' + ALL.find(x => !GRP[x.o].includes(x.c)).id);
  const size = (d, z) => d.svg.replace('<svg ', `<svg style="width:${Math.round(d.w * z)}px" `);
  const cxSec = (up, app) => `<section><h2>${c.dom.a.cx}</h2><p>${c.dom.a.cxT}</p><ul class="cxs">${Object.keys(c.dom.a.cxs).map(i => { const x = get(i); return `<li><a href="${app('#lewis/' + i)}"><span class="cxf">${size(Vz.complex(Druhy.V[i].cx, { st: 'k', q: Druhy.charge(x.f), label: x[l][0] }), 1.15)}</span><b>${chem(x.f)}</b><small>${c.dom.a.cxs[i]}</small></a></li>`; }).join('')}</ul><p class="links"><a href="${secU(up, 'lew', 'a', 'kom')}">${c.dom.a.cxL(domL('a').filter(x => x.c === 'kom').length)}</a></p></section>`;
  /* odbory: anorganická a organická chémia */
  for (const key of ['ano', 'org']) {
    const o = DOM[key], d = c.dom, e = d[o], L0 = domL(o), n = L0.length;
    page(l, key, e.title, e.desc(n), ({ t, app, up, to }) => {
      const cnt = { sym: L0.filter(isSym).length, lew: L0.filter(isLew).length, nam: n }, V = Druhy.V;
      const ask = `<form class="ask" action="${up}aplikacia/${DIRS.kar}/" role="search"><label class="vh" for="h">${d.find}</label><div>${GLASS}<input id="h" name="hladaj" type="search" autocomplete="off" spellcheck="false" placeholder="${c.home.ph}">${l === 'cs' ? '<input type="hidden" name="jazyk" value="cs">' : ''}<button class="go">${c.home.find}</button></div></form>`;
      const parts = `<section><h2>${d.parts}</h2><ul class="tl three3">${['nam', 'lew', 'sym'].map(k => `<li><a href="${secU(up, k, o)}"><b>${c.nav[{ sym: 'grp' }[k] || k]}</b><span>${nb(c.home.partT[k](cnt[k]))}</span></a></li>`).join('')}</ul></section>`;
      const tools = `<section><h2>${d.tools}</h2><ul class="tl">${(o === 'a' ? ['rovnice', 'krystalove-pole', 'ph', 'potencialy', 'mo', 'orbitaly', 'prvky', 'nazvy', 'hmotnost'] : ['skupiny', 'vzorec', 'nenasytenost', 'hmotnost', 'nazvy', 'ph']).map(i => PO.POM.main().find(y => y.id === i)).filter(Boolean).map(y => `<li><a href="${up + POMD}${l === 'cs' ? '?jazyk=cs' : ''}#${y.id}"><b>${y.n[l]}</b><span>${nb(y.s[l])}</span></a></li>`).join('')}</ul></section>`;
      const K8 = () => { const x = get('kysmliecna'), v = V[x.id], tx = Druhy.text(x), dr = { st: size(Lewis.draw(x.l, { pairs: false, label: t.kd.st }), 1), el: size(Lewis.draw(x.l, { pairs: true, label: t.kd.el }), 1), sk: size(Vz.skel(v.sk, { label: t.kd.sk }), 1.25), ge: size(Vz.geo(v.gm, { q: '', label: t.kd.ge }), 1) }; return `<section><h2>${e.kd}</h2><p>${e.kdT(nm(x[l][0].replace(/^kyselina/, l === 'cs' ? 'kyselina' : 'kyselina')))}</p><ul class="k8">${['em', 'mo', 'ra', 'fu', 'st', 'el', 'sk', 'ge'].map(k => `<li><h3>${t.kd[k]}</h3><div>${dr[k] || `<span class="kf">${chem(tx[k])}</span>`}</div><p>${k === 'ge' ? t.kdT.gw : t.kdT[k] || e.kdE}</p></li>`).join('')}</ul><p class="links"><a href="${app('#nazvy/' + x.id)}">${e.kdL}</a></p></section>`; };
      const FG = ['kys', 'est', 'hal', 'ami', 'nit', 'ald', 'ket', 'alk', 'tio', 'amn'], FX = ['kysoctova', 'etylacetat', 'acetylchlorid', 'acetamid', 'acetonitril', 'propanal', 'aceton', 'etanol', 'etantiol', 'metylamin'];
      const ex = i => { const x = get(i); return `${molL(x, l, app, 'nazvy')} <span class="muted">${nm(x[l][0])}</span>`; };
      const fg = () => `<section id="funkcne-skupiny"><h2>${e.fg}</h2><p>${e.fgT}</p>${table(e.fgh, [...t.r4r.map((r, i) => [chem(r[0]), e.fgc[FG[i]], r[1], r[2], ex(FX[i])]), ...e.fge.map(r => [chem(r[0]), e.fgc[r[1]], `<span class="muted">${e.fgp}</span>`, r[2], ex(r[3])])], 'txt')}</section>`;
      return `${mast(up, e.h1, e.lead(n), o === 'a' ? 'cocl5' : 'kofein', ask)}<div class="in page">
<section><h2>${d.groups}</h2><p>${d.groupsT}</p>${Druhy.KG[o].map(([w, ks]) => `<h3>${T[l].kg[w]}</h3>${groups(up, o, ks)}`).join('')}</section>
${parts}
${o === 'a' ? cxSec(up, app) : K8() + '\n' + fg()}
${tools}
<p class="links all"><a href="${to('mol')}#${DOMS[o]}">${o === 'a' ? c.home.all(M.filter(x => x.o === 'a').length) : c.home.all(M.filter(x => x.o === 'o').length)}</a>${o === 'a' ? `<a href="${to('sol')}">${c.home.allS(NS)}</a>` : ''}</p></div>`;
    });
  }
  const lib = (k, L0, names) => ({ app, to, up }) => {
    const p = c[k], o = k === 'mol' ? 'sol' : 'mol', cat = (n, L1, id = n) => ({ id, h: names[n], L: L1.filter(x => x.c === n) });
    const G = k === 'mol' ? ['a', 'o'].map(q => ({ q, C: GRP[q].filter(n => !n.startsWith('s-')).map(n => cat(n, L0.filter(x => x.o === q), q === 'o' && n === 'ion' ? 'ion-o' : n)) })) : [{ C: Object.keys(names).map(n => cat(n, L0)).filter(x => x.L.length) }];
    if (G.flatMap(g => g.C.flatMap(x => x.L)).length !== L0.length) throw Error('zoznam nie je úplný ' + k);
    return `${mast(up, p.h1, p.lead(L0.length), k === 'mol' ? 'kofein' : 'nacl', `<div class="ask" role="search"><label class="vh" for="q">${p.find}</label><div>${GLASS}<input id="q" type="search" autocomplete="off" spellcheck="false" placeholder="${p.ph}"></div></div><p class="links"><a href="${to(o)}">${o === 'sol' ? c.home.allS(NS) : c.home.all(N)}</a></p>`)}
<div class="in page"><div class="sw" id="sw" role="group" aria-label="${c.mol.sw.join(', ')}"><button type="button" aria-pressed="true">${c.mol.sw[0]}</button><button type="button" aria-pressed="false">${c.mol.sw[1]}</button></div><p id="none" hidden>${c.mol.none}</p>
${G.map(g => `<div class="dmn"${g.q ? ` id="${DOMS[g.q]}"` : ''}>${g.q ? `<h2 class="dh"><a href="${to(g.q === 'a' ? 'ano' : 'org')}">${c.dom[g.q].nav}</a> <small>${g.C.reduce((z, x) => z + x.L.length, 0)}</small></h2>` : ''}<nav class="chips" aria-label="${c.mol.cats}">${g.C.map(x => `<a href="#${x.id}">${x.h}</a>`).join('')}</nav>
${g.C.map(y => `<section class="cat" id="${y.id}">${g.q ? '<h3>' : '<h2>'}${y.h} <small>${y.L.length}</small>${g.q ? '</h3>' : '</h2>'}<ul class="mols">${y.L.map(x => `<li data-k="${esc(key(x))}"${Ox.has(x) ? ` data-f="${esc(x.f)}" data-o="${Ox.rec(x)[0]}"` : ''}><a href="${cardL(x, app, up, l === 'cs' ? '?jazyk=cs' : '')}"><b>${chem(x.f)}</b><span>${nm(x[l][0])}${Druhy.massT(x) ? ` <small>${Druhy.massT(x)}\u00a0g/mol</small>` : ''}</span>${x.g && x.g !== 'C1' ? `<i>${grp(x.g)}</i>` : ''}</a></li>`).join('')}</ul></section>`).join('\n')}</div>`).join('\n')}
</div><script src="${up}aplikacia/oxidacne.js${ver(A + 'oxidacne.js')}"></script><script>(()=>{const w=document.getElementById('sw'),B=[...w.children],L=[...document.querySelectorAll('.mols li[data-o]')];w.onclick=e=>{const i=B.indexOf(e.target);if(i<0||B[i].ariaPressed==='true')return;B.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));L.forEach(x=>{const b=x.querySelector('b');x.h=x.h||b.innerHTML;b.innerHTML=i?Ox.fmt(x.dataset.f,x.dataset.o):x.h});document.body.classList.toggle('oxi',!!i)}})()</script><script>(()=>{const q=document.getElementById('q'),L=[...document.querySelectorAll('.mols li')],S=[...document.querySelectorAll('.cat')],n=x=>x.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/[₀-₉]/g,d=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(d)).replace(/[·*]/g,'.').trim();q.oninput=()=>{const v=n(q.value);L.forEach(x=>x.hidden=!!v&&!x.dataset.k.includes(v));let any=false;S.forEach(s=>{const o=[...s.querySelectorAll('li')].some(x=>!x.hidden);s.hidden=!o;any=any||o});document.getElementById('none').hidden=any;document.querySelectorAll('.chips').forEach(c=>c.hidden=!!v);document.querySelectorAll('.dmn').forEach(d=>d.hidden=![...d.querySelectorAll('.cat')].some(x=>!x.hidden))}})()</script>`;
  };
  page(l, 'mol', c.mol.title, c.mol.desc(N), x => lib('mol', M, x.t.cat)(x));
  page(l, 'sol', c.sol.title, c.sol.desc(NS), x => lib('sol', SO, x.t.sol.cat)(x));

  /* bodové grupy */
  page(l, 'grp', c.grp.title, c.grp.desc, ({ t, app, up }) => {
    const g = c.grp, cnt = {}; M.filter(x => x.g !== 'C1').forEach(x => (cnt[x.g] = cnt[x.g] || []).push(x));
    const cmp = gcmp;
    const EX = { Cs: ['hocl', 'toluen'], C2: ['peroxid', 'hydrazin'], C2h: ['trans', 'butadien'], C2v: ['voda', 'so2', 'fenol'], C3v: ['amoniak', 'chloroform'], C4v: ['brf5'], D2h: ['eten', 'b2h6'], D2d: ['allen', 'cyklobutan'], D3h: ['bf3', 'pf5'], D3d: ['etan', 'cyklohexan'], D4h: ['xef4', 'ptcl4m'], D5h: ['ferocen', 'if7'], D6h: ['benzen'], Td: ['metan', 'so4'], Oh: ['sf6', 'kuban'], Ih: ['c60', 'dodekaedran'], 'D∞h': ['co2', 'etin'], 'C∞v': ['hcn', 'co'], D3: ['coen3'] };
    const rows = Object.keys(cnt).sort(cmp).map(k => { const s = Sym.analyze(cnt[k][0].a, .02), want = (EX[k] || []).filter(i => by[i] && by[i].g === k).map(i => by[i]), ex = [...want, ...cnt[k].filter(x => !want.includes(x))].slice(0, 4); return [Sym.TABLES[k] ? `<a href="#${k}">${grp(k)}</a>` : grp(k), s.linear ? '∞' : s.h, cnt[k].length, ex.map(x => `${molL(x, l, app)} <span class="muted">${nm(x[l][0])}</span>`).join(', ')]; });
    const tabs = [...Object.keys(Sym.TABLES), ...Object.keys(Sym.INF)].sort(cmp);
    return `${mast(up, g.h1, g.lead, 'ferocen', start(c, up, l, app, 'sym'))}<div class="in page">
<section><h2>${g.el}</h2>${table(g.elh, g.els, 'txt')}<p>${g.chi}</p></section>
<section><h2>${g.how}</h2><ol class="steps">${g.steps.map(x => `<li>${x}</li>`).join('')}</ol><p><a class="go" href="${app('#urcenie/amoniak')}">${g.train}</a></p></section>
<section><h2>${g.ex}</h2>${table(g.exh, rows, 'txt grps')}</section>
<section id="tabulky"><h2>${g.ct}</h2><p>${g.ctT(tabs.length)}</p><div class="tabs">${tabs.map(k => { const x = charTable(k, t); return `<details id="${k}"><summary><span>${grp(k)}</span></summary>${x.html}${x.inf ? `<p class="muted">${g.ctInf}</p>` : ''}${x.pair ? `<p class="muted">${g.ctPair}</p>` : ''}${k === 'C2v' ? `<p class="muted">${t.c2v}</p>` : k === 'D2h' ? `<p class="muted">${t.d2h}</p>` : ''}</details>`; }).join('\n')}</div></section>
</div><script>(()=>{const o=()=>{const d=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(d&&d.tagName==='DETAILS'){d.open=true;d.scrollIntoView()}};addEventListener('hashchange',o);o()})()</script>`;
  });

  /* Lewisove vzorce */
  page(l, 'lew', c.lew.title, c.lew.desc, ({ t, app, up }) => {
    const w = c.lew, lt = w.less, ang = { '2,0': '180°', '3,0': '120°', '2,1': `${lt} 120°`, '4,0': '109,5°', '3,1': `${lt} 109,5°`, '2,2': `${lt} 109,5°`, '5,0': `120° ${w.and} 90°`, '4,1': `${lt} 120° ${w.and} ${lt} 90°`, '3,2': `${lt} 90°`, '2,3': '180°', '6,0': '90°', '5,1': `${lt} 90°`, '4,2': '90°', '7,0': `72° ${w.and} 90°`, '5,2': '72°' };
    const EX = { '2,0': ['co2', 'becl2'], '3,0': ['bf3', 'so3'], '2,1': ['so2', 'sncl2'], '4,0': ['metan', 'sih4'], '3,1': ['amoniak', 'pcl3'], '2,2': ['voda', 'h2s'], '5,0': ['pcl5', 'pf5'], '4,1': ['sf4'], '3,2': ['clf3', 'brf3'], '2,3': ['xef2', 'i3m'], '6,0': ['sf6', 'uf6'], '5,1': ['brf5', 'if5'], '4,2': ['xef4', 'icl4m'], '7,0': ['if7'], '5,2': ['xef5m'] };
    const rows = Object.keys(EX).map(k => { const [X, E] = k.split(','); EX[k].forEach(i => { if (!get(i).l.v.some(v => v[1] === +X && v[2] === +E)) throw Error('VSEPR ' + i + ' ' + k); }); return [`AX<sub>${X}</sub>${+E ? 'E' + (E > 1 ? `<sub>${E}</sub>` : '') : ''}`, t.shapes[k], ang[k], EX[k].map(i => molL(get(i), l, app, 'lewis')).join(', ')]; });
    return `${mast(up, w.h1, w.lead, 'voda', start(c, up, l, app, 'lew'))}<div class="in page">
<section><h2>${w.how}</h2><ol class="steps">${w.steps.map(x => `<li>${x}</li>`).join('')}</ol></section>
<section><h2>${w.res}</h2><p>${w.resT(Lewis.count(get('no3m').l).total)}</p><div class="trio box">${[0, 1, 2].map(k => lw('no3m', k, 1.2, get('no3m')[l][0])).join('')}</div><p><a href="${app('#lewis/no3m')}">${w.openL}</a></p></section>
<section id="oxidacne-cisla"><h2>${w.fo.h}</h2><p>${w.fo.p}</p><div class="duo box">${['co', 'no3m'].flatMap(i => [[i, w.fo.f, lw(i, 0, 1.35, get(i)[l][0])], [i, w.fo.o, lw(i, 0, 1.35, get(i)[l][0], true)]]).map(([i, k, v]) => `<figure>${v}<figcaption><b>${chem(get(i).f)}</b> ${k}</figcaption></figure>`).join('')}</div><p>${w.fo.c}</p></section>
<section><h2>${w.exc}</h2><div class="three">${Object.entries(w.excs).map(([i, [a, b]]) => `<div><div class="box">${lw(i, 0, 1.1, get(i)[l][0])}</div><h3>${a}</h3><p>${b}</p><p><a href="${app('#lewis/' + i)}">${chem(get(i).f)}</a></p></div>`).join('')}</div></section>
<section><h2>${w.vs}</h2><p>${w.vsT}</p>${table(w.vsh, rows, 'txt')}</section>
${cxSec(up, app)}</div>`;
  });

  /* názvoslovie */
  page(l, 'nam', c.nam.title, c.nam.desc, ({ t, app, li, up }) => {
    const n = c.nam, nw = y => String(y).replace(/-[a-zá-ž]+/g, '<span class="nw">$&</span>');
    return `${mast(up, n.h1, n.lead, 'cocl5', start(c, up, l, app, 'nam'))}<div class="in page">
<section id="oxidacne-cisla"><h2>${n.ox.h}</h2><p>${n.ox.p}</p><ul>${n.ox.r.map(y => `<li>${y}</li>`).join('')}</ul><h3>${n.ox.e}</h3><p>${n.ox.eT}</p><ul class="oxg">${OXE.map(f => { const x = M.concat(SO).find(y => y.f === f); if (!x || !Ox.has(x)) throw Error('oxidačné čísla ' + f); return `<li><a href="${app('#nazvy/' + encodeURIComponent(x.id) + '/ox')}"><b>${Ox.formula(x)}</b><span>${nm(x[l][0])}</span></a></li>`; }).join('')}</ul><p class="links"><a href="${app('', 'nam')}">${n.ox.l}</a><a href="${up + POMD}${l === 'cs' ? '?jazyk=cs' : ''}#hmotnost">${n.ox.c}</a></p></section>
<section id="${l === 'sk' ? 'viac-nazvov' : 'vice-nazvu'}"><h2>${n.vn.h}</h2>${n.vn.p.map(y => `<p>${y(M.concat(SO).filter(x => (NX[x.id] || [[], []])[li].length).length)}</p>`).join('')}${table(n.vn.th, Object.keys(t.nkH).map(k => { const x = M.concat(SO).find(y => y.id === NXE[k]), a = x && NX[x.id] && NX[x.id][li].find(y => y[0] === k); if (!a) throw Error('príklad názvu ' + k); return [t.nk[k], t.nkH[k], `<a href="${app('#nazvy/' + encodeURIComponent(x.id))}">${chem(x.f)}</a> ${nm(x[l][0])}, <b>${nm(a[1])}</b>`]; }), 'txt vnt')}</section>
<section><h2>${t.r1}</h2><p>${n.r1i}</p>${table(t.r1h, t.r1r.map(r => r.map(nw)), 'txt')}</section>
<section><h2>${t.r2}</h2><p>${t.r2t}</p></section>
<section><h2>${n.lig}</h2><p>${n.ligT}</p>${table(n.ligh, Object.entries(LIG).filter(([k]) => k !== 'en').map(([k, v]) => [chem({ C8H8: 'C8H8^2-', C2O4: 'C2O4^2-', O: 'O^2-', N: 'N^3-', O2: 'O2^2-', CO3: 'CO3^2-', S2O3: 'S2O3^2-', edta: 'edta^4-', bpy: 'C10H8N2', phen: 'C12H8N2', acac: 'C5H7O2^-', gly: 'H2NCH2COO^-', dmgH: 'C4H7N2O2^-', PPh3: 'P(C6H5)3', C6H6: 'C6H6', en: 'en' }[k] || (/^(Cl|I|H|CN|C5H5|F|Br|OH|N3|NO2|ONO|NO3|NCS|SCN|CH3COO|CH3)$/.test(k) ? k + '^-' : k)), v[li]]), 'txt')}</section>
${n.mix ? `<section id="vice-iontu"><h2>${n.mix.h}</h2>${n.mix.p.map(y => `<p>${y}</p>`).join('')}${table(n.mix.th, n.mix.r.map(f => { const x = SO.find(y => y.f === f); if (!x) throw Error('podvojná soľ ' + f); return [`<a href="${app('#nazvy/' + encodeURIComponent(x.id))}">${chem(x.f)}</a>`, nm(x[l][0])]; }), 'txt')}</section>
<section id="iupac-2005"><h2>${n.iu.h}</h2>${n.iu.p.map(y => `<p>${y}</p>`).join('')}${table(n.iu.th, n.iu.r.map(r => [chem(r[0]), ...r.slice(1).map(y => y.replace(/\(\|/g, '(<wbr>').replace(/\|/g, '&shy;'))]), 'txt')}</section>
` : ''}<section><h2>${t.r3}</h2><p>${t.r3t}</p></section>
<section><h2>${t.r4}</h2>${table(t.r4h, t.r4r.map(r => r.map(chem)), 'txt')}</section>
<section><h2>${n.cmp}</h2><p>${t.r5t}</p>${table(n.cmph, ['h3po4', 'cr2o7m', 'n2o5', 'ferocen', 'metanol', 'etanol', 'tiofen', 'benzen', 'trimetylamin', 'cyklohexan', 'kofein', 'etin'].map(get).map(x => [molL(x, l, app, 'nazvy'), nm(x.sk[0]), nm(x.cs[0])]), 'txt')}</section>
<section><h2>${n.srcs}</h2><ul>${SOURCES.filter((y, i) => i < 10 || y[1].includes('pac-2015-1204')).map(([a, u]) => `<li>${u ? `<a href="${u}">${esc(a)}</a>` : esc(a)}</li>`).join('')}</ul></section></div>`;
  });

  /* periodická tabuľka */
  page(l, 'tab', c.tab.title, c.tab.desc, ({ up }) => {
    const b = c.tab, p = PTX[l], q = l === 'cs' ? '?jazyk=cs' : '', ROMA = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'], cf = s => s.split(' ').filter(Boolean).map(x => x.replace(/^(\d[spdf])(\d+)$/, '$1<sup>$2</sup>')).join(' '), n = (v, d) => v == null ? '' : (d === undefined ? String(v) : v.toFixed(d)).replace('.', ',').replace('-', '−');
    return `${mast(up, b.h1, b.lead, 'tabulka', `<p class="links"><a class="go" href="${up + TAB}${q}">${b.open}</a><a href="${up + POMD}${q}#prvky">${b.train}</a></p>`)}<div class="in page">
<section><h2>${b.trends}</h2>${Object.keys(SL).map(k => `<h3 id="${SL[k]}"><a href="${up + TAB}${q}#${SL[k]}">${p.P[k].n}</a></h3><p>${p.P[k].d}</p>${p.P[k].p ? `<ul><li>${b.per}: <b>${p.P[k].p}</b></li><li>${b.grp}: <b>${p.P[k].g}</b></li></ul>` : ''}<p>${p.P[k].w}</p>${p.P[k].x ? `<p><b>${b.exc}.</b> ${p.P[k].x}</p>` : ''}`).join('')}</section>
<section><h2>${b.cats}</h2>${Object.keys(p.catT).map(k => `<h3>${p.cat[k][0].toUpperCase() + p.cat[k].slice(1)}</h3><p>${p.catT[k]}</p>`).join('')}</section>
<section><h2>${b.vals}</h2><p>${b.valsT}</p><p class="muted">${b.key}</p>${table(b.cols, EL.map(x => [x.z, `<a href="${up + TAB}${q}#${x.s}">${x.s}</a>`, x[l], x.aw ? x.aw.replace('.', ',') : `(${x.mn})`, (x.nc ? `[${x.nc}] ` : '') + cf(x.e), n(x.en, 2), x.z < 104 ? x.rc : '', x.ie.length ? n(Math.round(x.ie[0])) : '', x.ea == null ? x.ns ? '&lt;\u00a00' : '' : n(x.ea, 0) + (x.eae ? '*' : ''), x.om.slice().sort((a, b) => b - a).map(v => (v > 0 ? '+' : '−') + ROMA[Math.abs(v)]).join(', ')]), 'els')}</section>
<section id="zdroje"><h2>${b.srcs}</h2><ul>${ELS.map(([a, u]) => `<li><a href="${u}">${esc(l === 'cs' ? ELC[a] || a : a)}</a></li>`).join('')}</ul></section></div>`;
  });

  /* pomôcky */
  page(l, 'pom', c.pom.title, c.pom.desc, ({ up }) => {
    const b = c.pom, q = l === 'cs' ? '?jazyk=cs' : '', u = h => `${up + POMD}${q}#${h}`, H = PO.Chem.html, n = v => String(v).replace('.', ',').replace('-', '−'), sd = L => L.map(x => (x.c > 1 ? x.c + ' ' : '') + H(x.f) + `<i class="fz">(${x.s})</i>`).join(' + '), hr = e => PO.POM.pot.sorted(e).map(x => [`${sd(x.L)} + ${x.n > 1 ? x.n + ' ' : ''}e<sup>−</sup> → ${sd(x.R)}`, (x.E > 0 ? '+' : '') + n(x.E.toFixed(2))]), st = f => H(f.replace('(s)', '')) + (/\(s\)$/.test(f) ? ' (s)' : '');
    return `${mast(up, b.h1, b.lead, 'orbital', `<p class="links"><a class="go" href="${up + POMD}${q}">${b.open}</a></p>`)}<div class="in page"><div class="tg">
${PO.POM.main().map(t => `<section id="${t.id}"><h2><a href="${u(t.id)}">${t.n[l]}</a></h2><p>${t.d[l]}</p><p>${b.h[t.id][0]}</p>${b.h[t.id][1] ? `<ol>${b.h[t.id][1].map(x => `<li>${x}</li>`).join('')}</ol>` : ''}<p class="links"><a href="${u(t.id)}">${b.go}</a>${(PEX[t.id] || []).map(([h, s]) => `<a href="${u(t.id + '/' + encodeURIComponent(h.replace(/ /g, '_')))}">${l === 'cs' ? PXC[s] || s : s}</a>`).join('')}</p></section>`).join('\n')}</div>
<section id="tabulky"><h2>${b.tb}</h2><div class="tg tt"><div><h3>${b.pk}</h3>${table(b.pkh, PO.POM.ph.S.filter(x => x[1] === 'a').map(x => [H(x[0]), x[l === 'cs' ? 6 : 5], ...[0, 1, 2].map(i => x[3][i] === undefined ? '' : n(x[3][i]))]), 'els')}</div>
<div><h3>${b.kt}</h3>${table(b.kth, PO.POM.ph.K.map(x => [H(x[0]), n(x[1]), st(x[2])]), 'els')}</div>
<div><h3>${b.ep}</h3>${table(b.eph, hr('a'), 'els')}</div><div><h3>${b.eb}</h3>${table(b.eph, hr('b'), 'els')}</div></div></section>
<section id="zdroje"><h2>${b.srcs}</h2><ul>${PSRC.map(([a, u, z]) => `<li><a href="${u}">${esc(l === 'cs' && z || a)}</a></li>`).join('')}</ul></section></div>`;
  });

  /* o aplikácii */
  page(l, 'abo', c.abo.title, c.abo.desc, ({ t, up, to }) => {
    const a = c.abo;
    return `${mast(up, a.h1, a.lead, 'c60')}<div class="in page">
<section><h2>${a.ver}</h2>${t.abT.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join('')}<h3>${a.tabV[0]}</h3><p>${a.tabV[1]} <a href="${to('tab')}#zdroje">${a.tabV[2]}</a>.</p>${(v => `<h3>${v[0]}</h3><p>${v[1]} <a href="${up + REAK}${l === 'cs' ? '?jazyk=cs' : ''}">${v[2]}</a>.</p>`)(a.reaV(RK.J.r.filter(r => r[12] === 'DAT').length))}<h3>${a.pomV[0]}</h3><p>${a.pomV[1]} <a href="${to('pom')}#zdroje">${a.pomV[2]}</a>.</p></section>
<section><h2>${t.srcs}</h2><ul>${SOURCES.map(([n, u]) => `<li>${u ? `<a href="${u}">${esc(n)}</a>` : esc(n)}</li>`).join('')}</ul><p>${t.more} <a href="${MORE[1]}">${esc(MORE[0])}</a>.</p></section>
<section><h2>${a.err}</h2><p>${a.errT}</p><p><a href="${REPO}/issues/new">${a.errL}</a></p></section>
<section><h2>${a.priv}</h2><p>${a.privT}</p></section>
<section><h2>${a.lic}</h2><p>${a.licT}</p></section></div>`;
  });
}

/* ---------- aplikácia, chybová stránka, mapa stránky ---------- */
const APP = {
  kar: ['Karta látky: názvy, vzorce, hmotnosť a štruktúra', `Pri každej z ${N + NS} látok nájdete naraz názvy, vzorce, molárnu hmotnosť, symetriu, oxidačné čísla, izoméry a kryštál. V slovenčine a češtine.`],
  sym: ['Symetria molekúl v 3D', `Prvky a operácie symetrie, určenie bodovej grupy a tabuľky charakterov ${SYM} molekúl a iónov v 3D. V slovenčine a češtine.`],
  lew: ['Lewisove vzorce molekúl a iónov', `${LEW} Lewisových vzorcov s voľnými pármi, formálnymi nábojmi, rezonančnými štruktúrami a tvarom podľa VSEPR. V slovenčine a češtine.`],
  nam: ['Chemické názvoslovie: názvy a vzorce látok', `Slovenské a české názvy ${NAM} molekúl, iónov, solí a tuhých látok, pri väčšine aj s vysvetlením, ako názov vzniká.`]
};
const TEMA_B = TEMA.button('sk');
const headA = (T1, D1, u, up) => `<!DOCTYPE html>
<html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">${TEMA.HEAD}
<title>${T1} | ChemSymmetry</title>
<meta name="description" content="${D1}">
<link rel="canonical" href="${BASE + u}">
<link rel="icon" type="image/png" sizes="192x192" href="${up}assets/icon-192.png${ICO}"><link rel="apple-touch-icon" href="${up}assets/icon-192.png${ICO}">
<meta name="apple-mobile-web-app-title" content="ChemSymmetry">
`;
const bodyA = fs.readFileSync(path.join(__dirname, 'app-body.html'), 'utf8').replace(/src="([\w.]+\.js)"/g, (x, f) => `src="../${f}${ver(A + f)}"`);
for (const k in APP) {
  const [h, d] = APP[k], u = `aplikacia/${DIRS[k]}/`; fs.mkdirSync(path.join(root, u), { recursive: true });
  fs.writeFileSync(path.join(root, u, 'index.html'), `${headA(h, d, u, '../../')}<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${h}"><meta property="og:description" content="${d}"><meta property="og:url" content="${BASE + u}"><meta property="og:image" content="${BASE}assets/og.png">
<link rel="stylesheet" href="../style.css${ver(A + 'style.css')}">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebApplication', name: 'ChemSymmetry: ' + C.sk.nav[{ sym: 'grp' }[k] || k], url: BASE + u, image: BASE + 'assets/icon-1024.png', inLanguage: ['sk', 'cs'], applicationCategory: 'EducationalApplication', operatingSystem: 'Web', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, description: d })}</script>
</head><body>
${bodyA.replace('{{h}}', h).replace('{{p}}', d).replace('{{tema}}', TEMA_B)}`);
}
/* periodická tabuľka: údaje prvky.json, k nim látky z aplikácie s daným prvkom */
{
  const E = JSON.parse(fs.readFileSync(A + 'prvky.json', 'utf8')), at = f => [...new Set(f.split('^')[0].match(/[A-Z][a-z]?/g) || [])], links = {}, bySy = {};
  const PREF = { H: 'H2O NH3 HCl H2SO4 HNO3 CH4 H2O2 H2', Li: 'LiF LiH LiOH LiCl Li2CO3 LiAlH4', Be: 'BeO BeCl2 BeF2', B: 'B(OH)3 H3BO3 BF3 B2H6 BN NaBH4 Na2B4O7·10H2O B3N3H6 BCl3', C: 'CO2 CO CH4 C2H4 C2H2 C6H6 CCl4 C60', N: 'N2 NH3 NO NO2 N2O HNO3 N2H4 N2O4', O: 'O2 O3 H2O CO2 SO2 H2O2 CaO', F: 'F2 HF NaF CaF2 BF3 SF6 XeF2 Na3AlF6', Na: 'NaCl NaOH Na2CO3 NaHCO3 Na2SO4 NaNO3 NaF Na2O2', Mg: 'MgO MgCl2 MgSO4·7H2O MgCO3 Mg(OH)2 MgF2', Al: 'Al2O3 AlCl3 Al(OH)3 KAl(SO4)2·12H2O Na3AlF6 Al2(SO4)3 LiAlH4', Si: 'SiO2 SiCl4 SiH4 SiF4 SiC Na2SiO3', P: 'P4 PH3 PCl3 PCl5 H3PO4 P4O10 Ca3(PO4)2', S: 'S8 SO2 SO3 H2S H2SO4 SF6 Na2S2O3·5H2O FeS2', Cl: 'Cl2 HCl NaCl HClO4 ClO2 KClO3 PCl5', K: 'KCl KOH KMnO4 K2Cr2O7 KNO3 K2CO3 KI KO2', Ca: 'CaO CaCO3 CaCl2 Ca(OH)2 CaF2 CaSO4·2H2O CaC2 Ca3(PO4)2', Ti: 'TiO2 TiCl4 TiCl3 FeTiO3 CaTiO3 BaTiO3', V: 'V2O5 VCl4 VOSO4 NH4VO3', Cr: 'K2Cr2O7 K2CrO4 Cr2O3 CrO3 CrCl3 CrO2Cl2 [Cr(CO)6]', Mn: 'KMnO4 MnO2 MnSO4 MnCl2 K2MnO4 Mn2O7 MnO', Fe: 'Fe2O3 Fe3O4 FeCl3 FeSO4·7H2O FeS2 K4[Fe(CN)6] K3[Fe(CN)6] [Fe(CO)5]', Co: 'CoCl2 CoCl2·6H2O [Co(NH3)6]Cl3 CoO Co3O4', Ni: 'NiO NiSO4 NiCl2 [Ni(CO)4] NiS', Cu: 'CuSO4·5H2O CuO Cu2O CuCl2 CuCl [Cu(NH3)4]SO4 CuS', Zn: 'ZnO ZnS ZnCl2 ZnSO4·7H2O ZnCO3 Zn(OH)2', Ga: 'GaAs GaN Ga2O3 GaCl3', Ge: 'GeO2 GeCl4 GeH4', As: 'As4 AsH3 As4O6 GaAs As2S3 H3AsO4 AsF5', Se: 'H2Se SeO2 Se8 H2SeO4 SeF6 SeF4', Br: 'Br2 HBr KBr NaBr BrF3 BrF5', Sr: 'SrCO3 SrSO4 SrTiO3 SrCl2 SrO', Zr: 'ZrO2 ZrCl4 ZrSiO4', Mo: 'MoS2 MoO3 (NH4)2MoO4 [Mo(CO)6] MoF6', Ag: 'AgNO3 AgCl AgBr Ag2O AgI Ag2S', Cd: 'CdS CdO CdCl2 CdSe', In: 'In2O3 InP InCl3', Sn: 'SnO2 SnCl2 SnCl4 SnF2 SnO', Sb: 'SbCl3 SbF5 SbCl5 Sb2S3 SbH3', Te: 'TeO2 H2Te TeF6 CdTe TeCl4', I: 'I2 HI KI IF7 ICl3 IF5 I3^- KIO3', Xe: 'XeF2 XeF4 XeF6 XeO3 XeO4 XeOF4', Cs: 'CsCl CsF CsOH CsI', Ba: 'BaSO4 BaCl2 BaCO3 Ba(OH)2 BaTiO3 BaO2 BaO', Ce: 'CeO2 CeCl3 (NH4)2[Ce(NO3)6] Ce(SO4)2', W: 'WO3 WC WF6 WS2 [W(CO)6] Na2WO4', Os: 'OsO4', Pt: 'K2[PtCl4] PtF6 H2[PtCl6] K2[PtCl6] PtCl2 PtO2 PtCl4', Au: 'Au2O3 AuCl HAuCl4 H[AuCl4] AuF3 AuCN', Hg: 'HgCl2 Hg2Cl2 HgO HgS HgI2', Tl: 'TlCl Tl2SO4 Tl2O3 TlOH TlI', Pb: 'PbO PbO2 PbS PbI2 PbSO4 Pb3O4 Pb(NO3)2 PbCrO4', Bi: 'Bi2O3 BiCl3 Bi(NO3)3 BiOCl Bi2S3', U: 'UF6 UO2 U3O8 UO3 UF4', Th: 'ThO2 ThF4', Pu: 'PuO2 PuF6' }; // najznámejšie látky idú prvé
  // oxidačné čísla prvku v látke, ak sa v prehľade uvádza priemer, tak priemer
  const oxE = (x, e) => { if (!Ox.has(x)) return ''; const r = Ox.rows(x).find(y => (ALIAS[y.e] || y.e) === e); return r.avg !== null ? Ox.text(r.avg) : r.v.map(v => Ox.text(v[0])).join(', '); };
  const ALIAS = { D: 'H' }, size = f => f.length + (/[·[]/.test(f) ? 14 : 0);
  M.concat(SO).forEach(x => at(x.f || '').forEach(e => { e = ALIAS[e] || e; (bySy[e] = bySy[e] || []).push(x); }));
  // Me, Et a podobné skratky skupín nie sú prvky; najprv známe jednoduché látky, najviac jedna s tým istým zložením
  E.forEach(e => { const L0 = (bySy[e.s] || []).filter(x => x.sk && x.cs); if (!L0.length) return; const org = e.s === 'C' || e.s === 'H', pf = (PREF[e.s] || '').split(' '), pick = L0.map((x, i) => [pf.includes(x.f) ? pf.indexOf(x.f) - 99 : size(x.f) + (x.f.includes('^') ? 5 : 0) + (org ? 0 : /C\d*H/.test(x.f) ? 8 : 0) + i / 1e5, x]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, 8); links[e.s] = [L0.length, pick.map(x => [x.id, x.f, x.sk[0], x.cs[0], x.z ? 'nazvoslovie' : x.g && x.g !== 'C1' ? 'symetria' : 'nazvoslovie', oxE(x, e.s)])]; });
  fs.writeFileSync(A + 'prvky-latky.json', JSON.stringify(links));
  const PT = ['Periodická tabuľka prvkov', 'Interaktívna periodická tabuľka: 118 prvkov s konfiguráciou, oxidačnými číslami, polomermi, energiami a izotopmi a 14 periodických trendov s vysvetlením. V slovenčine a češtine.'], u = 'aplikacia/periodicka-tabulka/', v = ver(A + 'prvky.json');
  const b = fs.readFileSync(path.join(__dirname, 'pt-body.html'), 'utf8').replace('<script', () => `<script>window.PRE=${JSON.stringify(RK.pr)}</script><script`).replace(/src="([\w.-]+\.js)"/g, (x, f) => `src="../${f}${ver(A + f)}"`).replace('{{h}}', PT[0]).replace('{{tema}}', TEMA_B).replace('{{p}}', PT[1]).replace('{{v}}', v);
  fs.mkdirSync(path.join(root, u), { recursive: true });
  fs.writeFileSync(path.join(root, u, 'index.html'), `${headA(PT[0], PT[1], u, '../../')}<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${PT[0]}"><meta property="og:description" content="${PT[1]}"><meta property="og:url" content="${BASE + u}"><meta property="og:image" content="${BASE}assets/og.png">
<link rel="stylesheet" href="../style.css${ver(A + 'style.css')}"><link rel="stylesheet" href="../prvky.css${ver(A + 'prvky.css')}">
</head><body>
${b}`);
}
/* reakcie: zoznam s druhmi a stránka každej reakcie (aplikacia/chemreakcie.js), údaje zostavuje tools/reakcie/data.js */
{
  const PT = ['Chemické reakcie: vyčíslené rovnice s vysvetlením', `${RK.J.r.length} overených chemických reakcií s názvom: vyčíslená aj nevyčíslená rovnica, iónový zápis, oxidačné čísla, skupenstvá látok a vysvetlenie, prečo reakcia prebieha. V slovenčine a češtine.`], u = REAK, v = '?v=' + require('crypto').createHash('md5').update(['', '-sk', '-cs'].map(x => fs.readFileSync(A + `reakcie${x}.json`)).join('')).digest('hex').slice(0, 8);
  const b = fs.readFileSync(path.join(__dirname, 'rk-body.html'), 'utf8').replace(/src="([\w.-]+\.js)"/g, (x, f) => `src="../${f}${ver(A + f)}"`).replace('{{h}}', PT[0]).replace('{{tema}}', TEMA_B).replace('{{p}}', PT[1]).replace('{{v}}', v);
  fs.mkdirSync(path.join(root, u), { recursive: true });
  fs.writeFileSync(path.join(root, u, 'index.html'), `${headA(PT[0], PT[1], u, '../../')}<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${PT[0]}"><meta property="og:description" content="${PT[1]}"><meta property="og:url" content="${BASE + u}"><meta property="og:image" content="${BASE}assets/og.png">
<link rel="stylesheet" href="../style.css${ver(A + 'style.css')}"><link rel="stylesheet" href="../pomocky.css${ver(A + 'pomocky.css')}"><link rel="stylesheet" href="../reakcie.css${ver(A + 'reakcie.css')}">
</head><body>
${b}`);
}
/* pomôcky: zoznam látok na názvy v rovniciach a na precvičovanie */
{
  const cnt = {}; M.concat(SO).forEach(x => { cnt[x.f] = (cnt[x.f] || 0) + 1; });
  fs.writeFileSync(A + 'latky.json', JSON.stringify(M.concat(SO).filter(x => x.sk && x.cs).map(x => [x.f, x.sk[0], x.cs[0], cnt[x.f] > 1 && !x.z ? 1 : 0, (x.z ? 's:' : 'm:') + x.c, x.id, x.z || !x.g || x.g === 'C1' ? 'nazvoslovie' : 'symetria', typeof x.sk[1] === 'string' ? x.sk[1] : '', typeof x.cs[1] === 'string' ? x.cs[1] : '', (Ox.rec(x) || [''])[0]])));
  const PT = ['Chemické pomôcky: skúšobný test, izoméria, rovnice a pH', 'Skúšobný test zo všetkých tém, izoméry komplexov, vyčíslovanie rovníc s postupom, výpočty so vzorcom, pH a titrácie, orbitály v 3D, kryštálové pole a redoxné potenciály. V slovenčine a češtine.'], u = POMD, v = ver(A + 'latky.json');
  const b = fs.readFileSync(path.join(__dirname, 'pom-body.html'), 'utf8').replace(/src="([\w.-]+\.js)"/g, (x, f) => `src="../${f}${ver(A + f)}"`).replace('{{h}}', PT[0]).replace('{{tema}}', TEMA_B).replace('{{p}}', PT[1]).replace('{{v}}', v);
  fs.mkdirSync(path.join(root, u), { recursive: true });
  fs.writeFileSync(path.join(root, u, 'index.html'), `${headA(PT[0], PT[1], u, '../../')}<meta property="og:site_name" content="ChemSymmetry"><meta property="og:type" content="website"><meta property="og:title" content="${PT[0]}"><meta property="og:description" content="${PT[1]}"><meta property="og:url" content="${BASE + u}"><meta property="og:image" content="${BASE}assets/og.png">
<link rel="stylesheet" href="../style.css${ver(A + 'style.css')}"><link rel="stylesheet" href="../pomocky.css${ver(A + 'pomocky.css')}">
</head><body>
${b}`);
}
// stará adresa aplikacia/ a odkazy aplikacia/#karta/látka
fs.writeFileSync(A + 'index.html', `${headA('ChemSymmetry', APP.sym[1], `aplikacia/${DIRS.sym}/`, '../')}<link rel="stylesheet" href="../assets/site.css${ver(path.join(root, 'assets/site.css'))}">
<script>(()=>{const h=location.hash,k=/^#lewis\\b/.test(h)?'${DIRS.lew}':/^#nazvy\\b/.test(h)?'${DIRS.nam}':h.length>1?'${DIRS.sym}':'${DIRS.kar}';location.replace(k+'/'+location.search+h.replace(/^#(lewis|nazvy)\\/?/,'#'))})()</script>
</head><body><main><div class="mast"><div class="in"><h1>ChemSymmetry</h1><p class="links">${Object.keys(DIRS).map(k => `<a href="${DIRS[k]}/">${C.sk.nav[{ sym: 'grp' }[k] || k]}</a>`).join('')}<a href="${TAB.slice(10)}">${C.sk.nav.tab}</a><a href="${POMD.slice(10)}">${C.sk.nav.pom}</a></p></div></div></main></body></html>
`);
const nf = C.sk.nf, nfc = C.cs.nf;
fs.writeFileSync(path.join(root, '404.html'), `<!DOCTYPE html>
<html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${TEMA.HEAD}<meta name="robots" content="noindex"><title>${nf[0]} | ChemSymmetry</title><link rel="stylesheet" href="${BASE}assets/site.css"></head><body>
<main><div class="mast"><div class="in"><h1>${nf[0]}</h1><p class="lead">${nf[1]}</p><p style="margin:2rem 0"><a class="go" href="${BASE}">${nf[2]}</a></p><p lang="cs" class="muted">${nfc[0]}. <a href="${BASE}cs/">${nfc[2]}</a></p></div></div></main></body></html>
`);
fs.writeFileSync(path.join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...pages.map(p => p[0]), ...Object.values(DIRS).map(d => `aplikacia/${d}/`), TAB, REAK, POMD].map(u => `  <url><loc>${BASE + u}</loc><lastmod>${DATE}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(path.join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
console.log(pages.length + 6, 'stránok,', RK.J.r.length, 'reakcií');
