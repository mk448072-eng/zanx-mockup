/* Selected pieces — its own slider, on purpose. It is scoped to #pieces-rail
   and touches nothing else: the workshop strip keeps its own code untouched. */
(function () {
  var rail = document.getElementById('pieces-rail');
  if (!rail) { return; }
  var prev = document.querySelector('[data-pieces-prev]');
  var next = document.querySelector('[data-pieces-next]');
  var rtl = getComputedStyle(rail).direction === 'rtl';

  var SPEED = 50;            /* px per second */
  var RESUME_AFTER = 3000;   /* ms of quiet before it starts again */
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function stepSize() {
    var card = rail.firstElementChild;
    if (!card) { return 300; }
    var gap = parseFloat(getComputedStyle(rail).columnGap || '0') || 0;
    return card.getBoundingClientRect().width + gap;
  }
  function sync() {
    var max = rail.scrollWidth - rail.clientWidth;
    var pos = Math.abs(rail.scrollLeft);
    if (prev) { prev.disabled = pos <= 2; }
    if (next) { next.disabled = pos >= max - 2; }
  }
  function go(dir) {
    /* the row may be drifting on its own: stop it first, or its next frame
       would overwrite the scroll the arrow just asked for */
    pauseByUser();
    resumeSoon();
    rail.scrollBy({ left: stepSize() * 2 * dir * (rtl ? -1 : 1), behavior: 'smooth' });
  }
  if (prev) { prev.addEventListener('click', function () { go(-1); }); }
  if (next) { next.addEventListener('click', function () { go(1); }); }
  rail.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();

  /* Slow drift, the same walking pace as the workshop strip. It stops the
     moment the visitor touches, drags, hovers or focuses it, starts again
     after a quiet spell, stops when the section is off screen or the tab is
     hidden, and never runs at all for someone who asked for reduced motion.
     One hidden copy of the row makes the wrap seamless. */
  if (reduce && reduce.matches) { return; }
  if (rail.scrollWidth <= rail.clientWidth + 4) { return; }

  var cards = Array.prototype.slice.call(rail.children);
  if (!cards.length) { return; }

  for (var i = 0; i < cards.length; i++) {
    var copy = cards[i].cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.setAttribute('tabindex', '-1');
    copy.removeAttribute('data-reveal');
    copy.classList.add('is-in');
    copy.removeAttribute('style');
    rail.appendChild(copy);
  }

  /* which way scrollLeft grows as the row advances. In right-to-left rows
     chrome and firefox count down from zero and safari counts up, so ask the
     engine instead of assuming. The probe leaves nothing behind. */
  var startPos = rail.scrollLeft;
  var sign = 1;
  if (getComputedStyle(rail).direction === 'rtl') {
    rail.style.scrollBehavior = 'auto';
    rail.style.scrollSnapType = 'none';
    rail.scrollLeft = 1;
    var canUp = rail.scrollLeft > 0;
    rail.scrollLeft = -1;
    var canDown = rail.scrollLeft < 0;
    rail.scrollLeft = startPos;
    rail.style.scrollBehavior = '';
    rail.style.scrollSnapType = '';
    sign = canDown ? -1 : (canUp ? 1 : 1);
  }

  var setWidth = 0;
  function measure() {
    var first = rail.children[0];
    var second = rail.children[cards.length];
    if (!first || !second) { return; }
    setWidth = Math.abs(second.getBoundingClientRect().left - first.getBoundingClientRect().left);
  }
  measure();

  var running = false;
  var raf = 0;
  var last = 0;
  var inView = false;
  var idle = 0;
  var touched = false;
  var pos = 0;

  function frame(now) {
    if (!running) { return; }
    var dt = Math.min(64, now - last) / 1000;
    last = now;
    pos += sign * SPEED * dt;
    if (setWidth > 0 && Math.abs(pos) >= setWidth) { pos -= sign * setWidth; }
    var whole = pos < 0 ? Math.ceil(pos) : Math.floor(pos);
    rail.scrollLeft = whole;
    rail.style.transform = 'translate3d(' + (-(pos - whole)).toFixed(3) + 'px,0,0)';
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (running || !inView || document.hidden) { return; }
    if (reduce && reduce.matches) { return; }
    if (!setWidth) { measure(); }
    rail.style.scrollSnapType = 'none';
    rail.style.scrollBehavior = 'auto';
    pos = rail.scrollLeft;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function restoreStyles() {
    rail.style.scrollSnapType = '';
    rail.style.scrollBehavior = '';
  }

  function stop() {
    if (!running) { return; }
    running = false;
    cancelAnimationFrame(raf);
    rail.scrollLeft = Math.round(pos);
    rail.style.transform = '';
    if (!inView || document.hidden) { restoreStyles(); }
  }

  function pause() { clearTimeout(idle); stop(); }
  function pauseByUser() { touched = true; pause(); }
  function resumeSoon() { clearTimeout(idle); idle = setTimeout(start, RESUME_AFTER); }

  rail.addEventListener('pointerenter', pauseByUser);
  rail.addEventListener('pointerleave', resumeSoon);
  rail.addEventListener('pointerdown', pauseByUser);
  rail.addEventListener('pointerup', resumeSoon);
  rail.addEventListener('pointercancel', resumeSoon);
  rail.addEventListener('touchstart', pauseByUser, { passive: true });
  rail.addEventListener('touchend', resumeSoon, { passive: true });
  rail.addEventListener('focusin', pauseByUser);
  rail.addEventListener('focusout', resumeSoon);
  rail.addEventListener('wheel', function () { pauseByUser(); resumeSoon(); }, { passive: true });
  rail.addEventListener('scroll', function () { if (!running) { pos = rail.scrollLeft; } }, { passive: true });

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { pause(); } else if (inView) { resumeSoon(); }
  });

  if (reduce && reduce.addEventListener) {
    reduce.addEventListener('change', function () {
      if (reduce.matches) { pause(); restoreStyles(); } else { resumeSoon(); }
    });
  }

  window.addEventListener('resize', function () { measure(); }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (inView) { if (touched) { resumeSoon(); } else { start(); } } else { pause(); }
    }, { threshold: 0.15 }).observe(rail);
  } else {
    inView = true;
    start();
  }
})();
