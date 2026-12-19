(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Lenis Smooth Scroll
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
  }

  // Smooth anchor scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: 0 });
      } else {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  // 2. Interactive Hero Name Particle Canvas ("Dhruv Kumar") — High-Definition Sampling
  function initParticleName() {
    const canvas = document.getElementById('hero-name-canvas');
    const fallback = document.getElementById('hero-name-fallback');
    const scatterBtn = document.getElementById('scatter-btn');
    if (!canvas || !fallback) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles = [];
    let pointer = { x: -9999, y: -9999, active: false };
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function buildParticles() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(76, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');

      const fontSize = Math.min(width * 0.148, 82);
      octx.font = `700 ${fontSize}px "Bricolage Grotesque", system-ui, sans-serif`;
      octx.textBaseline = 'middle';

      const first = 'Dhruv ';
      const second = 'Kumar';
      const firstW = octx.measureText(first).width;

      octx.fillStyle = '#0f172a';
      octx.fillText(first, 2, height * 0.52);

      octx.fillStyle = '#2563eb';
      octx.fillText(second, 2 + firstW, height * 0.52);

      const img = octx.getImageData(0, 0, width, height).data;
      const step = width < 420 ? 2 : 2.5;
      const nextParticles = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const px = Math.floor(x);
          const py = Math.floor(y);
          const idx = (py * width + px) * 4;
          const alpha = img[idx + 3];
          if (alpha > 128) {
            const b = img[idx + 2];
            const color = b > 140 ? '#2563eb' : '#0f172a';
            nextParticles.push({
              ox: x,
              oy: y,
              x: x + (Math.random() - 0.5) * 2,
              y: y + (Math.random() - 0.5) * 2,
              vx: 0,
              vy: 0,
              size: 0.92 + Math.random() * 0.28,
              color,
            });
          }
        }
      }
      particles = nextParticles;
      fallback.classList.add('is-hidden');
    }

    function scatterParticles() {
      for (const p of particles) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 7 + Math.random() * 14;
        p.vx += Math.cos(angle) * speed;
        p.vy += Math.sin(angle) * speed;
      }
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      const radius = 56;

      for (const p of particles) {
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius && dist > 0.01) {
            const force = ((radius - dist) / radius) * 3.6;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Crisp spring return
        p.vx += (p.ox - p.x) * 0.11;
        p.vy += (p.oy - p.y) * 0.11;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(tick);
    }

    canvas.addEventListener('pointermove', (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });

    canvas.addEventListener('pointerleave', () => {
      pointer.active = false;
    });

    if (scatterBtn) {
      scatterBtn.addEventListener('click', scatterParticles);
    }

    window.addEventListener('resize', buildParticles);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(buildParticles);
    } else {
      buildParticles();
    }
    requestAnimationFrame(tick);
  }

  // 3. Scroll-Driven 3D Wheel (#practice) & Closing Waves (#next) in Unified Smooth Loop
  function initScrollScenes() {
    const wheelSection = document.getElementById('practice');
    const wheelItems = Array.from(document.querySelectorAll('.wheel-item'));
    const counterEl = document.getElementById('wheel-counter');
    const noteEl = document.getElementById('wheel-note');

    const closingSection = document.getElementById('next');
    const closingSticky = closingSection ? closingSection.querySelector('.closing-sticky') : null;
    const rustWave = document.getElementById('wave-rust');
    const darkWave = document.getElementById('wave-dark');
    const phrases = Array.from(document.querySelectorAll('.closing-phrase'));

    let currentWheelIdx = 0;
    let currentRustP = 0;
    let currentDarkP = 0;
    let lastActiveIdx = -1;

    function renderFrame(time) {
      if (lenis) {
        lenis.raf(time);
      }

      // Update 3D Wheel smoothly
      if (wheelSection && wheelItems.length > 0) {
        const rect = wheelSection.getBoundingClientRect();
        const scrollable = Math.max(1, wheelSection.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
        const targetIdx = progress * (wheelItems.length - 1);

        currentWheelIdx += (targetIdx - currentWheelIdx) * (prefersReducedMotion ? 1 : 0.16);
        const activeIdx = Math.round(currentWheelIdx);

        const isMobile = window.innerWidth <= 600;
        const stepY = isMobile ? 74 : 102;

        wheelItems.forEach((item, idx) => {
          const delta = idx - currentWheelIdx;
          const absDelta = Math.abs(delta);
          const angle = delta * 26;
          const translateY = delta * stepY;
          const translateZ = -absDelta * 70;
          const opacity = Math.max(0, 1 - absDelta * 0.52);

          item.style.transform = `translate3d(0, calc(-50% + ${translateY}px), ${translateZ}px) rotateX(${-angle}deg)`;
          item.style.opacity = opacity.toFixed(3);
          item.classList.toggle('is-active', idx === activeIdx);
        });

        if (activeIdx !== lastActiveIdx) {
          lastActiveIdx = activeIdx;
          if (counterEl) counterEl.textContent = `${activeIdx + 1} / ${wheelItems.length}`;
          if (noteEl) noteEl.textContent = wheelItems[activeIdx].dataset.note || '';
        }
      }

      // Update Closing Wave Transition smoothly
      if (closingSection && closingSticky && rustWave && darkWave) {
        const rect = closingSection.getBoundingClientRect();
        const scrollable = Math.max(1, closingSection.offsetHeight - window.innerHeight);
        const p = Math.min(1, Math.max(0, -rect.top / scrollable));

        const targetRustP = Math.min(1, Math.max(0, (p - 0.15) / 0.3));
        const targetDarkP = Math.min(1, Math.max(0, (p - 0.55) / 0.3));

        currentRustP += (targetRustP - currentRustP) * (prefersReducedMotion ? 1 : 0.18);
        currentDarkP += (targetDarkP - currentDarkP) * (prefersReducedMotion ? 1 : 0.18);

        rustWave.style.transform = `translateY(${(1 - currentRustP) * 105}%)`;
        darkWave.style.transform = `translateY(${(1 - currentDarkP) * 105}%)`;

        const step = p < 0.33 ? 0 : p < 0.68 ? 1 : 2;
        phrases.forEach((el, idx) => {
          el.classList.toggle('is-active', idx === step);
        });
        closingSticky.classList.toggle('is-dark', step >= 1);
        closingSticky.classList.toggle('is-end', p > 0.92);
      }

      requestAnimationFrame(renderFrame);
    }

    requestAnimationFrame(renderFrame);
  }

  // 4. Project Category Filters (#work)
  function initFilters() {
    const pills = Array.from(document.querySelectorAll('.filter-pill'));
    const cards = Array.from(document.querySelectorAll('.project-card'));
    const statusEl = document.getElementById('filter-status');
    if (pills.length === 0 || cards.length === 0) return;

    const labels = {
      all: 'Showing all projects',
      frontend: 'Frontend design',
      bootstrap: 'Web & Bootstrap',
      video: 'Video editing',
    };

    pills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const filter = pill.dataset.filter || 'all';
        pills.forEach((p) => p.classList.toggle('is-active', p === pill));

        let visibleCount = 0;
        cards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.hidden = !match;
          if (match) visibleCount += 1;
        });

        if (statusEl) {
          if (filter === 'all') {
            statusEl.textContent = labels.all;
          } else {
            const noun = visibleCount === 1 ? 'project' : 'projects';
            statusEl.textContent = `${visibleCount} ${noun} in ${labels[filter] || filter}`;
          }
        }
      });
    });
  }

  initParticleName();
  initScrollScenes();
  initFilters();
})();
