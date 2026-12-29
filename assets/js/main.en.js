/* ==========================================================================
   ZAN X CORNER — main script for the English pages.
   Same behaviour as assets/js/main.js; the interface strings are in English.
   The Arabic pages keep loading main.js, so neither version can break the
   other one.
   ========================================================================== */
(function () {
  var header = document.getElementById('header');
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  var menuClose = document.getElementById('menu-close');
  var bar = document.getElementById('annbar');
  var barClose = document.getElementById('annbar-close');
  var KEY = 'zx-annbar-closed';

  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* announcement bar inside the menu: hidden for the rest of this visit only.
     sessionStorage keeps it hidden while the visitor moves between pages in the
     same tab, and a new visit shows the bar again. */
  function store(v) { try { sessionStorage.setItem(KEY, v); } catch (e) {} }
  function read() { try { return sessionStorage.getItem(KEY); } catch (e) { return null; } }
  try { localStorage.removeItem(KEY); } catch (e) {}
  if (bar && read() === '1') bar.hidden = true;
  if (barClose) {
    barClose.addEventListener('click', function () {
      if (bar) bar.hidden = true;
      store('1');
    });
  }

  function setMenu(open) {
    if (!menu || !burger) return;
    burger.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('is-locked', open);
    if (open) menu.focus({ preventScroll: true });
  }
  if (burger) {
    burger.addEventListener('click', function () {
      setMenu(burger.getAttribute('aria-expanded') !== 'true');
    });
  }
  if (menuClose) menuClose.addEventListener('click', function () { setMenu(false); });
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setMenu(false);
  });

  /* Used by both forms on every page, so it lives outside the booking
     form block below: the deposit form is on all pages, the booking form
     is only on the visit page. */
  /* Accept a mobile number typed in any common form: +20 114 155 5044,
     0020..., Arabic-Indic digits, spaces and dashes. Normalised to 01xxxxxxxxx
     before the usual check runs. */
  var normalizePhone = function (raw) {
    var s = String(raw == null ? '' : raw);
    s = s.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (d) {
      var c = d.charCodeAt(0);
      return String.fromCharCode(c >= 0x06F0 ? c - 0x06F0 + 48 : c - 0x0660 + 48);
    });
    s = s.replace(/[^0-9+]/g, '');
    s = s.replace(/^(?:\+|00)?20/, '');
    if (/^1[0125][0-9]{8}$/.test(s)) s = '0' + s;
    return s.replace(/[^0-9]/g, '');
  };

  /* booking form: builds a WhatsApp message, nothing goes to a server */
  var form = document.getElementById('book-form');
  if (form) {
    var EG = /^01[0125][0-9]{8}$/;
    function setErr(id, msg) {
      var input = document.getElementById(id);
      var err = document.getElementById(id + '-err');
      if (!input || !err) return;
      err.textContent = msg || '';
      var f = input.closest('.field');
      if (f) f.classList.toggle('is-invalid', !!msg);
    }
    ['bk-name', 'bk-phone'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', function () { setErr(id, ''); });
    });

    var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    function enDate(iso) {
      var p = iso.split('-');
      if (p.length !== 3) return iso;
      var d = new Date(+p[0], +p[1] - 1, +p[2]);
      return DAYS[d.getDay()] + ' ' + (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0];
    }
    function enTime(v) {
      var p = String(v).split(':');
      if (p.length < 2) return v;
      var h = +p[0], mi = +p[1];
      var suffix = h < 12 ? 'am' : 'pm';
      var h12 = h % 12; if (h12 === 0) h12 = 12;
      return h12 + ':' + (mi < 10 ? '0' : '') + mi + ' ' + suffix;
    }
    /* the form has novalidate, so a min attribute alone would not stop a past
       date from going through; compare with the visitor's own local today */
    function todayISO() {
      var n = new Date();
      var p = function (x) { return (x < 10 ? '0' : '') + x; };
      return n.getFullYear() + '-' + p(n.getMonth() + 1) + '-' + p(n.getDate());
    }
    var dayInput = document.getElementById('bk-day');
    var timeInput = document.getElementById('bk-time');
    if (dayInput) {
      var t0 = new Date();
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      dayInput.min = t0.getFullYear() + '-' + pad(t0.getMonth() + 1) + '-' + pad(t0.getDate());
      dayInput.addEventListener('change', function () { setErr('bk-day', ''); });
    }
    if (timeInput) timeInput.addEventListener('change', function () { setErr('bk-day', ''); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('bk-name').value || '').trim();
      var area = (document.getElementById('bk-area').value || '').trim();
      var phoneRaw = (document.getElementById('bk-phone').value || '').trim();
      var phone = normalizePhone(phoneRaw);
      var type = document.getElementById('bk-type').value || '';
      var day = (document.getElementById('bk-day').value || '').trim();
      var time = (document.getElementById('bk-time').value || '').trim();
      var ok = true;
      if (!name) { setErr('bk-name', 'A full name is required.'); ok = false; }
      if (!day) { setErr('bk-day', 'A day for the visit is required.'); ok = false; }
      else if (day < todayISO()) { setErr('bk-day', 'That day has passed. Choose today or a later date.'); ok = false; }
      else if (!time) { setErr('bk-day', 'A time for the visit is required.'); ok = false; }
      else { setErr('bk-day', ''); }
      if (!phone) { setErr('bk-phone', 'A mobile number is required.'); ok = false; }
      else if (!EG.test(phone)) { setErr('bk-phone', 'That mobile number is not valid. 11 digits are needed, starting with 010, 011, 012 or 015.'); ok = false; }
      if (!ok) {
        var first = form.querySelector('.field.is-invalid .field__input');
        if (first) first.focus({ preventScroll: false });
        return;
      }
      var lines = [
        'Booking request: ZAN X CORNER',
        'Name: ' + name,
        'Area: ' + (area || '-'),
        'Mobile: ' + phone,
        'Request type: ' + type,
        'Preferred day: ' + (day ? enDate(day) + (time ? ', ' + enTime(time) : '') : '-')
      ];
      window.open('https://wa.me/201141555044?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  }

  /* deposit modal: wallet / InstaPay numbers + a WhatsApp receipt message */
  var payModal = document.getElementById('paymodal');
  if (payModal) {
    var payForm = document.getElementById('payform');
    var payMethod = document.getElementById('pm-method');
    var payCard = payModal.querySelector('.paymodal__card');
    var payOpener = null;
    var openPay = function (which, opener) {
      payOpener = opener || null;
      if (payMethod && which) payMethod.value = which;
      payModal.classList.add('is-open');
      payModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      if (payCard) { try { payCard.focus({ preventScroll: true }); } catch (e) { payCard.focus(); } }
    };
    var closePay = function () {
      payModal.classList.remove('is-open');
      payModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (payOpener) {
        try { payOpener.focus({ preventScroll: true }); } catch (e) { payOpener.focus(); }
        payOpener = null;
      }
    };
    [].slice.call(document.querySelectorAll('[data-pay]')).forEach(function (btn) {
      btn.addEventListener('click', function () { openPay(btn.getAttribute('data-pay'), btn); });
    });
    [].slice.call(payModal.querySelectorAll('[data-pay-close]')).forEach(function (el) {
      el.addEventListener('click', closePay);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && payModal.classList.contains('is-open')) closePay();
    });

    if (payForm) {
      var EG_MOBILE = /^01[0125][0-9]{8}$/;
      var payErr = function (id, msg) {
        var input = document.getElementById(id);
        var err = document.getElementById(id + '-err');
        if (!input || !err) return;
        err.textContent = msg || '';
        var f = input.closest('.field');
        if (f) f.classList.toggle('is-invalid', !!msg);
      };
      ['pm-name', 'pm-amount', 'pm-phone'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.addEventListener('input', function () { payErr(id, ''); });
      });
      payForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = (document.getElementById('pm-name').value || '').trim();
        var amountRaw = (document.getElementById('pm-amount').value || '').trim();
        var amount = parseFloat(amountRaw.replace(/[^0-9.]/g, ''));
        var phone = normalizePhone(document.getElementById('pm-phone').value);
        var ok = true;
        if (!name) { payErr('pm-name', 'A full name is required.'); ok = false; }
        if (!amountRaw) { payErr('pm-amount', 'The amount sent is required.'); ok = false; }
        else if (!isFinite(amount) || amount <= 0) { payErr('pm-amount', 'A valid amount above zero is required.'); ok = false; }
        if (!phone) { payErr('pm-phone', 'A mobile number is required.'); ok = false; }
        else if (!EG_MOBILE.test(phone)) { payErr('pm-phone', 'That mobile number is not valid. 11 digits are needed, starting with 010, 011, 012 or 015.'); ok = false; }
        if (!ok) {
          var first = payForm.querySelector('.field.is-invalid .field__input');
          if (first) first.focus({ preventScroll: false });
          return;
        }
        var method = payMethod && payMethod.value === 'wallet' ? 'Mobile wallet' : 'InstaPay';
        var lines = [
          'Hello ZAN X CORNER, the deposit has been sent and a photo of the receipt follows here.',
          '• Name: ' + name,
          '• Amount sent: ' + amountRaw + ' EGP',
          '• Mobile: ' + phone,
          '• Payment method: ' + method,
          'The photo of the receipt will follow in this chat.'
        ];
        window.open('https://wa.me/201141555044?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
      });
    }
  }

  /* copy buttons inside the deposit modal */
  [].slice.call(document.querySelectorAll('[data-copy]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      var value = btn.getAttribute('data-copy');
      var card = btn.closest('.paycard');
      var out = card ? card.querySelector('.paycard__done') : null;
      var report = function (okay) {
        if (out) {
          out.textContent = okay ? 'Copied' : 'Copy did not work. The number can be copied by hand.';
          clearTimeout(out._t);
          out._t = setTimeout(function () { out.textContent = ''; }, 2600);
        }
        if (!okay && card) {
          var num = card.querySelector('.paycard__num');
          if (num) {
            var range = document.createRange();
            range.selectNodeContents(num);
            var sel = window.getSelection();
            sel.removeAllRanges(); sel.addRange(range);
          }
        }
      };
      var legacyCopy = function () {
        try {
          var ta = document.createElement('textarea');
          ta.value = value; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '-1000px';
          document.body.appendChild(ta); ta.select();
          var okay = document.execCommand('copy');
          document.body.removeChild(ta);
          return okay;
        } catch (err) { return false; }
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(function () { report(true); }, function () { report(legacyCopy()); });
      } else { report(legacyCopy()); }
    });
  });

  /* the contact column hides while the footer is on screen */
  var fixedFloaters = document.querySelector('.floaters:not(.floaters--flow)');
  var siteFooter = document.querySelector('.site-footer');
  if (fixedFloaters && siteFooter && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        fixedFloaters.classList.toggle('is-away', entry.isIntersecting);
      });
    }, { threshold: 0 }).observe(siteFooter);
  }

  var items = document.querySelectorAll('[data-reveal]');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function (el) { io.observe(el); });
})();

