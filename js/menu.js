/* =====================================================
   MINECAFE — Menu Page JS
   Category tabs, inventory card tilt, item detail overlay
   ===================================================== */

(function () {
  'use strict';

  /* ── Category Tabs ───────────────────────────────── */
  const tabs       = document.querySelectorAll('.tab-btn');
  const categories = document.querySelectorAll('.menu-category');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      tabs.forEach(t => t.classList.remove('active'));
      categories.forEach(c => c.classList.remove('active'));

      tab.classList.add('active');
      document.getElementById(target)?.classList.add('active');
    });
  });

  /* ── 3D Tilt on Hover ────────────────────────────── */
  const cards = document.querySelectorAll('.item-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      const tiltX  = -dy * 8;
      const tiltY  =  dx * 8;

      card.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px) scale(1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
      setTimeout(() => { card.style.transition = ''; }, 400);
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.15s ease, border-color 0.3s, box-shadow 0.3s';
    });
  });

  /* ── Item Detail Overlay ─────────────────────────── */
  const overlay  = document.querySelector('.item-detail-overlay');
  const closeBtn = document.querySelector('.item-detail-close');

  function openDetail(card) {
    const emoji = card.querySelector('.item-card-image')?.textContent.trim();
    const name  = card.querySelector('.item-name')?.textContent;
    const price = card.querySelector('.item-price')?.textContent;
    const desc  = card.querySelector('.item-desc')?.textContent;

    if (!overlay) return;

    overlay.querySelector('.item-detail-emoji').textContent = emoji || '☕';
    overlay.querySelector('.item-detail-name').textContent  = name  || '';
    overlay.querySelector('.item-detail-price').textContent = price || '';
    overlay.querySelector('.item-detail-desc').textContent  = desc  || '';

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDetail() {
    overlay?.classList.remove('open');
    document.body.style.overflow = '';
  }

  cards.forEach(card => {
    card.addEventListener('click', () => openDetail(card));
  });

  closeBtn?.addEventListener('click', closeDetail);

  overlay?.addEventListener('click', (e) => {
    if (e.target === overlay) closeDetail();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDetail();
  });

  /* ── Scroll reveal for inventory grid ────────────── */
  const itemCards = document.querySelectorAll('.item-card');
  const cardObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        cardObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  itemCards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(24px)';
    card.style.transition = `opacity 0.5s ease ${i * 0.06}s, transform 0.5s ease ${i * 0.06}s`;
    cardObs.observe(card);
  });

  /* ── Enchantment particle burst on card hover ────── */
  // Lightweight CSS-class based so no canvas needed
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.classList.add('enchanted');
    });
    card.addEventListener('mouseleave', () => {
      card.classList.remove('enchanted');
    });
  });

})();
