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
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('bk-name').value || '').trim();
      var area = (document.getElementById('bk-area').value || '').trim();
      var phoneRaw = (document.getElementById('bk-phone').value || '').trim();
      var phone = phoneRaw.replace(/[^0-9]/g, '');
      var type = document.getElementById('bk-type').value || '';
      var day = (document.getElementById('bk-day').value || '').trim();
      var ok = true;
      if (!name) { setErr('bk-name', 'اكتب الاسم الكريم.'); ok = false; }
      if (!phone) { setErr('bk-phone', 'اكتب رقم الموبايل.'); ok = false; }
      else if (!EG.test(phone)) { setErr('bk-phone', 'رقم الموبايل مش صحيح. اكتب 11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015.'); ok = false; }
      if (!ok) {
        var first = form.querySelector('.field.is-invalid .field__input');
        if (first) first.focus({ preventScroll: false });
        return;
      }
      var lines = [
        'طلب حجز — زان إكس كورنر',
        'الاسم: ' + name,
        'المنطقة: ' + (area || '—'),
        'الموبايل: ' + phone,
        'نوع الطلب: ' + type,
        'اليوم المفضل: ' + (day || '—')
      ];
      window.open('https://wa.me/201141555044?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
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
