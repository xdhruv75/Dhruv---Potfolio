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
    let touchReleaseTimer = null;
    let needsRender = true;
    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function getThemeColors() {
      const isDark = document.documentElement.dataset.theme === 'dark';
      return {
        first: isDark ? '#f1f5f9' : '#0f172a',
        second: isDark ? '#60a5fa' : '#2563eb',
      };
    }

    function drawFrame() {
      ctx.clearRect(0, 0, width, height);
      const radius = 56;
      let moving = false;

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

        // Spring return & snap cleanly to exact grid coordinate when settled
        p.vx += (p.ox - p.x) * 0.12;
        p.vy += (p.oy - p.y) * 0.12;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;

        if (Math.abs(p.ox - p.x) < 0.04 && Math.abs(p.vx) < 0.04) {
          p.x = p.ox;
          p.vx = 0;
        } else {
          moving = true;
        }
        if (Math.abs(p.oy - p.y) < 0.04 && Math.abs(p.vy) < 0.04) {
          p.y = p.oy;
          p.vy = 0;
        } else {
          moving = true;
        }

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      needsRender = moving || pointer.active;
    }

    function buildParticles() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(260, Math.floor(rect.width));
      height = Math.max(76, Math.floor(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const off = document.createElement('canvas');
      off.width = width;
      off.height = height;
      const octx = off.getContext('2d');

      const first = 'Dhruv ';
      const second = 'Kumar';
      const fullText = first + second;

      // Dynamically fit font size so "Dhruv Kumar" never clips on any screen width
      let fontSize = Math.min(width * 0.145, 78);
      octx.font = `500 ${fontSize}px "Bricolage Grotesque", system-ui, sans-serif`;
      let totalW = octx.measureText(fullText).width;
      const maxTextW = width - 8;
      if (totalW > maxTextW) {
        fontSize = Math.floor(fontSize * (maxTextW / totalW));
        octx.font = `500 ${fontSize}px "Bricolage Grotesque", system-ui, sans-serif`;
        totalW = octx.measureText(fullText).width;
      }

      octx.textBaseline = 'middle';
      const isSmallScreen = window.innerWidth <= 600;
      const startX = isSmallScreen ? Math.max(2, Math.floor((width - totalW) / 2)) : 2;
      const centerY = Math.floor(height * 0.52);
      const firstW = octx.measureText(first).width;

      octx.fillStyle = '#0f172a';
      octx.fillText(first, startX, centerY);

      octx.fillStyle = '#2563eb';
      octx.fillText(second, startX + firstW, centerY);

      const img = octx.getImageData(0, 0, width, height).data;
      // Integer grid step & proportional dot radius for a crisp, uniform dot-matrix look
      const step = fontSize >= 60 ? 4 : 3;
      const dotRadius = step === 4 ? 1.32 : 1.02;
      const colors = getThemeColors();
      const nextParticles = [];

      for (let y = 0; y < height; y += step) {
        for (let x = 0; x < width; x += step) {
          const idx = (y * width + x) * 4;
          const alpha = img[idx + 3];
          if (alpha > 115) {
            const b = img[idx + 2];
            const isSecond = b > 140;
            nextParticles.push({
              ox: x,
              oy: y,
              x,
              y,
              vx: 0,
              vy: 0,
              size: dotRadius,
              isSecond,
              color: isSecond ? colors.second : colors.first,
            });
          }
        }
      }
      particles = nextParticles;
      needsRender = true;
      fallback.classList.add('is-hidden');
      drawFrame();
    }

    function updateParticleTheme() {
      const colors = getThemeColors();
      for (const p of particles) {
        p.color = p.isSecond ? colors.second : colors.first;
      }
      needsRender = true;
      drawFrame();
    }

    function scatterParticles() {
      for (const p of particles) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 7 + Math.random() * 14;
        p.vx += Math.cos(angle) * speed;
        p.vy += Math.sin(angle) * speed;
      }
      needsRender = true;
    }

    function applyTapImpulse(tx, ty) {
      const radius = 64;
      for (const p of particles) {
        const dx = p.x - tx;
        const dy = p.y - ty;
        const dist = Math.hypot(dx, dy);
        if (dist < radius && dist > 0.01) {
          const force = ((radius - dist) / radius) * 7.5;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }
      }
      needsRender = true;
    }

    function tick() {
      if (needsRender || pointer.active) {
        drawFrame();
      }
      requestAnimationFrame(tick);
    }

    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
      needsRender = true;
    });

    canvas.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      pointer.active = false;
    });

    canvas.addEventListener('touchstart', (e) => {
      if (!e.touches || !e.touches[0]) return;
      clearTimeout(touchReleaseTimer);
      const rect = canvas.getBoundingClientRect();
      const tx = e.touches[0].clientX - rect.left;
      const ty = e.touches[0].clientY - rect.top;
      pointer.x = tx;
      pointer.y = ty;
      pointer.active = true;
      applyTapImpulse(tx, ty);
    }, { passive: true });

    canvas.addEventListener('touchmove', (e) => {
      if (!e.touches || !e.touches[0]) return;
      clearTimeout(touchReleaseTimer);
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.touches[0].clientX - rect.left;
      pointer.y = e.touches[0].clientY - rect.top;
      pointer.active = true;
      needsRender = true;
    }, { passive: true });

    function endTouch() {
      clearTimeout(touchReleaseTimer);
      touchReleaseTimer = setTimeout(() => {
        pointer.active = false;
      }, 140);
    }

    canvas.addEventListener('touchend', endTouch, { passive: true });
    canvas.addEventListener('touchcancel', endTouch, { passive: true });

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
    return updateParticleTheme;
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

  // 5. Animated Dark / Light Theme Toggle (Organic Ink-Bleed View Transition)
  function initThemeToggle(onThemeChange) {
    const toggleBtn = document.getElementById('theme-toggle');
    const inkGroup = document.getElementById('theme-ink-group');
    if (!toggleBtn) return;

    let isTransitioning = false;

    function syncButton(theme) {
      const isDark = theme === 'dark';
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    }

    function applyTheme(theme) {
      if (theme === 'dark') {
        document.documentElement.dataset.theme = 'dark';
      } else {
        delete document.documentElement.dataset.theme;
      }
      try {
        localStorage.setItem('dhruv_theme', theme);
      } catch (e) {}
      syncButton(theme);
      if (onThemeChange) onThemeChange();
    }

    // Sync initial state from <head> script
    const initialTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    syncButton(initialTheme);

    toggleBtn.addEventListener('click', () => {
      if (isTransitioning) return;
      const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';

      if (!document.startViewTransition || !inkGroup || prefersReducedMotion) {
        applyTheme(next);
        return;
      }

      isTransitioning = true;
      const rect = toggleBtn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const maxDist = Math.hypot(
        Math.max(cx, window.innerWidth - cx),
        Math.max(cy, window.innerHeight - cy)
      );
      // Base ink blot radius is ~100, inner valleys ~82, so scale to cover farthest corner cleanly
      const maxScale = (maxDist / 78) * 1.15;

      inkGroup.setAttribute('transform', `translate(${cx}, ${cy}) scale(0.01)`);

      const transition = document.startViewTransition(() => {
        applyTheme(next);
      });

      transition.ready
        .then(() => {
          const duration = 1000;
          const start = performance.now();

          function step(now) {
            const t = Math.min(1, (now - start) / duration);
            // Smooth ink-bleed ease-in-out cubic
            const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            const scale = 0.02 + eased * maxScale;
            const angle = (1 - eased) * -14;
            inkGroup.setAttribute(
              'transform',
              `translate(${cx}, ${cy}) rotate(${angle.toFixed(2)}) scale(${scale.toFixed(3)})`
            );

            if (t < 1) {
              requestAnimationFrame(step);
            }
          }
          requestAnimationFrame(step);
        })
        .catch(() => {});

      transition.finished.finally(() => {
        isTransitioning = false;
      });
    });
  }

  const updateParticleTheme = initParticleName();
  initScrollScenes();
  initFilters();
  initThemeToggle(updateParticleTheme);
})();
