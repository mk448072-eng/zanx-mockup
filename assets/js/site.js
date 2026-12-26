/* ZAN X CORNER — shared behaviour: header, menu, reveal, hotspot */

(function () {
  "use strict";

  var hdr = document.getElementById("hdr");
  var over = hdr && hdr.classList.contains("hdr-over");

  function onScroll() {
    if (!hdr || !over) return;
    var y = window.scrollY || window.pageYOffset;
    if (y > 40) hdr.classList.add("solid");
    else hdr.classList.remove("solid");
  }
  if (over) {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* menu */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");
  if (burger && menu) {
    var setMenu = function (open) {
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(function () {
          menu.classList.add("open");
        });
      } else {
        menu.classList.remove("open");
        window.setTimeout(function () {
          if (!menu.classList.contains("open")) menu.hidden = true;
        }, 650);
      }
      document.body.classList.toggle("menu-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    };
    burger.addEventListener("click", function () {
      setMenu(!menu.classList.contains("open"));
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) setMenu(false);
    });
  }

  /* reveal on scroll */
  var revs = document.querySelectorAll("[data-rev]");
  if ("IntersectionObserver" in window && revs.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.05 }
    );
    revs.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revs.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* hotspot room */
  var frame = document.getElementById("hotFrame");
  var body = document.getElementById("hotBody");
  var dataEl = document.getElementById("pieces");
  if (!frame || !body || !dataEl) return;

  var pieces = JSON.parse(dataEl.textContent || "[]");
  var bySlug = {};
  pieces.forEach(function (p) {
    bySlug[p.slug] = p;
  });

  var dots = frame.querySelectorAll(".dot");

  function show(dot) {
    var p = bySlug[dot.getAttribute("data-piece")];
    if (!p) return;
    dots.forEach(function (d) {
      d.setAttribute("aria-pressed", d === dot ? "true" : "false");
    });
    body.classList.remove("fade-swap");
    body.innerHTML =
      '<h3>' +
      p.name +
      "</h3>" +
      '<p class="hot-meta"><span><bdi dir="ltr">' +
      p.size +
      "</bdi></span></p>" +
      '<a class="link" href="pieces/' +
      p.slug +
      '.html">شوف القطعة <span class="ar">←</span></a>';
    void body.offsetWidth;
    body.classList.add("fade-swap");
  }

  dots.forEach(function (dot) {
    dot.addEventListener("click", function () {
      show(dot);
    });
    dot.addEventListener("mouseenter", function () {
      show(dot);
    });
  });
})();