/* ==========================================================================
   PWA — service worker registration + install button
   ========================================================================== */
(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }

  var btns = Array.prototype.slice.call(document.querySelectorAll('[data-pwa-install]'));
  if (!btns.length) { return; }

  var deferred = null;
  var sheet = null;
  var DISMISS_KEY = 'zanx-install-dismissed';

  function isInstalled() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }
  function isDismissed() {
    try { return sessionStorage.getItem(DISMISS_KEY) === '1'; } catch (e) { return false; }
  }
  function setDismissed() {
    try { sessionStorage.setItem(DISMISS_KEY, '1'); } catch (e) {}
  }
  var opener = null;
  function sync() {
    var hide = isInstalled() || isDismissed();
    btns.forEach(function (b) { b.hidden = hide; });
  }

  function buildSheet() {
    if (sheet) { return sheet; }
    sheet = document.createElement('div');
    sheet.className = 'installsheet';
    sheet.id = 'installsheet';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'installsheet-title');
    sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML =
      '<div class="installsheet__scrim" data-install-close></div>' +
      '<div class="installsheet__card" role="document" tabindex="-1">' +
        '<button class="installsheet__close" type="button" data-install-close aria-label="Close">' +
          '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M1 1l10 10M11 1L1 11" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>' +
        '</button>' +
        '<h2 class="installsheet__title" id="installsheet-title">Install the site as an app</h2>' +
        '<p class="installsheet__lede">ZAN X CORNER can be kept as an icon on the phone, and opened straight away without looking for the link.</p>' +
        '<ol class="installsheet__steps">' +
          '<li>Open the site in Chrome on Android.</li>' +
          '<li>Tap the three dots at the top right.</li>' +
          '<li>Choose "Add to Home screen" or "Install app".</li>' +
          '<li>After confirming, the site icon appears on the home screen.</li>' +
        '</ol>' +
        '<p class="installsheet__note">If the option is not there, the site may be open in a browser inside another app rather than in Chrome itself.</p>' +
      '</div>';
    document.body.appendChild(sheet);

    var card = sheet.querySelector('.installsheet__card');
    sheet.addEventListener('click', function (event) {
      if (event.target.closest('[data-install-close]')) { closeSheet(); }
    });
    sheet.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { closeSheet(); }
    });
    sheet._card = card;
    return sheet;
  }

  function openSheet() {
    buildSheet();
    sheet.classList.add('is-open');
    sheet.setAttribute('aria-hidden', 'false');
    sheet._card.focus();
    document.addEventListener('keydown', onKey);
  }
  function closeSheet() {
    if (!sheet) { return; }
    sheet.classList.remove('is-open');
    sheet.setAttribute('aria-hidden', 'true');
    document.removeEventListener('keydown', onKey);
    if (opener) opener.focus();
  }
  function onKey(event) {
    if (event.key === 'Escape') { closeSheet(); }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferred = event;
    sync();
  });
  window.addEventListener('appinstalled', function () {
    deferred = null;
    try { sessionStorage.removeItem(DISMISS_KEY); } catch (e) {}
    sync();
  });

  btns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    opener = btn;
    var burger = document.getElementById('burger');
    if (burger && burger.getAttribute('aria-expanded') === 'true') burger.click();
    if (deferred && deferred.prompt) {
      var prompt = deferred;
      deferred = null;
      prompt.prompt();
      if (prompt.userChoice && prompt.userChoice.then) {
        prompt.userChoice.then(function (choice) {
          if (!choice || choice.outcome !== 'accepted') { setDismissed(); }
          sync();
        }).catch(function () {});
      }
      return;
    }
    openSheet();
  });
  });

  sync();
})();


