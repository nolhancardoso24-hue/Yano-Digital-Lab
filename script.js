/* =========================================================================
   YANO DIGITAL LAB — SCRIPT
   Sommaire :
   1. Navigation (fond au scroll, menu mobile, lien actif)
   2. Bouton retour en haut
   3. Animations d'apparition au défilement (Intersection Observer)
   4. Compteurs animés (statistiques du hero)
   5. Effet machine à écrire (terminal du hero)
   6. Canvas réseau neuronal animé (fond du hero)
   7. Validation et envoi simulé du formulaire de contact
   ========================================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------------------
     1. NAVIGATION
     --------------------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');
  const navLinks = document.querySelectorAll('[data-nav]');
  const sections = document.querySelectorAll('main section[id]');

  // Fond de la navbar au défilement
  const onScrollNav = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  };
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  // Menu mobile (burger)
  burger.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
  });

  // Fermer le menu mobile au clic d'un lien
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    });
  });

  // Mise en surbrillance du lien de nav actif selon la section visible
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          const isMatch = link.getAttribute('href') === `#${id}`;
          link.classList.toggle('active', isMatch && link.classList.contains('nav-link'));
        });
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

  sections.forEach(section => navObserver.observe(section));

  /* ---------------------------------------------------------------------
     2. BOUTON RETOUR EN HAUT
     --------------------------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    backToTop.classList.toggle('show', window.scrollY > 500);
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------------------------------------------------------------
     3. ANIMATIONS D'APPARITION AU DÉFILEMENT
     --------------------------------------------------------------------- */
  const revealEls = document.querySelectorAll('[data-reveal]');

  revealEls.forEach(el => {
    const delay = el.getAttribute('data-reveal-delay');
    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
  });

  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ---------------------------------------------------------------------
     4. COMPTEURS ANIMÉS (statistiques du hero)
     --------------------------------------------------------------------- */
  const counters = document.querySelectorAll('[data-count]');

  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      // easeOutCubic pour un ralentissement naturel en fin de course
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const counterObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach(el => counterObserver.observe(el));

  /* ---------------------------------------------------------------------
     5. EFFET MACHINE À ÉCRIRE (terminal du hero)
     --------------------------------------------------------------------- */
  const typedEl = document.getElementById('typedLine');
  const phrases = [
    'npx create-yano-experience',
    'ai.deploy("site-intelligent")',
    'lab.optimize(performance)'
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const typeLoop = () => {
    if (!typedEl) return;
    const current = phrases[phraseIndex];

    if (!deleting) {
      typedEl.textContent = current.slice(0, charIndex + 1);
      charIndex++;
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(typeLoop, 1600);
        return;
      }
    } else {
      typedEl.textContent = current.slice(0, charIndex - 1);
      charIndex--;
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    }
    setTimeout(typeLoop, deleting ? 35 : 55);
  };
  typeLoop();

  /* ---------------------------------------------------------------------
     6. CANVAS RÉSEAU NEURONAL (fond animé du hero)
     --------------------------------------------------------------------- */
  const canvas = document.getElementById('neuralCanvas');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const heroSection = document.querySelector('.hero');
    let width, height, nodes;

    const NODE_COLORS = ['91,140,255', '156,107,255', '47,224,216'];

    const resize = () => {
      width = canvas.width = heroSection.offsetWidth;
      height = canvas.height = heroSection.offsetHeight;
      const count = Math.max(28, Math.min(60, Math.floor((width * height) / 28000)));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.8,
        color: NODE_COLORS[Math.floor(Math.random() * NODE_COLORS.length)]
      }));
    };

    const LINK_DIST = 140;

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Déplacement des nœuds
      nodes.forEach(n => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      });

      // Connexions entre nœuds proches
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < LINK_DIST) {
            const opacity = (1 - dist / LINK_DIST) * 0.18;
            ctx.strokeStyle = `rgba(120,150,255,${opacity})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Points
      nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.color},0.85)`;
        ctx.fill();
      });

      requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
  }

  /* ---------------------------------------------------------------------
     7. FORMULAIRE DE CONTACT — validation + envoi par email
     --------------------------------------------------------------------- */
  const CONTACT_EMAIL = 'yanodigitalab@gmail.com';
  const form = document.getElementById('contactForm');
  const successMsg = document.getElementById('formSuccess');
  const submitLabel = document.getElementById('submitLabel');

  const setError = (fieldName, message) => {
    const group = form.querySelector(`#${fieldName}`).closest('.form-group');
    const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
    group.classList.toggle('invalid', Boolean(message));
    if (errorEl) errorEl.textContent = message || '';
  };

  const validateForm = () => {
    let valid = true;
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    if (name.length < 2) {
      setError('name', 'Merci d\u2019indiquer votre nom complet.');
      valid = false;
    } else {
      setError('name', '');
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      setError('email', 'Merci d\u2019indiquer une adresse email valide.');
      valid = false;
    } else {
      setError('email', '');
    }

    if (message.length < 10) {
      setError('message', 'Votre message doit contenir au moins 10 caract\u00e8res.');
      valid = false;
    } else {
      setError('message', '');
    }

    return valid;
  };

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      successMsg.classList.remove('show');

      if (!validateForm()) return;

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const subject = encodeURIComponent('Contact depuis le site — Yano Digital Lab');
      const body = encodeURIComponent(`Nom : ${name}\nEmail : ${email}\n\n${message}`);

      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;

      successMsg.classList.add('show');
      form.reset();
    });

    // Effacer l'erreur dès que l'utilisateur corrige le champ
    ['name', 'email', 'message'].forEach(field => {
      form[field].addEventListener('input', () => setError(field, ''));
    });
  }

  /* ---------------------------------------------------------------------
     Année dynamique dans le footer
     --------------------------------------------------------------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
