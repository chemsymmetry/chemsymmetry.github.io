// Spoločná navigácia častí aplikácie: látky (Symetria, Lewis, Názvy) a samostatné stránky (periodická tabuľka)
const NAVS = {
  kar: { dir: 'latka', i: 'M5 3.5h14v17H5zM8.5 8h7M8.5 12h7M8.5 16h4', sk: ['Karta látky', 'Látka'], cs: ['Karta látky', 'Látka'] },
  sym: { dir: 'symetria', i: 'M12 3v18M9 7 4 9.5v5L9 17zM15 7l5 2.5v5L15 17', sk: ['Symetria', 'Symetria'], cs: ['Symetrie', 'Symetrie'] },
  lew: { dir: 'lewisove-vzorce', i: 'M9 12h6M5 9.5v5M19 9.5v5M4 6h3M4 18h3M17 6h3M17 18h3', sk: ['Lewisove vzorce', 'Lewis'], cs: ['Lewisovy vzorce', 'Lewis'] },
  nam: { dir: 'nazvoslovie', i: 'M3.5 18 8.5 6l5 12M5.2 14h6.6M20.5 11v7M20.5 14.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0', sk: ['Názvoslovie', 'Názvy'], cs: ['Názvosloví', 'Názvy'] },
  tab: { dir: 'periodicka-tabulka', i: 'M4 4.5h4v15H4zM8 10h12v9.5H8zM16 4.5h4V10M16 4.5V10M12 10v9.5M16 10v9.5M4 9.5h4M4 14.5h16', sk: ['Periodická tabuľka', 'Prvky'], cs: ['Periodická tabulka', 'Prvky'] },
  pom: { dir: 'pomocky', i: 'M9 3.5h6M10 3.5v6L4.8 18a1.8 1.8 0 0 0 1.6 2.6h11.2a1.8 1.8 0 0 0 1.6-2.6L14 9.5v-6M7.5 14.5h9', sk: ['Pomôcky', 'Pomôcky'], cs: ['Pomůcky', 'Pomůcky'] }
};
const NAVX = (k, l, dir, on, go) => `<a href="${dir + NAVS[k].dir}/"${go ? ` data-go="${k}"` : ''}${on ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${NAVS[k].i}"/></svg><span class="l">${NAVS[k][l][0]}</span><span class="s">${NAVS[k][l][1]}</span></a>`;
const NAVI = (el, cur, l, dir) => { el.innerHTML = Object.keys(NAVS).map(k => NAVX(k, l, dir, k === cur)).join(''); };
