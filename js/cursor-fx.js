/* ==========================================================================
   PJ Workspace — Signature Animation: Floating Graphic Designer Cursor
   Features:
     1. Ghost Figma/Illustrator selection cursor with dynamic teal pill badge
     2. Scroll-linked drag-and-drop reveal (GSAP ScrollTrigger):
        - Items start slightly offset/rotated like loose artboard layers
        - Ghost cursor glides in, shows dashed teal bounding box with 4 corners,
          drags element smoothly into exact grid position (power3.out), snaps,
          then fades the bounding box out cleanly.
     3. Subtle user cursor ring + magnetic hover pull on primary CTAs
     4. User-draggable floating canvas stickers on the Hero artboard
     5. Mobile/touch & prefers-reduced-motion graceful slide-in fallback
   ========================================================================== */

(function () {
  'use strict';

  const hasGSAP = typeof window.gsap !== 'undefined';
  const hasScrollTrigger = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  if (hasScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice =
    window.matchMedia('(pointer: coarse)').matches ||
    window.innerWidth <= 768 ||
    'ontouchstart' in window && window.innerWidth < 900;

  /* ---------- Helper: Create Dashed Teal Bounding Box Overlay ---------- */
  function attachSelectionBox(el, tagText) {
    let box = el.querySelector(':scope > .ab-box');
    if (box) return box;

    box = document.createElement('div');
    box.className = 'ab-box';
    box.setAttribute('aria-hidden', 'true');

    const corners = ['tl', 'tr', 'bl', 'br'];
    corners.forEach((pos) => {
      const h = document.createElement('span');
      h.className = `ab-handle ab-handle--${pos}`;
      box.appendChild(h);
    });

    if (tagText) {
      const tag = document.createElement('span');
      tag.className = 'ab-tag';
      tag.textContent = tagText;
      box.appendChild(tag);
    }

    el.appendChild(box);
    return box;
  }

  /* ---------- Build Multiplayer Floating Designer Cursors (Desktop only) ---------- */
  const CURSOR_PROFILES = [
    { name: 'PJ', color: '#0B6B68', cls: 'ghost-cursor--1', startX: 0.14, startY: 0.22 },
    { name: 'Design', color: '#063B3A', cls: 'ghost-cursor--2', startX: 0.84, startY: 0.20 },
    { name: 'Web', color: '#13847F', cls: 'ghost-cursor--3', startX: 0.18, startY: 0.72 },
    { name: 'Growth', color: '#2B5958', cls: 'ghost-cursor--4', startX: 0.82, startY: 0.68 },
  ];

  const ghostPool = [];
  let cursorRoundRobin = 0;

  function initGhostCursors() {
    if (isTouchDevice || prefersReduced || !hasGSAP) return;

    CURSOR_PROFILES.forEach((profile) => {
      const el = document.createElement('div');
      el.className = `ghost-cursor ${profile.cls}`;
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML =
        '<svg class="ghost-cursor-arrow" viewBox="0 0 24 24" fill="none">' +
        `<path d="M4.2 3.2L19.4 10.6C20.2 11 20.1 12.1 19.2 12.4L12.9 14.3L10.3 20.2C9.9 21 8.8 20.9 8.5 20.1L3.1 4.4C2.8 3.6 3.5 2.9 4.2 3.2Z" ` +
        `fill="${profile.color}" stroke="#FFFFFF" stroke-width="1.8" stroke-linejoin="round"/>` +
        '</svg>' +
        `<span class="ghost-cursor-pill">${profile.name}</span>`;
      document.body.appendChild(el);

      const startX = window.innerWidth * profile.startX;
      const startY = window.innerHeight * profile.startY;
      gsap.set(el, { x: startX, y: startY, opacity: 0, scale: 0.9 });

      ghostPool.push({
        el,
        pill: el.querySelector('.ghost-cursor-pill'),
        name: profile.name,
        hideTimer: null,
        busyUntil: 0,
      });
    });
  }

  function acquireCursor(preferredIndex) {
    if (!ghostPool.length) return null;
    const now = performance.now();

    if (preferredIndex !== undefined && ghostPool[preferredIndex % ghostPool.length]) {
      const c = ghostPool[preferredIndex % ghostPool.length];
      if (c.busyUntil <= now) {
        c.busyUntil = now + 780;
        return c;
      }
    }

    // Pick the first free cursor, otherwise round-robin cleanly
    const free = ghostPool.find((c) => c.busyUntil <= now);
    const chosen = free || ghostPool[cursorRoundRobin % ghostPool.length];
    cursorRoundRobin++;
    chosen.busyUntil = now + 780;
    return chosen;
  }

  function setCursorBadge(cursor, text, snapped) {
    if (!cursor || !cursor.el || !cursor.pill) return;
    cursor.pill.textContent = text;
    cursor.el.classList.toggle('is-snapped', Boolean(snapped));
  }

  function moveCursorTo(cursor, x, y, options) {
    if (!cursor || !cursor.el || !hasGSAP) return;
    const opts = options || {};
    const clampedX = Math.max(24, Math.min(window.innerWidth - 118, x));
    const clampedY = Math.max(24, Math.min(window.innerHeight - 62, y));

    clearTimeout(cursor.hideTimer);
    if (opts.label) setCursorBadge(cursor, opts.label, Boolean(opts.snapped));

    gsap.to(cursor.el, {
      x: clampedX,
      y: clampedY,
      opacity: 1,
      scale: opts.scale || 1,
      duration: opts.duration !== undefined ? opts.duration : 0.44,
      ease: opts.ease || 'power3.out',
      overwrite: 'auto',
    });

    if (opts.autoHide !== false) {
      cursor.hideTimer = setTimeout(() => {
        gsap.to(cursor.el, { opacity: 0, scale: 0.9, duration: 0.42, ease: 'power2.out' });
      }, opts.hideDelay || 1450);
    }
  }

  /* ---------- Snap Animation for a Single Artboard Element ---------- */
  function playSnapAnimation(el, options) {
    if (!hasGSAP || prefersReduced) {
      el.style.opacity = '1';
      el.style.transform = 'none';
      return;
    }

    const opts = options || {};
    const fromX = opts.fromX !== undefined ? opts.fromX : 0;
    const fromY = opts.fromY !== undefined ? opts.fromY : 26;
    const fromRot = opts.fromRot !== undefined ? opts.fromRot : 0;
    const delay = opts.delay || 0;
    const isDesktopFx = !isTouchDevice && ghostPool.length > 0;
    const label = opts.label || el.getAttribute('data-snap-label') || 'Snap!';
    const assignedCursor =
      isDesktopFx && opts.useCursor !== false
        ? acquireCursor(opts.cursorIndex)
        : null;
    el._pjSnapped = true;

    // Kill any overlapping tween on rapid filter clicks
    if (el._pjTimeline) {
      el._pjTimeline.kill();
      const staleBox = el.querySelector(':scope > .ab-box');
      if (staleBox) staleBox.remove();
    }

    const rect = el.getBoundingClientRect();
    const dimTag =
      isDesktopFx && rect.width > 90 && rect.height > 44
        ? `${assignedCursor ? assignedCursor.name + ' • ' : ''}${Math.round(rect.width)} × ${Math.round(rect.height)}`
        : '';
    const box = isDesktopFx ? attachSelectionBox(el, dimTag) : null;

    const tl = gsap.timeline({
      delay,
      onComplete: () => {
        gsap.set(el, { clearProps: 'transform,opacity' });
        if (box) box.remove();
        el._pjTimeline = null;
      },
    });
    el._pjTimeline = tl;

    if (assignedCursor) {
      const targetStartX = rect.left + Math.min(rect.width * 0.24, 68) + fromX * 0.45;
      const targetStartY = rect.top + Math.min(rect.height * 0.28, 48) + fromY * 0.45;
      tl.call(() => {
        moveCursorTo(assignedCursor, targetStartX, targetStartY, {
          label: `${assignedCursor.name} • Drag`,
          duration: 0.34,
          snapped: false,
          scale: 0.96,
        });
      });
    }

    if (box) {
      tl.fromTo(
        box,
        { opacity: 0, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.16, ease: 'power2.out' },
        0
      );
    }

    tl.fromTo(
      el,
      { x: fromX, y: fromY, rotation: fromRot, opacity: isTouchDevice ? 0.08 : 0.72 },
      {
        x: 0,
        y: 0,
        rotation: 0,
        opacity: 1,
        duration: isTouchDevice ? 0.52 : 0.66,
        ease: 'power3.out',
      },
      0.04
    );

    if (assignedCursor) {
      tl.call(
        () => {
          const endRect = el.getBoundingClientRect();
          moveCursorTo(
            assignedCursor,
            endRect.left + Math.min(endRect.width * 0.32, 84),
            endRect.top + Math.min(endRect.height * 0.32, 56),
            {
              label: 'Aligning...',
              duration: 0.32,
              snapped: false,
              scale: 1,
            }
          );
        },
        null,
        0.16
      );

      tl.call(
        () => {
          setCursorBadge(assignedCursor, label, true);
        },
        null,
        0.56
      );
    }

    if (box) {
      tl.to(
        box,
        {
          opacity: 0,
          scale: 1.015,
          duration: 0.36,
          ease: 'power2.out',
        },
        0.6
      );
    }
  }

  /* ---------- Register ScrollTrigger Drag-and-Drop Reveals ---------- */
  function initScrollArtboard() {
    const items = Array.from(document.querySelectorAll('[data-artboard-item]'));
    if (!items.length || !hasGSAP || !hasScrollTrigger || prefersReduced) return;

    items.forEach((el) => el.classList.add('ab-item'));

    // Deterministic slight offsets so items feel genuinely hand-arranged on an artboard
    const presets = [
      { x: -24, y: 26, r: -1.8 },
      { x: 22, y: 30, r: 1.7 },
      { x: -16, y: 34, r: -1.2 },
      { x: 26, y: 22, r: 2.0 },
    ];

    // Pre-position offscreen items slightly loose; keep hero items ready for immediate choreo
    const heroItems = [];
    const scrollItems = [];

    items.forEach((el, idx) => {
      const p = presets[idx % presets.length];
      const dx = el.hasAttribute('data-drag-x') ? parseFloat(el.getAttribute('data-drag-x')) : p.x;
      const dy = el.hasAttribute('data-drag-y') ? parseFloat(el.getAttribute('data-drag-y')) : p.y;
      const dr = el.hasAttribute('data-drag-r') ? parseFloat(el.getAttribute('data-drag-r')) : p.r;

      el._pjOffset = {
        x: isTouchDevice ? dx * 0.35 : dx,
        y: isTouchDevice ? Math.min(dy, 24) : dy,
        r: isTouchDevice ? 0 : dr,
      };

      const inHero = el.closest('[data-hero-stage]') !== null;
      if (inHero) {
        heroItems.push(el);
      } else {
        scrollItems.push(el);
        gsap.set(el, {
          x: el._pjOffset.x,
          y: el._pjOffset.y,
          rotation: el._pjOffset.r,
          opacity: isTouchDevice ? 0.15 : 0.78,
        });
      }
    });

    // Immediate simultaneous multiplayer choreography for Hero elements
    if (heroItems.length) {
      heroItems.forEach((el, idx) => {
        playSnapAnimation(el, {
          fromX: el._pjOffset.x,
          fromY: el._pjOffset.y,
          fromRot: el._pjOffset.r,
          delay: 0.1 + idx * 0.07,
          useCursor: idx < ghostPool.length,
          cursorIndex: idx,
          label: idx === heroItems.length - 1 ? 'Aligned' : 'Snap!',
        });
      });
    }

    // Batched ScrollTrigger: assign multiple cursors in parallel across each entering row
    if (scrollItems.length) {
      ScrollTrigger.batch(scrollItems, {
        start: 'top 88%',
        once: true,
        onEnter: (batch) => {
          batch.forEach((el, idx) => {
            const off = el._pjOffset || { x: 0, y: 24, r: 0 };
            playSnapAnimation(el, {
              fromX: off.x,
              fromY: off.y,
              fromRot: off.r,
              delay: idx * 0.06,
              useCursor: idx < 4,
              cursorIndex: idx,
              label: el.getAttribute('data-snap-label') || 'Snap!',
            });
          });
        },
      });
    }

    // Ensure ScrollTrigger recalculates cleanly once web fonts/images finish loading
    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    });
  }

  /* ---------- Custom Subtle Cursor Ring + Magnetic Hover Pull ---------- */
  function initCursorRingAndMagnet() {
    if (isTouchDevice || prefersReduced || !hasGSAP) return;

    const ring = document.createElement('div');
    ring.className = 'cursor-ring';
    ring.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);

    const xTo = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
    const yTo = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });
    let ringVisible = false;

    window.addEventListener(
      'pointermove',
      (e) => {
        if (!ringVisible) {
          ringVisible = true;
          gsap.to(ring, { opacity: 1, duration: 0.25 });
        }
        xTo(e.clientX);
        yTo(e.clientY);
      },
      { passive: true }
    );

    document.addEventListener('pointerleave', () => {
      ringVisible = false;
      gsap.to(ring, { opacity: 0, duration: 0.2 });
    });

    // Hover state for interactive elements + subtle ghost badge cue
    const hoverSelector = 'a, button, .work-card, .drag-sticker, .tool-card, .filter-btn';
    document.addEventListener('pointerover', (e) => {
      const target = e.target.closest(hoverSelector);
      if (target) {
        ring.classList.add('is-hovering');
        const cue = target.getAttribute('data-cursor-label');
        if (cue && ghostPool[0]) {
          setCursorBadge(ghostPool[0], cue, false);
        }
      }
    });
    document.addEventListener('pointerout', (e) => {
      const target = e.target.closest(hoverSelector);
      if (target) {
        ring.classList.remove('is-hovering');
      }
    });

    // Magnetic hover pull on primary buttons
    document.querySelectorAll('.btn-magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) * 0.2;
        const relY = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
        gsap.to(btn, {
          x: Math.max(-8, Math.min(8, relX)),
          y: Math.max(-6, Math.min(6, relY)),
          duration: 0.25,
          ease: 'power2.out',
        });
      });

      btn.addEventListener('pointerleave', () => {
        gsap.to(btn, {
          x: 0,
          y: 0,
          duration: 0.45,
          ease: 'elastic.out(1, 0.5)',
        });
      });
    });
  }

  /* ---------- Interactive User-Draggable Hero Canvas Stickers ---------- */
  function initDraggableStickers() {
    const stickers = document.querySelectorAll('[data-draggable]');
    if (!stickers.length) return;

    const frame = document.querySelector('.artboard-frame');
    const resetBtn = document.querySelector('.artboard-reset');

    stickers.forEach((sticker) => {
      let startX = 0;
      let startY = 0;
      let curX = 0;
      let curY = 0;
      let dragging = false;

      sticker.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        dragging = true;
        sticker.classList.add('is-dragging');
        sticker.setPointerCapture(e.pointerId);
        startX = e.clientX - curX;
        startY = e.clientY - curY;

        if (ghostPool[0] && !isTouchDevice) {
          setCursorBadge(ghostPool[0], 'Edit', false);
        }
      });

      sticker.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        let nextX = e.clientX - startX;
        let nextY = e.clientY - startY;

        // Soft containment around the hero artboard frame
        if (frame) {
          const maxShiftX = frame.clientWidth * 0.62;
          const maxShiftY = frame.clientHeight * 0.62;
          nextX = Math.max(-maxShiftX, Math.min(maxShiftX, nextX));
          nextY = Math.max(-maxShiftY, Math.min(maxShiftY, nextY));
        }

        curX = nextX;
        curY = nextY;
        const tilt = Math.max(-6, Math.min(6, (e.movementX || 0) * 0.45));
        sticker.style.transform = `translate3d(${curX}px, ${curY}px, 0) rotate(${tilt}deg)`;
      });

      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        sticker.classList.remove('is-dragging');
        if (hasGSAP) {
          gsap.to(sticker, {
            x: curX,
            y: curY,
            rotation: 0,
            duration: 0.3,
            ease: 'power3.out',
          });
        } else {
          sticker.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
        }
        sticker._pjReset = () => {
          curX = 0;
          curY = 0;
          if (hasGSAP) {
            gsap.to(sticker, { x: 0, y: 0, rotation: 0, duration: 0.55, ease: 'power3.out' });
          } else {
            sticker.style.transform = 'none';
          }
        };
      };

      sticker.addEventListener('pointerup', endDrag);
      sticker.addEventListener('pointercancel', endDrag);
      sticker._pjReset = () => {
        curX = 0;
        curY = 0;
        sticker.style.transform = 'none';
      };
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stickers.forEach((s) => {
          if (typeof s._pjReset === 'function') s._pjReset();
        });
        if (frame && !isTouchDevice && ghostPool.length) {
          const r = frame.getBoundingClientRect();
          ghostPool.slice(0, 2).forEach((cursor, i) => {
            moveCursorTo(cursor, r.left + r.width * (i === 0 ? 0.34 : 0.66), r.top + r.height * (i === 0 ? 0.36 : 0.56), {
              label: 'Snap!',
              snapped: true,
              duration: 0.36,
            });
          });
        }
        if (typeof window.PJToast === 'function') {
          window.PJToast('Canvas badges snapped back!');
        }
      });
    }
  }

  /* ---------- Public API for Portfolio Filter Rearrange ---------- */
  window.PJCursor = {
    snapElements: function (elements, label) {
      const list = Array.from(elements || []);
      if (!list.length) return;
      list.forEach((el, idx) => {
        el.classList.add('ab-item');
        const offX = idx % 2 === 0 ? -18 : 18;
        playSnapAnimation(el, {
          fromX: isTouchDevice ? 0 : offX,
          fromY: 22,
          fromRot: isTouchDevice ? 0 : idx % 2 === 0 ? -1.4 : 1.4,
          delay: idx * 0.05,
          useCursor: idx < 4,
          cursorIndex: idx,
          label: label || 'Snap!',
        });
      });
    },
    refresh: function () {
      if (hasScrollTrigger) {
        ScrollTrigger.refresh();
      }
      if (!hasGSAP || prefersReduced) return;
      // Immediately snap any un-revealed items that jumped into view after layout shrunk
      const items = Array.from(document.querySelectorAll('[data-artboard-item]'));
      items.forEach((el, idx) => {
        if (el._pjSnapped || el.offsetParent === null) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.98) {
          const off = el._pjOffset || { x: 0, y: 20, r: 0 };
          playSnapAnimation(el, {
            fromX: off.x,
            fromY: off.y,
            fromRot: off.r,
            delay: 0.06,
            useCursor: true,
            cursorIndex: idx,
            label: el.getAttribute('data-snap-label') || 'Aligned',
          });
        }
      });
    },
    pulseLabel: function (text, snapped) {
      if (ghostPool[0]) setCursorBadge(ghostPool[0], text, snapped);
    },
  };

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initGhostCursors();
    initScrollArtboard();
    initCursorRingAndMagnet();
    initDraggableStickers();
  });
})();
