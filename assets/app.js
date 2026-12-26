(function () {
  // mobile menu
  var mb = document.getElementById('menuBtn');
  var mn = document.getElementById('mobNav');
  if (mb && mn) {
    mb.addEventListener('click', function () {
      mn.classList.toggle('open');
      mb.setAttribute('aria-expanded', mn.classList.contains('open') ? 'true' : 'false');
    });
    mn.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { mn.classList.remove('open'); }
    });
  }

  // catalogue filters
  var fbtns = document.querySelectorAll('.filter-btn');
  var cards = document.querySelectorAll('.cat-card');
  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      fbtns.forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('on');
      b.setAttribute('aria-pressed', 'true');
      var cat = b.getAttribute('data-cat');
      cards.forEach(function (c) {
        var show = (cat === 'all' || c.getAttribute('data-cat') === cat);
        c.style.display = show ? '' : 'none';
      });
    });
  });

  // lightbox
  var lb = document.getElementById('lightbox');
  if (lb) {
    var lbImg = document.getElementById('lbImg');
    var lbCat = document.getElementById('lbCat');
    document.querySelectorAll('.cat-media').forEach(function (m) {
      m.addEventListener('click', function () {
        var img = m.querySelector('img');
        lbImg.src = img.getAttribute('src');
        lbImg.alt = img.getAttribute('alt') || '';
        lbCat.textContent = m.closest('.cat-card').getAttribute('data-cat-label');
        lb.classList.add('open');
      });
    });
    function close() { lb.classList.remove('open'); lbImg.src = ''; }
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.classList.contains('lb-close')) { close(); }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { close(); } });
  }

  // configurator
  var cfg = document.getElementById('cfgForm');
  if (cfg) {
    var colorName = document.getElementById('s-color');
    var colorSw = document.querySelectorAll('.swatch');
    colorSw.forEach(function (s) {
      s.addEventListener('click', function () {
        colorSw.forEach(function (x) { x.classList.remove('on'); });
        s.classList.add('on');
        colorName.textContent = s.getAttribute('data-name');
        var hex = getComputedStyle(s).backgroundColor;
        document.getElementById('s-color-dot').style.background = hex;
        update();
      });
    });
    var map = {
      's-piece': 'cfgPiece', 's-size': 'cfgSize', 's-fabric': 'cfgFabric', 's-finish': 'cfgFinish'
    };
    function val(id) { var el = document.getElementById(id); return el.options[el.selectedIndex].text; }
    function update() {
      document.getElementById('s-piece').textContent = val('cfgPiece');
      document.getElementById('s-size').textContent = val('cfgSize');
      document.getElementById('s-fabric').textContent = val('cfgFabric');
      document.getElementById('s-finish').textContent = val('cfgFinish');
      var msg = 'مرحبًا ZAN X CORNER، عايز أستفسر عن قطعة:\n'
        + 'القطعة: ' + val('cfgPiece') + '\n'
        + 'المقاس: ' + val('cfgSize') + '\n'
        + 'اللون: ' + colorName.textContent + '\n'
        + 'القماش: ' + val('cfgFabric') + '\n'
        + 'التشطيب: ' + val('cfgFinish');
      document.getElementById('cfgSend').href = 'https://wa.me/201141555044?text=' + encodeURIComponent(msg);
    }
    ['cfgPiece', 'cfgSize', 'cfgFabric', 'cfgFinish'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', update);
    });
    update();
  }


  // product page: gallery thumbs + zoom
  var galMain = document.getElementById('galMain');
  var galImg = document.getElementById('galImg');
  var thumbs = document.querySelectorAll('.thumb');
  if (galMain && galImg) {
    thumbs.forEach(function (t) {
      t.addEventListener('click', function () {
        thumbs.forEach(function (x) { x.classList.remove('on'); });
        t.classList.add('on');
        galImg.src = t.getAttribute('data-src');
      });
    });
    galMain.addEventListener('click', function () {
      var lbx = document.getElementById('lightbox');
      if (!lbx) { return; }
      document.getElementById('lbImg').src = galImg.src;
      document.getElementById('lbImg').alt = galImg.alt || '';
      document.getElementById('lbCat').textContent = 'غرفة نوم كلاسيك';
      lbx.classList.add('open');
    });
  }

  // visit form
  var vf = document.getElementById('visitForm');
  if (vf) {
    vf.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['vName', 'vArea', 'vPhone'].forEach(function (id) {
        var el = document.getElementById(id);
        var err = document.getElementById(id + 'Err');
        var bad = !el.value.trim() || (id === 'vPhone' && el.value.replace(/\D/g, '').length < 10);
        if (err) { err.classList.toggle('on', bad); }
        if (bad) { ok = false; }
      });
      if (!ok) { return; }
      var ref = 'ZXC-' + String(Math.floor(1000 + Math.random() * 9000));
      document.getElementById('refNum').textContent = ref;
      var c = document.getElementById('visitConfirm');
      c.classList.add('on');
      c.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
})();
