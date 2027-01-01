// 재생을 시작하면 Safari가 poster를 먼저 치워서, 영상이 올 때까지 칸이 빈다. 뒤에 같은 그림을 깔아 둔다
for (const film of document.querySelectorAll('.film[poster]')) film.style.background = `url("${film.poster}") center / cover`;
// 영상: 화면에 보이는 동안만 돈다. 동작 줄이기를 켰으면 멈춘 그림(poster)
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (const film of document.querySelectorAll('.film')) {
  film.muted = true;
  new IntersectionObserver(es => { if (es.at(-1).isIntersecting) film.play().catch(() => {}); else film.pause(); }, { threshold: .2 }).observe(film);
}
