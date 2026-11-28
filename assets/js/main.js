/* A1 Fitness — own code. Motion values from the reference spec, section 7.
   GSAP 3.12.3 + ScrollTrigger + Flip + CustomEase, Lenis 1.1.18, SplitType — all vendored locally. */
(function () {
  'use strict';
  window.__a1LoaderDone = true;

  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DESKTOP = window.matchMedia('(min-width: 992px)');

  gsap.registerPlugin(ScrollTrigger, Flip, CustomEase);

  /* ---------- Lenis smooth scroll (spec §3) ---------- */
  var lenis = null;
  if (!REDUCED && typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.3,
      easing: function (t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); },
      wheelMultiplier: 1.2,
      smoothTouch: false,
      touchMultiplier: 2
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function scrollToTarget(target) {
    if (lenis) { lenis.scrollTo(target, { offset: 0 }); }
    else { target.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' }); }
  }

  /* ---------- Page transition grid (13 x 9, spec §3) ---------- */
  var grid = document.getElementById('transitionGrid');
  var gridItems = [];
  if (grid) {
    for (var g = 0; g < 117; g++) {
      var cell = document.createElement('div');
      cell.className = 'transition-grid-item';
      grid.appendChild(cell);
      gridItems.push(cell);
    }
    /* On load: grid wipes out. */
    grid.style.display = 'grid';
    gsap.set(gridItems, { opacity: 1 });
    gsap.to(gridItems, {
      opacity: 0, duration: 0.0005,
      stagger: { amount: 0.5, grid: 'auto', from: [0.5, 1] },
      onComplete: function () { grid.style.display = 'none'; }
    });
  }
  function playTransitionThen(url) {
    if (!grid || REDUCED) { window.location.href = url; return; }
    grid.style.display = 'grid';
    gsap.set(gridItems, { opacity: 0 });
    gsap.to(gridItems, {
      opacity: 1, duration: 0.0005,
      stagger: { amount: 0.5, grid: 'auto', from: [0.5, 1] },
      onComplete: function () { window.location.href = url; }
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (a.hasAttribute('data-unbuilt')) { e.preventDefault(); return; }
    if (href === '#') { e.preventDefault(); return; }
    if (href.charAt(0) === '#') {
      var target = document.querySelector(href);
      if (target) { e.preventDefault(); closeMenu(); scrollToTarget(target); }
      return;
    }
    /* Internal page link (same host, no #, not _blank): transition, then navigate. */
    if (a.target !== '_blank' && !/^https?:\/\//i.test(href) && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
      e.preventDefault();
      playTransitionThen(href);
    }
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { window.location.reload(); } });

  /* ---------- Text randomize (spec §7) ---------- */
  var LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function randomLetter() { return LETTERS[Math.floor(Math.random() * LETTERS.length)]; }

  function scrambleOnce(el) {
    var original = el.getAttribute('data-original-text') || el.textContent;
    el.setAttribute('data-original-text', original);
    var origChars = original.split('');
    /* Map each non-space char span to its position in the original string. */
    var positions = [];
    origChars.forEach(function (c, j) { if (c !== ' ') positions.push(j); });
    el.innerHTML = origChars.map(function (c) {
      return c === ' ' ? ' ' : '<span class="rz-char">' + randomLetter() + '</span>';
    }).join('');
    var spans = Array.prototype.slice.call(el.querySelectorAll('.rz-char'));
    var total = spans.length;
    var settled = 0;
    var iv = setInterval(function () {
      spans.forEach(function (span, i) {
        if (i < settled) return;
        span.textContent = randomLetter();
      });
    }, 100);
    spans.forEach(function (span, i) {
      var settleAt = (total - 1 - i) * 60; /* settle right -> left */
      setTimeout(function () {
        span.textContent = origChars[positions[i]];
        settled++;
      }, settleAt + 100);
    });
    setTimeout(function () {
      clearInterval(iv);
      el.textContent = original; /* reset after 1000ms */
    }, total * 60 + 1000);
  }

  function scrambleLoop(el) {
    var original = el.textContent;
    var running = true;
    function cycle() {
      if (!running) return;
      var chars = original.split('');
      el.innerHTML = chars.map(function (c) {
        return c === ' ' ? ' ' : '<span class="rz-char">' + randomLetter() + '</span>';
      }).join('');
      setTimeout(function () { el.textContent = original; }, 750);
      setTimeout(cycle, 2750); /* scramble 750ms, reset, restart after 2000ms */
    }
    cycle();
    return function stop() { running = false; el.textContent = original; };
  }

  var loopStoppers = [];
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (el.getAttribute('data-randomize') === 'loop') {
          if (!el._rzLoop) { el._rzLoop = scrambleLoop(el); loopStoppers.push(el._rzLoop); }
        } else {
          if (!el._rzDone) { el._rzDone = true; scrambleOnce(el); }
          io.unobserve(el);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('[data-randomize]').forEach(function (el) { io.observe(el); });
  }

  /* ---------- Loader (spec §3) ---------- */
  var loader = document.getElementById('loader');
  var loaderNumber = document.getElementById('loaderNumber');
  var heroImages = Array.prototype.slice.call(document.querySelectorAll('.hero-bg-image'));
  var heroTitles = Array.prototype.slice.call(document.querySelectorAll('.hero-title'));

  /* Loader ease: spec bezier is truncated ("M0,0,C0,0,0.13,0.34,0.238,0.442,…1,1");
     completed with a matching expo-style curve — FLAGGED in report. */
  var loaderEase = 'power2.out';
  try {
    CustomEase.create('loaderEase', 'M0,0 C0.13,0.34 0.238,0.442 0.36,0.55 0.5,0.68 0.7,0.85 1,1');
    loaderEase = 'loaderEase';
  } catch (err) { /* fall back to power2.out */ }

  function heroIntro() {
    var active = document.querySelector('.hero-bg-image.is-active') || heroImages[0];
    if (REDUCED || !active) return;
    gsap.fromTo(active,
      { scale: 2.2, filter: 'blur(15px)' },
      { scale: 1.1, filter: 'blur(0px)', duration: 0.65, delay: 0.9, ease: 'power4.out' });
  }

  function finishLoader() {
    if (!loader) { heroIntro(); return; }
    if (REDUCED) {
      loader.style.display = 'none';
      heroIntro();
      return;
    }
    gsap.to(loader, {
      yPercent: -100, duration: 0.9, ease: 'power4.inOut',
      onComplete: function () { loader.style.display = 'none'; }
    });
    heroIntro();
  }

  if (loader) {
    requestAnimationFrame(function () { loader.classList.remove('reversed'); });
    var visited = null;
    try { visited = sessionStorage.getItem('visited'); } catch (err) { /* storage unavailable */ }
    var counter = { val: visited ? 75 : 0 };
    var counterDuration = visited ? 1 : 2.5;
    if (REDUCED) { counter.val = 99; counterDuration = 0; }
    if (loaderNumber) loaderNumber.textContent = String(Math.round(counter.val));
    gsap.to(counter, {
      val: 99, duration: counterDuration, ease: loaderEase,
      onUpdate: function () { if (loaderNumber) loaderNumber.textContent = String(Math.round(counter.val)); },
      onComplete: function () {
        try { sessionStorage.setItem('visited', '1'); } catch (err) { /* storage unavailable */ }
        finishLoader();
      }
    });
  }

  /* ---------- Hero rotation (spec §4.1 / §7) ---------- */
  var heroSplit = [];
  if (typeof SplitType !== 'undefined') {
    heroTitles.forEach(function (title) {
      heroSplit.push(new SplitType(title, { types: 'chars' }));
    });
  }
  function heroChars(i) {
    var t = heroTitles[i];
    return t ? t.querySelectorAll('.char') : [];
  }
  function scrambleWord(titleEl) {
    var chars = titleEl.querySelectorAll('.char');
    var originals = [];
    chars.forEach(function (c, i) {
      originals[i] = c.textContent;
      c.textContent = randomLetter();
      setTimeout(function () { c.textContent = originals[i]; }, Math.round((i / Math.max(chars.length, 1)) * 400));
    });
  }
  function setHeroImage(i) {
    heroImages.forEach(function (img, k) {
      var on = k === i;
      img.classList.toggle('is-active', on);
      gsap.to(img, { autoAlpha: on ? 1 : 0, duration: 0.5, overwrite: 'auto' });
    });
  }
  /* Only one hero word is ever visible. The old code relied on the chars'
     yPercent ±100 alone to hide inactive words, but the titles were
     full-hero-height boxes, so a char shifted by one line-height stayed
     inside the box and every word showed at once. The CSS now gates each
     title with visibility (see main.css); the class flips in the same call
     that starts a word's rise, after the previous word has fallen. */
  function setActiveTitle(i) {
    heroTitles.forEach(function (t, k) { t.classList.toggle('is-active', k === i); });
  }
  heroTitles.forEach(function (title, i) {
    var chars = heroChars(i);
    gsap.set(chars, { yPercent: i === 0 ? 0 : 100 });
  });
  if (!REDUCED && heroTitles.length > 1) {
    var heroTl = gsap.timeline({ repeat: -1 });
    for (var w = 1; w < heroTitles.length; w++) {
      (function (idx) {
        heroTl.call(function () {
          setActiveTitle(idx);
          setHeroImage(idx);
          scrambleWord(heroTitles[idx]);
        });
        heroTl.to(heroChars(idx), {
          yPercent: 0, duration: 0.4, stagger: { amount: 0.4 }, ease: 'power3.out'
        });
        heroTl.to({}, { duration: 1 }); /* hold 1s */
        heroTl.to(heroChars(idx), {
          yPercent: -100, duration: 0.4, stagger: { amount: 0.4 }, ease: 'power3.in'
        });
      })(w);
    }
    /* Loop back to word 0 (A1) — chars reset to 100 on the next cycle's "in" tween. */
    (function () {
      var idx = 0;
      heroTl.call(function () {
        setActiveTitle(idx);
        setHeroImage(idx);
        scrambleWord(heroTitles[idx]);
      });
      heroTl.to(heroChars(idx), {
        yPercent: 0, duration: 0.4, stagger: { amount: 0.4 }, ease: 'power3.out'
      });
      heroTl.to({}, { duration: 1 });
      heroTl.to(heroChars(idx), {
        yPercent: -100, duration: 0.4, stagger: { amount: 0.4 }, ease: 'power3.in'
      });
    })();
  }

  /* ---------- Hero scroll-out (spec §7) ---------- */
  var heroBgWrapper = document.getElementById('heroBgWrapper');
  if (!REDUCED && heroBgWrapper) {
    gsap.to(heroBgWrapper, {
      borderRadius: 24, left: '1rem', right: '1rem', top: '-4rem', ease: 'power1.out',
      scrollTrigger: { trigger: '#hero', start: 'bottom bottom', end: 'bottom 40%', scrub: true }
    });
    gsap.fromTo(heroImages,
      { scale: 1.1 },
      {
        scale: 1, ease: 'none',
        scrollTrigger: { trigger: '#hero', start: 'bottom bottom', end: 'bottom 40%', scrub: true }
      });
  }

  /* ---------- Manifesto (spec §4.2 / §7) ---------- */
  var aboutTop = document.getElementById('aboutTitleTop');
  var aboutMiddle = document.getElementById('aboutTitleMiddle');
  var aboutBottom = document.getElementById('aboutTitleBottom');
  if (typeof SplitType !== 'undefined') {
    if (aboutTop) new SplitType(aboutTop, { types: 'chars' });
    if (aboutMiddle) new SplitType(aboutMiddle, { types: 'chars' });
    if (aboutBottom) new SplitType(aboutBottom, { types: 'chars' });
  }
  /* Stepped letters: BUILDS. steps down, REAL STRENGTH. rises. */
  if (aboutMiddle) {
    aboutMiddle.querySelectorAll('.char').forEach(function (c, i) {
      gsap.set(c, { y: i * 10 });
    });
  }
  if (aboutBottom) {
    var bc = aboutBottom.querySelectorAll('.char');
    bc.forEach(function (c, i) {
      gsap.set(c, { y: -i * 8 });
    });
  }
  if (!REDUCED && aboutTop) {
    gsap.from(aboutTop.querySelectorAll('.char'), {
      y: 700, duration: 1, ease: 'power2.inOut', stagger: 0.04, delay: 0.8,
      scrollTrigger: { trigger: aboutTop, start: 'top 90%', once: true }
    });
  }
  /* Image rows: curtain reveal + image scale from 2.5, scrub. */
  document.querySelectorAll('.about-image-row').forEach(function (row) {
    var img = row.querySelector('img');
    var curtain = row.querySelector('.curtain');
    if (REDUCED || !img) return;
    var tl = gsap.timeline({
      scrollTrigger: { trigger: row, start: 'top bottom', end: 'top 25%', scrub: true }
    });
    if (curtain) tl.fromTo(curtain, { scaleY: 1 }, { scaleY: 0, ease: 'none' }, 0);
    tl.fromTo(img, { scale: 2.5 }, { scale: 1, ease: 'none' }, 0);
  });

  /* ---------- Info rows scroll-in, >=992px (spec §7) ---------- */
  if (window.matchMedia) {
    var mm = gsap.matchMedia();
    mm.add('(min-width: 992px)', function () {
      if (REDUCED) return;
      gsap.from('.info-top-wrapper', {
        y: '35%', duration: 1, ease: 'power2.out',
        scrollTrigger: { trigger: '.info-top-wrapper', start: 'top bottom', once: true }
      });
      gsap.from('.info-bottom-wrapper', {
        y: '50%', duration: 0.5, ease: 'power3.out',
        scrollTrigger: { trigger: '.info-bottom-wrapper', start: 'top bottom', once: true }
      });
    });
  }

  /* ---------- NOW OPEN expand / collapse (spec §7) ---------- */
  var nowOpenCard = document.getElementById('nowOpenCard');
  var scheduleList = document.getElementById('scheduleList');
  var scheduleOpen = false;
  if (nowOpenCard && scheduleList) {
    gsap.set(scheduleList, { autoAlpha: 0, height: 0 });
    var scheduleItems = scheduleList.querySelectorAll('.schedule-item');
    function toggleSchedule() {
      scheduleOpen = !scheduleOpen;
      nowOpenCard.classList.toggle('is-open', scheduleOpen);
      nowOpenCard.setAttribute('aria-expanded', String(scheduleOpen));
      scheduleList.setAttribute('aria-hidden', String(!scheduleOpen));
      if (scheduleOpen) {
        gsap.to(scheduleList, {
          autoAlpha: 1, height: 'auto', duration: 1, ease: 'power3.out',
          onComplete: function () { ScrollTrigger.refresh(); }
        });
        gsap.fromTo(scheduleItems,
          { opacity: 0, filter: 'blur(5px)' },
          { opacity: 1, filter: 'blur(0px)', duration: 0.75, stagger: 0.2, delay: 0.4, ease: 'power3.inOut' });
      } else {
        gsap.to(scheduleItems, { opacity: 0, duration: 0.3, stagger: 0.05 });
        gsap.to(scheduleList, {
          autoAlpha: 0, height: 0, duration: 0.75, delay: 0.15, ease: 'power3.out',
          onComplete: function () { ScrollTrigger.refresh(); }
        });
      }
    }
    nowOpenCard.addEventListener('click', toggleSchedule);
    nowOpenCard.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleSchedule(); }
    });
  }

  /* ---------- Footer scrub, >=992px, init +1s (spec §7) ---------- */
  var footerSection = document.getElementById('footerSection');
  if (!REDUCED && footerSection && DESKTOP.matches) {
    gsap.delayedCall(1, function () {
      gsap.fromTo(footerSection,
        { borderRadius: 0, scale: 1, yPercent: 0 },
        {
          borderRadius: 24, scale: 0.95, yPercent: -3, ease: 'power4.out', duration: 0.5,
          scrollTrigger: { trigger: footerSection, start: 'top 80%', scrub: true }
        });
    });
  }

  /* ---------- Nav pill: FLIP on scroll (spec §3) ---------- */
  var navPill = document.getElementById('navPill');
  var navPosCenter = document.getElementById('navPosCenter');
  var navPosLeft = document.getElementById('navPosLeft');
  var navInLeft = false;
  function flipNavToLeft(toLeft) {
    if (!navPill || toLeft === navInLeft || REDUCED) return;
    navInLeft = toLeft;
    var state = Flip.getState(navPill);
    (toLeft ? navPosLeft : navPosCenter).appendChild(navPill);
    Flip.from(state, { duration: 0.4, ease: 'power2.out' });
  }
  if (navPill) {
    ScrollTrigger.create({
      trigger: '#hero', start: 'bottom center',
      onLeave: function () { flipNavToLeft(true); },
      onEnterBack: function () { flipNavToLeft(false); }
    });
    ScrollTrigger.create({
      trigger: '.section_info', start: 'top bottom',
      onEnter: function () { flipNavToLeft(false); },
      onLeaveBack: function () { flipNavToLeft(true); }
    });
  }

  /* ---------- Mobile menu (FLIP 0.6s, spec §3) ---------- */
  var navBurger = document.getElementById('navBurger');
  var menuWrap = document.getElementById('menuWrap');
  var menuNavSlot = document.getElementById('menuNavSlot');
  var menuOpen = false;
  function openMenu() {
    if (menuOpen || !menuWrap) return;
    menuOpen = true;
    document.body.classList.add('menu-open');
    if (navBurger) navBurger.setAttribute('aria-expanded', 'true');
    menuWrap.setAttribute('aria-hidden', 'false');
    var state = navPill ? Flip.getState(navPill) : null;
    if (navPill && menuNavSlot) menuNavSlot.appendChild(navPill);
    if (state && !REDUCED) Flip.from(state, { duration: 0.6, ease: 'power2.out' });
    gsap.set(menuWrap, { visibility: 'visible' });
    gsap.fromTo(menuWrap, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    gsap.fromTo(menuWrap.querySelectorAll('.menu-links a, .menu-foot'), {
      opacity: 0, yPercent: 50
    }, {
      opacity: 1, yPercent: 0, duration: 0.2, stagger: { amount: 0.2 }
    });
  }
  function closeMenu() {
    if (!menuOpen || !menuWrap) return;
    menuOpen = false;
    document.body.classList.remove('menu-open');
    if (navBurger) navBurger.setAttribute('aria-expanded', 'false');
    menuWrap.setAttribute('aria-hidden', 'true');
    var state = navPill ? Flip.getState(navPill) : null;
    if (navPill && navPosCenter) navPosCenter.appendChild(navPill);
    if (state && !REDUCED) Flip.from(state, { duration: 0.6, ease: 'power2.out' });
    gsap.to(menuWrap, {
      opacity: 0, duration: 0.25,
      onComplete: function () { gsap.set(menuWrap, { visibility: 'hidden' }); }
    });
  }
  if (navBurger) {
    navBurger.addEventListener('click', function (e) {
      e.stopPropagation();
      if (menuOpen) { closeMenu(); } else { openMenu(); }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen) closeMenu();
  });
  if (menuWrap) {
    menuWrap.addEventListener('click', function (e) {
      if (e.target === menuWrap) closeMenu();
    });
    menuWrap.querySelectorAll('.menu-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        if (!a.hasAttribute('data-unbuilt')) closeMenu();
      });
    });
  }

  /* ---------- Cookie banner (English) ---------- */
  var cookieBanner = document.getElementById('cookieBanner');
  function cookieChoice() {
    try { return localStorage.getItem('a1-cookie-choice'); } catch (err) { return 'unavailable'; }
  }
  function setCookieChoice(v) {
    try { localStorage.setItem('a1-cookie-choice', v); } catch (err) { /* ignore */ }
    if (cookieBanner) cookieBanner.classList.remove('is-show');
  }
  if (cookieBanner && !cookieChoice()) {
    setTimeout(function () { cookieBanner.classList.add('is-show'); }, 1500);
    var acc = document.getElementById('cookieAccept');
    var dec = document.getElementById('cookieDecline');
    var cls = document.getElementById('cookieClose');
    var tog = document.getElementById('cookiePrefsToggle');
    var prefs = document.getElementById('cookiePrefs');
    if (acc) acc.addEventListener('click', function () { setCookieChoice('accepted'); });
    if (dec) dec.addEventListener('click', function () { setCookieChoice('declined'); });
    if (cls) cls.addEventListener('click', function () { setCookieChoice('dismissed'); });
    if (tog && prefs) tog.addEventListener('click', function () { prefs.classList.toggle('is-show'); });
  }

  /* ---------- Join form (client-side only) ---------- */
  var joinForm = document.getElementById('joinForm');
  if (joinForm) {
    var formSuccess = document.getElementById('formSuccess');
    var formError = document.getElementById('formError');
    joinForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstName = joinForm.querySelector('[name="firstName"]').value.trim();
      var lastName = joinForm.querySelector('[name="lastName"]').value.trim();
      var email = joinForm.querySelector('[name="email"]').value.trim();
      var phone = joinForm.querySelector('[name="phone"]').value.trim();
      var privacy = joinForm.querySelector('[name="privacy"]').checked;
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!firstName || !lastName || !emailOk || !phone || !privacy) {
        if (formError) formError.classList.add('is-show');
        if (formSuccess) formSuccess.classList.remove('is-show');
        return;
      }
      if (formError) formError.classList.remove('is-show');
      if (formSuccess) formSuccess.classList.add('is-show');
      Array.prototype.forEach.call(joinForm.querySelectorAll('input, button'), function (el) {
        el.disabled = true;
      });
      joinForm.querySelector('.button').style.opacity = '0.5';
    });
  }

  /* ---------- Refresh triggers after images load ---------- */
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
