// ============================================
// MORPHELABS — INTERACTIONS
// ============================================

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- Scroll Reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------- Nav hide/reveal on scroll ---------- */
  const navbar = document.getElementById('navbar');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const current = window.scrollY;
    if (current > lastScroll && current > 140) {
      navbar.classList.add('nav-hidden');
    } else {
      navbar.classList.remove('nav-hidden');
    }
    lastScroll = current;
  }, { passive: true });

  /* ---------- Mobile menu ---------- */
  const navToggle = document.getElementById('navToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  navToggle?.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });
  mobileMenu?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => mobileMenu.classList.remove('open'));
  });

  /* ---------- Cursor glow ---------- */
  const cursorGlow = document.querySelector('.cursor-glow');
  if (cursorGlow && matchMedia('(hover: hover)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorGlow.style.left = e.clientX + 'px';
      cursorGlow.style.top = e.clientY + 'px';
    }, { passive: true });
  }

  /* ---------- Magnetic buttons ---------- */
  const magneticEls = document.querySelectorAll('.magnetic');
  if (matchMedia('(hover: hover)').matches) {
    magneticEls.forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.3}px)`;
      });
      el.addEventListener('mouseleave', () => {
        el.style.transform = '';
      });
    });
  }

  /* ---------- Mouse parallax on hero visual ---------- */
  const blobOrbit = document.querySelector('.blob-orbit');
  const heroSection = document.querySelector('.hero');
  if (blobOrbit && heroSection && matchMedia('(hover: hover)').matches) {
    heroSection.addEventListener('mousemove', (e) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 30;
      const y = (e.clientY / innerHeight - 0.5) * 30;
      blobOrbit.style.setProperty('--px', `${x}px`);
      blobOrbit.style.setProperty('--py', `${y}px`);
      blobOrbit.style.transform = `translate(${x}px, ${y}px)`;
    });
  }

  /* ---------- Animated counting numbers ---------- */
  const counters = document.querySelectorAll('.metric-num');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCount(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObserver.observe(c));

  function animateCount(el) {
    const target = parseInt(el.dataset.count, 10);
    const suffix = el.dataset.suffix || '';
    const duration = 1800;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(eased * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(tick);
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(el => el.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ---------- Newsletter form ---------- */
  const newsletterForm = document.getElementById('newsletterForm');
  newsletterForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = newsletterForm.querySelector('input');
    const btn = newsletterForm.querySelector('button');
    const original = btn.textContent;
    btn.textContent = 'Subscribed ✓';
    input.value = '';
    setTimeout(() => { btn.textContent = original; }, 2400);
  });

  /* ---------- Interactive monochrome particle network ---------- */
  initParticleNetwork();

  function initParticleNetwork() {
    const canvas = document.getElementById('particleCanvas');
    if (!canvas) return;

    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const ctx = canvas.getContext('2d');
    const hasHover = matchMedia('(hover: hover)').matches;

    let width, height, dpr;
    let particles = [];
    let mouse = { x: -9999, y: -9999, active: false };

    // Monochrome tone family — soft graphite, drawn with multiply blend
    // so it reads as one restrained ink layer over the pastel aurora.
    const INK = '22,22,26';

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    }

    function buildParticles() {
      const density = width < 760 ? 16000 : 9000;
      const count = Math.min(90, Math.round((width * height) / density));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.6,
        baseAlpha: Math.random() * 0.35 + 0.15
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);

      // update + draw particles
      particles.forEach(p => {
        // gentle drift
        p.x += p.vx;
        p.y += p.vy;

        // repel from cursor — the interactive touch
        if (mouse.active) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          const radius = 130;
          if (dist < radius) {
            const force = (radius - dist) / radius;
            p.x += (dx / (dist || 1)) * force * 2.2;
            p.y += (dy / (dist || 1)) * force * 2.2;
          }
        }

        // wrap around edges
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${INK},${p.baseAlpha})`;
        ctx.fill();
      });

      // connective lines between nearby particles — network feel
      const linkDist = width < 760 ? 90 : 120;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.12;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(${INK},${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }

      requestAnimationFrame(step);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (hasHover) {
      window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;
      }, { passive: true });
      window.addEventListener('mouseleave', () => { mouse.active = false; });
    }

    requestAnimationFrame(step);
  }

  /* ---------- Monochrome interactive particle field ---------- */
  initParticleField();
  initHeroSphere();

  /* ---------- Subtle scroll parallax on hero text lines ---------- */
  const parallaxLines = document.querySelectorAll('[data-parallax]');
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    parallaxLines.forEach(line => {
      const speed = parseFloat(line.dataset.parallax);
      line.style.transform = `translateY(${scrollY * speed * 0.15}px)`;
    });
  }, { passive: true });

});

