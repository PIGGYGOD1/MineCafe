/* =====================================================
   MINECAFE — Global JavaScript
   Navbar, page transitions, cursor, scroll reveal
   ===================================================== */

(function () {
  'use strict';

  /* ── Navbar ──────────────────────────────────────── */
  const navbar   = document.querySelector('.navbar');
  const hamburger = document.querySelector('.nav-hamburger');
  const drawer   = document.querySelector('.nav-drawer');

  // Scroll-based navbar tint
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  }, { passive: true });

  // Mobile hamburger toggle
  if (hamburger && drawer) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      drawer.classList.toggle('open');
      document.body.style.overflow = drawer.classList.contains('open') ? 'hidden' : '';
    });
  }

  // Close drawer when link clicked
  document.querySelectorAll('.nav-drawer a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger?.classList.remove('open');
      drawer?.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Active link highlighting
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a, .nav-drawer a').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ── Page Transitions ────────────────────────────── */
  const overlay = document.querySelector('.page-transition');
  const portal  = overlay?.querySelector('.transition-portal');

  function navigateTo(url) {
    if (!overlay) {
      window.location.href = url;
      return;
    }
    overlay.style.pointerEvents = 'all';
    portal.style.backdropFilter = 'none';

    // Expand portal
    portal.style.transition = 'width 0.45s ease-in, height 0.45s ease-in';
    portal.style.width  = '200vmax';
    portal.style.height = '200vmax';
    portal.style.opacity = '1';

    setTimeout(() => {
      window.location.href = url;
    }, 420);
  }

  // Intercept nav clicks — only same-origin
  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') ||
        href.startsWith('http') || href.startsWith('tel:')) return;

    // Same-page anchor skip
    if (href === currentPage) return;

    link.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(href);
    });
  });

  // Fade in on page load
  document.addEventListener('DOMContentLoaded', () => {
    if (overlay && portal) {
      portal.style.width  = '0';
      portal.style.height = '0';
      portal.style.opacity = '0';
      overlay.style.pointerEvents = 'none';
    }
  });

  /* ── Scroll Reveal ───────────────────────────────── */
  const revealElements = document.querySelectorAll('.reveal');

  if (revealElements.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealElements.forEach(el => revealObserver.observe(el));
  }

  /* ── Custom Cursor ───────────────────────────────── */
  const cursorDot  = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');

  if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left  = `${mouseX}px`;
      cursorDot.style.top   = `${mouseY}px`;
    });

    function animateRing() {
      const speed = 0.14;
      ringX += (mouseX - ringX) * speed;
      ringY += (mouseY - ringY) * speed;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top  = `${ringY}px`;
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // Grow ring on interactive elements
    document.querySelectorAll('a, button, .gallery-item, .item-card, .featured-card').forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorDot.style.width  = '16px';
        cursorDot.style.height = '16px';
        cursorRing.style.width  = '50px';
        cursorRing.style.height = '50px';
        cursorRing.style.borderColor = 'rgba(93,138,60,0.9)';
      });
      el.addEventListener('mouseleave', () => {
        cursorDot.style.width  = '8px';
        cursorDot.style.height = '8px';
        cursorRing.style.width  = '30px';
        cursorRing.style.height = '30px';
        cursorRing.style.borderColor = 'rgba(93,138,60,0.6)';
      });
    });
  } else {
    // Remove cursor elements on touch devices
    cursorDot?.remove();
    cursorRing?.remove();
  }

  /* ── Footer Year ─────────────────────────────────── */
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

})();
