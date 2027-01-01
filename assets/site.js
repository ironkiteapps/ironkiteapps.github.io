// 언어 바꾸기, 연의 꼬리, 친구들의 하루
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── 언어 ──
  const saved = () => { try { return localStorage.getItem('lang'); } catch { return null; } };
  // 한국어와 영어는 페이지 안에 있고, 나머지는 영어 칸에 data-words의 글을 채운다(langs.py)
  const pick = $('.lang select'), known = [...pick.options].map(o => o.value);
  const match = tag => {
    if (known.includes(tag)) return tag;
    const [a, ...rest] = tag.split('-'), base = { no: 'nb', nn: 'nb', iw: 'he', in: 'id', fil: 'en' }[a.toLowerCase()] || a.toLowerCase();
    if (base === 'zh') return rest.some(r => /^(hant|tw|hk|mo)$/i.test(r)) ? 'zh-Hant' : 'zh-Hans';
    if (base === 'pt') return rest.length && !/^br$/i.test(rest[0]) ? 'pt-PT' : 'pt-BR';
    return known.includes(base) ? base : null;
  };
  const at = location.hash.slice(1), asked = new URLSearchParams(location.search).get('lang') || (known.includes(at) ? at : '');
  let lang = match(asked) || match(saved() || '') || (navigator.languages || [navigator.language]).map(match).find(Boolean) || 'en';
  const onLang = [], slots = $$('[data-e]'), units = $$('[data-w]'), alts = $$('[data-wa]'), labels = $$('[data-wl]'), body = document.body;
  units.forEach(e => { e.en = e.innerHTML; }); alts.forEach(e => { e.en = [e.alt, e.src, e.srcset]; });
  let words, pics = {};
  const load = u => fetch(u).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  // 좁은 화면에서 이름이 긴 언어: 위쪽 막대에 다 못 들어가는 링크는 뺀다(맨 아래에도 똑같이 있다)
  const bar = $('.bar'), navs = $$('.bar a.nav'), over = () => bar.scrollWidth > bar.clientWidth + 1;
  const fit = () => {
    navs.forEach(a => { a.hidden = false; });
    for (const a of [...navs].reverse()) if (over()) a.hidden = true;
  };
  addEventListener('resize', fit);
  const setLang = async l => {
    lang = l;
    const other = l !== 'ko' && l !== 'en';
    if (other && !words) { root.classList.add('wait'); words = await Promise.race([load(body.dataset.words), new Promise(r => setTimeout(r, 4000, null))]) || undefined; root.classList.remove('wait'); if (lang !== l) return; }
    const w = other && words?.[l] || {};
    slots.forEach(e => { e.lang = other ? l : 'en'; });
    const free = other && !['ja', 'zh-Hans', 'zh-Hant', 'th'].includes(l); root.classList.toggle('free', free);
    units.forEach(e => { const to = (w[e.dataset.w] ?? e.en).replaceAll('<br>', free ? '<br> ' : '<br>'); if (e.innerHTML !== to) e.innerHTML = to; });
    alts.forEach(e => { e.alt = w[e.dataset.wa] ?? e.en[0]; });
    labels.forEach(e => e.setAttribute('aria-label', l === 'ko' ? e.dataset.ko : w[e.dataset.wl] ?? e.dataset.en));
    root.dataset.lang = l; root.lang = l; root.dir = ['ar', 'he', 'ur'].includes(l) ? 'rtl' : 'ltr';
    document.title = l === 'ko' ? body.dataset.ko : w[body.dataset.wt] ? new DOMParser().parseFromString(w[body.dataset.wt], 'text/html').body.textContent : body.dataset.en;
    pick.value = l; $('.lang .full').textContent = pick.selectedOptions[0].textContent;
    onLang.forEach(f => f());
    fit();
    // 화면 그림도 그 언어로. 없으면 영어 화면
    const from = body.dataset.pics, has = alts.length && (body.dataset.has || '').split(' ').includes(l);
    if (has && !pics[l]) pics[l] = await load(`${from}${l}.json`);
    if (lang !== l) return;
    alts.forEach(e => { const p = has && pics[l]?.[e.dataset.pic]; if (p) { e.srcset = ''; e.src = p; } else if (e.src !== e.en[1]) { e.src = e.en[1]; e.srcset = e.en[2]; } });
  };
  pick.addEventListener('change', () => { try { localStorage.setItem('lang', pick.value); } catch {} setLang(pick.value); });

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
    const T = { sleep: ['Asleep', 'answers after waking up'], free: ['Not busy', 'might text you first'], busy: ['', 'reads it late'], normal: ['', 'answers in between'] };
    const say = en => $(lang === 'ko' ? '[lang=ko]' : '[data-e]', $$('[data-say]', day).find(e => e.dataset.say === en)).textContent;
    const input = $('input', day), clock = $('.clock', day), rows = $$('.row', day);
    const draw = () => {
      const m = +input.value % 1440;
      const time = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : lang, { hour: 'numeric', minute: '2-digit' }).format(new Date(2026, 0, 1, 0, m));
      clock.textContent = time; input.setAttribute('aria-valuetext', time);
      rows.forEach(r => {
        const s = JSON.parse(r.dataset.day).find(x => m >= x[0] && m < x[1]), t = T[s[2]];
        $('u', r).style.left = (input.value / 14.4) + '%';
        $('.st', r).style.setProperty('--c', `var(--${s[2] === 'sleep' ? 'dim' : s[2]})`);
        $('.st b2', r).textContent = `${say(s[3] || t[0])} · ${say(t[1])}`;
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
      $$('.app').forEach(a => { const r = $('.ic', a).getBoundingClientRect(), b = a.getBoundingClientRect(), c = r.left + r.width / 2 - o.left; n.push([c, b.top - o.top + 2, c, b.bottom - o.top - 2]); });
      let p = `M${at[0]}`, [ax, ay] = at[0];
      n.forEach(([tx, ty, bx, by], i) => {
        const w = Math.sin(s * 1.1 + i * 1.7) * 26, h = ty - ay;
        p += slim && !i ? `C${ax - 34 + w * .3} ${ay + h * .16} ${tx - w * .4} ${ty - h * .72} ${tx} ${ty}M${bx} ${by}` : `C${ax - (i ? 0 : 20) + w} ${ay + h * (i ? .5 : .86)} ${tx - w} ${ty - h * (i ? .45 : .2)} ${tx} ${ty}M${bx} ${by}`; ax = bx; ay = by;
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

  // 뒤로 가기로 돌아오면 Safari가 기억해 둔 화면을 그대로 꺼내는데, 그때 스크롤에 맞춘 움직임(rise)이 화면에서만 어긋난다
  // (카드가 어둡고 작은 채로 처진다. 계산값은 정상). 움직임을 지웠다 다시 걸어 새로 잇는다
  addEventListener('pageshow', e => {
    if (!e.persisted) return;
    root.classList.add('back'); $$('.app, .vault, .duo > div, .price .card').forEach(a => getComputedStyle(a).transform);
    requestAnimationFrame(() => root.classList.remove('back'));
  });

  setLang(lang);
})();
