/* ZAN X CORNER — «صمّم قطعتك» configurator.
   Flow mirrors Dar Al-Zan's tool: section → parts (qty/size/colour) →
   execution type → fabric → fabric colour → wood finish → live summary →
   one WhatsApp message. Client-side only, no storage, no prices.

   Fabric steps depend on the section: bedrooms, kids, living and corner pieces
   ask for fabric type + fabric colour; the dining section asks for the chair
   fabric colour only; kitchens, wall cladding and doors ask for no fabric. */
(function () {
  var root = document.getElementById('cfg');
  if (!root) return;

  var WA = 'https://wa.me/201141555044';
  var LRI = '\u2066', PDI = '\u2069'; /* keep "180×90" reading left-to-right inside RTL text */

  var SECTIONS = [
    { id: 'nom', name: 'نوم', parts: [['سرير ماستر', '180×200'], ['دولاب بدريسنج', '240×260'], ['تسريحة بمرآة', '120×45'], ['كومود', '55×45'], ['بانكت', '130×45']] },
    { id: 'sofra', name: 'سفرة', parts: [['طاولة سفرة', '180×90'], ['كرسي سفرة', '45×50'], ['بوفيه', '180×45'], ['فترينة', '100×40'], ['كونسول', '120×40']] },
    { id: 'atfal', name: 'أطفال', parts: [['سرير أطفال', '100×190'], ['سرير بطابقين', '100×200'], ['دولاب أطفال', '180×220'], ['مكتب دراسة', '120×60'], ['مكتبة', '100×180'], ['كومود', '55×45']] },
    { id: 'matabekh', name: 'مطابخ', parts: [['وحدات سفلية', '300×60'], ['وحدات علوية', '300×35'], ['أدراج', '60×45']] },
    { id: 'anterie', name: 'أنتريه', parts: [['كنبة', '220×90'], ['فوتيه', '85×85'], ['طاولة وسط', '120×60'], ['طاولة جانبية', '50×50'], ['وحدة تلفزيون', '180×45'], ['مكتبة', '100×180'], ['بوفات', '45×45']] },
    { id: 'rkna', name: 'ركنة', parts: [['قطعة مستقيمة', '180×90'], ['قطعة زاوية', '280×200'], ['شيزلونج', '90×160'], ['بوف', '45×45'], ['طاولة', '90×60']] },
    { id: 'tajalid', name: 'تجاليد', parts: [['تجليد حائط كامل', '300×260'], ['تجليد جزئي', '200×120'], ['خلفية تلفزيون', '240×160'], ['تجليد سقف', '300×200'], ['شرائح خشبية', '300×260']] },
    { id: 'abwab', name: 'أبواب', parts: [['باب غرفة', '90×210'], ['باب حمام', '80×210'], ['باب مدخل', '100×220'], ['باب منزلق', '120×220'], ['باب مخفي', '90×210']] }
  ];

  var FABRICS = ['كتان معالج ضد البقع', 'قطيفة', 'جلد مقلوب', 'شانيل', 'جاكار'];

  var COLORS = [
    ['أوف وايت', '#F4EFE6'], ['بيج', '#D6C7B2'], ['رمادي فاتح', '#C2C5C8'],
    ['رمادي غامق', '#6E7378'], ['بني', '#6B4A2F'], ['كافيه', '#A88B73'],
    ['كحلي', '#1E324D'], ['زيتوني', '#435B48'], ['نبيتي', '#6B232E'],
    ['أسود', '#1B1B1B'], ['مستردة', '#C8922E'], ['هافان', '#A66E38']
  ];

  var WOODS = [
    ['جوزي طبيعي أستر', '#5C3A21'], ['بلوط فاتح', '#B68F66'], ['إسبريسو غامق', '#241711'],
    ['أوف وايت دوكو فرن', '#F4EFE6'], ['شامبين مطفي', '#D2BFA3'], ['رمادي حمامي مطفي', '#8D9297'],
    ['كشمير هادي', '#C7A6A1'], ['أسود مطفي', '#1A1A1A']
  ];

  var EXEC = ['تعديل على موديل من المعرض', 'معايا صورة موديل عايز أنفذه'];

  /* which fabric steps a section needs:
     full  → fabric type + fabric colour
     chair → chair fabric colour only (dining)
     none  → no fabric steps at all */
  var FABRIC_MODE = {
    nom: 'full', sofra: 'chair', atfal: 'full', matabekh: 'none',
    anterie: 'full', rkna: 'full', tajalid: 'none', abwab: 'none'
  };

  /* opening type — only for «دولاب بدريسنج» in the bedroom section (nom-1) */
  var OPENING = { 'nom-1': ['مفصلي', 'جرار'] };

  /* give every part a stable id */
  SECTIONS.forEach(function (s) {
    s.parts = s.parts.map(function (p, i) { return { id: s.id + '-' + i, name: p[0], size: p[1] }; });
  });

  var state = { sec: 0, parts: {}, exec: 0, fabric: 0, color: 1, wood: 0 };

  var el = {};
  ['sections', 'parts', 'exec', 'fabric', 'colors', 'colorname', 'woods', 'woodname',
   'sum-sec', 'sum-parts', 'sum-exec', 'sum-fabric', 'sum-wood', 'send', 'alert',
   'color-h', 'sum-fabric-row', 'sum-fabric-k'].forEach(function (k) {
    el[k] = root.querySelector('[data-cfg="' + k + '"]');
  });

  var stepFabric = root.querySelector('[data-step="fabric"]');
  var stepColor = root.querySelector('[data-step="color"]');
  var steps = Array.prototype.slice.call(root.querySelectorAll('.cfg__step'));
  var sumNum = root.querySelector('.summary__title .cfg__num');

  function fabricMode() { return FABRIC_MODE[SECTIONS[state.sec].id] || 'full'; }

  var AR = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  function ar(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function clean(v) { return String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim(); }

  /* a size is digits only, optionally «180×200» (×, x or X) */
  function sizeOk(v) {
    var t = String(v == null ? '' : v).trim();
    return /^[0-9\u0660-\u0669]+(\s*[\u00D7xX]\s*[0-9\u0660-\u0669]+)?$/.test(t);
  }

  function initParts(i) {
    state.sec = i;
    state.parts = {};
    SECTIONS[i].parts.forEach(function (p, k) {
      state.parts[p.id] = { qty: k === 0 ? 1 : 0, size: p.size, color: '', opening: OPENING[p.id] ? OPENING[p.id][0] : '' };
    });
  }

  function chosen() {
    return SECTIONS[state.sec].parts.filter(function (p) { return state.parts[p.id].qty > 0; });
  }

  function badSizes() {
    return chosen().filter(function (p) { return !sizeOk(state.parts[p.id].size); });
  }

  function goodChosen() {
    return chosen().filter(function (p) { return sizeOk(state.parts[p.id].size); });
  }

  /* ---------- static controls ---------- */
  function buildSections() {
    el.sections.innerHTML = SECTIONS.map(function (s, i) {
      return '<button type="button" class="cfg-chip" data-sec="' + i + '" aria-pressed="' + (i === state.sec) + '">' + s.name + '</button>';
    }).join('');
  }

  function buildExec() {
    el.exec.innerHTML = EXEC.map(function (t, i) {
      return '<button type="button" class="cfg-chip cfg-chip--wide" data-exec="' + i + '" aria-pressed="' + (i === state.exec) + '">' + t + '</button>';
    }).join('');
  }

  function buildFabric() {
    el.fabric.innerHTML = FABRICS.map(function (f, i) {
      return '<option value="' + i + '"' + (i === state.fabric ? ' selected' : '') + '>' + f + '</option>';
    }).join('');
  }

  function buildSwatches() {
    el.colors.innerHTML = COLORS.map(function (c, i) {
      return '<button type="button" class="sw" data-color="' + i + '" aria-pressed="' + (i === state.color) +
        '" aria-label="' + c[0] + '" title="' + c[0] + '" style="background:' + c[1] + '"></button>';
    }).join('');
    el.woods.innerHTML = WOODS.map(function (w, i) {
      return '<button type="button" class="sw" data-wood="' + i + '" aria-pressed="' + (i === state.wood) +
        '" aria-label="' + w[0] + '" title="' + w[0] + '" style="background:' + w[1] + '"></button>';
    }).join('');
  }

  /* ---------- per-section fabric steps + step numbering ---------- */
  function pad(v) { return (v < 10 ? '0' : '') + v; }

  function applyFabricSteps() {
    var m = fabricMode();
    stepFabric.hidden = (m !== 'full');
    stepColor.hidden = (m === 'none');
    el['color-h'].textContent = (m === 'chair') ? 'لون قماش كرسي السفرة' : 'اللون الأساسي للقماش';
    var n = 0;
    steps.forEach(function (s) {
      if (s.hidden) return;
      var num = s.querySelector('.cfg__num');
      if (num) num.textContent = pad(++n);
    });
    if (sumNum) sumNum.textContent = pad(n + 1);
  }

  /* ---------- parts ---------- */
  function renderParts() {
    var sec = SECTIONS[state.sec];
    el.parts.innerHTML = sec.parts.map(function (p) {
      var st = state.parts[p.id];
      var qty = '';
      for (var q = 0; q <= 6; q++) qty += '<option value="' + q + '"' + (q === st.qty ? ' selected' : '') + '>' + ar(q) + '</option>';
      var opening = '';
      if (OPENING[p.id]) {
        opening = '<label class="fld fld--opening"><span>نوع الفتح</span><select data-f="opening">' +
          OPENING[p.id].map(function (o) {
            return '<option value="' + o + '"' + (st.opening === o ? ' selected' : '') + '>' + o + '</option>';
          }).join('') + '</select></label>';
      }
      var cols = '<option value="">نفس اللون الأساسي</option>' + COLORS.map(function (c) {
        return '<option value="' + c[0] + '"' + (st.color === c[0] ? ' selected' : '') + '>' + c[0] + '</option>';
      }).join('');
      return '<div class="part" data-part="' + p.id + '">' +
        '<span class="part__name">' + p.name + '</span>' +
        '<div class="part__fields">' +
          '<label class="fld"><span>العدد</span><select data-f="qty">' + qty + '</select></label>' +
          '<label class="fld"><span>المقاس (سم)</span><input data-f="size" type="text" dir="ltr" inputmode="numeric" value="' + st.size + '" aria-label="مقاس ' + p.name + ' بالسنتيمتر"' + (sizeOk(st.size) ? '' : ' aria-invalid="true"') + '>' +
            '<span class="fld__err"' + (sizeOk(st.size) ? ' hidden' : '') + '>اكتب المقاس بالأرقام، مثال: 180×200</span></label>' +
          '<label class="fld"><span>لون القطعة</span><select data-f="color">' + cols + '</select></label>' +
          opening +
        '</div>' +
      '</div>';
    }).join('');
  }

  /* ---------- summary + message ---------- */
  function renderSummary() {
    var sec = SECTIONS[state.sec];
    el['sum-sec'].textContent = sec.name;

    var picked = goodChosen();
    var bad = badSizes();
    var warn = bad.length ? '<span class="summary__empty">فيه مقاس مكتوب غلط — صحّحه عشان يظهر في الملخص.</span>' : '';
    if (!picked.length) {
      el['sum-parts'].innerHTML = warn || '<span class="summary__empty">لسه مفيش أجزاء — خلي العدد 1 على الأقل لقطعة واحدة.</span>';
    } else {
      el['sum-parts'].innerHTML = '<ul>' + picked.map(function (p) {
        var st = state.parts[p.id];
        return '<li>' + ar(st.qty) + ' × ' + p.name + ' (' + LRI + ar(clean(st.size)) + PDI + ' سم)' +
          (st.opening ? ' — نوع الفتح: ' + st.opening : '') + (st.color ? ' — ' + st.color : '') + '</li>';
      }).join('') + '</ul>' + warn;
    }

    el['sum-exec'].textContent = EXEC[state.exec];

    var m = fabricMode();
    if (m === 'none') {
      el['sum-fabric-row'].hidden = true;
      el['sum-fabric-row'].style.display = 'none'; /* .summary__row sets display, which beats the hidden attribute */
    } else {
      el['sum-fabric-row'].hidden = false;
      el['sum-fabric-row'].style.display = '';
      el['sum-fabric-k'].textContent = (m === 'chair') ? 'لون قماش كرسي السفرة' : 'القماش واللون';
      el['sum-fabric'].textContent = (m === 'chair')
        ? COLORS[state.color][0]
        : FABRICS[state.fabric] + ' — ' + COLORS[state.color][0];
    }

    el['sum-wood'].textContent = WOODS[state.wood][0];
    el.colorname.textContent = (m === 'chair' ? 'لون قماش الكرسي المختار: ' : 'اللون المختار: ') + COLORS[state.color][0];
    el.woodname.textContent = 'التشطيب المختار: ' + WOODS[state.wood][0];
  }

  function buildMessage() {
    var sec = SECTIONS[state.sec];
    var lines = [];
    lines.push('— Z × C —');
    lines.push('مرحبًا ZAN X CORNER، عايز أعرف تفاصيل قطعة بالمواصفات دي:');
    lines.push('• القسم: ' + sec.name);
    lines.push('• التفاصيل والأعداد والمقاسات:');
    goodChosen().forEach(function (p) {
      var st = state.parts[p.id];
      lines.push('  - ' + st.qty + '× ' + p.name + ' (' + LRI + clean(st.size) + PDI + ' سم)' + (st.opening ? ' — نوع الفتح: ' + st.opening : '') + (st.color ? ' [' + st.color + ']' : ''));
    });
    lines.push('• التنفيذ: ' + EXEC[state.exec]);
    var m = fabricMode();
    if (m === 'chair') lines.push('• لون قماش كرسي السفرة: ' + COLORS[state.color][0]);
    else if (m === 'full') lines.push('• القماش الأساسي: ' + FABRICS[state.fabric] + ' (' + COLORS[state.color][0] + ')');
    lines.push('• الخشب / الدهان: ' + WOODS[state.wood][0]);
    return WA + '?text=' + encodeURIComponent(lines.join('\n'));
  }

  function renderAll() {
    renderParts();
    renderSummary();
    Array.prototype.forEach.call(el.sections.children, function (b, i) {
      b.setAttribute('aria-pressed', String(i === state.sec));
    });
    Array.prototype.forEach.call(el.exec.children, function (b, i) {
      b.setAttribute('aria-pressed', String(i === state.exec));
    });
    Array.prototype.forEach.call(el.colors.children, function (b, i) {
      b.setAttribute('aria-pressed', String(i === state.color));
    });
    Array.prototype.forEach.call(el.woods.children, function (b, i) {
      b.setAttribute('aria-pressed', String(i === state.wood));
    });
    el.alert.textContent = '';
  }

  /* ---------- events ---------- */
  el.sections.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sec]');
    if (!b) return;
    initParts(+b.getAttribute('data-sec'));
    applyFabricSteps();
    renderAll();
  });

  el.parts.addEventListener('change', onPartInput);
  el.parts.addEventListener('input', onPartInput);

  function onPartInput(e) {
    var f = e.target.getAttribute('data-f');
    if (!f) return;
    var card = e.target.closest('[data-part]');
    if (!card) return;
    var st = state.parts[card.getAttribute('data-part')];
    if (!st) return;
    if (f === 'qty') st.qty = parseInt(e.target.value, 10) || 0;
    else if (f === 'size') {
      st.size = e.target.value;
      var ok = sizeOk(st.size);
      e.target.setAttribute('aria-invalid', ok ? 'false' : 'true');
      var err = card.querySelector('.fld__err');
      if (err) err.hidden = ok;
    }
    else if (f === 'color') st.color = e.target.value;
    else if (f === 'opening') st.opening = e.target.value;
    renderSummary();
  }

  el.exec.addEventListener('click', function (e) {
    var b = e.target.closest('[data-exec]');
    if (!b) return;
    state.exec = +b.getAttribute('data-exec');
    renderAll();
  });

  el.fabric.addEventListener('change', function () {
    state.fabric = parseInt(el.fabric.value, 10) || 0;
    renderSummary();
  });

  el.colors.addEventListener('click', function (e) {
    var b = e.target.closest('[data-color]');
    if (!b) return;
    state.color = +b.getAttribute('data-color');
    Array.prototype.forEach.call(el.colors.children, function (x, i) {
      x.setAttribute('aria-pressed', String(i === state.color));
    });
    renderSummary();
  });

  el.woods.addEventListener('click', function (e) {
    var b = e.target.closest('[data-wood]');
    if (!b) return;
    state.wood = +b.getAttribute('data-wood');
    Array.prototype.forEach.call(el.woods.children, function (x, i) {
      x.setAttribute('aria-pressed', String(i === state.wood));
    });
    renderSummary();
  });

  el.send.addEventListener('click', function () {
    if (!chosen().length) {
      el.alert.textContent = 'حدّد قطعة واحدة على الأقل قبل الإرسال.';
      return;
    }
    if (badSizes().length) {
      el.alert.textContent = 'فيه مقاس مكتوب غلط — صحّحه الأول قبل الإرسال.';
      return;
    }
    el.alert.textContent = '';
    window.open(buildMessage(), '_blank', 'noopener');
  });

  /* ---------- boot ---------- */
  initParts(0);
  buildSections();
  buildExec();
  buildFabric();
  buildSwatches();
  applyFabricSteps();
  renderAll();

  /* exposed for testing only */
  root.__cfg = { state: state, buildMessage: buildMessage, SECTIONS: SECTIONS, fabricMode: fabricMode };
})();
