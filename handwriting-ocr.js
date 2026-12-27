/* handwriting-ocr.js — Section 1 of 2: Print + Connected-Word Recognizer */
(function() {
  var _scribbleOn = false;
  var _wordStrokes = [];
  var _commitTimer = null;

  var TEMPLATES = {
    a: [[0.8,0.3],[0.3,0.2],[0.1,0.55],[0.3,0.95],[0.8,0.8],[0.8,0.2],[0.85,1]],
    b: [[0.15,0],[0.15,1],[0.15,0.45],[0.8,0.5],[0.85,0.85],[0.15,1]],
    c: [[0.85,0.25],[0.35,0.1],[0.1,0.55],[0.35,0.95],[0.85,0.85]],
    d: [[0.8,0.3],[0.2,0.45],[0.2,0.85],[0.8,0.95],[0.8,0],[0.8,1]],
    e: [[0.15,0.55],[0.85,0.55],[0.8,0.2],[0.3,0.15],[0.1,0.55],[0.35,0.95],[0.85,0.85]],
    f: [[0.8,0.1],[0.45,0],[0.4,0.5],[0.4,1],[0.15,0.45],[0.75,0.45]],
    g: [[0.8,0.2],[0.25,0.15],[0.15,0.5],[0.75,0.55],[0.8,0.2],[0.8,0.9],[0.3,1]],
    h: [[0.15,0],[0.15,1],[0.15,0.5],[0.6,0.35],[0.85,0.55],[0.85,1]],
    i: [[0.5,0.3],[0.5,1]],
    j: [[0.6,0.25],[0.6,0.85],[0.3,1],[0.1,0.85]],
    k: [[0.15,0],[0.15,1],[0.8,0.35],[0.2,0.65],[0.85,1]],
    l: [[0.45,0],[0.45,0.9],[0.75,1]],
    m: [[0.05,1],[0.05,0.35],[0.3,0.35],[0.5,0.95],[0.5,0.35],[0.8,0.35],[0.95,1]],
    n: [[0.15,1],[0.15,0.35],[0.55,0.35],[0.85,0.55],[0.85,1]],
    o: [[0.5,0.15],[0.15,0.4],[0.15,0.75],[0.5,0.95],[0.85,0.75],[0.85,0.4],[0.5,0.15]],
    p: [[0.2,0.25],[0.2,1],[0.2,0.3],[0.8,0.35],[0.8,0.65],[0.2,0.7]],
    q: [[0.8,0.3],[0.2,0.35],[0.2,0.65],[0.8,0.7],[0.8,0.25],[0.8,1]],
    r: [[0.2,1],[0.2,0.35],[0.5,0.3],[0.85,0.4]],
    s: [[0.8,0.25],[0.3,0.15],[0.15,0.4],[0.85,0.7],[0.6,0.95],[0.15,0.85]],
    t: [[0.45,0.05],[0.45,0.9],[0.75,0.95],[0.15,0.35],[0.8,0.35]],
    u: [[0.15,0.3],[0.15,0.85],[0.5,0.95],[0.85,0.8],[0.85,0.3],[0.85,1]],
    v: [[0.15,0.3],[0.5,0.95],[0.85,0.3]],
    w: [[0.05,0.3],[0.28,0.95],[0.5,0.45],[0.72,0.95],[0.95,0.3]],
    x: [[0.15,0.3],[0.85,0.95],[0.5,0.62],[0.85,0.3],[0.15,0.95]],
    y: [[0.15,0.25],[0.5,0.65],[0.85,0.25],[0.45,0.75],[0.2,1]],
    z: [[0.15,0.3],[0.85,0.3],[0.15,0.95],[0.85,0.95]],
    '0': [[0.5,0],[0.15,0.3],[0.15,0.7],[0.5,1],[0.85,0.7],[0.85,0.3],[0.5,0]],
    '1': [[0.35,0.15],[0.5,0],[0.5,1]],
    '2': [[0.15,0.25],[0.5,0],[0.85,0.25],[0.15,1],[0.85,1]],
    '3': [[0.15,0.15],[0.8,0.25],[0.4,0.5],[0.85,0.75],[0.15,0.9]],
    '4': [[0.7,1],[0.7,0],[0.1,0.65],[0.9,0.65]],
    '5': [[0.85,0],[0.2,0],[0.2,0.45],[0.8,0.55],[0.8,0.85],[0.15,0.95]],
    '6': [[0.75,0.1],[0.25,0.35],[0.15,0.75],[0.5,1],[0.85,0.75],[0.5,0.55],[0.15,0.7]],
    '7': [[0.15,0],[0.85,0],[0.4,1]],
    '8': [[0.5,0.5],[0.2,0.25],[0.5,0],[0.8,0.25],[0.5,0.5],[0.2,0.75],[0.5,1],[0.8,0.75],[0.5,0.5]],
    '9': [[0.8,0.35],[0.5,0.5],[0.15,0.3],[0.5,0],[0.8,0.3],[0.75,1]],
    '?': [[0.2,0.2],[0.5,0],[0.8,0.25],[0.5,0.6],[0.5,0.95]],
    '!': [[0.5,0],[0.5,0.7],[0.5,0.98]],
    ',': [[0.55,0.65],[0.4,1]]
  };

  var DICT = [
    'hello','hi','hey','okay','ok','help','lord','jesus','god','pray','prayer','praying','thank','thanks',
    'grateful','gratitude','peace','grace','faith','hope','love','joy','heart','soul','spirit','word','bible',
    'amen','today','morning','evening','night','family','bless','blessed','blessing','strength','trust','mercy',
    'light','healer','father','heavenly','wisdom','guide','guidance','comfort','rest','still','know','walk',
    'with','you','your','for','the','and','that','this','have','from','will','into','are','was','been','good',
    'my','me','we','us','our','his','him','her','she','he','they','them','all','not','but','can','do','yes','no'
  ];

  function resampleClean(pts, n) {
    if (!pts || pts.length === 0) return [];
    if (pts.length === 1) return Array(n).fill({ x: pts[0].x, y: pts[0].y });
    var total = 0;
    for (var i = 1; i < pts.length; i++) {
      total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    }
    if (total < 1) return Array(n).fill({ x: pts[0].x, y: pts[0].y });
    var step = total / (n - 1), out = [{ x: pts[0].x, y: pts[0].y }], distAcc = 0;
    for (var j = 1; j < pts.length && out.length < n; j++) {
      var p1 = pts[j - 1], p2 = pts[j];
      var seg = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      if (seg === 0) continue;
      while (distAcc + seg >= step && out.length < n) {
        var t = (step - distAcc) / seg;
        var nx = p1.x + t * (p2.x - p1.x), ny = p1.y + t * (p2.y - p1.y);
        out.push({ x: nx, y: ny });
        p1 = { x: nx, y: ny };
        seg = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        distAcc = 0;
      }
      distAcc += seg;
    }
    while (out.length < n) out.push({ x: pts[pts.length - 1].x, y: pts[pts.length - 1].y });
    return out;
  }

  var TPL_CACHE = {};
  Object.keys(TEMPLATES).forEach(function(ch) {
    TPL_CACHE[ch] = resampleClean(TEMPLATES[ch].map(function(a) { return { x: a[0], y: a[1] }; }), 24);
  });

  function scoreSingleBox(pts) {
    if (!pts || !pts.length) return [''];
    var xs = pts.map(function(p) { return p.x; }), ys = pts.map(function(p) { return p.y; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var w = maxX - minX, h = maxY - minY;
    if (w < 9 && h < 9) return ['.'];
    if (w > 16 && h < 8) return ['-'];
    if (h / Math.max(4, w) > 3.4) return ['l', 'i', '1'];

    var nw = Math.max(12, w), nh = Math.max(12, h);
    var norm = resampleClean(pts.map(function(p) { return { x: (p.x - minX) / nw, y: (p.y - minY) / nh }; }), 24);
    var scored = Object.keys(TPL_CACHE).map(function(ch) {
      var tpl = TPL_CACHE[ch], dist = 0;
      for (var i = 0; i < 24; i++) dist += Math.hypot(norm[i].x - tpl[i].x, norm[i].y - tpl[i].y);
      return { ch: ch, dist: dist };
    }).sort(function(a, b) { return a.dist - b.dist; });
    return scored.slice(0, 4).map(function(x) { return x.ch; });
  }

  function splitConnectedStroke(pts) {
    var xs = pts.map(function(p) { return p.x; }), ys = pts.map(function(p) { return p.y; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var w = maxX - minX, h = Math.max(18, maxY - minY);
    var estChars = Math.round(w / (h * 0.62));
    if (estChars <= 1) return [pts];
    var sliceW = w / estChars, slices = [];
    for (var k = 0; k < estChars; k++) {
      var x0 = minX + k * sliceW - sliceW * 0.12;
      var x1 = minX + (k + 1) * sliceW + sliceW * 0.12;
      var sub = pts.filter(function(p) { return p.x >= x0 && p.x <= x1; });
      if (sub.length >= 2) slices.push(sub);
    }
    return slices.length ? slices : [pts];
  }

  function recognizeWord(strokes) {
    if (!strokes.length) return '';
    var boxes = strokes.map(function(s) {
      var xs = s.map(function(p) { return p.x; }), ys = s.map(function(p) { return p.y; });
      return { minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), pts: s };
    }).sort(function(a, b) { return a.minX - b.minX; });

    var groups = [[boxes[0]]], curMaxX = boxes[0].maxX;
    for (var i = 1; i < boxes.length; i++) {
      var b = boxes[i], overlap = Math.min(curMaxX, b.maxX) - b.minX;
      var w = Math.max(10, b.maxX - b.minX);
      if (overlap > w * 0.25) {
        groups[groups.length - 1].push(b);
        curMaxX = Math.max(curMaxX, b.maxX);
      } else {
        groups.push([b]);
        curMaxX = b.maxX;
      }
    }

    var candsList = [];
    groups.forEach(function(g) {
      var flat = [];
      g.forEach(function(item) { item.pts.forEach(function(p) { flat.push(p); }); });
      if (g.length === 1) {
        splitConnectedStroke(flat).forEach(function(chunk) { candsList.push(scoreSingleBox(chunk)); });
      } else {
        candsList.push(scoreSingleBox(flat));
      }
    });

    var raw = candsList.map(function(c) { return c[0] || ''; }).join('');
    if (raw.length < 2 || /^[0-9.,!?-]+$/.test(raw)) return raw;
    var best = raw, bestCost = 999;
    DICT.forEach(function(w) {
      if (Math.abs(w.length - raw.length) > 1) return;
      var cost = Math.abs(w.length - raw.length) * 1.4;
      var len = Math.min(w.length, candsList.length);
      for (var i = 0; i < len; i++) {
        var idx = (candsList[i] || []).indexOf(w[i]);
        cost += (idx === 0) ? 0 : (idx === 1) ? 0.5 : (idx === 2) ? 0.9 : (idx === 3) ? 1.3 : 2.1;
      }
      if (cost < bestCost && cost <= len * 1.25) { bestCost = cost; best = w; }
    });
    return best;
  }

  window._tlcHwState = {
    isOn: function() { return _scribbleOn; },
    toggle: function() {
      _scribbleOn = !_scribbleOn;
      _wordStrokes = [];
      clearTimeout(_commitTimer);
      if (typeof window._tlcHwSyncUI === 'function') window._tlcHwSyncUI('');
      if (_scribbleOn && typeof toast === 'function') toast('Handwriting-to-Text active.');
    },
    feedStroke: function(pts, clientX, clientY) {
      if (!_scribbleOn || !pts || !pts.length) return;
      if (typeof window._tlcHwLocateField === 'function') window._tlcHwLocateField(clientX, clientY);
      _wordStrokes.push(pts.slice());
      var preview = recognizeWord(_wordStrokes);
      if (typeof window._tlcHwSyncUI === 'function') window._tlcHwSyncUI(preview);
      clearTimeout(_commitTimer);
      _commitTimer = setTimeout(function() {
        var finalWord = recognizeWord(_wordStrokes);
        _wordStrokes = [];
        if (typeof window._tlcHwSyncUI === 'function') window._tlcHwSyncUI('');
        if (finalWord && typeof window._tlcHwInsert === 'function') {
          window._tlcHwInsert(finalWord, false);
        }
        if (typeof window.clearPageInk === 'function') window.clearPageInk();
      }, 850);
    }
  };
})();
/* handwriting-ocr.js — Section 2 of 2: Live Preview Pill, Field Insertion & Toolbar */
(function() {
  window._tlcHwActiveField = null;
  var _livePreview = '';

  window._tlcHwLocateField = function(clientX, clientY) {
    var cvs = document.getElementById('tlcInkCanvas');
    if (cvs && clientX != null && clientY != null) {
      var prevPE = cvs.style.pointerEvents;
      cvs.style.pointerEvents = 'none';
      var stack = document.elementsFromPoint(clientX, clientY) || [];
      cvs.style.pointerEvents = prevPE;
      var hit = stack.find(function(n) {
        return n.tagName === 'TEXTAREA' || (n.tagName === 'INPUT' && n.type === 'text');
      });
      if (hit) {
        window._tlcHwActiveField = hit;
        return hit;
      }
    }
    if (window._tlcHwActiveField && document.body.contains(window._tlcHwActiveField)) {
      return window._tlcHwActiveField;
    }
    var fallback = document.querySelector('#main textarea') || document.querySelector('#main input[type="text"]');
    if (fallback) window._tlcHwActiveField = fallback;
    return fallback;
  };

  window._tlcHwInsert = function(textToAdd, isRaw) {
    var el = window._tlcHwLocateField(null, null);
    if (!el) return;
    if (isRaw) {
      if (textToAdd === 'BACK') el.value = el.value.slice(0, -1);
      else el.value += textToAdd;
    } else {
      var isPunct = /^[.,!?-]+$/.test(textToAdd);
      var sep = (!isPunct && el.value && !/[\s\n]$/.test(el.value)) ? ' ' : '';
      var formatted = (!isPunct && (!el.value || /[.!?]\s*$/.test(el.value)))
        ? textToAdd.charAt(0).toUpperCase() + textToAdd.slice(1)
        : textToAdd;
      el.value += sep + formatted;
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  window._tlcHwSyncUI = function(previewWord) {
    if (typeof previewWord === 'string') _livePreview = previewWord;
    var bar = document.getElementById('tlcPenToolbar');
    if (!bar) return;
    var on = window._tlcHwState && window._tlcHwState.isOn();

    var btn = document.getElementById('tlcScribbleBtn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'tlcScribbleBtn';
      btn.type = 'button';
      btn.className = 'btn sm';
      btn.title = 'Handwriting to Text';
      btn.setAttribute('aria-label', 'Handwriting to Text');
      btn.style.cssText = 'padding:4px 8px;font-size:13px;border-color:#c69c3a;flex-shrink:0;';
      btn.onclick = function() { window._tlcHwState.toggle(); };
      bar.insertBefore(btn, bar.firstChild);
    }
    btn.style.background = on ? '#154c54' : '#fffdf8';
    btn.style.color = on ? '#fffaf0' : '#0f4a53';
    btn.innerHTML = '📝';

    var subBar = document.getElementById('tlcScribbleKeys');
    if (!on || bar.style.display === 'none') {
      if (subBar) subBar.style.display = 'none';
      return;
    }
    if (!subBar) {
      subBar = document.createElement('div');
      subBar.id = 'tlcScribbleKeys';
      subBar.style.cssText = 'position:fixed;bottom:calc(102px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:111;background:#fffdf8;border:1px solid #c69c3a;border-radius:999px;padding:4px 10px;display:flex;gap:6px;align-items:center;box-shadow:0 4px 14px rgba(14,55,62,0.16);max-width:94vw;';
      document.body.appendChild(subBar);
    }
    var previewBadge = _livePreview
      ? '<span style="background:#154c54;color:#fffaf0;padding:2px 9px;border-radius:999px;font-size:11.5px;font-weight:700;">' + _livePreview + '</span>'
      : '';
    subBar.innerHTML =
      previewBadge +
      '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\' \',true)">␣ Space</button>' +
      '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\'. \',true)">.</button>' +
      '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\'\\n\',true)">↵ Line</button>' +
      '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;color:#a23b3b;" onclick="window._tlcHwInsert(\'BACK\',true)">⌫ Back</button>';
    subBar.style.display = 'flex';
  };

  setInterval(function() { window._tlcHwSyncUI(); }, 300);
})();
