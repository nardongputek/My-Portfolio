/* ==========================================================
   John Paulo Moral — Portfolio interactions
   1. Hero: 3D mouse parallax + grid spotlight, photo scroll effects
   2. Featured slider: arrows, dots, autoplay
   3. Project filter: All / Systems / Websites
   4. Project deck: cards stack and shrink as you scroll
   5. Project windows: 3D tilt, glare and "Visit" bubble
   Everything respects "reduce motion" in the visitor's settings.
   ========================================================== */

(function () {
  'use strict';

  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduceMotion = motionQuery.matches;

  function onMotionChange(event) {
    reduceMotion = event.matches;
    scheduleDeck();
    wakeStage();
  }
  if (motionQuery.addEventListener) {
    motionQuery.addEventListener('change', onMotionChange);
  } else if (motionQuery.addListener) {
    motionQuery.addListener(onMotionChange);
  }

  /* ---------- 1. Hero: 3D mouse parallax + grid spotlight ---------- */

  var hero = document.querySelector('[data-hero]');
  if (hero) {
    var heroFrame = 0;

    hero.addEventListener('pointermove', function (event) {
      if (reduceMotion) return;
      var rect = hero.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      cancelAnimationFrame(heroFrame);
      heroFrame = requestAnimationFrame(function () {
        hero.style.setProperty('--mx', ((x / rect.width) * 2 - 1).toFixed(3));
        hero.style.setProperty('--my', ((y / rect.height) * 2 - 1).toFixed(3));
        hero.style.setProperty('--cx', Math.round(x) + 'px');
        hero.style.setProperty('--cy', Math.round(y + 90) + 'px');
      });
    });

    hero.addEventListener('pointerleave', function () {
      cancelAnimationFrame(heroFrame);
      hero.style.setProperty('--mx', '0');
      hero.style.setProperty('--my', '0');
      hero.style.setProperty('--cx', '-999px');
      hero.style.setProperty('--cy', '-999px');
    });
  }

  /* ---------- 1b. Hero photo: scroll effects ---------- */
  // Turns the scroll position into --s (0 to 1) and the scroll speed into --sv
  // (-1 to 1). Both ease towards their target, so the photo glides after the page.
  // The movement itself is in style.css under "Hero photo: scroll effects".

  var stage = document.querySelector('.stage');
  var stageFrame = 0;
  var stageTime = 0;
  var stageStart = 0;
  var stageEnd = 1;
  var stageNow = 0;
  var stageSpeed = 0;
  var lastScroll = window.scrollY;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function measureStage() {
    if (!stage) return;
    var top = 0;
    for (var el = stage; el; el = el.offsetParent) top += el.offsetTop;
    // On phones the photo sits lower down, so wait until it fills the screen.
    stageStart = Math.max(0, top - window.innerHeight * 0.12);
    stageEnd = Math.max(stageStart + 1, top + stage.offsetHeight);
    wakeStage();
  }

  function updateStage(time) {
    stageFrame = 0;
    var dt = stageTime ? clamp(time - stageTime, 1, 50) : 16;
    var scroll = window.scrollY;
    var target = reduceMotion ? 0 : clamp((scroll - stageStart) / (stageEnd - stageStart), 0, 1);
    var speedTarget = reduceMotion ? 0 : clamp((scroll - lastScroll) / dt / 2.5, -1, 1);
    lastScroll = scroll;

    stageNow += (target - stageNow) * (1 - Math.exp(-dt / 110));
    stageSpeed += (speedTarget - stageSpeed) * (1 - Math.exp(-dt / 140));

    var settled = Math.abs(target - stageNow) < 0.0005 && Math.abs(stageSpeed) < 0.002 && !speedTarget;
    if (settled || reduceMotion) {
      stageNow = target;
      stageSpeed = 0;
    }
    stage.style.setProperty('--s', stageNow.toFixed(4));
    stage.style.setProperty('--sv', stageSpeed.toFixed(3));

    stageTime = settled || reduceMotion ? 0 : time;
    if (stageTime) stageFrame = requestAnimationFrame(updateStage);
  }

  function wakeStage() {
    if (stage && !stageFrame) stageFrame = requestAnimationFrame(updateStage);
  }

  window.addEventListener('scroll', wakeStage, { passive: true });
  window.addEventListener('resize', measureStage);
  window.addEventListener('load', measureStage);
  measureStage();

  /* ---------- 2. Featured slider ---------- */

  var slideParts = document.querySelectorAll('[data-slide]');
  var dots = document.querySelectorAll('[data-go]');
  var slideCount = dots.length;
  var currentSlide = 0;

  function showSlide(index) {
    if (!slideCount) return;
    currentSlide = (index + slideCount) % slideCount;

    slideParts.forEach(function (part) {
      part.hidden = Number(part.getAttribute('data-slide')) !== currentSlide;
    });

    dots.forEach(function (dot) {
      var active = Number(dot.getAttribute('data-go')) === currentSlide;
      var bar = dot.firstElementChild;
      dot.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (bar) {
        bar.style.width = active ? '30px' : '8px';
        bar.style.background = active ? '#2A2636' : '#4A4558';
      }
    });
  }

  document.querySelectorAll('[data-nav]').forEach(function (button) {
    button.addEventListener('click', function () {
      var step = button.getAttribute('data-nav') === 'next' ? 1 : -1;
      showSlide(currentSlide + step);
    });
  });

  dots.forEach(function (dot) {
    dot.addEventListener('click', function () {
      showSlide(Number(dot.getAttribute('data-go')));
    });
  });

  // Autoplay: the active dot fills up (CSS animation "pg"); when it ends, go to the next project.
  // Hovering the slider pauses it (see .feat:hover .pg in style.css).
  document.addEventListener('animationend', function (event) {
    var target = event.target;
    if (target.classList && target.classList.contains('pg') && !target.closest('[hidden]')) {
      showSlide(currentSlide + 1);
    }
  });

  /* ---------- 3. Project filter ---------- */

  var filterButtons = document.querySelectorAll('[data-filter]');
  var filterPill = document.querySelector('.pill');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.dcard'));
  var filterOrder = ['all', 'sys', 'web'];

  function applyFilter(key) {
    filterButtons.forEach(function (button) {
      var active = button.getAttribute('data-filter') === key;
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
      button.style.color = active ? 'var(--on-accent)' : '#D4D4D8';
    });

    if (filterPill) {
      // One step is the pill's own width plus the 4px gap, so it fits any screen.
      var step = Math.max(0, filterOrder.indexOf(key));
      filterPill.style.transform = 'translateX(calc(' + step * 100 + '% + ' + step * 4 + 'px))';
    }

    var visible = cards.filter(function (card) {
      return key === 'all' || card.getAttribute('data-cat') === key;
    });

    cards.forEach(function (card) {
      card.hidden = visible.indexOf(card) === -1;
    });

    visible.forEach(function (card, i) {
      card.style.setProperty('--st', (72 + i * 22) + 'px');
      card.style.marginBottom = i === visible.length - 1 ? '0px' : '56px';
      card.style.animationDelay = (i * 0.08) + 's';
    });

    scheduleDeck();
  }

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      applyFilter(button.getAttribute('data-filter'));
    });
  });

  /* ---------- 4. Project deck: stacking cards ---------- */
  // Each card sticks near the top (position: sticky, wide screens only).
  // As the next card slides over it, the card underneath gets a depth value --d,
  // which style.css turns into a small scale-down, tilt and dark shade.

  var deckFrame = 0;

  function updateDeck() {
    deckFrame = 0;
    var visible = cards.filter(function (card) { return !card.hidden; });
    if (!visible.length) return;

    var rects = visible.map(function (card) { return card.getBoundingClientRect(); });
    var landed = [0];
    for (var j = 1; j < visible.length; j++) {
      var gap = rects[j].top - rects[j - 1].top - 22;
      var amount = 1 - gap / Math.max(1, rects[j - 1].height);
      landed.push(Math.max(0, Math.min(1, amount)));
    }

    visible.forEach(function (card, k) {
      var depth = 0;
      for (var n = k + 1; n < visible.length; n++) depth += landed[n];
      card.style.setProperty('--d', reduceMotion ? '0' : depth.toFixed(3));
    });
  }

  function scheduleDeck() {
    if (!deckFrame) deckFrame = requestAnimationFrame(updateDeck);
  }

  window.addEventListener('scroll', scheduleDeck, { passive: true });
  window.addEventListener('resize', scheduleDeck);
  scheduleDeck();

  /* ---------- 5. Project windows: tilt, glare and bubble ---------- */

  document.querySelectorAll('.tilt').forEach(function (windowLink) {
    var tiltFrame = 0;

    windowLink.addEventListener('pointermove', function (event) {
      var parentRect = windowLink.parentElement.getBoundingClientRect();
      var x = event.clientX - parentRect.left - windowLink.offsetLeft;
      var y = event.clientY - parentRect.top - windowLink.offsetTop;
      var width = windowLink.offsetWidth || 1;
      var height = windowLink.offsetHeight || 1;

      cancelAnimationFrame(tiltFrame);
      tiltFrame = requestAnimationFrame(function () {
        windowLink.style.setProperty('--bx', Math.round(x) + 'px');
        windowLink.style.setProperty('--by', Math.round(y) + 'px');
        windowLink.style.setProperty('--gx', Math.round(x) + 'px');
        windowLink.style.setProperty('--gy', Math.round(y - 32) + 'px');
        if (reduceMotion) return;
        windowLink.style.setProperty('--tx', ((x / width) * 2 - 1).toFixed(3));
        windowLink.style.setProperty('--ty', ((y / height) * 2 - 1).toFixed(3));
      });
    });

    windowLink.addEventListener('pointerleave', function () {
      cancelAnimationFrame(tiltFrame);
      windowLink.style.setProperty('--tx', '0');
      windowLink.style.setProperty('--ty', '0');
    });
  });
})();