/* ==========================================================================
   THEME — light / dark toggle in the header
   The visitor's choice is kept in localStorage, so it holds while they move
   between pages and when they come back later. A small script in <head>
   applies the stored choice before the first paint (no flash of light).
   ========================================================================== */
(function () {
  var KEY = 'zanx-theme';
  var root = document.documentElement;
  var btns = Array.prototype.slice.call(document.querySelectorAll('[data-theme-toggle]'));
  if (!btns.length) { return; }

  function current() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function paint(theme) {
    var dark = theme === 'dark';
    if (dark) { root.setAttribute('data-theme', 'dark'); }
    else { root.removeAttribute('data-theme'); }
    btns.forEach(function (btn) {
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
      btn.setAttribute('aria-label', dark ? 'Light mode' : 'Dark mode');
      btn.setAttribute('title', dark ? 'Light mode' : 'Dark mode');
      var lbl = btn.querySelector('.menu__theme-label');
      if (lbl) { lbl.textContent = dark ? 'Light mode' : 'Dark mode'; }
    });
  }

  paint(current());

  btns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var next = current() === 'dark' ? 'light' : 'dark';
      paint(next);
      try { localStorage.setItem(KEY, next); } catch (e) {}
    });
  });

  /* two open tabs of the site stay in step */
  window.addEventListener('storage', function (event) {
    if (!event.key || event.key !== KEY) { return; }
    paint(event.newValue === 'dark' ? 'dark' : 'light');
  });
})();

