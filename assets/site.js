// 언어 바꾸기, 연의 꼬리, 친구들의 하루
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 언어 ──
  const saved = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
  const hash = location.hash.slice(1);
  let lang = ['ko', 'en'].includes(hash) ? hash : saved() || (navigator.language.startsWith('ko') ? 'ko' : 'en');
  const onLang = [];
  const setLang = l => {
    lang = l; root.dataset.lang = l; root.lang = l;
    document.title = document.body.dataset[l];
    $$('[data-alt-ko]').forEach(e => { e.alt = e.dataset['alt' + (l === 'ko' ? 'Ko' : 'En')]; });
    onLang.forEach(f => f());
  };
  $('.lang')?.addEventListener('click', () => { const l = lang === 'ko' ? 'en' : 'ko'; try { localStorage.setItem('lang', l); } catch {} setLang(l); });

  // ── 처리방침 차례: 읽는 곳 표시 ──
  const links = $$('.toc a');
  if (links.length) {
    const mark = () => {
      const parts = $$('.part').filter(p => p.offsetParent);
      const end = innerHeight + scrollY >= root.scrollHeight - 4;
      const cur = end ? parts.at(-1) : parts.filter(p => p.getBoundingClientRect().top < 180).at(-1) || parts[0];
      links.forEach(a => a.classList.toggle('on', a.hash === '#' + cur?.id));
    };
    addEventListener('scroll', mark, { passive: true }); onLang.push(mark);
  }

  // ── 친구들의 하루 ──
  const day = $('.day');
  if (day) {
    const T = {
      sleep: ['자는 중', 'Asleep', '일어나면 답해요', 'answers after waking up'],
      free: ['한가해요', 'Free', '먼저 연락할지도 몰라요', 'might text you first'],
      busy: ['', '', '늦게 읽어요', 'reads it late'],
      normal: ['', '', '틈틈이 답해요', 'answers in between'],
    };
    const input = $('input', day), clock = $('.clock', day), rows = $$('.row', day);
    const draw = () => {
      const m = +input.value % 1440, k = lang === 'ko' ? 0 : 1, h = Math.floor(m / 60), mm = String(m % 60).padStart(2, '0'), h12 = h % 12 || 12;
      const time = k ? `${h12}:${mm} ${h < 12 ? 'AM' : 'PM'}` : `${h < 12 ? '오전' : '오후'} ${h12}:${mm}`;
      clock.textContent = time; input.setAttribute('aria-valuetext', time);
      rows.forEach(r => {
        const s = JSON.parse(r.dataset.day).find(x => m >= x[0] && m < x[1]), t = T[s[2]];
        $('u', r).style.left = (input.value / 14.4) + '%';
        $('.st', r).style.setProperty('--c', `var(--${s[2] === 'sleep' ? 'dim' : s[2]})`);
        $('.st b2', r).textContent = `${s[3 + k] || t[k]} · ${t[2 + k]}`;
      });
    };
    const d = new Date(), now = d.getHours() * 60 + d.getMinutes();
    input.value = now; onLang.push(draw);
    let run = 0;
    const stop = () => { run++; };
    input.addEventListener('input', () => { stop(); draw(); });
    ['pointerdown', 'keydown'].forEach(e => input.addEventListener(e, stop));
    // 처음 보일 때 아침부터 지금까지 한 번 흘러간다
    if (!calm) new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return;
      o.disconnect();
      const id = ++run, t0 = performance.now();
      const step = t => { if (id !== run) return; const p = Math.min(1, (t - t0) / 1800), q = 1 - (1 - p) ** 4; input.value = Math.round(now * q); draw(); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: .35 }).observe(day);
  }

  // ── 연과 꼬리. 그림을 통째로 돌리면 가장자리가 거칠어져서 도형 안에서 돌려 다시 그린다 ──
  const tail = $('#tail');
  if (tail) {
    const kite = $('.top .kite'), g = $('g', kite), tip = $('.tip', kite), shine = $('#shine'), path = $('path', tail);
    let px = 0, py = 0, x = 0, y = 0;
    addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
    const draw = t => {
      const s = calm ? 0 : t / 1000;
      x += (px - x) * .05; y += (py - y) * .05;
      const rot = Math.sin(s * .7) * 2.2 + x * 9;
      g.setAttribute('transform', `translate(${x * 34} ${Math.sin(s * .9) * 12 + y * 26}) rotate(${rot} 510 520)`);
      const k = 200 + (Math.sin(s * .5) * .5 + .5) * 420 + x * 300;
      shine.setAttribute('x1', k); shine.setAttribute('x2', k + 260);
      const o = tail.getBoundingClientRect(), m = tip.getScreenCTM();
      const at = [[m.e - o.left, m.f - o.top]], slim = innerWidth <= 900;
      const n = [];
      $$('.app .ic').forEach(i => { const r = i.getBoundingClientRect(), c = r.left + r.width / 2 - o.left; n.push([c, r.top - o.top + 2, c, r.bottom - o.top - 2]); });
      let p = `M${at[0]}`, [ax, ay] = at[0];
      n.forEach(([tx, ty, bx, by], i) => {
        const w = Math.sin(s * 1.1 + i * 1.7) * 26, h = ty - ay;
        p += slim && !i ? `C${ax - 34 + w * .3} ${ay + h * .16} ${tx - w * .4} ${ty - h * .72} ${tx} ${ty}M${bx} ${by}` : `C${ax - (i ? 0 : 20) + w} ${ay + h * (i ? .5 : .62)} ${tx - w} ${ty - h * .45} ${tx} ${ty}M${bx} ${by}`; ax = bx; ay = by;
      });
      const w = Math.sin(s * 1.3 + 4) * 22;
      p += `c${w} 50 ${-w - 26} 84 ${w * .6 + 8} 150`;
      path.setAttribute('d', p);
    };
    let on = true, raf;
    const loop = t => { draw(t); if (on && !calm) raf = requestAnimationFrame(loop); };
    document.addEventListener('visibilitychange', () => { on = !document.hidden; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); });
    addEventListener('resize', () => calm && draw(0)); onLang.push(() => draw(performance.now()));
    raf = requestAnimationFrame(loop);
  }

  setLang(lang);
})();
