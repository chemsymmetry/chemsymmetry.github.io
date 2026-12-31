// Spoločná navigácia webu a aplikácie: látky (karta s prehľadom, symetriou, Lewisovým vzorcom a názvoslovím), reakcie, periodická tabuľka, pomôcky a teória
const NAVS = {
  kar: { dir: 'latka', i: 'M5 3.5h14v17H5zM8.5 8h7M8.5 12h7M8.5 16h4', sk: ['Látky', 'Látky'], cs: ['Látky', 'Látky'] },
  rea: { dir: 'reakcie', i: 'M4 8.5h15.5M15.5 4.5l4 4M20 15.5H4.5M8.5 19.5l-4-4', sk: ['Reakcie', 'Reakcie'], cs: ['Reakce', 'Reakce'] },
  tab: { dir: 'periodicka-tabulka', i: 'M4 4.5h4v15H4zM8 10h12v9.5H8zM16 4.5h4V10M16 4.5V10M12 10v9.5M16 10v9.5M4 9.5h4M4 14.5h16', sk: ['Periodická tabuľka', 'Prvky'], cs: ['Periodická tabulka', 'Prvky'] },
  pom: { dir: 'pomocky', i: 'M9 3.5h6M10 3.5v6L4.8 18a1.8 1.8 0 0 0 1.6 2.6h11.2a1.8 1.8 0 0 0 1.6-2.6L14 9.5v-6M7.5 14.5h9', sk: ['Pomôcky', 'Pomôcky'], cs: ['Pomůcky', 'Pomůcky'] },
  teo: { dir: ['../teoria', '../cs/teorie'], i: 'M12 6.6C10 5.1 7.2 4.5 3.5 4.5v13.4c3.7 0 6.5.6 8.5 2.1 2-1.5 4.8-2.1 8.5-2.1V4.5c-3.7 0-6.5.6-8.5 2.1zM12 6.6V20', sk: ['Teória', 'Teória'], cs: ['Teorie', 'Teorie'] }
};
const NAVX = (k, l, dir, on) => `<a href="${dir + (k === 'teo' ? NAVS[k].dir[l === 'cs' ? 1 : 0] : NAVS[k].dir)}/"${on ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${NAVS[k].i}"/></svg><span class="l">${NAVS[k][l][0]}</span><span class="s">${NAVS[k][l][1]}</span></a>`;
const NAVI = (el, cur, l, dir) => { el.innerHTML = Object.keys(NAVS).map(k => NAVX(k, l, dir, k === cur)).join(''); };
