// 걷는 첫 화면: 스크롤한 만큼 영상이 앞으로 간다. 영상은 어느 장면으로든 바로 갈 수 있게 짧은 토막으로 만들었다(walk-*.mp4)
const walk = document.querySelector('.walk');
if (walk && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  walk.classList.add('on');
  const says = [...walk.querySelectorAll('.say')], films = [...walk.querySelectorAll('video')], n = says.length;
  const stage = walk.querySelector('.stage');
  let film, at = 0, near = false;
  const wake = () => film?.play().then(() => film.pause()).catch(() => {});
  const choose = async () => {
    const f = films.find(v => v.offsetParent) || films[0];
    if (f === film) return;
    film = f;
    if (f.src) return;
    // 통째로 받아 두어야 앞뒤로 끊기지 않고 움직인다
    try { f.src = URL.createObjectURL(await (await fetch(f.dataset.src)).blob()); } catch { f.src = f.dataset.src; }
    f.load();
    // iPhone은 한 번 틀어야 장면을 그린다
    wake();
  };
  const ease = x => x * x * (3 - 2 * x), clamp = x => Math.max(0, Math.min(1, x));
  // 글은 제 차례에 떠올랐다가 물러난다. 첫 글은 처음부터, 마지막 글은 끝까지 있다
  const speak = () => says.forEach((e, i) => {
    const x = at * n - i, a = i ? ease(clamp((x + .02) / .2)) : 1, b = i < n - 1 ? ease(clamp((x - .74) / .2)) : 0;
    e.style.opacity = a * (1 - b); e.style.transform = `translateY(${(1 - a) * 36 - b * 36}px)`; e.style.visibility = a * (1 - b) < .01 ? 'hidden' : '';
  });
  speak(); // 움직이기 전에도 글이 겹쳐 보이지 않게
  const tick = () => {
    if (!near) return;
    const box = walk.getBoundingClientRect(), to = clamp(-box.top / (box.height - stage.offsetHeight));
    at += (to - at) * .14; if (Math.abs(to - at) < .0004) at = to;
    if (film?.duration && !film.seeking) { const s = at * (film.duration - .9);  // 끝의 0.9초는 처음으로 겹쳐 돌아가는 장면이라 쓰지 않는다
      if (Math.abs(film.currentTime - s) > .03) film.currentTime = s; }
    speak();
    requestAnimationFrame(tick);
  };
  new IntersectionObserver(e => { const was = near; near = e.at(-1).isIntersecting; if (near && !was) { choose(); requestAnimationFrame(tick); } }).observe(walk);
  addEventListener('resize', choose);
  // 저전력 모드의 iPhone은 손이 닿아야 영상을 틀게 해 준다
  addEventListener('touchstart', wake, { once: true, passive: true });
}
