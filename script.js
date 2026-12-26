(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  /* ---------- Header state ---------- */
  const header = $('#site-header');
  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuToggle = $('.menu-toggle');
  const mobileMenu = $('#mobile-menu');
  let menuOpen = false;
  let lastFocused = null;

  const menuFocusables = () => {
    if (!mobileMenu) return [];
    return [menuToggle, ...$$('a[href], button:not([disabled])', mobileMenu)].filter(Boolean);
  };

  const openMenu = () => {
    if (!menuToggle || !mobileMenu || menuOpen) return;
    menuOpen = true;
    lastFocused = document.activeElement;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'Close menu');
    mobileMenu.setAttribute('aria-hidden', 'false');
    mobileMenu.inert = false;
    mobileMenu.classList.add('is-open');
    document.body.classList.add('no-scroll');
    const firstLink = $('a[href]', mobileMenu);
    if (firstLink) window.setTimeout(() => firstLink.focus(), 120);
  };

  const closeMenu = (returnFocus = false) => {
    if (!menuToggle || !mobileMenu || !menuOpen) return;
    menuOpen = false;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileMenu.setAttribute('aria-hidden', 'true');
    mobileMenu.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    mobileMenu.inert = true;
    if (returnFocus) {
      if (lastFocused && lastFocused.focus) lastFocused.focus();
      else menuToggle.focus();
    }
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      if (menuOpen) closeMenu(true);
      else openMenu();
    });

    mobileMenu.addEventListener('click', (event) => {
      if (event.target.closest('a[href]')) closeMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (!menuOpen) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu(true);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusables = menuFocusables();
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 1020 && menuOpen) closeMenu(false);
    });
  }

  /* ---------- Interactive localization preview ---------- */
  const localeData = {
    es: {
      name: 'Spanish',
      greeting: 'Hola.',
      copy: 'Hecho a tu medida.',
      note: 'Warm, effortless, and just informal enough.',
      meta: 'es-MX · 94 words',
      lang: 'es',
      dir: 'ltr'
    },
    ja: {
      name: 'Japanese',
      greeting: 'こんにちは。',
      copy: 'あなたの世界に、ぴったりと。',
      note: 'Considered and quietly confident. No hard sell.',
      meta: 'ja-JP · 82 words',
      lang: 'ja',
      dir: 'ltr'
    },
    ar: {
      name: 'Arabic',
      greeting: 'مرحبًا.',
      copy: 'مصمّمٌ لِعالمك.',
      note: 'Clear and assured, with a natural RTL flow.',
      meta: 'ar-SA · 88 words',
      lang: 'ar',
      dir: 'rtl'
    },
    fr: {
      name: 'French',
      greeting: 'Bonjour.',
      copy: 'Pensé pour votre monde.',
      note: 'Refined and direct—with the right vouvoiement.',
      meta: 'fr-FR · 91 words',
      lang: 'fr',
      dir: 'ltr'
    }
  };

  const localeStage = $('.hero-stage');
  const localeTabs = $$('.locale-tab');
  const localePanel = $('#locale-panel');
  const localizedContent = $('.localized-content');
  const localeGreeting = $('#locale-greeting');
  const localeCopy = $('#locale-copy');
  const localeNote = $('#locale-note');
  const localeMeta = $('#locale-meta');
  const localePreview = $('.translation-preview');
  const localeKeys = Object.keys(localeData);
  let activeLocale = 'es';
  let localeTimer = null;
  let localePickedByUser = false;

  const renderLocale = (key, animate = true) => {
    const data = localeData[key];
    if (!data) return;
    activeLocale = key;

    localeTabs.forEach((tab) => {
      const isActive = tab.dataset.locale === key;
      tab.setAttribute('aria-selected', String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
    });

    if (localeGreeting) localeGreeting.textContent = data.greeting;
    if (localeCopy) localeCopy.textContent = data.copy;
    if (localeNote) localeNote.textContent = data.note;
    if (localeMeta) localeMeta.textContent = data.meta;

    if (localizedContent) {
      localizedContent.setAttribute('lang', data.lang);
      localizedContent.setAttribute('dir', data.dir);
    }

    if (localePanel) {
      localePanel.setAttribute('lang', data.lang);
      localePanel.setAttribute('dir', data.dir);
      localePanel.setAttribute('aria-labelledby', `locale-tab-${key}`);
    }

    if (animate && localePreview) {
      localePreview.classList.remove('is-swapping');
      void localePreview.offsetWidth;
      localePreview.classList.add('is-swapping');
    }
  };

  const stopLocaleRotation = () => {
    if (localeTimer) {
      window.clearInterval(localeTimer);
      localeTimer = null;
    }
  };

  const startLocaleRotation = () => {
    stopLocaleRotation();
    if (localePickedByUser || reduceMotion.matches || document.hidden) return;
    localeTimer = window.setInterval(() => {
      const nextIndex = (localeKeys.indexOf(activeLocale) + 1) % localeKeys.length;
      renderLocale(localeKeys[nextIndex]);
    }, 4500);
  };

  if (localeTabs.length) {
    localeTabs.forEach((tab) => {
      const data = localeData[tab.dataset.locale];
      if (data) tab.setAttribute('aria-label', `${tab.textContent.trim()} — ${data.name}`);
    });

    localeTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        localePickedByUser = true;
        stopLocaleRotation();
        renderLocale(tab.dataset.locale);
      });

      tab.addEventListener('keydown', (event) => {
        const supported = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
        if (!supported.includes(event.key)) return;
        event.preventDefault();

        let nextIndex = index;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIndex = (index + 1) % localeTabs.length;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIndex = (index - 1 + localeTabs.length) % localeTabs.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = localeTabs.length - 1;

        localePickedByUser = true;
        stopLocaleRotation();
        localeTabs[nextIndex].focus();
        renderLocale(localeTabs[nextIndex].dataset.locale);
      });
    });

    if (localeStage) {
      localeStage.addEventListener('pointerenter', stopLocaleRotation);
      localeStage.addEventListener('pointerleave', startLocaleRotation);
      localeStage.addEventListener('focusin', stopLocaleRotation);
      localeStage.addEventListener('focusout', (event) => {
        if (!localeStage.contains(event.relatedTarget)) startLocaleRotation();
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLocaleRotation();
      else startLocaleRotation();
    });

    renderLocale('es', false);
    startLocaleRotation();
  }

  /* ---------- Gentle scroll reveals ---------- */
  const revealItems = $$('[data-reveal]');
  if (revealItems.length) {
    if ('IntersectionObserver' in window && !reduceMotion.matches) {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -7% 0px' });

      revealItems.forEach((item) => revealObserver.observe(item));
    } else {
      revealItems.forEach((item) => item.classList.add('is-visible'));
    }
  }

  /* ---------- Testimonial carousel ---------- */
  const carousel = $('.quote-carousel');
  const slides = $$('.quote-slide');
  const dots = $$('.quote-dot');
  const quoteCount = $('.quote-count');
  let quoteIndex = 0;

  const showQuote = (nextIndex) => {
    if (!slides.length) return;
    const normalized = (nextIndex + slides.length) % slides.length;
    slides[quoteIndex].classList.remove('is-active');
    slides[quoteIndex].setAttribute('aria-hidden', 'true');
    quoteIndex = normalized;
    slides[quoteIndex].setAttribute('aria-hidden', 'false');
    slides[quoteIndex].classList.remove('is-active');
    void slides[quoteIndex].offsetWidth;
    slides[quoteIndex].classList.add('is-active');

    dots.forEach((dot, index) => {
      dot.setAttribute('aria-current', String(index === quoteIndex));
    });

    if (quoteCount) {
      quoteCount.textContent = `${String(quoteIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    }
  };

  if (slides.length) {
    const prevQuote = $('.quote-prev');
    const nextQuote = $('.quote-next');
    if (nextQuote) nextQuote.addEventListener('click', () => showQuote(quoteIndex + 1));
    if (prevQuote) prevQuote.addEventListener('click', () => showQuote(quoteIndex - 1));
    dots.forEach((dot, index) => dot.addEventListener('click', () => showQuote(index)));

    if (carousel) {
      carousel.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          showQuote(quoteIndex + 1);
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          showQuote(quoteIndex - 1);
        }
      });
    }
  }

  /* ---------- FAQ accordion ---------- */
  const faqItems = $$('.faq-item');
  const setFaqState = (item, open) => {
    const button = $('.faq-question', item);
    const answer = $('.faq-answer', item);
    if (!button || !answer) return;
    item.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
    answer.setAttribute('aria-hidden', String(!open));
  };

  faqItems.forEach((item) => {
    const button = $('.faq-question', item);
    if (!button) return;
    button.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      faqItems.forEach((otherItem) => setFaqState(otherItem, false));
      if (willOpen) setFaqState(item, true);
    });
  });

  /* ---------- Project form ---------- */
  const form = $('#project-form');
  const formSuccess = $('#form-success');
  const formReset = $('#success-reset');
  let formTimer = null;

  if (form && formSuccess) {
    const submitButton = $('button[type="submit"]', form);
    const submitLabel = $('.submit-label', form);

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.setAttribute('aria-busy', 'true');
      }
      if (submitLabel) submitLabel.textContent = 'Sending brief…';

      formTimer = window.setTimeout(() => {
        form.hidden = true;
        formSuccess.hidden = false;
        formSuccess.focus({ preventScroll: true });
      }, 650);
    });

    if (formReset) {
      formReset.addEventListener('click', () => {
        if (formTimer) window.clearTimeout(formTimer);
        form.reset();
        formSuccess.hidden = true;
        form.hidden = false;
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.removeAttribute('aria-busy');
        }
        if (submitLabel) submitLabel.textContent = 'Send project brief';
        const firstName = $('#project-name');
        if (firstName) firstName.focus();
      });
    }
  }

  /* ---------- Footer year ---------- */
  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
