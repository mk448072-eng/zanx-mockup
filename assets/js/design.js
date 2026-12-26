/* ZAN X CORNER — "صمّم قطعتك" steps */

(function () {
  "use strict";

  var form = document.getElementById("cfg");
  if (!form) return;

  var WA_NUMBER = "201141555044";
  var send = document.getElementById("send");
  var note = document.getElementById("sumNote");
  var dims = document.getElementById("dims");
  var dimErr = document.getElementById("dimErr");
  var wIn = document.getElementById("w");
  var dIn = document.getElementById("d");
  var stdSize = document.getElementById("stdSize");
  var out = {
    piece: document.getElementById("sPiece"),
    size: document.getElementById("sSize"),
    fabric: document.getElementById("sFabric"),
    color: document.getElementById("sColor"),
    wood: document.getElementById("sWood"),
  };

  var state = {
    slug: null,
    name: null,
    size: null,
    sizeMode: "std",
    w: null,
    d: null,
    fabric: form.querySelector('input[name="fabric"]:checked').value,
    color: form.querySelector('input[name="color"]:checked').value,
    wood: form.querySelector('input[name="wood"]:checked').value,
  };

  var AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

  function toLatin(v) {
    return String(v || "").replace(/[٠-٩]/g, function (ch) {
      return String(AR_DIGITS.indexOf(ch));
    }).replace(/[^\d]/g, "");
  }

  function dimsValid() {
    if (state.sizeMode !== "custom") return true;
    var w = Number(state.w), d = Number(state.d);
    return w >= 40 && w <= 400 && d >= 40 && d <= 400;
  }

  function sizeText() {
    if (!state.slug) return "لسه مختارتش";
    if (state.sizeMode === "custom") {
      if (!dimsValid()) return "مقاس مخصص (ناقص)";
      return "مقاس مخصص: " + state.w + " × " + state.d + " سم";
    }
    return state.size;
  }

  function sizeHtml() {
    if (!state.slug) return "لسه مختارتش";
    if (state.sizeMode === "custom") {
      if (!dimsValid()) return "مقاس مخصص (ناقص)";
      return 'مقاس مخصص: <bdi dir="ltr">' + state.w + "\u200E ×\u200E " + state.d + " سم</bdi>";
    }
    return '<bdi dir="ltr">' + state.size.replace(/ × /g, "\u200E ×\u200E ") + "</bdi>";
  }

  function update() {
    out.piece.textContent = state.name || "لسه مختارتش";
    out.size.innerHTML = sizeHtml();
    out.fabric.textContent = state.fabric;
    out.color.textContent = state.color;
    out.wood.textContent = state.wood;
    stdSize.innerHTML = state.size ? '<bdi dir="ltr">' + state.size.replace(/ × /g, "\u200E ×\u200E ") + "</bdi>" : "اختار القطعة الأول";

    var ok = !!state.slug && dimsValid();
    if (!ok) {
      send.setAttribute("aria-disabled", "true");
      send.setAttribute("href", "#");
      send.style.opacity = ".45";
      send.style.pointerEvents = "none";
      note.textContent = !state.slug
        ? "اختار القطعة الأول عشان نجهّز الرسالة."
        : "كمّل المقاس المخصص (من ٤٠ لـ ٤٠٠ سم) عشان نجهّز الرسالة.";
    } else {
      var lines = [
        "مرحبًا ZAN X CORNER، عايز أتفصّل قطعة:",
        "القطعة: " + state.name,
        "المقاس: " + (state.sizeMode === "custom" ? state.w + " × " + state.d + " سم (مقاس مخصص)" : state.size),
        "القماش: " + state.fabric,
        "اللون: " + state.color,
        "التشطيب: " + state.wood,
      ];
      send.setAttribute("href", "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n")));
      send.removeAttribute("aria-disabled");
      send.style.opacity = "";
      send.style.pointerEvents = "";
      note.textContent = "هنفتح واتساب برسالة فيها اختياراتك، وبنكمّل معاك من هناك.";
    }
  }

  form.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "piece") {
      state.slug = t.value;
      state.name = t.parentNode.querySelector("span").textContent.trim();
      state.size = t.getAttribute("data-size");
      update();
    } else if (t.name === "sizeMode") {
      state.sizeMode = t.value;
      dims.hidden = t.value !== "custom";
      if (t.value === "custom" && wIn) wIn.focus();
      update();
    } else if (t.name === "fabric") {
      state.fabric = t.value;
      update();
    } else if (t.name === "color") {
      state.color = t.value;
      update();
    } else if (t.name === "wood") {
      state.wood = t.value;
      update();
    }
  });

  function onDim() {
    state.w = toLatin(wIn.value);
    state.d = toLatin(dIn.value);
    var bad = state.sizeMode === "custom" && (state.w || state.d) && !dimsValid();
    dimErr.textContent = bad ? "اكتب المقاس بالسنتيمتر، من ٤٠ لـ ٤٠٠." : "";
    update();
  }
  if (wIn) wIn.addEventListener("input", onDim);
  if (dIn) dIn.addEventListener("input", onDim);

  /* prefill from a product page */
  var pre = new URLSearchParams(window.location.search).get("piece");
  if (pre) {
    var radio = form.querySelector('input[name="piece"][value="' + pre + '"]');
    if (radio) {
      radio.checked = true;
      radio.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }

  /* thin progress line under the header */
  var prog = document.getElementById("prog");
  if (prog) {
    var tick = function () {
      var h = document.documentElement;
      var max = h.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      prog.style.width = (p * 100).toFixed(2) + "%";
    };
    tick();
    window.addEventListener("scroll", tick, { passive: true });
  }

  update();
})();
