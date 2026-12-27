/* handwriting-ocr.js — Section 1 of 2: Full Lowercase/Uppercase/Numbers/Punctuation + Word Snap */
(function() {
  var _scribbleOn = false;
  var _wordStrokes = [];
  var _curPts = [];
  var _commitTimer = null;
  var _activeField = null;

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

  var COMMON_WORDS = [
    'okay','ok','help','lord','jesus','god','pray','prayer','thank','thanks','grateful','gratitude',
    'peace','grace','faith','hope','love','joy','heart','soul','spirit','word','bible','amen','today',
    'morning','evening','night','family','bless','blessed','blessing','strength','trust','mercy','light',
    'healer','father','heavenly','wisdom','guide','guidance','comfort','rest','still','know','walk',
    'with','you','your','for','the','and','that','this','have','from','will','into','are','was','been',
    'my','me','we','us','our','his','him','her','she','he','they','them','all','not','but','can','do'
  ];

  function resample(pts, n) {
    if (pts.length < 2) return pts;
    var src = pts.map(function(p) { return { x: p.x, y: p.y }; });
    var total = 0;
    for (var i = 1; i < src.length; i++) total += Math.hypot(src[i].x - src[i - 1].x, src[i].y - src[i - 1].y);
    if (total < 1) return src;
    var step = total / (n - 1), out = [{ x: src[0].x, y: src[0].y }], acc = 0;
    for (var j = 1; j < src.length; j++) {
      var d = Math.hypot(src[j].x - src[j - 1].x, src[j].y - src[j - 1].y);
      while (acc + d >= step && out.length < n) {
        var t = (step - acc) / d;
        var nx = src[j - 1].x + t * (src[j].x - src[j - 1].x);
        var ny = src[j - 1].y + t * (src[j].y - src[j - 1].y);
        out.push({ x: nx, y: ny });
        src.splice(j, 0, { x: nx, y: ny });
        d = Math.hypot(src[j + 1].x - nx, src[j + 1].y - ny);
        acc = 0;
        j++;
      }
      acc += d;
    }
    while (out.length < n) out.push(src[src.length - 1]);
    return out;
  }

  function matchGlyph(strokes) {
    var flat = [];
    strokes.forEach(function(s) { s.forEach(function(p) { flat.push(p); }); });
    if (!flat.length) return '';
    var xs = flat.map(function(p) { return p.x; }), ys = flat.map(function(p) { return p.y; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs);
    var minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var w = maxX - minX, h = maxY - minY;
    if (w < 9 && h < 9) return '.';
    if (w > 16 && h < 8) return '-';
    if (h / Math.max(4, w) > 3.5 && strokes.length === 1) return 'l';

    var nw = Math.max(12, w), nh = Math.max(12, h);
    var norm = resample(flat.map(function(p) { return { x: (p.x - minX) / nw, y: (p.y - minY) / nh }; }), 24);
    var scored = Object.keys(TEMPLATES).map(function(ch) {
      var tpl = resample(TEMPLATES[ch].map(function(a) { return { x: a[0], y: a[1] }; }), 24);
      var dist = 0;
      for (var i = 0; i < 24; i++) dist += Math.hypot(norm[i].x - tpl[i].x, norm[i].y - tpl[i].y);
      return { ch: ch, dist: dist };
    }).sort(function(a, b) { return a.dist - b.dist; });
    return scored.slice(0, 3).map(function(x) { return x.ch; });
  }

  function snapToWord(candsList) {
    var raw = candsList.map(function(c) { return c[0] || ''; }).join('');
    if (raw.length < 2 || /^[0-9.,!?-]+$/.test(raw)) return raw;
    var best = raw, bestCost = 999;
    COMMON_WORDS.forEach(function(w) {
      if (Math.abs(w.length - raw.length) > 1) return;
      var cost = Math.abs(w.length - raw.length) * 1.5;
      var len = Math.min(w.length, candsList.length);
      for (var i = 0; i < len; i++) {
        var idx = (candsList[i] || []).indexOf(w[i]);
        cost += (idx === 0) ? 0 : (idx === 1) ? 0.6 : (idx === 2) ? 1.1 : 2.2;
      }
      if (cost < bestCost && cost <= len * 1.15) { bestCost = cost; best = w; }
    });
    return best;
  }

  function groupStrokesIntoWord(strokes) {
    if (!strokes.length) return '';
    var boxes = strokes.map(function(s) {
      var xs = s.map(function(p) { return p.x; }), ys = s.map(function(p) { return p.y; });
      return { minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), minY: Math.min.apply(null, ys), maxY: Math.max.apply(null, ys), pts: s };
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
    var candsList = groups.map(function(g) {
      var res = matchGlyph(g.map(function(x) { return x.pts; }));
      return Array.isArray(res) ? res : [res];
    });
    return snapToWord(candsList);
  }

  window._tlcHwInsert = function(textToAdd, isRaw) {
    var el = _activeField && document.body.contains(_activeField)
      ? _activeField
      : document.querySelector('#main textarea, #main input[type="text"]');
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
    if (typeof toast === 'function' && !isRaw) toast('Typed: "' + textToAdd + '"');
  };

  window._tlcHwState = {
    isOn: function() { return _scribbleOn; },
    toggle: function() {
      _scribbleOn = !_scribbleOn;
      _wordStrokes = [];
      window._tlcHwSyncUI();
      if (_scribbleOn && typeof toast === 'function') toast('Handwriting-to-Text active.');
    },
    onStrokeStart: function(x, y, clientX, clientY) {
      if (!_scribbleOn) return;
      clearTimeout(_commitTimer);
      var under = document.elementsFromPoint(clientX, clientY).find(function(n) {
        return n.tagName === 'TEXTAREA' || (n.tagName === 'INPUT' && n.type === 'text');
      });
      if (under) _activeField = under;
      _curPts = [{ x: x, y: y }];
    },
    onStrokeMove: function(x, y) {
      if (_scribbleOn && _curPts) _curPts.push({ x: x, y: y });
    },
    onStrokeEnd: function() {
      if (!_scribbleOn || !_curPts.length) return;
      _wordStrokes.push(_curPts);
      _curPts = [];
      clearTimeout(_commitTimer);
      _commitTimer = setTimeout(function() {
        var word = groupStrokesIntoWord(_wordStrokes);
        _wordStrokes = [];
        if (word) window._tlcHwInsert(word, false);
        if (typeof window.clearPageInk === 'function') window.clearPageInk();
      }, 900);
    }
  };
})();
/* handwriting-ocr.js — Section 2 of 2: Keyboard-Free Field Targeting & Auto-Convert */
(function() {
  window._tlcHwActiveField = null;

  window._tlcHwSyncUI = function() {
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
      subBar.style.cssText = 'position:fixed;bottom:calc(102px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:111;background:#fffdf8;border:1px solid #c69c3a;border-radius:999px;padding:4px 10px;display:flex;gap:6px;align-items:center;box-shadow:0 4px 14px rgba(14,55,62,0.16);';
      subBar.innerHTML =
        '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\' \',true)">␣ Space</button>' +
        '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\'. \',true)">.</button>' +
        '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\'\\n\',true)">↵ Line</button>' +
        '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;color:#a23b3b;" onclick="window._tlcHwInsert(\'BACK\',true)">⌫ Back</button>';
      document.body.appendChild(subBar);
    }
    subBar.style.display = 'flex';
  };

  // Override _tlcHwInsert to target the exact detected field without opening the keyboard
  var origInsert = window._tlcHwInsert;
  window._tlcHwInsert = function(textToAdd, isRaw) {
    var el = (window._tlcHwActiveField && document.body.contains(window._tlcHwActiveField))
      ? window._tlcHwActiveField
      : document.querySelector('#main textarea, #main input[type="text"]');
    if (!el) {
      if (typeof origInsert === 'function') origInsert(textToAdd, isRaw);
      return;
    }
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
    if (typeof toast === 'function' && !isRaw) toast('Typed: "' + textToAdd + '"');
  };

  function hookInkCanvas() {
    var cvs = document.getElementById('tlcInkCanvas');
    if (cvs && !cvs.dataset.hwHooked) {
      cvs.dataset.hwHooked = '1';
      cvs.addEventListener('pointerdown', function(e) {
        if (!window._tlcHwState || !window._tlcHwState.isOn()) return;
        if (document.activeElement && document.activeElement.blur) {
          document.activeElement.blur();
        }
        var prevPE = cvs.style.pointerEvents;
        cvs.style.pointerEvents = 'none';
        var elUnder = document.elementFromPoint(e.clientX, e.clientY);
        cvs.style.pointerEvents = prevPE;

        var field = elUnder && elUnder.closest('textarea, input[type="text"]');
        if (!field) {
          field = document.querySelector('#main textarea, #main input[type="text"]');
        }
        if (field) {
          window._tlcHwActiveField = field;
        }
        var r = cvs.getBoundingClientRect();
        window._tlcHwState.onStrokeStart(
          e.clientX - r.left,
          e.clientY - r.top,
          e.clientX,
          e.clientY
        );
      }, true);

      cvs.addEventListener('pointermove', function(e) {
        if (!window._tlcHwState || !window._tlcHwState.isOn()) return;
        var r = cvs.getBoundingClientRect();
        window._tlcHwState.onStrokeMove(e.clientX - r.left, e.clientY - r.top);
      }, true);

      var finish = function() {
        if (window._tlcHwState && window._tlcHwState.isOn()) {
          window._tlcHwState.onStrokeEnd();
        }
      };
      cvs.addEventListener('pointerup', finish, true);
      cvs.addEventListener('pointercancel', finish, true);
    }
    window._tlcHwSyncUI();
  }

  setInterval(hookInkCanvas, 300);
})();
