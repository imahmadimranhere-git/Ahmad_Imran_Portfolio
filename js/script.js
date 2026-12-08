document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Preloader & Dynamic Year */
  const loader = document.getElementById('loader');
  window.addEventListener('load', () => {
    setTimeout(() => loader && loader.classList.add('hide'), 300);
  });
  setTimeout(() => loader && loader.classList.add('hide'), 1400);

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* 2. Dark / Light Theme Toggle */
  const html = document.documentElement;
  const themeBtn = document.getElementById('themeToggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* 3. Navigation, Hamburger & Animated Indicator */
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  const links = document.querySelectorAll('#navLinks a');
  const indicator = document.getElementById('indicator');
  const sections = document.querySelectorAll('main section[id]');

  function updateIndicator(activeLink) {
    if (!indicator || !activeLink || window.innerWidth <= 768) return;
    indicator.style.width = `${activeLink.offsetWidth}px`;
    indicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
  }

  const startActive = document.querySelector('#navLinks a.active');
  if (startActive) updateIndicator(startActive);

  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', String(isOpen));
    });
  }

  links.forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      burger && burger.setAttribute('aria-expanded', 'false');
    });
  });

  window.addEventListener('resize', () => {
    const active = document.querySelector('#navLinks a.active');
    if (active) updateIndicator(active);
    if (window.innerWidth > 768 && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      burger && burger.setAttribute('aria-expanded', 'false');
    }
  });

  /* 4. Scroll Progress, Active Section & Back-To-Top */
  const progress = document.getElementById('progress');
  const toTop = document.getElementById('toTop');

  function onScroll() {
    const y = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && maxScroll > 0) {
      progress.style.width = `${Math.min((y / maxScroll) * 100, 100)}%`;
    }
    if (toTop) toTop.classList.toggle('show', y > 420);

    let currentId = 'home';
    sections.forEach((sec) => {
      if (y >= sec.offsetTop - 140 && y < sec.offsetTop + sec.offsetHeight) {
        currentId = sec.id;
      }
    });

    links.forEach((a) => {
      const match = a.getAttribute('href') === `#${currentId}`;
      a.classList.toggle('active', match);
      if (match) updateIndicator(a);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* 5. Typing Animation */
  const typed = document.getElementById('typed');
  const roles = ['Full Stack Developer', 'MERN Stack Developer', 'Creative Web Developer'];
  if (typed) {
    if (reducedMotion) {
      typed.textContent = roles[0];
    } else {
      let r = 0, c = 0, del = false;
      const tick = () => {
        const word = roles[r];
        c += del ? -1 : 1;
        typed.textContent = word.slice(0, c);
        let speed = del ? 45 : 85;
        if (!del && c === word.length) { speed = 1700; del = true; }
        else if (del && c === 0) { del = false; r = (r + 1) % roles.length; speed = 350; }
        setTimeout(tick, speed);
      };
      tick();
    }
  }

  /* 6. Scroll Reveal */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  /* 7. Magnetic Buttons & Project Card Tilt */
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.18;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });

    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* 8. Particle Canvas */
  const canvas = document.getElementById('particles');
  if (canvas && !reducedMotion) {
    const ctx = canvas.getContext('2d');
    let dots = [];

    function initCanvas() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const count = Math.min(Math.floor((canvas.width * canvas.height) / 22000), 55);
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 1.8 + 1
      }));
    }

    function drawParticles() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isLight = html.getAttribute('data-theme') === 'light';
      ctx.fillStyle = isLight ? 'rgba(8, 120, 255, 0.4)' : 'rgba(0, 217, 255, 0.48)';

      dots.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < dots.length; j++) {
          const q = dots[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 125) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            const alpha = (1 - d / 125) * (isLight ? 0.14 : 0.2);
            ctx.strokeStyle = isLight ? `rgba(8, 120, 255, ${alpha})` : `rgba(0, 217, 255, ${alpha})`;
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(drawParticles);
    }

    initCanvas();
    drawParticles();
    window.addEventListener('resize', initCanvas);
  }

  /* 9. Contact Form Validation & Submission */
  const form = document.getElementById('contactForm');
  const statusEl = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      let valid = true;

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();

      const setErr = (input, msg) => {
        input.nextElementSibling.textContent = msg;
        if (msg) valid = false;
      };

      setErr(form.name, name.length < 2 ? 'Please enter your name.' : '');
      setErr(form.email, !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'Please enter a valid email.' : '');
      setErr(form.subject, subject.length < 3 ? 'Please enter a subject.' : '');
      setErr(form.message, message.length < 10 ? 'Please enter at least 10 characters.' : '');

      if (!valid) return;

      const endpoint = form.getAttribute('data-endpoint');
      if (endpoint) {
        try {
          statusEl.textContent = 'Sending message...';
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ name, email, subject, message })
          });
          if (res.ok) {
            statusEl.textContent = 'Message sent successfully! Ahmad Imran will get back to you soon.';
            form.reset();
          } else {
            statusEl.textContent = 'Could not send via form service. Please use Email Me or WhatsApp.';
          }
        } catch (err) {
          statusEl.textContent = 'Network error. Please use Email Me or WhatsApp.';
        }
      } else {
        const mailto = `mailto:imahmadimran.here@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;
        statusEl.textContent = 'Opening your email app to send this message to imahmadimran.here@gmail.com...';
        window.location.href = mailto;
        form.reset();
      }
    });
  }
});