/* Workshop rail: arrows step two cards; touch devices swipe natively. */
(function () {
  var rail = document.getElementById('workshop-rail');
  if (!rail) { return; }
  var prev = document.querySelector('[data-workshop-prev]');
  var next = document.querySelector('[data-workshop-next]');
  var rtl = getComputedStyle(rail).direction === 'rtl';

  function step() {
    var card = rail.querySelector('.workshop-card');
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
    rail.scrollBy({ left: step() * 2 * dir * (rtl ? -1 : 1), behavior: 'smooth' });
  }
  if (prev) { prev.addEventListener('click', function () { go(-1); }); }
  if (next) { next.addEventListener('click', function () { go(1); }); }
  rail.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
})();

/* Workshop rail — slow auto-scroll that never fights the visitor.
   The row drifts on its own at a walking pace. It stops the moment the visitor
   touches, drags, hovers or focuses it, and starts again after a short quiet
   spell. It also stops when the section is off screen, when the tab is hidden,
   and when the visitor asked the system for reduced motion. The list gets one
   hidden copy of itself so the loop wraps with no visible jump. */
(function () {
  var rail = document.getElementById('workshop-rail');
  if (!rail) { return; }

  var SPEED = 50;            // px per second
  var RESUME_AFTER = 3000;   // ms of quiet before it starts again
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (reduce && reduce.matches) { return; }
  if (rail.scrollWidth <= rail.clientWidth + 4) { return; }   // nothing to scroll

  var cards = Array.prototype.slice.call(rail.children);
  if (!cards.length) { return; }

  /* one copy of the set, hidden from assistive tech, so the wrap is seamless */
  for (var i = 0; i < cards.length; i++) {
    var copy = cards[i].cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    rail.appendChild(copy);
  }

  /* which way scrollLeft grows as the row advances. In right-to-left rows
     chrome and firefox count down from zero and safari counts up, so ask the
     engine instead of assuming. The probe runs with smooth scrolling and
     snapping off, then puts both back, so it leaves nothing behind. */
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
  var touched = false;   /* only a real touch, drag, hover or focus starts the wait */
  /* the offset is kept here rather than read back from the element: engines
     round scrollLeft to whole pixels, so at 22 px a second a fresh read would
     lose the fraction every frame and the row would never move at all */
  var pos = 0;

  function step(now) {
    if (!running) { return; }
    var dt = Math.min(64, now - last) / 1000;
    last = now;
    pos += sign * SPEED * dt;
    if (setWidth > 0 && Math.abs(pos) >= setWidth) { pos -= sign * setWidth; }
    /* scrollLeft only takes whole pixels, so the row gets the whole part and the
       leftover fraction goes on a transform: the eye sees continuous movement */
    var whole = pos < 0 ? Math.ceil(pos) : Math.floor(pos);
    rail.scrollLeft = whole;
    rail.style.transform = 'translate3d(' + (-(pos - whole)).toFixed(3) + 'px,0,0)';
    raf = requestAnimationFrame(step);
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
    raf = requestAnimationFrame(step);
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
    /* handing snapping back while the row is in the middle of a card makes the
       browser jump it to the nearest card, which is visible. Put the styles
       back only once the section is off screen, where the jump cannot be seen. */
    if (!inView || document.hidden) { restoreStyles(); }
  }

  function pause() {
    clearTimeout(idle);
    stop();
  }
  function pauseByUser() {
    touched = true;
    pause();
  }
  function resumeSoon() {
    clearTimeout(idle);
    idle = setTimeout(start, RESUME_AFTER);
  }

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
      /* first sight of the section starts the drift at once; the three second
         wait only applies after the visitor has touched, dragged or hovered it */
      if (inView) { if (touched) { resumeSoon(); } else { start(); } } else { pause(); }
    }, { threshold: 0.15 }).observe(rail);
  } else {
    inView = true;
    start();
  }
})();

