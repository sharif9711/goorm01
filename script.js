(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const nav = document.getElementById('globalNav');
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.querySelector('.nav-links');
  const carousel = document.getElementById('projectCarousel');
  const track = carousel?.querySelector('.carousel-track');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  const dotsContainer = document.getElementById('carouselDots');
  const heroTilt = document.getElementById('heroTilt');
  const buyTilt = document.getElementById('buyTilt');
  const bannerParallax = document.getElementById('bannerParallax');
  const vibeChart = document.getElementById('vibeChart');
  const particleCanvas = document.getElementById('particleCanvas');

  let carouselIndex = 0;
  let autoPlayTimer = null;
  let isCarouselPaused = false;

  /* ── Carousel ── */
  function getVisibleSlides() {
    if (window.innerWidth <= 480) return 1;
    if (window.innerWidth <= 834) return 2;
    return 4;
  }

  function getMaxIndex() {
    const slides = track?.children.length || 0;
    return Math.max(0, slides - getVisibleSlides());
  }

  function updateCarouselDots() {
    if (!dotsContainer) return;
    const maxIndex = getMaxIndex();
    dotsContainer.innerHTML = '';
    for (let i = 0; i <= maxIndex; i++) {
      const dot = document.createElement('button');
      dot.className = 'carousel-dot' + (i === carouselIndex ? ' is-active' : '');
      dot.setAttribute('aria-label', `슬라이드 ${i + 1}`);
      dot.addEventListener('click', () => {
        carouselIndex = i;
        updateCarousel();
        resetAutoPlay();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function updateCarousel() {
    if (!track) return;
    const slides = track.children;
    const maxIndex = getMaxIndex();
    carouselIndex = Math.min(carouselIndex, maxIndex);
    const slide = slides[0];
    if (!slide) return;
    const gap = 16;
    const offset = carouselIndex * (slide.offsetWidth + gap);
    track.style.transform = `translateX(-${offset}px)`;

    Array.from(slides).forEach((s, i) => {
      s.classList.toggle('is-active', i === carouselIndex);
    });

    dotsContainer?.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === carouselIndex);
    });
  }

  function nextSlide() {
    const maxIndex = getMaxIndex();
    carouselIndex = carouselIndex >= maxIndex ? 0 : carouselIndex + 1;
    updateCarousel();
  }

  function prevSlide() {
    const maxIndex = getMaxIndex();
    carouselIndex = carouselIndex <= 0 ? maxIndex : carouselIndex - 1;
    updateCarousel();
  }

  function startAutoPlay() {
    if (prefersReducedMotion) return;
    stopAutoPlay();
    autoPlayTimer = setInterval(() => {
      if (!isCarouselPaused) nextSlide();
    }, 3500);
  }

  function stopAutoPlay() {
    clearInterval(autoPlayTimer);
  }

  function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }

  prevBtn?.addEventListener('click', () => { prevSlide(); resetAutoPlay(); });
  nextBtn?.addEventListener('click', () => { nextSlide(); resetAutoPlay(); });

  carousel?.addEventListener('mouseenter', () => { isCarouselPaused = true; });
  carousel?.addEventListener('mouseleave', () => { isCarouselPaused = false; });

  window.addEventListener('resize', () => {
    updateCarouselDots();
    updateCarousel();
  });

  updateCarouselDots();
  updateCarousel();
  startAutoPlay();

  /* ── 3D Tilt ── */
  function bindTilt(el, wrapSelector, intensity) {
    if (!el || prefersReducedMotion) return;
    const wrap = el.querySelector(wrapSelector);
    if (!wrap) return;

    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      wrap.style.transform =
        `rotateY(${x * intensity}deg) rotateX(${-y * intensity}deg) scale(1.03)`;
    });

    el.addEventListener('mouseleave', () => {
      wrap.style.transform = '';
    });
  }

  bindTilt(heroTilt, '.hero-book-img', 14);
  bindTilt(buyTilt, '.buy-book-img', 10);

  /* ── Scroll: nav + parallax ── */
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = navLinks?.querySelectorAll('a[href^="#"]') || [];

  window.addEventListener('scroll', () => {
    nav?.classList.toggle('scrolled', window.scrollY > 10);

    document.querySelector('.scroll-hint')?.classList.toggle('is-hidden', window.scrollY > 80);

    if (bannerParallax && !prefersReducedMotion) {
      const rect = bannerParallax.closest('.banner-section')?.getBoundingClientRect();
      if (rect && rect.top < window.innerHeight && rect.bottom > 0) {
        const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
        bannerParallax.style.transform = `translateY(${(progress - 0.5) * 30}px)`;
      }
    }

    let current = '';
    sections.forEach((section) => {
      if (window.scrollY >= section.offsetTop - 120) {
        current = section.id;
      }
    });

    navAnchors.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${current}`);
    });
  }, { passive: true });

  /* ── Mobile nav ── */
  navToggle?.addEventListener('click', () => {
    const isOpen = navLinks?.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    navToggle.setAttribute('aria-label', isOpen ? '메뉴 닫기' : '메뉴 열기');
  });

  navLinks?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      navToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  /* ── Intersection Observer ── */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible', 'visible');
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) animateCounters();
    });
  }, { threshold: 0.3 });

  const chartObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) animateChart();
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.reveal-up, .reveal-scale, .part-card, .reader-card, .promo-tile, .gallery-item').forEach((el, i) => {
    if (el.classList.contains('part-card') ||
        el.classList.contains('reader-card') ||
        el.classList.contains('promo-tile') ||
        el.classList.contains('gallery-item')) {
      el.style.transitionDelay = `${(i % 6) * 0.08}s`;
    }
    revealObserver.observe(el);
  });

  const aboutSection = document.getElementById('about');
  const bannerSection = document.querySelector('.banner-section');
  if (aboutSection) statsObserver.observe(aboutSection);
  if (bannerSection) revealObserver.observe(bannerSection);
  if (vibeChart) chartObserver.observe(vibeChart);

  /* ── Counter animation ── */
  let countersDone = false;

  function animateCounters() {
    if (countersDone) return;
    countersDone = true;

    document.querySelectorAll('.stat-number').forEach((el) => {
      const text = el.dataset.text;
      const target = Number(el.dataset.count);

      if (text) {
        el.textContent = text;
        return;
      }

      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      }

      requestAnimationFrame(tick);
    });
  }

  /* ── Chart animation ── */
  let chartDone = false;

  function animateChart() {
    if (chartDone || !vibeChart) return;
    chartDone = true;

    vibeChart.querySelectorAll('.chart-bar').forEach((bar) => {
      bar.style.setProperty('--bar-h', bar.dataset.h);
    });
    vibeChart.classList.add('is-animated');
  }

  /* ── Particle canvas ── */
  function initParticles() {
    if (!particleCanvas || prefersReducedMotion) return;

    const ctx = particleCanvas.getContext('2d');
    let particles = [];
    let animId;

    function resize() {
      particleCanvas.width = particleCanvas.offsetWidth * devicePixelRatio;
      particleCanvas.height = particleCanvas.offsetHeight * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
      particles = Array.from({ length: 40 }, () => ({
        x: Math.random() * particleCanvas.offsetWidth,
        y: Math.random() * particleCanvas.offsetHeight,
        r: Math.random() * 2 + 0.5,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        opacity: Math.random() * 0.4 + 0.1,
      }));
    }

    function draw() {
      const w = particleCanvas.offsetWidth;
      const h = particleCanvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      particles.forEach((p) => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > w) p.dx *= -1;
        if (p.y < 0 || p.y > h) p.dy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(37, 99, 235, ${p.opacity})`;
        ctx.fill();
      });

      animId = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', () => {
      cancelAnimationFrame(animId);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      resize();
      draw();
    });
  }

  initParticles();
})();
