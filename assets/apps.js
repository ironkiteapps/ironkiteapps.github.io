// 영상: 화면에 보이는 동안만 돈다. 동작 줄이기를 켰으면 멈춘 그림(poster)
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (const film of document.querySelectorAll('.film')) {
  film.muted = true;
  new IntersectionObserver(es => { if (es.at(-1).isIntersecting) film.play().catch(() => {}); else film.pause(); }, { threshold: .2 }).observe(film);
}
