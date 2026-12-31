// Svetlý a tmavý režim: krátky skript v hlavičke každej stránky (nastaví farby skôr, než sa stránka ukáže) a tlačidlo
// INK(tmavá, svetlá) vyberie farbu pre plátna a 3D, udalosť „tema“ ich nechá prekresliť
const SVG = '<svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.2A8.3 8.3 0 0 1 9.8 4 8.3 8.3 0 1 0 20 14.2z"/></svg>';
const N = { sk: ['Zapnúť svetlý režim', 'Zapnúť tmavý režim'], cs: ['Zapnout světlý režim', 'Zapnout tmavý režim'] };
const code = () => {
  const h = document.documentElement, K = 'chemsymmetry.tema', N = '@N@', light = () => h.dataset.theme === 'light', q = s => document.querySelectorAll(s);
  window.INK = (d, l) => light() ? l : d;
  const say = () => { const m = q('meta[name=theme-color]')[0]; if (m) m.content = INK('#161616', '#ffffff'); q('.thm').forEach(b => { const t = (N[(h.lang || 'sk').slice(0, 2)] || N.sk)[light() ? 1 : 0]; b.setAttribute('aria-label', t); b.title = t; }); };
  const set = (v, send) => { if ((v === 'light') === light()) return; if (v === 'light') h.dataset.theme = 'light'; else delete h.dataset.theme; say(); if (send) document.dispatchEvent(new Event('tema')); };
  const read = send => { let v; try { v = localStorage.getItem(K); } catch (e) { return; } set(v, send); };
  read(); addEventListener('DOMContentLoaded', say); addEventListener('pageshow', e => { if (e.persisted) read(true); }); addEventListener('storage', e => { if (e.key === K) read(true); });
  document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('.thm')) return; const v = light() ? 'dark' : 'light'; try { localStorage.setItem(K, v); } catch (x) {} set(v, true); });
  new MutationObserver(say).observe(h, { attributes: true, attributeFilter: ['lang'] });
};
const HEAD = `<meta name="color-scheme" content="dark light"><meta name="theme-color" content="#161616"><script>(${code.toString().replace(/\n\s*/g, '').replace("'@N@'", JSON.stringify(N))})()</script>`;
const button = l => `<button type="button" class="thm" aria-label="${N[l][0]}" title="${N[l][0]}">${SVG}</button>`;
module.exports = { HEAD, button };
