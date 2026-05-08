document.addEventListener('DOMContentLoaded', () => {

  /* ==============================
     INTERACTIVE PARTICLES
     ============================== */
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let w, h, particles = [];
  let mouse = { x: null, y: null, radius: 150 };

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  // Track mouse position for interactivity
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
  });

  // Track touch for mobile interactivity
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      mouse.x = e.touches[0].clientX;
      mouse.y = e.touches[0].clientY;
    }
  }, { passive: true });
  window.addEventListener('touchend', () => {
    mouse.x = null;
    mouse.y = null;
  });

  function getParticleColor() {
    const style = getComputedStyle(document.documentElement);
    return style.getPropertyValue('--particle-color').trim() || '14,124,107';
  }

  class Particle {
    constructor() {
      this.baseX = Math.random() * w;
      this.baseY = Math.random() * h;
      this.x = this.baseX;
      this.y = this.baseY;
      this.r = Math.random() * 2.5 + 0.5;
      this.dx = (Math.random() - 0.5) * 0.4;
      this.dy = (Math.random() - 0.5) * 0.4;
      this.alpha = Math.random() * 0.5 + 0.15;
      this.density = (Math.random() * 30) + 1;
    }

    update() {
      // Normal drift
      this.baseX += this.dx;
      this.baseY += this.dy;
      if (this.baseX < 0 || this.baseX > w) this.dx *= -1;
      if (this.baseY < 0 || this.baseY > h) this.dy *= -1;

      // Mouse/touch interaction - particles move away from cursor
      if (mouse.x !== null && mouse.y !== null) {
        let dx = mouse.x - this.x;
        let dy = mouse.y - this.y;
        let distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < mouse.radius) {
          let force = (mouse.radius - distance) / mouse.radius;
          let forceDirectionX = dx / distance;
          let forceDirectionY = dy / distance;
          let directionX = forceDirectionX * force * this.density * 0.6;
          let directionY = forceDirectionY * force * this.density * 0.6;
          this.x -= directionX;
          this.y -= directionY;
        } else {
          // Ease back to base position
          if (this.x !== this.baseX) {
            let dx2 = this.x - this.baseX;
            this.x -= dx2 / 20;
          }
          if (this.y !== this.baseY) {
            let dy2 = this.y - this.baseY;
            this.y -= dy2 / 20;
          }
        }
      } else {
        // No mouse - ease back to base
        if (this.x !== this.baseX) {
          let dx2 = this.x - this.baseX;
          this.x -= dx2 / 20;
        }
        if (this.y !== this.baseY) {
          let dy2 = this.y - this.baseY;
          this.y -= dy2 / 20;
        }
      }
    }

    draw() {
      const c = getParticleColor();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${c},${this.alpha})`;
      ctx.fill();
    }
  }

  const particleCount = window.innerWidth < 768 ? 40 : 80;
  for (let i = 0; i < particleCount; i++) particles.push(new Particle());

  function drawLines() {
    const c = getParticleColor();
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 130) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${c},${0.12 * (1 - d / 130)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    // Draw lines from mouse to nearby particles
    if (mouse.x !== null && mouse.y !== null) {
      for (let i = 0; i < particles.length; i++) {
        const dx = mouse.x - particles[i].x;
        const dy = mouse.y - particles[i].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < mouse.radius) {
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(particles[i].x, particles[i].y);
          ctx.strokeStyle = `rgba(${c},${0.15 * (1 - d / mouse.radius)})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function animateParticles() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(p => { p.update(); p.draw(); });
    drawLines();
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  /* ==============================
     THEME TOGGLE
     ============================== */
  const themeToggle = document.getElementById('themeToggle');
  const html = document.documentElement;

  // Check saved preference
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    html.setAttribute('data-theme', savedTheme);
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    html.setAttribute('data-theme', 'dark');
  }

  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });

  /* ==============================
     NAVBAR
     ============================== */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  });

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    const i = hamburger.querySelector('i');
    i.classList.toggle('fa-bars');
    i.classList.toggle('fa-xmark');
  });

  document.querySelectorAll('.nav-links a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      const i = hamburger.querySelector('i');
      i.classList.add('fa-bars');
      i.classList.remove('fa-xmark');
    });
  });

  /* ==============================
     SMOOTH SCROLL
     ============================== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e) {
      const t = document.querySelector(this.getAttribute('href'));
      if (t) {
        e.preventDefault();
        window.scrollTo({ top: t.offsetTop - 70, behavior: 'smooth' });
      }
    });
  });

  /* ==============================
     SCROLL REVEAL
     ============================== */
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('revealed');
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal-up,.reveal-left,.reveal-right').forEach(el => obs.observe(el));

  /* ==============================
     COUNTERS
     ============================== */
  let counted = false;
  const counters = document.querySelectorAll('.counter');
  const cObs = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !counted) {
      counted = true;
      counters.forEach(c => {
        const t = +c.dataset.target;
        let cur = 0;
        const inc = t / 100;
        const run = () => {
          cur += inc;
          if (cur < t) { c.textContent = Math.ceil(cur); requestAnimationFrame(run); }
          else c.textContent = t;
        };
        run();
      });
    }
  }, { threshold: 0.5 });
  const statsEl = document.querySelector('.floating-stats');
  if (statsEl) cObs.observe(statsEl);

  /* ==============================
     TESTIMONIAL SLIDER
     ============================== */
  const track = document.getElementById('testiTrack');
  const prev = document.getElementById('tPrev');
  const next = document.getElementById('tNext');
  const dots = document.getElementById('tDots');

  if (track) {
    const cards = [...track.children];
    let idx = 0;
    let perView = window.innerWidth >= 768 ? 2 : 1;

    function updateDots() {
      dots.innerHTML = '';
      const n = Math.ceil(cards.length / perView);
      for (let i = 0; i < n; i++) {
        const d = document.createElement('div');
        d.className = 'dot' + (i === Math.floor(idx / perView) ? ' active' : '');
        d.onclick = () => { idx = i * perView; slide(); };
        dots.appendChild(d);
      }
    }

    function slide() {
      if (idx < 0) idx = 0;
      if (idx > cards.length - perView) idx = cards.length - perView;
      const cw = cards[0].offsetWidth;
      track.style.transform = `translateX(-${idx * cw}px)`;
      updateDots();
    }

    prev.onclick = () => { if (idx > 0) { idx--; slide(); } };
    next.onclick = () => { if (idx < cards.length - perView) { idx++; slide(); } };

    // Touch swipe support for mobile
    let touchStartX = 0;
    let touchEndX = 0;
    track.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].screenX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0 && idx < cards.length - perView) { idx++; slide(); }
        else if (diff < 0 && idx > 0) { idx--; slide(); }
      }
    }, { passive: true });

    window.addEventListener('resize', () => {
      const nv = window.innerWidth >= 768 ? 2 : 1;
      if (nv !== perView) { perView = nv; idx = 0; }
      slide();
    });

    slide();
  }

  /* ==============================
     FAQ ACCORDION
     ============================== */
  document.querySelectorAll('.faq-q').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.parentElement;
      const body = q.nextElementSibling;
      document.querySelectorAll('.faq-item').forEach(o => {
        if (o !== item) { o.classList.remove('active'); o.querySelector('.faq-a').style.maxHeight = null; }
      });
      item.classList.toggle('active');
      body.style.maxHeight = item.classList.contains('active') ? body.scrollHeight + 'px' : null;
    });
  });

  const firstFaq = document.querySelector('.faq-item.active .faq-a');
  if (firstFaq) firstFaq.style.maxHeight = firstFaq.scrollHeight + 'px';
});
