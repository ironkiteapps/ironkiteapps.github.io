// 앱 소개 페이지의 설명 그림: 채워지는 방, 메아리, 배관
(() => {
  const $ = (s, e = document) => e.querySelector(s), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // 화면에 보이는 동안만 그린다
  const run = (box, draw) => {
    let on = false, raf;
    const loop = t => { draw(t); if (on) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(es => { const now = es[0].isIntersecting; if (now === on) return; on = now; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); }).observe(box);
  };
  const fit = c => { const r = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); return [g, w, h]; };
  // 처음 보일 때 손잡이를 한 번 움직여 보여 준다. 손을 대면 멈춘다
  const show = (box, input, from, to, ms, then) => {
    let go = true; const stop = () => { go = false; };
    ['pointerdown', 'keydown'].forEach(e => input.addEventListener(e, stop));
    if (calm) return;
    input.value = from; then();
    new IntersectionObserver((es, o) => {
      if (!es[0].isIntersecting) return; o.disconnect();
      const t0 = performance.now(), step = t => { if (!go) return; const p = Math.min(1, Math.max(0, t - t0) / ms), q = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; input.value = from + (to - from) * q; then(); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: .4 }).observe(box);
  };

  // 짧은 장면: 보이는 동안만 돈다. 동작 줄이기에서는 멈춘 그림
  for (const film of document.querySelectorAll('.film')) if (!calm) {
    film.muted = true;
    new IntersectionObserver(es => { if (es[0].isIntersecting) film.play().catch(() => {}); else film.pause(); }, { threshold: .2 }).observe(film);
  }

  // ── DepthProbe: 점으로 된 방. x 오른쪽, y 위, z 앞(미터) ──
  const room = $('#room');
  if (room) {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const P = [];
    // 네모난 면: 한 꼭짓점, 두 변, 바깥쪽 방향, 색, 촘촘함
    const face = (o, u, v, n, rgb, gap = .052, skip) => {
      const lu = Math.hypot(...u), lv = Math.hypot(...v), a = Math.max(1, Math.round(lu / gap)), b = Math.max(1, Math.round(lv / gap));
      for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
        const s = (i + .2 + .6 * rnd()) / a, t = (j + .2 + .6 * rnd()) / b;
        if (skip && skip(s, t)) continue;
        const c = typeof rgb === 'function' ? rgb(s, t) : rgb, k = .9 + .2 * rnd();
        P.push({ p: [0, 1, 2].map(d => o[d] + u[d] * s + v[d] * t), n, c: c.map(q => Math.min(255, q * k)) });
      }
    };
    const box = (x, y, z, w, h, d, rgb, gap = .045) => {
      const s = q => rgb.map(c => c * q);
      face([x, y + h, z], [w, 0, 0], [0, 0, d], [0, 1, 0], s(1.08), gap);
      face([x, y, z + d], [w, 0, 0], [0, h, 0], [0, 0, 1], s(.92), gap); face([x, y, z], [w, 0, 0], [0, h, 0], [0, 0, -1], s(.8), gap);
      face([x, y, z], [0, 0, d], [0, h, 0], [-1, 0, 0], s(.76), gap); face([x + w, y, z], [0, 0, d], [0, h, 0], [1, 0, 0], s(.84), gap);
    };
    const W = 4.2, D = 3.6, H = 2.4;
    face([0, 0, 0], [W, 0, 0], [0, 0, D], [0, 1, 0], (s) => Math.floor(s * 14) % 2 ? [190, 150, 112] : [178, 138, 101]);
    face([0, 0, 0], [W, 0, 0], [0, H, 0], [0, 0, 1], [214, 208, 226], .055, (s, t) => s > .5 && s < .84 && t > .4 && t < .86);
    face([0, 0, 0], [0, 0, D], [0, H, 0], [1, 0, 0], [196, 196, 224], .055);
    face([W, 0, 0], [0, 0, D], [0, H, 0], [-1, 0, 0], [226, 206, 210], .055, (s, t) => s > .55 && s < .82 && t < .84);
    face([0, 0, D], [W, 0, 0], [0, H, 0], [0, 0, -1], [208, 206, 220], .055);
    for (const [x, y, w, h] of [[W * .5, H * .4, W * .34, .05], [W * .5, H * .86, W * .34, .05], [W * .5, H * .4, .05, H * .46], [W * .84, H * .4, .05, H * .46], [W * .67, H * .4, .035, H * .46]]) face([x, y, .02], [w, 0, 0], [0, h, 0], [0, 0, 1], [250, 250, 252], .03);
    box(.08, 0, 1.3, 1.5, .34, 2.1, [134, 118, 226]); box(.14, .34, 1.4, 1.38, .12, 1.95, [236, 234, 246]); box(.2, .46, 3.0, .56, .12, .34, [255, 255, 255], .036); box(.86, .46, 3.0, .56, .12, .34, [255, 255, 255], .036); box(.12, .46, 1.38, 1.42, .06, 1.1, [94, 132, 246]);
    box(2.2, .7, .1, 1.4, .05, .66, [226, 178, 128], .034); for (const [x, z] of [[2.23, .13], [3.52, .13], [2.23, .69], [3.52, .69]]) box(x, 0, z, .05, .7, .05, [168, 122, 84], .026);
    box(2.55, .84, .16, .66, .4, .04, [52, 54, 70], .026); box(2.83, .75, .2, .1, .1, .06, [90, 92, 108], .024); box(2.6, .75, .46, .5, .02, .16, [236, 236, 242], .024);
    box(2.66, .4, .95, .46, .07, .46, [255, 146, 98], .032); box(2.66, .47, 1.36, .46, .44, .06, [255, 146, 98], .032); for (const [x, z] of [[2.68, .97], [3.06, .97], [2.68, 1.36], [3.06, 1.36]]) box(x, 0, z, .04, .4, .04, [90, 78, 90], .026);
    box(.06, 0, .08, .34, 1.7, 1.0, [232, 204, 172], .046); for (let i = 0; i < 3; i++) for (let j = 0; j < 8; j++) box(.38, .24 + i * .48, .14 + j * .11, .05, .24 + .1 * rnd(), .08, [[242, 118, 96], [92, 132, 240], [246, 200, 96], [116, 196, 172], [236, 236, 240]][Math.floor(rnd() * 5)], .026);
    face([1.75, .012, 1.35], [1.7, 0, 0], [0, 0, 1.3], [0, 1, 0], (s, t) => Math.min(s, t, 1 - s, 1 - t) < .07 ? [246, 240, 236] : [232, 132, 150], .036);
    box(3.62, 0, 2.95, .4, .42, .4, [240, 236, 230], .034); for (let i = 0; i < 520; i++) { const a = rnd() * 6.283, r = .34 * Math.sqrt(rnd()), y = .5 + rnd() * .8, q = r * Math.sin((y - .42) / .9 * 3.14); P.push({ p: [3.82 + q * Math.cos(a), y, 3.15 + q * Math.sin(a)], n: null, c: [70 + 40 * rnd(), 150 + 50 * rnd(), 96] }); }

    // 걷는 길을 따라 언제 보이는지: 방 가운데를 돌며 한 바퀴 비춘다
    for (const q of P) { const a = Math.atan2(q.p[0] - W / 2, -(q.p[2] - D / 2)); q.t = ((a + 2.5 + 6.283) % 6.283) / 6.283 * .9 + rnd() * .09; q.d = rnd(); }
    const canvas = $('canvas', room), input = $('input', room), big = $('.read b', room);
    let yaw = .62, turn = 0, seen = calm ? 1 : 0;
    const say = () => { big.textContent = Math.round(input.value / 10) + '%'; };
    input.addEventListener('input', say); say(); show(room, input, 0, 1000, 6500, say);
    let grab = null; canvas.addEventListener('pointerdown', e => { grab = [e.clientX, yaw]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => { if (grab) yaw = grab[1] + (e.clientX - grab[0]) * .007; });
    ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { grab = null; }));
    const order = P.map((_, i) => i), Z = new Float32Array(P.length), X = new Float32Array(P.length), Y = new Float32Array(P.length), S = new Float32Array(P.length);
    const project = (p, cam) => { const x = p[0] - W / 2, y = p[1] - .9, z = p[2] - D / 2, a = x * cam.c - z * cam.s, b = x * cam.s + z * cam.c, d = cam.r - (b * cam.q + y * cam.p); return [a, y * cam.q - b * cam.p, d]; };
    run(room, now => {
      const [g, w, h] = fit(canvas); g.clearRect(0, 0, w, h);
      seen += (input.value / 1000 - seen) * .14;
      turn = calm ? 0 : Math.sin(now / 5200) * .14;
      const a = yaw + turn, tilt = .56, cam = { c: Math.cos(a), s: Math.sin(a), q: Math.cos(tilt), p: Math.sin(tilt), r: 8.2 }, slim = w < 560, f = Math.min(w * 1.36, h * 1.5), cx = w * (slim ? .5 : .54), cy = h * (slim ? .6 : .49);
      const eye = [W / 2 + cam.s * cam.q * cam.r, .9 + cam.p * cam.r, D / 2 + cam.c * cam.q * cam.r];
      let n = 0;
      for (let i = 0; i < P.length; i++) {
        const q = P[i], e = (seen * 1.02 - q.t) / .05; if (e <= 0) continue;
        if (q.n && q.n[0] * (eye[0] - q.p[0]) + q.n[1] * (eye[1] - q.p[1]) + q.n[2] * (eye[2] - q.p[2]) <= 0) continue;
        const m = Math.min(1, e), lift = (1 - m) ** 2 * (.35 + q.d * .5), v = project([q.p[0], q.p[1] + lift, q.p[2]], cam);
        X[i] = cx + f * v[0] / v[2]; Y[i] = cy - f * v[1] / v[2]; Z[i] = v[2]; S[i] = m; order[n++] = i;
      }
      const list = order.slice(0, n).sort((i, j) => Z[j] - Z[i]);
      for (const i of list) {
        const q = P[i], m = S[i], r = f * .06 / Z[i] * (.75 + .25 * m), k = 1 - m, c = q.c;
        g.fillStyle = `rgb(${c[0] + (150 - c[0]) * k * .8 | 0},${c[1] + (170 - c[1]) * k * .8 | 0},${c[2] + (255 - c[2]) * k * .8 | 0})`;
        g.globalAlpha = Math.min(1, .25 + m); g.fillRect(X[i] - r / 2, Y[i] - r / 2, r, r);
      }
      g.globalAlpha = 1;
      // 다 채워지면 책상 길이를 잰다
      const on = Math.max(0, Math.min(1, (seen - .95) / .04));
      if (on > 0) {
        const p = project([2.2, .8, .78], cam), q = project([3.6, .8, .78], cam), A = [cx + f * p[0] / p[2], cy - f * p[1] / p[2]], B = [cx + f * q[0] / q[2], cy - f * q[1] / q[2]], M = [A[0] + (B[0] - A[0]) * on, A[1] + (B[1] - A[1]) * on];
        g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(...A); g.lineTo(...M); g.stroke(); g.fillStyle = '#fff';
        for (const k of [A, M]) { g.beginPath(); g.arc(k[0], k[1], 5.5, 0, 7); g.fill(); }
        const x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2 - 30, text = '1.40 m'; g.globalAlpha = on; g.font = '600 16px -apple-system, "SF Pro Text", sans-serif'; const l = g.measureText(text).width;
        g.beginPath(); g.roundRect(x - l / 2 - 13, y - 16, l + 26, 32, 16); g.fill(); g.fillStyle = '#15151c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 1); g.globalAlpha = 1;
      }
    });
  }

  // ── SonarProbe: 소리가 손에 닿고 돌아온다 ──
  const echo = $('#echo');
  if (echo) {
    const canvas = $('canvas', echo), input = $('input', echo), big = $('.read b', echo), small = $('.read > span', echo);
    const say = () => { const d = +input.value; big.textContent = d < 100 ? `${Math.round(d)} cm` : `${(d / 100).toFixed(2)} m`; const ms = (2 * d / 100 / 343 * 1000).toFixed(1); small.querySelectorAll('i').forEach(i => { i.textContent = ms; }); };
    // 앱(SonarProbe/Field.metal)과 같은 색: 가까우면 주황, 장미, 보라를 지나 멀면 파랑
    const HEAT = [[255, 133, 51], [255, 77, 117], [148, 102, 255], [61, 153, 255]], heat = p => { const x = Math.min(2.999, Math.max(0, p * 3)), i = Math.floor(x), f = x - i; return HEAT[i].map((v, k) => Math.round(v + (HEAT[i + 1][k] - v) * f)).join(', '); };
    input.addEventListener('input', say); new MutationObserver(say).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] }); say(); show(echo, input, 120, 46, 3600, say);
    run(echo, now => {
      const [g, w, h] = fit(canvas), slim = w < 560; g.clearRect(0, 0, w, h);
      // 넓으면 옆으로, 좁으면 위에서 아래로
      const x0 = slim ? w / 2 : Math.max(90, w * .15), y0 = slim ? 206 : h * .6, reach = slim ? h - y0 - 84 : w - x0 - 130, d = reach * (.12 + .88 * (input.value - 10) / 140);
      g.save(); g.translate(x0, y0); if (slim) g.rotate(Math.PI / 2);
      const speed = slim ? 150 : 250, gap = .62, t = calm ? 1.3 : now / 1000;
      const wide = .5, hue = heat((input.value - 10) / 140); g.lineCap = 'round';
      for (let k = 0; k < 26; k++) {
        const age = (t % gap) + k * gap, r = age * speed; if (r > d * 2 + 40) break;
        if (r < d) { g.strokeStyle = `rgba(235, 240, 255, ${.42 - .3 * r / reach})`; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r + 12, -wide, wide); g.stroke(); }
        else if (r < 2 * d) { const back = r - d; g.strokeStyle = `rgba(${hue}, ${.8 - .6 * back / reach})`; g.lineWidth = 3; g.beginPath(); g.arc(d, 0, back + 6, Math.PI - wide * .56, Math.PI + wide * .56); g.stroke(); }
      }
      // 폰: 아래쪽 스피커가 손을 향한다
      const L = slim ? 104 : 128, T = slim ? 52 : 62; g.fillStyle = '#19191c'; g.strokeStyle = '#e9e9ee'; g.lineWidth = 3.5; g.beginPath(); g.roundRect(-L, -T / 2, L, T, 13); g.fill(); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); for (const y of [-14, -7, 7, 14]) { g.moveTo(-7, y); g.lineTo(-7, y + .1); } g.stroke();
      // 손
      const hit = Math.max(0, 1 - Math.abs(((t % gap) * speed + gap * speed * 20 - d) % (gap * speed)) / 60);
      g.translate(d + 14, 0); g.fillStyle = '#f3c9a6'; g.shadowColor = `rgba(${hue}, ${.35 + .65 * hit})`; g.shadowBlur = 34;
      const s = slim ? .78 : 1.1; g.scale(s, s); g.beginPath(); g.roundRect(12, -18, 58, 62, [12, 12, 24, 24]); for (const [x, y] of [[12, -62], [27, -76], [42, -70], [57, -52]]) g.roundRect(x, y, 13, 6 - y, 6.5); g.roundRect(26, 34, 32, 44, [0, 0, 10, 10]); g.fill(); g.shadowBlur = 0; g.strokeStyle = '#f3c9a6'; g.lineWidth = 14; g.beginPath(); g.moveTo(24, 26); g.quadraticCurveTo(8, 14, 5, -8); g.stroke();
      g.restore();
    });
  }

  // ── FitterCut: 2인치 관, 기성 45° 엘보 두 개(빼는 길이 1 3/8"), 용접 틈 1/16" ──
  const cut = $('#cut');
  if (cut) {
    const svg = $('.run', cut), [off, roll] = cut.querySelectorAll('input'), big = $('.read b', cut), says = cut.querySelectorAll('.range i');
    const inch = (v, feet) => { let n = Math.round(v * 16); const f = feet ? Math.floor(n / 192) : 0; n -= f * 192; const whole = Math.floor(n / 16); let a = n % 16, b = 16; while (a && a % 2 === 0) { a /= 2; b /= 2; } return (f ? `${f}′ ` : '') + (a ? `${whole ? whole + ' ' : ''}${a}/${b}″` : `${whole}″`); };
    const slim = matchMedia('(max-width: 620px)'), size = () => svg.setAttribute('viewBox', slim.matches ? '230 40 500 390' : '0 0 900 440'); size(); slim.addEventListener('change', size);
    const draw = () => {
      const o = +off.value, r = +roll.value, real = Math.hypot(o, r), travel = real * Math.SQRT2, length = travel - 2 * 1.375 - 2 / 16;
      big.textContent = inch(length, true); says[0].textContent = inch(o); says[1].textContent = inch(r);
      // 그림: 45°로 올라가는 부분이 자를 관. 길이는 비율대로 조금씩만 바뀐다
      const k = 84 + 62 * Math.min(1, (real - 6) / 37), cx = 480, cy = 232, A = [cx - k, cy + k], B = [cx + k, cy - k], u = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...u), v = [u[0] / l, u[1] / l], e = 46;
      const a = [A[0] + v[0] * e, A[1] + v[1] * e], b = [B[0] - v[0] * e, B[1] - v[1] * e], at = (p, s) => `${(p[0] + v[0] * s).toFixed(1)} ${(p[1] + v[1] * s).toFixed(1)}`;
      const left = `M-40 ${A[1]}H${A[0] - e}Q${A[0]} ${A[1]} ${at(a, -6)}`, right = `M${at(b, 6)}Q${B[0]} ${B[1]} ${B[0] + e} ${B[1]}H940`, mid = `M${at(a, 6)}L${at(b, -6)}`;
      const tube = (d, c1, c2) => `<path d="${d}" fill="none" stroke="${c1}" stroke-width="56"/><path d="${d}" fill="none" stroke="${c2}" stroke-width="42"/>`;
      const n = [v[1] * 58, -v[0] * 58], m = p => [p[0] - n[0], p[1] - n[1]], q1 = m(a), q2 = m(b);
      svg.innerHTML = `<defs><linearGradient id="hot" gradientUnits="userSpaceOnUse" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"><stop stop-color="#ffb52e"/><stop offset=".5" stop-color="#ff6a2b"/><stop offset="1" stop-color="#8a3ae0"/></linearGradient></defs>
${tube(left, '#8d909c', '#d9dae1')}${tube(right, '#8d909c', '#d9dae1')}<path d="${mid}" fill="none" stroke="url(#hot)" stroke-width="56"/><path d="${mid}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="16" transform="translate(${-v[1] * -9} ${-v[0] * 9})"/>
<path d="M${q1}L${q2}M${q1[0] - n[0] * .2} ${q1[1] - n[1] * .2}L${q1[0] + n[0] * .2} ${q1[1] + n[1] * .2}M${q2[0] - n[0] * .2} ${q2[1] - n[1] * .2}L${q2[0] + n[0] * .2} ${q2[1] + n[1] * .2}" fill="none" stroke="var(--hot)" stroke-width="4" stroke-linecap="round"/>`;
    };
    [off, roll].forEach(i => i.addEventListener('input', draw)); draw(); show(cut, off, 30, 12, 2600, draw);
  }
})();