/* ============================================
   MONOCHROME PARTICLE FIELD
   A quiet constellation of charcoal-toned dots that
   drift, link, and respond to the cursor — a monochrome
   counterpoint to the pastel aurora behind it.
   ============================================ */
function initParticleField() {
  const canvas = document.getElementById('particleCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width, height, dpr;
  let particles = [];
  const mouse = { x: -9999, y: -9999, active: false };

  const MONO_INK = '22, 22, 22';
  const MONO_LINE = '85, 85, 85';
  const LINK_DIST = 130;
  const MOUSE_RADIUS = 170;

  function sizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function densityCount() {
    const area = width * height;
    const base = Math.round(area / 16000);
    return Math.max(40, Math.min(base, 140));
  }

  function createParticles() {
    const count = densityCount();
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.6,
      alpha: Math.random() * 0.35 + 0.25
    }));
  }

  function step() {
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < -20) p.x = width + 20;
      if (p.x > width + 20) p.x = -20;
      if (p.y < -20) p.y = height + 20;
      if (p.y > height + 20) p.y = -20;

      if (mouse.active) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS && dist > 0.01) {
          const force = (1 - dist / MOUSE_RADIUS) * 0.6;
          p.x += (dx / dist) * force;
          p.y += (dy / dist) * force;
        }
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < LINK_DIST) {
          const o = (1 - dist / LINK_DIST) * 0.22;
          ctx.strokeStyle = `rgba(${MONO_LINE}, ${o})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      if (mouse.active) {
        const dx = a.x - mouse.x;
        const dy = a.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS) {
          const o = (1 - dist / MOUSE_RADIUS) * 0.3;
          ctx.strokeStyle = `rgba(${MONO_INK}, ${o})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${MONO_INK}, ${p.alpha})`;
      ctx.fill();
    }
  }

  let rafId;
  function loop() {
    step();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  sizeCanvas();
  createParticles();

  if (reduceMotion) {
    draw();
  } else {
    loop();

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    }, { passive: true });

    window.addEventListener('mouseleave', () => { mouse.active = false; });

    document.addEventListener('touchmove', (e) => {
      if (e.touches[0]) {
        mouse.x = e.touches[0].clientX;
        mouse.y = e.touches[0].clientY;
        mouse.active = true;
      }
    }, { passive: true });

    document.addEventListener('touchend', () => { mouse.active = false; });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else {
        loop();
      }
    });
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      sizeCanvas();
      createParticles();
      if (reduceMotion) draw();
    }, 200);
  });
}

/* ============================================
   HERO STIPPLED PARTICLE SPHERE
   A monochrome, dot-shaded sphere (lit from above,
   shadow falling toward one edge) with a fine spray
   of particles escaping its pole — an interactive
   nod to stippled-sphere poster art, rendered in the
   site's ink tone so it stays monochrome against the
   pastel aurora glow behind it.
   ============================================ */
function initHeroSphere() {
  const canvas = document.getElementById('heroSphere');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let width, height, dpr, R, cx, cy;
  let points = [];
  let sparks = [];
  const mouse = { x: -9999, y: -9999, active: false };
  const INK = '22, 22, 22';

  function sizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    R = Math.min(width, height) * 0.4;
    cx = width * 0.52;
    cy = height * 0.6;
  }

  function pointCount() {
    return width < 420 ? 650 : (width < 700 ? 1000 : 1500);
  }

  function createPoints() {
    const count = pointCount();
    points = [];
    for (let i = 0; i < count; i++) {
      const r = R * Math.sqrt(Math.random());
      const theta = Math.random() * Math.PI * 2;
      const sx = r * Math.cos(theta);
      const sy = r * Math.sin(theta);
      const zsq = R * R - sx * sx - sy * sy;
      const sz = Math.sqrt(Math.max(zsq, 0));
      points.push({
        sx, sy,
        nx: sx / R, ny: sy / R, nz: sz / R,
        size: Math.random() * 1.5 + 0.5,
        baseAlpha: Math.random() * 0.4 + 0.45,
        ox: 0, oy: 0
      });
    }
  }

  function createSparks() {
    sparks = Array.from({ length: 45 }, () => spawnSpark());
  }

  function spawnSpark() {
    const x = (Math.random() - 0.5) * R * 0.7;
    const y = -R * (0.75 + Math.random() * 0.2);
    return {
      x, y,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(Math.random() * 0.55 + 0.25),
      size: Math.random() * 1.3 + 0.4,
      life: 0,
      maxLife: 90 + Math.random() * 110
    };
  }

  let t = 0;

  function render() {
    ctx.clearRect(0, 0, width, height);

    const breathe = 1 + 0.015 * Math.sin(t * 0.0009);
    const lightAngle = t * 0.00018;
    const Lx = Math.sin(lightAngle) * 0.55 - 0.25;
    const Ly = -0.78;
    const Lz = 0.5;
    const Llen = Math.sqrt(Lx * Lx + Ly * Ly + Lz * Lz);
    const lx = Lx / Llen, ly = Ly / Llen, lz = Lz / Llen;

    // sphere points
    for (const p of points) {
      const brightness = Math.max(0, p.nx * lx + p.ny * ly + p.nz * lz);
      const alpha = p.baseAlpha * Math.pow(brightness, 1.25);
      if (alpha < 0.02) continue;

      if (!reduceMotion && mouse.active) {
        const wx = cx + p.sx * breathe + p.ox;
        const wy = cy + p.sy * breathe + p.oy;
        const dx = wx - mouse.x;
        const dy = wy - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const radius = 65;
        if (dist < radius && dist > 0.01) {
          const force = (1 - dist / radius) * 5;
          p.ox += (dx / dist) * force;
          p.oy += (dy / dist) * force;
        }
      }
      p.ox *= 0.9;
      p.oy *= 0.9;

      ctx.beginPath();
      ctx.arc(cx + p.sx * breathe + p.ox, cy + p.sy * breathe + p.oy, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${INK}, ${alpha})`;
      ctx.fill();
    }

    // escaping spray
    if (!reduceMotion) {
      for (let i = 0; i < sparks.length; i++) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy *= 0.997;
        s.life++;
        const progress = s.life / s.maxLife;
        const alpha = Math.sin(progress * Math.PI) * 0.55;
        if (progress >= 1) {
          sparks[i] = spawnSpark();
          continue;
        }
        ctx.beginPath();
        ctx.arc(cx + s.x, cy + s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${INK}, ${Math.max(alpha, 0)})`;
        ctx.fill();
      }
    }
  }

  let rafId;
  function loop() {
    t += 16;
    render();
    rafId = requestAnimationFrame(loop);
  }

  sizeCanvas();
  createPoints();
  createSparks();

  if (reduceMotion) {
    render();
  } else {
    loop();

    window.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = e.clientX > rect.left - 100 && e.clientX < rect.right + 100 &&
                      e.clientY > rect.top - 100 && e.clientY < rect.bottom + 100;
    }, { passive: true });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(rafId);
      else loop();
    });
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      sizeCanvas();
      createPoints();
      if (reduceMotion) render();
    }, 200);
  });
}
