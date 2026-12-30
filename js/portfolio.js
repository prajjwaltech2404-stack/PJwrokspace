/* ==========================================================================
   PJ Workspace — Portfolio Filter & Lightbox Modal (portfolio.js)
   ========================================================================== */

(function () {
  'use strict';

  const filterButtons = document.querySelectorAll('.filter-btn');
  const cards = Array.from(document.querySelectorAll('[data-category]'));
  const lightbox = document.getElementById('portfolio-lightbox');

  if (!cards.length) return;

  /* ---------- Filter Tabs with Cursor-Snap Rearrange ---------- */
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter') || 'all';

      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const visibleCards = [];
      cards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const match = filter === 'all' || category === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) visibleCards.push(card);
      });

      if (window.PJCursor && typeof window.PJCursor.snapElements === 'function') {
        window.PJCursor.snapElements(visibleCards, 'Snap!');
      }
      if (window.PJCursor && typeof window.PJCursor.refresh === 'function') {
        requestAnimationFrame(() => window.PJCursor.refresh());
      }
    });
  });

  /* ---------- Lightbox Modal ---------- */
  if (!lightbox) return;

  const lbImg = document.getElementById('lb-image');
  const lbCategory = document.getElementById('lb-category');
  const lbTitle = document.getElementById('lb-title');
  const lbDesc = document.getElementById('lb-desc');
  const lbType = document.getElementById('lb-type');
  const lbTools = document.getElementById('lb-tools');
  const lbCta = document.getElementById('lb-cta');
  const lbClose = lightbox.querySelector('.lightbox-close');

  function openLightbox(card) {
    const imgSrc = card.getAttribute('data-img') || card.querySelector('img')?.getAttribute('src') || '';
    const title = card.getAttribute('data-title') || '';
    const categoryLabel = card.getAttribute('data-label') || '';
    const desc = card.getAttribute('data-desc') || '';
    const type = card.getAttribute('data-type') || '';
    const tools = card.getAttribute('data-tools') || '';
    const serviceSlug = card.getAttribute('data-service') || '';
    const isWide = card.classList.contains('work-card--wide');
    const dialog = lightbox.querySelector('.lightbox-dialog');

    if (dialog) dialog.classList.toggle('lightbox-dialog--wide', isWide);
    if (lbImg) {
      lbImg.src = imgSrc;
      lbImg.alt = title;
    }
    if (lbCategory) lbCategory.textContent = categoryLabel;
    if (lbTitle) lbTitle.textContent = title;
    if (lbDesc) lbDesc.textContent = desc;
    if (lbType) lbType.textContent = type;
    if (lbTools) lbTools.textContent = tools;
    if (lbCta) {
      lbCta.href = serviceSlug
        ? `./contact.html?service=${encodeURIComponent(serviceSlug)}`
        : './contact.html';
    }

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  cards.forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(card);
      }
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) {
      closeLightbox();
    }
  });
})();
