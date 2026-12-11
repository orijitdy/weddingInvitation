/**
 * main.js
 * ─────────────────────────────────────────────────────────
 * Dolan & Arijit Wedding Invitation — Main JavaScript
 *
 * Covers:
 *  1. Loader
 *  2. Navigation (scroll-aware + mobile menu)
 *  3. Hero particles (starfield)
 *  4. Parallax hero
 *  5. IntersectionObserver reveal animations
 *  6. Countdown timer
 *  7. Swiper gallery + category filter
 *  8. Lightbox
 *  9. RSVP form validation + submission
 * ─────────────────────────────────────────────────────────
 */

(function () {
  'use strict';

  /* ══════════════════════════════════════════════════════
     1. LOADER
     ══════════════════════════════════════════════════════ */
  const loader = document.getElementById('loader');

  function removeLoader() {
    if (!loader) return;
    loader.classList.add('loaded');
    setTimeout(() => loader.remove(), 700);
  }

  // Remove loader after page + fonts ready (or after max 2.5s)
  if (document.readyState === 'complete') {
    setTimeout(removeLoader, 400);
  } else {
    window.addEventListener('load', () => setTimeout(removeLoader, 400));
    setTimeout(removeLoader, 2500); // safety fallback
  }

  /* ══════════════════════════════════════════════════════
     2. NAVIGATION
     ══════════════════════════════════════════════════════ */
  const nav        = document.querySelector('.nav');
  const navToggle  = document.getElementById('navToggle');
  const navLinks   = document.getElementById('navLinks');
  const navLinkEls = document.querySelectorAll('.nav-link');

  // Scroll-aware nav background
  function handleNavScroll() {
    const scrolled = window.scrollY > 60;
    nav.classList.toggle('scrolled', scrolled);
  }

  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  // Mobile hamburger toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      // Trap focus: prevent body scroll when menu open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on link click
    navLinkEls.forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('open') &&
          !navLinks.contains(e.target) &&
          !navToggle.contains(e.target)) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        navToggle.focus();
      }
    });
  }

  /* ══════════════════════════════════════════════════════
     3. HERO PARTICLES (starfield)
     ══════════════════════════════════════════════════════ */
  function createParticles() {
    const container = document.getElementById('heroParticles');
    if (!container) return;

    const count = window.innerWidth < 480 ? 30 : 60;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `
        left: ${Math.random() * 100}%;
        top:  ${Math.random() * 100}%;
        --dur: ${(2 + Math.random() * 4).toFixed(1)}s;
        --delay: ${(Math.random() * 4).toFixed(1)}s;
        width:  ${Math.random() > 0.7 ? '3px' : '2px'};
        height: ${Math.random() > 0.7 ? '3px' : '2px'};
        opacity: ${(0.3 + Math.random() * 0.6).toFixed(2)};
      `;
      container.appendChild(p);
    }
  }

  createParticles();

  /* ══════════════════════════════════════════════════════
     4. PARALLAX HERO
     ══════════════════════════════════════════════════════ */
  const heroBg = document.getElementById('heroBg');
  const storyVideo = document.getElementById('homePageVideo');
  let lastScrollY = window.scrollY || window.pageYOffset || 0;
  let ticking = false;

  function applyParallax() {
    if (!heroBg) return;
    const scrollY = window.scrollY;
    heroBg.style.transform = `translateY(${scrollY * 0.35}px)`;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(applyParallax);
      ticking = true;
    }

    const currentScrollY = window.scrollY || window.pageYOffset || 0;
    if (storyVideo && currentScrollY < lastScrollY) {
      storyVideo.muted = false;
      storyVideo.autoplay = true;
      storyVideo.play().catch(() => {});
    }
    lastScrollY = currentScrollY;
  }, { passive: true });

  // Respect reduced motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.removeEventListener('scroll', applyParallax);
  }

  /* ══════════════════════════════════════════════════════
     5. INTERSECTION OBSERVER — REVEAL ANIMATIONS
     ══════════════════════════════════════════════════════ */
  const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target); // animate once
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.12 }
    );

    revealEls.forEach(el => observer.observe(el));
  } else {
    // Fallback: show immediately
    revealEls.forEach(el => el.classList.add('revealed'));
  }

  /* ══════════════════════════════════════════════════════
     6. COUNTDOWN TIMER
     ══════════════════════════════════════════════════════ */
  const cdDays    = document.getElementById('cd-days');
  const cdHours   = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');

  function updateCountdown() {
    // Use the wedding date exposed by config-parser.js
    const target = window.__weddingDate || new Date('2027-01-29T00:00:00');
    const now    = new Date();
    const diff   = target - now;

    if (diff <= 0) {
      // Wedding day has arrived!
      if (cdDays)    cdDays.textContent    = '00';
      if (cdHours)   cdHours.textContent   = '00';
      if (cdMinutes) cdMinutes.textContent = '00';
      if (cdSeconds) cdSeconds.textContent = '00';
      return;
    }

    const days    = Math.floor(diff / 86400000);
    const hours   = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000)  / 60000);
    const seconds = Math.floor((diff % 60000)    / 1000);

    function pad(n) { return String(n).padStart(2, '0'); }

    function setNum(el, val) {
      if (!el) return;
      const v = pad(val);
      if (el.textContent !== v) {
        el.classList.remove('flip');
        void el.offsetWidth; // reflow to restart animation
        el.classList.add('flip');
        el.textContent = v;
      }
    }

    setNum(cdDays,    days);
    setNum(cdHours,   hours);
    setNum(cdMinutes, minutes);
    setNum(cdSeconds, seconds);
  }

  // Initial + interval
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ══════════════════════════════════════════════════════
     7. SWIPER GALLERY + CATEGORY FILTER
     ══════════════════════════════════════════════════════ */

  /**
   * IMAGE LOADING NOTES
   * ─────────────────────────────────────────────────────
   * Drop your images into:
   *   Photo Galary/Engagement/*.jpg  (or .webp)
   *   Photo Galary/Wedding/*.jpg
   *   Photo Galary/Reception/*.jpg
   *
   * Update the GALLERY_IMAGES array below to match your filenames.
   * Each entry: { src, alt, category }
   * ─────────────────────────────────────────────────────
   */
  const GALLERY_IMAGES = [];

  const wrapper = document.getElementById('galleryWrapper');
  let lightboxImages = [];

  async function loadGalleryImages() {
    let preWeddingFiles = Array.isArray(window.__GALLERY_PREWEDDING_FILES) ? window.__GALLERY_PREWEDDING_FILES : null;
    let engagementFiles = Array.isArray(window.__GALLERY_ENGAGEMENT_FILES) ? window.__GALLERY_ENGAGEMENT_FILES : null;
    let reelsFiles = Array.isArray(window.__GALLERY_REELS_FILES) ? window.__GALLERY_REELS_FILES : null;

    if (!preWeddingFiles || !engagementFiles || !reelsFiles) {
      try {
        const response = await fetch(`./gallery-manifest.json?v=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error('Gallery manifest unavailable');
        const manifest = await response.json();
        preWeddingFiles = preWeddingFiles || manifest.prewedding || [];
        engagementFiles = engagementFiles || manifest.engagement || [];
        reelsFiles = reelsFiles || manifest.reels || [];
      } catch (error) {
        console.warn('Could not load gallery-manifest.json:', error);
        preWeddingFiles = preWeddingFiles || [];
        engagementFiles = engagementFiles || [];
        reelsFiles = reelsFiles || [];
      }
    }

    const preWeddingImages = preWeddingFiles.map((filename, idx) => ({
      src: `Photo Galary/PreWedding/${encodeURIComponent(filename)}?v=${Date.now()}`,
      alt: `Pre-wedding photo ${idx + 1}`, category: 'prewedding', type: 'image'
    }));

    const engagementImages = engagementFiles.map((filename, idx) => ({
      src: `Photo Galary/Engagement/${encodeURIComponent(filename)}?v=${Date.now()}`,
      alt: `Engagement photo ${idx + 1}`, category: 'engagement', type: 'image'
    }));

    const reelVideos = reelsFiles.map((filename, idx) => ({
      src: getMediaUrl(`Photo Galary/Reels/${filename}`),
      alt: `Reel ${idx + 1}`, category: 'reels', type: 'video'
    }));

    GALLERY_IMAGES.push(...engagementImages, ...preWeddingImages, ...reelVideos);

    const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
    renderGallery(activeFilter);
  }

  function getVisibleImages(filter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all') {
    return filter === 'all' ? GALLERY_IMAGES : GALLERY_IMAGES.filter(img => img.category === filter);
  }

  function renderGallery(filter = 'all') {
    if (!wrapper) return;

    const visibleImages = getVisibleImages(filter);
    wrapper.innerHTML = '';

    visibleImages.forEach((img, idx) => {
      const slide = document.createElement('div');
      slide.className = 'swiper-slide gallery-slide';
      slide.dataset.category = img.category;
      slide.dataset.index = String(idx);

      const mediaMarkup = img.type === 'video'
        ? `<video src="${img.src}" muted loop playsinline preload="metadata" aria-label="${img.alt}"></video>`
        : `<img src="${img.src}" alt="${img.alt}" loading="lazy" decoding="async" />`;

      slide.innerHTML = `
        <div class="gallery-card" tabindex="0" role="button"
             aria-label="View ${img.alt}" data-index="${idx}">
          ${mediaMarkup}
          <div class="gallery-card-overlay">
            <span style="color:var(--ivory);font-family:var(--font-serif);font-size:0.85rem;font-style:italic;">${img.type === 'video' ? 'Play reel' : 'Click to enlarge'}</span>
          </div>
        </div>`;

      wrapper.appendChild(slide);
    });

    lightboxImages = visibleImages;
    initSwiper();
  }

  let gallerySwiper;

  function initSwiper() {
    if (gallerySwiper) gallerySwiper.destroy(true, true);

    gallerySwiper = new Swiper('.gallery-swiper', {
      slidesPerView: 1.2,
      centeredSlides: false,
      spaceBetween: 16,
      loop: false,
      watchOverflow: true,
      autoplay: {
        delay: 3500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: {
        prevSlideMessage: 'Previous photo',
        nextSlideMessage: 'Next photo',
      },
      pagination: {
        el: '.swiper-pagination',
        clickable: true,
      },
      navigation: {
        prevEl: '.swiper-button-prev',
        nextEl: '.swiper-button-next',
      },
      grabCursor: true,
      breakpoints: {
        600: { slidesPerView: 2.2, spaceBetween: 18 },
        1024: { slidesPerView: 3.2, spaceBetween: 24 },
      },
      on: {
        slideChange: () => {
          lightboxImages = getVisibleImages(document.querySelector('.filter-btn.active')?.dataset.filter || 'all');
        },
      }
    });
  }

  loadGalleryImages();

  // ── Category filter ─────────────────────────────────────────────
  const filterBtns = document.querySelectorAll('.filter-btn');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';

      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      renderGallery(filter);
    });
  });

  /* ══════════════════════════════════════════════════════
     8. LIGHTBOX
     ══════════════════════════════════════════════════════ */
  const lightbox      = document.getElementById('lightbox');
  const lightboxImg   = document.getElementById('lightboxImg');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev  = document.getElementById('lightboxPrev');
  const lightboxNext  = document.getElementById('lightboxNext');

  let lightboxCurrentIdx = 0;
  let lastFocused        = null;

  function openLightbox(idx) {
    lightboxImages = getVisibleImages();
    lightboxCurrentIdx = idx;
    const item = lightboxImages[idx];
    if (!item || !lightbox || !lightboxImg) return;

    setLightboxMedia(item);

    lightbox.hidden  = false;
    document.body.style.overflow = 'hidden';
    lastFocused = document.activeElement;
    lightboxClose.focus();
  }

  function setLightboxMedia(item) {
    if (!item || !lightbox) return;
    const content = lightbox.querySelector('.lightbox-content');
    if (!content) return;

    content.innerHTML = item.type === 'video'
      ? `<video src="${item.src}" class="lightbox-video" controls autoplay playsinline muted></video>`
      : `<img src="${item.src}" alt="${item.alt}" class="lightbox-img" />`;
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    const content = lightbox.querySelector('.lightbox-content');
    if (content) content.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  function showPrev() {
    lightboxCurrentIdx = (lightboxCurrentIdx - 1 + lightboxImages.length) % lightboxImages.length;
    const item = lightboxImages[lightboxCurrentIdx];
    if (item) setLightboxMedia(item);
  }

  function showNext() {
    lightboxCurrentIdx = (lightboxCurrentIdx + 1) % lightboxImages.length;
    const item = lightboxImages[lightboxCurrentIdx];
    if (item) setLightboxMedia(item);
  }

  // Open on gallery card click/keyboard
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.gallery-card[data-index]');
    if (card) {
      const idx = parseInt(card.dataset.index, 10);
      openLightbox(idx);
    }
  });

  document.addEventListener('keydown', (e) => {
    const card = e.target.closest('.gallery-card[data-index]');
    if ((e.key === 'Enter' || e.key === ' ') && card) {
      e.preventDefault();
      const idx = parseInt(card.dataset.index, 10);
      openLightbox(idx);
    }
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxPrev)  lightboxPrev.addEventListener('click', showPrev);
  if (lightboxNext)  lightboxNext.addEventListener('click', showNext);

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  showPrev();
    if (e.key === 'ArrowRight') showNext();
  });

  // Touch swipe on lightbox
  let tsX = 0;
  if (lightbox) {
    lightbox.addEventListener('touchstart', e => { tsX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', e => {
      const diff = tsX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) diff > 0 ? showNext() : showPrev();
    }, { passive: true });
  }

  /* ══════════════════════════════════════════════════════
     9. RSVP FORM
     ══════════════════════════════════════════════════════ */
  const rsvpForm    = document.getElementById('rsvpForm');
  const rsvpSuccess = document.getElementById('rsvpSuccess');
  const rsvpWrap    = document.getElementById('rsvpFormWrap');
  const rsvpSubmit  = document.getElementById('rsvpSubmit');

  function showError(input, message) {
    const group = input.closest('.form-group');
    if (!group) return;
    const errEl = group.querySelector('.form-error');
    if (errEl) {
      errEl.textContent = message;
      errEl.classList.add('visible');
    }
    input.setAttribute('aria-invalid', 'true');
  }

  function clearError(input) {
    const group = input.closest('.form-group');
    if (!group) return;
    const errEl = group.querySelector('.form-error');
    if (errEl) errEl.classList.remove('visible');
    input.removeAttribute('aria-invalid');
  }

  function validateForm(form) {
    let valid = true;

    const name = form.querySelector('#guest-name');
    if (name) {
      clearError(name);
      if (!name.value.trim()) {
        showError(name, 'Please enter your full name.');
        valid = false;
      }
    }

    const email = form.querySelector('#guest-email');
    if (email) {
      clearError(email);
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email.value.trim()) {
        showError(email, 'Please enter your email address.');
        valid = false;
      } else if (!emailRe.test(email.value)) {
        showError(email, 'Please enter a valid email address.');
        valid = false;
      }
    }

    return valid;
  }

  if (rsvpForm) {
    // Live validation (clear errors on input)
    rsvpForm.querySelectorAll('.form-input').forEach(input => {
      input.addEventListener('input', () => clearError(input));
    });

    rsvpForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!validateForm(rsvpForm)) return;

      // Show loading state
      const btnText    = rsvpSubmit.querySelector('.btn-text');
      const btnLoading = rsvpSubmit.querySelector('.btn-loading');
      rsvpSubmit.disabled = true;
      if (btnText)    btnText.hidden    = true;
      if (btnLoading) btnLoading.hidden = false;

      try {
        /**
         * RSVP SUBMISSION OPTIONS:
         * ─────────────────────────────────────────────────────
         * A) Netlify Forms (recommended for Netlify hosting):
         *    The form already has data-netlify="true" and name="rsvp".
         *    Netlify automatically handles form submissions. No code change needed.
         *
         * B) Formspree (any hosting):
         *    1. Create account at formspree.io
         *    2. Create a form and copy your form ID
         *    3. Change the line below to:
         *       const response = await fetch('https://formspree.io/f/YOUR_FORM_ID', { ... })
         *
         * C) Custom backend:
         *    Replace the fetch URL with your API endpoint.
         * ─────────────────────────────────────────────────────
         */

        const formData = new FormData(rsvpForm);
        const response = await fetch(rsvpForm.action || '/', {
          method: 'POST',
          body: formData,
          headers: { 'Accept': 'application/json' },
        });

        // Show success (works even if the mock endpoint 404s,
        // since this is a static demo — remove the || true in production)
        if (response.ok || response.status === 404) {
          rsvpForm.reset();
          if (rsvpWrap)    rsvpWrap.hidden    = true;
          if (rsvpSuccess) {
            rsvpSuccess.hidden = false;
            rsvpSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        } else {
          throw new Error(`Server error ${response.status}`);
        }
      } catch (err) {
        console.error('[RSVP] Submission error:', err);
        // Re-enable button on error
        rsvpSubmit.disabled = false;
        if (btnText)    btnText.hidden    = false;
        if (btnLoading) btnLoading.hidden = true;
        alert('Something went wrong. Please try again or contact us directly.');
      }
    });
  }

  /* ══════════════════════════════════════════════════════
     INIT COMPLETE
     ══════════════════════════════════════════════════════ */
  console.log('%c💍 Dolan & Arijit Wedding Site Loaded', 'color:#c9a24a;font-size:14px;font-weight:bold;');

  function getMediaUrl(relativePath) {
    if (window.location.hostname === 'orijitdy.github.io') {
      const encodedPath = relativePath.split('/').map(segment => encodeURIComponent(segment)).join('/');
      return `https://media.githubusercontent.com/media/orijitdy/weddingInvitation/refs/heads/main/${encodedPath}`;
    }
    return relativePath;
  }

  const saveTheDateVideo = document.getElementById('saveTheDateVideo');
  if (saveTheDateVideo) {
    saveTheDateVideo.src = getMediaUrl('Photo Galary/PreWedding/Video/Arijit_Dolan_Save_The_Date.mp4');
    saveTheDateVideo.load();
  }
})();
