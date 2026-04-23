/* =====================================================
   MINECAFE — About Page JS
   Lantern effect, scroll animations
   ===================================================== */

(function () {
  'use strict';

  /* ── Scroll-triggered fade-in ────────────────────── */
  const targets = document.querySelectorAll('.story-grid, .timeline-item, .value-card, .fireplace-section .section-title, .fireplace-section .section-subtitle, .fireplace-section .btn');

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        entry.target.style.transitionDelay = `${0.08 * (entry.target.dataset.index || 0)}s`;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el, i) => {
    el.dataset.index = i;
    el.classList.add('reveal');
    obs.observe(el);
  });

  /* ── Timeline stagger ────────────────────────────── */
  const timelineItems = document.querySelectorAll('.timeline-item');
  const tlObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        tlObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  timelineItems.forEach((item, i) => {
    item.classList.add('reveal');
    item.style.transitionDelay = `${i * 0.12}s`;
    tlObs.observe(item);
  });

  /* ── Value card stagger ──────────────────────────── */
  const valueCards = document.querySelectorAll('.value-card');
  const vcObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        vcObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  valueCards.forEach((card, i) => {
    card.classList.add('reveal');
    card.style.transitionDelay = `${i * 0.1}s`;
    vcObs.observe(card);
  });

  /* ── Lantern ambient glow pulse ──────────────────── */
  // Randomise flicker timing per lantern
  document.querySelectorAll('.lantern').forEach((lantern, i) => {
    const duration = 2.5 + Math.random() * 2;
    const delay    = Math.random() * 2;
    lantern.style.animationDuration = `${duration}s`;
    lantern.style.animationDelay    = `-${delay}s`;
  });

  /* ── Parallax on hero ────────────────────────────── */
  const hero = document.querySelector('.about-hero');
  if (hero) {
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      hero.style.backgroundPositionY = `${scrolled * 0.3}px`;
    }, { passive: true });
  }

})();
