/* ==========================================================================
   PJ Workspace — Shared UI Utilities (main.js)
   Handles sticky navbar state, mobile drawer, FAQ accordion, copy-to-clipboard,
   WhatsApp / Email contact form submission, and toast notifications.
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- Sticky Navbar Scroll Shadow ---------- */
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    const updateNav = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 12);
    };
    updateNav();
    window.addEventListener('scroll', updateNav, { passive: true });
  }

  /* ---------- Mobile Menu Toggle ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.innerHTML = isOpen
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    });

    // Close menu when a link inside is clicked
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
      });
    });
  }

  /* ---------- Toast Notification ---------- */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
    }, 2400);
  }
  window.PJToast = showToast;

  /* ---------- One-Click Copy Buttons (Contact Page) ---------- */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
      } catch (err) {
        const temp = document.createElement('textarea');
        temp.value = value;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      const original = btn.textContent;
      btn.textContent = 'Copied!';
      btn.classList.add('copied');
      showToast('Copied: ' + value);
      setTimeout(() => {
        btn.textContent = original;
        btn.classList.remove('copied');
      }, 1800);
    });
  });

  /* ---------- FAQ Accordion ---------- */
  document.querySelectorAll('.faq-question').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const answer = item ? item.querySelector('.faq-answer') : null;
      if (!item || !answer) return;

      const isOpen = item.classList.contains('open');

      // Close sibling items for a crisp single-open feel
      item.parentElement.querySelectorAll('.faq-item.open').forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove('open');
          const openBtn = openItem.querySelector('.faq-question');
          const openAns = openItem.querySelector('.faq-answer');
          if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
          if (openAns) openAns.style.maxHeight = null;
        }
      });

      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
      answer.style.maxHeight = !isOpen ? answer.scrollHeight + 'px' : null;
    });
  });

  /* ---------- Pre-select Service from URL Query Param ---------- */
  const params = new URLSearchParams(window.location.search);
  const serviceParam = params.get('service');
  const serviceSelect = document.getElementById('inquiry-service');
  if (serviceParam && serviceSelect) {
    const match = Array.from(serviceSelect.options).find((opt) =>
      opt.value.toLowerCase().includes(serviceParam.toLowerCase())
    );
    if (match) serviceSelect.value = match.value;
  }

  /* ---------- Contact Form (WhatsApp + Email) ---------- */
  const inquiryForm = document.getElementById('inquiry-form');
  if (inquiryForm) {
    const buildSummary = () => {
      const name = (document.getElementById('inquiry-name')?.value || '').trim();
      const phone = (document.getElementById('inquiry-phone')?.value || '').trim();
      const business = (document.getElementById('inquiry-business')?.value || '').trim();
      const service = (document.getElementById('inquiry-service')?.value || '').trim();
      const message = (document.getElementById('inquiry-message')?.value || '').trim();

      const lines = [
        'Hi PJ Workspace! I would like to start a project.',
        '',
        `*Name:* ${name}`,
        `*Phone / WhatsApp:* ${phone}`,
      ];
      if (business) lines.push(`*Business:* ${business}`);
      lines.push(`*Service Needed:* ${service}`);
      if (message) {
        lines.push('');
        lines.push(`*Project Details:* ${message}`);
      }
      return {
        plain: lines.join('\n').replace(/\*/g, ''),
        whatsapp: lines.join('\n'),
        name,
        service,
      };
    };

    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!inquiryForm.checkValidity()) {
        inquiryForm.reportValidity();
        return;
      }
      const data = buildSummary();
      const waUrl =
        'https://wa.me/918171695355?text=' + encodeURIComponent(data.whatsapp);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your inquiry...');
    });

    const emailBtn = document.getElementById('send-email-btn');
    if (emailBtn) {
      emailBtn.addEventListener('click', () => {
        if (!inquiryForm.checkValidity()) {
          inquiryForm.reportValidity();
          return;
        }
        const data = buildSummary();
        const subject = `Project Inquiry — ${data.service} (${data.name})`;
        const mailUrl =
          'mailto:prajjwal.tech24@gmail.com?subject=' +
          encodeURIComponent(subject) +
          '&body=' +
          encodeURIComponent(data.plain);
        window.location.href = mailUrl;
        showToast('Opening your email app...');
      });
    }
  }

  /* ---------- Dynamic Year in Footer ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
})();