/* Footer: on phones the two link columns fold down to their heading so the
   footer stays short. Contact stays open, and from 900px up nothing changes:
   the toggle is inert and every link is shown. Without this script the links
   simply stay visible. */
(function () {
  var footer = document.querySelector('.site-footer');
  if (!footer) { return; }
  var mq = window.matchMedia ? window.matchMedia('(max-width: 899px)') : null;
  if (!mq) { return; }

  var social = footer.querySelector('.footer__social');
  var socialHome = social ? social.parentNode : null;
  var bottomRow = footer.querySelector('.footer__bottom');

  var cols = Array.prototype.slice.call(footer.querySelectorAll('.footer__col'));
  var groups = cols.filter(function (col) {
    return col.querySelector('h4') && !col.querySelector('address');
  });
  if (!groups.length) { return; }

  var items = [];

  function setOpen(item, open) {
    item.btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    item.col.classList.toggle('is-collapsed', !open);
  }

  groups.forEach(function (col, i) {
    var h4 = col.querySelector('h4');
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'footer__toggle';
    if (!col.id) { col.id = 'footer-group-' + (i + 1); }
    while (h4.firstChild) { btn.appendChild(h4.firstChild); }
    h4.appendChild(btn);
    h4.classList.add('footer__toggle-host');
    btn.setAttribute('aria-controls', col.id);
    var item = { col: col, btn: btn };
    items.push(item);
    btn.addEventListener('click', function () {
      if (!mq.matches) { return; }
      setOpen(item, btn.getAttribute('aria-expanded') !== 'true');
    });
  });

  function apply() {
    /* the Facebook icon drops to the bottom line on phones, and returns to the
       brand block from 900px up */
    if (social && socialHome && bottomRow) {
      if (mq.matches) {
        if (social.parentNode !== bottomRow) { bottomRow.appendChild(social); }
      } else if (social.parentNode !== socialHome) {
        socialHome.appendChild(social);
      }
    }
    items.forEach(function (item) {
      if (mq.matches) {
        item.btn.disabled = false;
        setOpen(item, item.btn.getAttribute('aria-expanded') === 'true');
      } else {
        item.btn.removeAttribute('aria-expanded');
        item.btn.disabled = true;
        item.col.classList.remove('is-collapsed');
      }
    });
  }

  apply();
  if (mq.addEventListener) { mq.addEventListener('change', apply); }
  else if (mq.addListener) { mq.addListener(apply); }
})();

/* The skip link should land focus inside the page, not only scroll to it. */
(function () {
  var main = document.getElementById('main');
  if (main && !main.hasAttribute('tabindex')) { main.setAttribute('tabindex', '-1'); }
})();

/* FAQ: each question folds its answer away until it is asked for. */
(function () {
  var items = document.querySelectorAll('.faq__item');
  if (!items.length) { return; }
  Array.prototype.forEach.call(items, function (item, i) {
    var h3 = item.querySelector('h3');
    var p = item.querySelector('p');
    if (!h3 || !p) { return; }
    if (!p.id) { p.id = 'faq-answer-' + (i + 1); }
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'faq__toggle';
    while (h3.firstChild) { btn.appendChild(h3.firstChild); }
    h3.appendChild(btn);
    btn.setAttribute('aria-controls', p.id);
    function set(open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      item.classList.toggle('is-collapsed', !open);
    }
    set(false);
    btn.addEventListener('click', function () {
      set(btn.getAttribute('aria-expanded') !== 'true');
    });
  });
})();
