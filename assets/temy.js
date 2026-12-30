// otázky k téme: po výbere sa ukáže správna odpoveď a vysvetlenie
document.querySelectorAll('.quiz li[data-r]').forEach(li => {
  const B = [...li.querySelectorAll('button')], a = li.querySelector('.ans'), s = a.querySelector('b'), r = +li.dataset.r;
  B.forEach((b, i) => b.addEventListener('click', () => {
    if (li.classList.contains('done')) return;
    li.classList.add('done'); B.forEach((y, k) => { y.setAttribute('aria-disabled', 'true'); if (k === r) y.classList.add('yes'); });
    b.classList.add('pick'); if (i !== r) b.classList.add('nope');
    a.hidden = false; s.textContent = i === r ? s.dataset.ok : s.dataset.no;
  }));
});
