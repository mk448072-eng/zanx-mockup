/* ZAN X CORNER — gallery thumbnails + fullscreen viewer */
(function () {
  var lb = document.getElementById('gal-lb');
  var lbImg = document.getElementById('gal-img');
  var count = document.getElementById('gal-count');
  var dots = document.getElementById('gal-dots');
  var prev = document.getElementById('gal-prev');
  var next = document.getElementById('gal-next');
  var stage = document.getElementById('gal-stage');
  var images = [], index = 0, lastFocus = null;
  var L = document.documentElement.lang === 'ar'
    ? { image: 'صورة', zoom: 'تكبير الصورة' }
    : { image: 'Image', zoom: 'Zoom image' };

  function render() {
    lbImg.src = images[index];
    count.textContent = (index + 1) + ' / ' + images.length;
    prev.disabled = index === 0;
    next.disabled = index === images.length - 1;
    Array.prototype.forEach.call(dots.children, function (d, i) {
      d.classList.toggle('is-active', i === index);
    });
  }
  function open(list, start) {
    images = list; index = start || 0;
    dots.innerHTML = '';
    list.forEach(function () { dots.appendChild(document.createElement('button')).className = 'gal-lb__dot'; });
    Array.prototype.forEach.call(dots.children, function (d) { d.type = 'button'; d.setAttribute('aria-label', L.image); });
    lastFocus = document.activeElement;
    lb.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    document.body.classList.add('gal-lb-open');
    render();
    document.getElementById('gal-close').focus();
  }
  function close() {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    document.body.classList.remove('gal-lb-open');
    lbImg.src = '';
    if (lastFocus) { lastFocus.focus(); }
  }
  function go(delta) {
    var n = index + delta;
    if (n < 0 || n >= images.length) { return; }
    index = n; render();
  }

  document.addEventListener('click', function (e) {
    var thumb = e.target.closest('.gal-thumb');
    if (thumb) {
      var card = thumb.closest('.gal-card');
      var big = card.querySelector('.gal-big');
      var src = thumb.querySelector('img').getAttribute('src');
      card.querySelectorAll('.gal-thumb').forEach(function (t) { t.classList.remove('is-active'); });
      thumb.classList.add('is-active');
      if (big.getAttribute('src') === src) { return; }
      card.querySelector('.gal-stage').classList.add('is-swapping');
      var pre = new Image();
      pre.onload = function () {
        big.src = src;
        card.querySelector('.gal-stage').classList.remove('is-swapping');
      };
      pre.src = src;
      return;
    }
    var zoom = e.target.closest('.gal-zoom');
    if (zoom) {
      var c = zoom.closest('.gal-card');
      var list = c.getAttribute('data-images').split(',');
      var active = c.querySelector('.gal-thumb.is-active');
      var start = Array.prototype.indexOf.call(c.querySelectorAll('.gal-thumb'), active);
      open(list, start < 0 ? 0 : start);
      return;
    }
    if (e.target === lb || e.target === stage) { close(); }
    var dot = e.target.closest('.gal-lb__dot');
    if (dot) { index = Array.prototype.indexOf.call(dots.children, dot); render(); }
  });

  document.getElementById('gal-close').addEventListener('click', close);
  prev.addEventListener('click', function () { go(-1); });
  next.addEventListener('click', function () { go(1); });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('is-open')) { return; }
    if (e.key === 'Escape') { close(); }
    else if (e.key === 'ArrowRight') { go(document.dir === 'rtl' ? -1 : 1); }
    else if (e.key === 'ArrowLeft') { go(document.dir === 'rtl' ? 1 : -1); }
  });

  /* swipe in the fullscreen viewer */
  var sx = 0, sy = 0, tracking = false;
  stage.addEventListener('pointerdown', function (e) { tracking = true; sx = e.clientX; sy = e.clientY; });
  stage.addEventListener('pointerup', function (e) {
    if (!tracking) { return; }
    tracking = false;
    var dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) { return; }
    var rtl = getComputedStyle(document.documentElement).direction === 'rtl';
    go((dx > 0 ? -1 : 1) * (rtl ? -1 : 1));
  });

  /* floating contact buttons: hide while scrolling down, show on scroll up */
  var lastY = window.pageYOffset || 0, away = false;
  function setAway(v) {
    if (v === away) { return; }
    away = v;
    document.body.classList.toggle('floaters-away', v);
  }
  window.addEventListener('scroll', function () {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    var d = y - lastY;
    if (y <= 20) { lastY = y; setAway(false); return; }
    if (d > 14) { lastY = y; setAway(true); }
    else if (d < -14) { lastY = y; setAway(false); }
  }, { passive: true });
})();
