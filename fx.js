'use strict';
/* الحركة: خلفية النقاط، العدّ التصاعدي، الكتابة، العدّ التنازلي، الظهور مع التمرير، الاحتفال */
const FX = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), $1 = s => document.querySelector(s), t0 = performance.now();
  let io, typeT, countT;

  /* ---------- خلفية: نقاط تتصل ببعضها وأوراق وعلامات صح طافية ---------- */
  const sky = $1('#sky'), g = sky.getContext('2d'); let W = 0, H = 0, D = 1, pts = [], bits = [], mx = -999, my = -999, raf;
  function size() {
    D = Math.min(devicePixelRatio || 1, 1.75); W = innerWidth; H = innerHeight; sky.width = W * D; sky.height = H * D; g.setTransform(D, 0, 0, D, 0, 0);
    const n = Math.min(74, Math.round(W * H / 19000)), R = Math.random;
    pts = Array.from({ length: n }, () => ({ x: R() * W, y: R() * H, a: (R() - .5) * .28, b: (R() - .5) * .28, r: .8 + R() * 1.6 }));
    bits = Array.from({ length: Math.min(15, Math.round(W / 95)) }, (_, i) => ({ x: R() * W, y: R() * H, v: .1 + R() * .22, s: 9 + R() * 13, w: R() * 6.3, k: i % 3, z: (R() - .5) * .006, t: R() * 6.3 }));
    if (calm.matches) draw(0);
  }
  function draw(ms) {
    g.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.a; p.y += p.b; if (p.x < 0 || p.x > W) p.a *= -1; if (p.y < 0 || p.y > H) p.b *= -1;
      const dx = p.x - mx, dy = p.y - my, q = dx * dx + dy * dy; if (q < 12000 && q > 1) { p.x += dx / Math.sqrt(q) * .7; p.y += dy / Math.sqrt(q) * .7; }
    }
    g.lineWidth = 1;
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], q = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
      if (q < 13000) { g.strokeStyle = `rgba(215,236,170,${.2 * (1 - q / 13000)})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    }
    g.fillStyle = 'rgba(255,240,190,.62)'; for (const p of pts) { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.3); g.fill(); }
    g.lineCap = g.lineJoin = 'round';
    for (const b of bits) {
      b.y -= b.v; b.t += b.z; if (b.y < -30) { b.y = H + 30; b.x = Math.random() * W; }
      g.save(); g.translate(b.x + Math.sin(ms / 2600 + b.w) * 14, b.y); g.rotate(b.t); g.strokeStyle = `rgba(255,226,140,${.15 + .08 * Math.sin(ms / 1500 + b.w)})`; g.lineWidth = 1.7; g.beginPath(); const s = b.s;
      if (b.k === 0) { g.rect(-s * .7, -s, s * 1.4, s * 2); g.moveTo(-s * .35, -s * .4); g.lineTo(s * .35, -s * .4); g.moveTo(-s * .35, .1 * s); g.lineTo(s * .35, .1 * s); }
      else if (b.k === 1) { g.moveTo(-s * .8, 0); g.lineTo(-s * .2, s * .6); g.lineTo(s * .9, -s * .7); }
      else { g.moveTo(-s, s * .3); g.lineTo(s * .6, -s * .9); g.lineTo(s, -s * .5); g.lineTo(-s * .6, s * .7); g.closePath(); }
      g.stroke(); g.restore();
    }
  }
  /* لا نرسم إلا والخلفية ظاهرة */
  let seen = true, lastF = 0;
  const loop = ms => { raf = requestAnimationFrame(loop); if (ms - lastF < 30 || !seen) return; lastF = ms; draw(ms); };
  const go = () => { cancelAnimationFrame(raf); if (!calm.matches && !document.hidden) raf = requestAnimationFrame(loop); };
  addEventListener('resize', () => { clearTimeout(size.t); size.t = setTimeout(size, 150); });
  addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  document.addEventListener('visibilitychange', go); calm.addEventListener('change', () => { size(); go(); });
  size(); go();

  /* ---------- الاحتفال عند الاعتماد ---------- */
  const party = $1('#party'), pg = party.getContext('2d'); let conf = [], pr;
  function burst(n, color) {
    if (calm.matches) return;
    const host = $1('#dlg').open ? $1('#dlg') : document.body; if (party.parentNode !== host) host.append(party);
    party.width = innerWidth; party.height = innerHeight; party.style.display = 'block';
    const C = [color, '#ffc93c', '#7eb852', '#e32636', '#ffffff'];
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.3, v = 7 + Math.random() * 11; conf.push({ x: innerWidth / 2, y: innerHeight * .62, a: Math.cos(a) * v, b: Math.sin(a) * v, r: Math.random() * 6, w: (Math.random() - .5) * .35, s: 5 + Math.random() * 7, c: C[i % 5], l: 1 }); }
    cancelAnimationFrame(pr);
    const f = () => {
      pg.clearRect(0, 0, party.width, party.height);
      conf = conf.filter(p => p.l > 0 && p.y < party.height + 20);
      for (const p of conf) { p.x += p.a; p.y += p.b; p.b += .34; p.a *= .985; p.r += p.w; p.l -= .0085; pg.save(); pg.globalAlpha = Math.min(1, p.l * 2.4); pg.translate(p.x, p.y); pg.rotate(p.r); pg.scale(1, Math.abs(Math.cos(p.r * 1.7)) + .15); pg.fillStyle = p.c; pg.fillRect(-p.s / 2, -p.s * .7, p.s, p.s * 1.4); pg.restore(); }
      if (conf.length) pr = requestAnimationFrame(f); else { party.style.display = 'none'; if (party.parentNode !== document.body) document.body.append(party); }
    };
    f();
  }

  /* ---------- بعد كل رسم للشاشة ---------- */
  function countUp(el) { const to = +el.dataset.n, s = performance.now(); if (!to) return; const f = t => { if (!el.isConnected) return; const k = Math.min(1, (t - s) / 1100); el.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(f); }; el.textContent = 0; requestAnimationFrame(f); }
  function typing() {
    clearTimeout(typeT); const box = $1('.typed'); if (!box) return;
    const list = JSON.parse(box.dataset.type), out = box.firstElementChild; if (calm.matches) { out.textContent = list[0]; return; }
    let i = typing.i || 0, k = 0, back = false;
    const step = () => { if (!out.isConnected) return; const w = [...list[i % list.length]]; k += back ? -2 : 1; if (k < 0) k = 0; out.textContent = w.slice(0, k).join(''); let d = back ? 18 : 48; if (!back && k >= w.length) { back = true; d = 1900; } else if (back && !k) { back = false; i++; typing.i = i; d = 260; } typeT = setTimeout(step, d); };
    step();
  }
  function countdown() {
    clearInterval(countT); const c = $1('.count'); if (!c) return; const b = c.querySelectorAll('b');
    const f = () => { let s = Math.max(0, Math.floor((+c.dataset.to - Date.now()) / 1000)); [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].forEach((v, i) => { const x = String(v).padStart(2, '0'); if (b[i].textContent !== x) { b[i].textContent = x; if (!calm.matches) b[i].animate([{ transform: 'translateY(-35%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' }); } }); };
    f(); countT = setInterval(f, 1000);
  }
  let paperPath, L = 0;
  function walk() {
    const box = $1('.roadbox'); if (!box) return; const r = box.getBoundingClientRect(), k = Math.max(0, Math.min(1, (innerHeight * .82 - r.top) / (r.height + innerHeight * .18)));
    if (!paperPath || !paperPath.isConnected) { paperPath = box.querySelector('.rd0'); L = paperPath.getTotalLength(); }
    const p = paperPath.getPointAtLength(L * k), q = paperPath.getPointAtLength(Math.min(L, L * k + 4));
    box.querySelector('.paper').setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.max(-14, Math.min(14, (q.x - p.x) * -2.5))})`);
    box.querySelector('.rd1').style.strokeDashoffset = 1 - k;
    box.querySelectorAll('li').forEach((li, i) => li.classList.toggle('hit', k > .012 + i / 13 * .965 - .012));
  }
  function visible() { const y = scrollY, m = $1('.sheet'); seen = !document.body.matches('.mid,.sec') || !m || m.getBoundingClientRect().top > 0 || y < 10; }
  addEventListener('scroll', () => { walk(); visible(); document.body.classList.toggle('down', scrollY > 30); }, { passive: true });
  function after(fresh) {
    document.documentElement.style.setProperty('--t', `${-((performance.now() - t0) / 1000).toFixed(2)}s`); // تبقى الدورات متصلة عند إعادة الرسم
    if (io) io.disconnect();
    const rv = document.querySelectorAll('.rv');
    if (!fresh || calm.matches) rv.forEach(x => { if (!fresh && x.getBoundingClientRect().top > innerHeight) return; x.classList.add('in', 'still'); });
    io = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); if (!calm.matches) x.target.querySelectorAll('[data-n]:not(button)').forEach(countUp); } }), { threshold: .12 });
    rv.forEach(x => { if (!x.classList.contains('in')) io.observe(x); });
    if (fresh && !calm.matches) document.querySelectorAll('[data-n]:not(button)').forEach(x => { if (!x.closest('.rv')) countUp(x); });
    document.body.classList.toggle('down', scrollY > 30); typing(); countdown(); walk(); visible();
    clearTimeout(after.t); if (fresh) after.t = setTimeout(() => document.body.classList.remove('fresh'), 2200);
  }
  /* ميل خفيف يتبع المؤشر */
  if (matchMedia('(hover:hover)').matches) document.addEventListener('pointermove', e => {
    if (calm.matches) return; const el = e.target.closest?.('[data-tilt]'); if (walk.el && walk.el !== el) walk.el.style.transform = ''; walk.el = el; if (!el) return;
    const r = el.getBoundingClientRect(), k = +el.dataset.tilt || 7; el.style.transform = `perspective(1100px) rotateY(${((e.clientX - r.left) / r.width - .5) * k}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * k}deg)`;
  }, { passive: true });
  return { after, burst };
})();
