(() => {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------------- Language ---------------- */
  const TITLES = {
    pt: 'João Guilherme Queiroz de Faria — Currículo',
    en: 'João Guilherme Queiroz de Faria — Résumé'
  };
  const ROLES = {
    pt: [
      'Estudante de Engenharia Elétrica — UFPR',
      'Líder de Gestão no i9UFPR',
      'Startups · Venture · Modelos de negócio',
      'Inteligência Artificial aplicada',
      'Energia, automação e prototipagem'
    ],
    en: [
      'Electrical Engineering student — UFPR',
      'Management Leader at i9UFPR',
      'Startups · Venture · Business models',
      'Applied Artificial Intelligence',
      'Energy, automation and prototyping'
    ]
  };

  const store = {
    get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
    set(k, v){ try { localStorage.setItem(k, v); } catch(e){} }
  };

  function initialLang(){
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'pt') return q;
    const saved = store.get('cv-lang');
    if (saved === 'en' || saved === 'pt') return saved;
    return (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
  }

  let lang = initialLang();
  function applyLang(l){
    lang = l;
    root.dataset.lang = l;
    root.lang = l === 'pt' ? 'pt-BR' : 'en';
    document.title = TITLES[l];
    store.set('cv-lang', l);
    restartTyper();
  }

  document.querySelector('.lang-toggle')?.addEventListener('click', () => applyLang(lang === 'pt' ? 'en' : 'pt'));

  /* ---------------- Typewriter ---------------- */
  const typerEl = document.querySelector('.typer-text');
  let typerTimer = null;
  function restartTyper(){
    if (!typerEl) return;
    clearTimeout(typerTimer);
    const list = ROLES[lang];
    if (reduced){ typerEl.textContent = list[0]; return; }
    let i = 0, j = 0, deleting = false;
    const tick = () => {
      const word = list[i];
      if (!deleting){
        j++;
        typerEl.textContent = word.slice(0, j);
        if (j === word.length){ deleting = true; typerTimer = setTimeout(tick, 2100); return; }
        typerTimer = setTimeout(tick, 42 + Math.random() * 40);
      } else {
        j--;
        typerEl.textContent = word.slice(0, j);
        if (j === 0){ deleting = false; i = (i + 1) % list.length; typerTimer = setTimeout(tick, 320); return; }
        typerTimer = setTimeout(tick, 22);
      }
    };
    typerEl.textContent = '';
    typerTimer = setTimeout(tick, 500);
  }

  applyLang(lang);

  /* ---------------- Reveal on scroll ---------------- */
  const revealEls = [...document.querySelectorAll('.reveal')];
  if ('IntersectionObserver' in window && !reduced){
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
        const idx = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(idx * 90, 450) + 'ms';
        el.classList.add('in');
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------------- Counters ---------------- */
  const counters = document.querySelectorAll('.count');
  const runCount = (el) => {
    const to = parseFloat(el.dataset.to || '0');
    if (reduced){ el.textContent = to; return; }
    const dur = 1400; const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window){
    const co = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting){ runCount(e.target); co.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(c => co.observe(c));
  } else counters.forEach(runCount);

  /* ---------------- Scroll-driven: nav, progress, timeline, active link ---------------- */
  const nav = document.querySelector('.nav');
  const bar = document.querySelector('.progress span');
  const timeline = document.querySelector('.timeline');
  const tlItems = [...document.querySelectorAll('.tl-item')];
  const langs = document.querySelector('.langs');
  const links = [...document.querySelectorAll('.nav-links a')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  let ticking = false;
  function onScroll(){
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar && bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
      nav && nav.classList.toggle('scrolled', y > 24);

      if (timeline){
        const r = timeline.getBoundingClientRect();
        const anchor = innerHeight * 0.62;
        const fill = Math.min(1, Math.max(0, (anchor - r.top) / r.height));
        timeline.style.setProperty('--fill', fill.toFixed(4));
        tlItems.forEach(it => {
          const n = it.querySelector('.tl-node').getBoundingClientRect();
          it.classList.toggle('lit', n.top < anchor);
        });
      }

      if (langs && langs.getBoundingClientRect().top < innerHeight * 0.9) langs.classList.add('in');

      let current = null;
      sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
      links.forEach((a, i) => a.classList.toggle('active', i === current));
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------------- Pointer effects ---------------- */
  if (finePointer && !reduced){
    let mx = innerWidth / 2, my = innerHeight / 3;
    window.addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      root.style.setProperty('--mx', mx + 'px');
      root.style.setProperty('--my', my + 'px');
      circuit.pointer(mx, my);
    }, { passive: true });

    document.querySelectorAll('.glow').forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--gx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--gy', (e.clientY - r.top) + 'px');
      });
    });

    document.querySelectorAll('.tilt').forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${(-py * 7).toFixed(2)}deg) rotateY(${(px * 9).toFixed(2)}deg) translateY(-4px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });

    document.querySelectorAll('.magnetic').forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.25}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- Print / PDF ---------------- */
  document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => {
    revealEls.forEach(el => el.classList.add('in'));
    langs && langs.classList.add('in');
    window.print();
  }));

  /* ---------------- Circuit background ---------------- */
  const circuit = (() => {
    const canvas = document.getElementById('circuit');
    const api = { pointer(){} };
    if (!canvas || reduced) return api;
    const ctx = canvas.getContext('2d');
    const G = 28;
    let W = 0, H = 0, dpr = 1, paths = [], pulses = [], px = -9999, py = -9999, raf = null, last = 0;

    function rand(a, b){ return a + Math.random() * (b - a); }
    function buildPath(){
      const cols = Math.ceil(W / G), rows = Math.ceil(H / G);
      let x = Math.floor(rand(0, cols)) * G, y = Math.floor(rand(0, rows)) * G;
      const pts = [[x, y]];
      let dir = Math.random() < 0.5 ? 0 : 1;
      const segs = Math.floor(rand(2, 6));
      for (let s = 0; s < segs; s++){
        const len = Math.floor(rand(2, 9)) * G * (Math.random() < 0.5 ? -1 : 1);
        if (dir === 0) x += len; else y += len;
        x = Math.max(0, Math.min(cols * G, x)); y = Math.max(0, Math.min(rows * G, y));
        pts.push([x, y]);
        dir = 1 - dir;
      }
      let total = 0; const lens = [];
      for (let i = 1; i < pts.length; i++){
        const l = Math.abs(pts[i][0] - pts[i-1][0]) + Math.abs(pts[i][1] - pts[i-1][1]);
        lens.push(l); total += l;
      }
      return { pts, lens, total };
    }
    function pointAt(p, d){
      for (let i = 0; i < p.lens.length; i++){
        if (d <= p.lens[i]){
          const a = p.pts[i], b = p.pts[i+1], t = p.lens[i] ? d / p.lens[i] : 0;
          return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        }
        d -= p.lens[i];
      }
      return p.pts[p.pts.length - 1];
    }
    function resize(){
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(26, Math.max(10, (W * H) / 52000)));
      paths = Array.from({ length: n }, buildPath).filter(p => p.total > G * 3);
      pulses = paths.map(p => ({ p, d: rand(0, p.total), v: rand(40, 110), hot: Math.random() < 0.45 }));
    }
    function draw(t){
      const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      ctx.lineJoin = 'round';
      for (const p of paths){
        ctx.beginPath();
        ctx.moveTo(p.pts[0][0], p.pts[0][1]);
        for (let i = 1; i < p.pts.length; i++) ctx.lineTo(p.pts[i][0], p.pts[i][1]);
        ctx.strokeStyle = 'rgba(111,184,217,0.10)';
        ctx.stroke();
        const e = p.pts[p.pts.length - 1], s = p.pts[0];
        ctx.fillStyle = 'rgba(111,184,217,0.22)';
        ctx.beginPath(); ctx.arc(s[0], s[1], 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(e[0], e[1], 2.2, 0, Math.PI * 2); ctx.fill();
      }
      for (const q of pulses){
        q.d += q.v * dt;
        if (q.d > q.p.total + 60) q.d = -20;
        const [x, y] = pointAt(q.p, Math.max(0, Math.min(q.p.total, q.d)));
        const near = Math.hypot(x - px, y - py) < 180 ? 1.8 : 1;
        const col = q.hot ? '255,198,107' : '111,184,217';
        for (let k = 0; k < 7; k++){
          const [tx, ty] = pointAt(q.p, Math.max(0, Math.min(q.p.total, q.d - k * 5)));
          ctx.fillStyle = `rgba(${col},${(0.55 * near * (1 - k / 7)).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(tx, ty, 1.7 * (1 - k / 10), 0, Math.PI * 2); ctx.fill();
        }
        const g = ctx.createRadialGradient(x, y, 0, x, y, 10 * near);
        g.addColorStop(0, `rgba(${col},${0.45 * near})`); g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 10 * near, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }
    resize();
    raf = requestAnimationFrame(draw);
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 200); });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden){ cancelAnimationFrame(raf); raf = null; }
      else if (!raf){ last = performance.now(); raf = requestAnimationFrame(draw); }
    });
    api.pointer = (x, y) => { px = x; py = y; };
    return api;
  })();
})();
