/* =====================================================
   MINECAFE — Gallery Page JS
   Lightbox, keyboard nav
   ===================================================== */

(function () {
  'use strict';

  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox     = document.querySelector('.lightbox');
  const lbImg        = document.querySelector('.lightbox-img');
  const lbClose      = document.querySelector('.lightbox-close');
  const lbPrev       = document.querySelector('.lightbox-prev');
  const lbNext       = document.querySelector('.lightbox-next');
  const lbCounter    = document.querySelector('.lightbox-counter');

  if (!lightbox || !galleryItems.length) return;

  let currentIdx = 0;

  // Collect image sources and captions
  const images = Array.from(galleryItems).map(item => ({
    src     : item.querySelector('img')?.src || '',
    caption : item.querySelector('.tooltip-inner')?.textContent || '',
  }));

  function openLightbox(index) {
    currentIdx = index;
    showImage();
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  function showImage() {
    const { src, caption } = images[currentIdx];
    // Animate out
    lbImg.style.opacity   = '0';
    lbImg.style.transform = 'scale(0.95)';

    setTimeout(() => {
      lbImg.src = src;
      lbImg.alt = caption;
      if (lbCounter) lbCounter.textContent = `${currentIdx + 1} / ${images.length}`;
      // Animate in
      lbImg.style.transition = 'opacity 0.3s, transform 0.3s';
      lbImg.style.opacity    = '1';
      lbImg.style.transform  = 'scale(1)';
    }, 150);
  }

  function prev() {
    currentIdx = (currentIdx - 1 + images.length) % images.length;
    showImage();
  }

  function next() {
    currentIdx = (currentIdx + 1) % images.length;
    showImage();
  }

  // Open gallery items
  galleryItems.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
  });

  lbClose?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', prev);
  lbNext?.addEventListener('click', next);

  // Click outside image
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape')       closeLightbox();
    if (e.key === 'ArrowLeft')    prev();
    if (e.key === 'ArrowRight')   next();
  });

  /* ── Stagger entrance animation ──────────────────── */
  const entryObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0) scale(1)';
        entryObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  galleryItems.forEach((item, i) => {
    item.style.opacity    = '0';
    item.style.transform  = 'translateY(20px) scale(0.97)';
    item.style.transition = `opacity 0.55s ease ${i * 0.07}s, transform 0.55s ease ${i * 0.07}s`;
    entryObs.observe(item);
  });

})();
