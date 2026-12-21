/* handwriting-ocr.js — Section 1 of 2: Stroke Recognizer & Field Insertion */
(function() {
  var _scribbleOn = false;
  var _wordStrokes = [];
  var _curPts = [];
  var _commitTimer = null;
  var _activeField = null;

  var TEMPLATES = {
    A: [[0.5,0],[0,1],[0.5,0],[1,1],[0.2,0.6],[0.8,0.6]],
    B: [[0,0],[0,1],[0,0],[0.8,0.2],[0,0.5],[0.9,0.75],[0,1]],
    C: [[0.9,0.15],[0.3,0],[0,0.5],[0.3,1],[0.9,0.85]],
    D: [[0,0],[0,1],[0,0],[0.85,0.25],[0.85,0.75],[0,1]],
    E: [[0.9,0],[0,0],[0,0.5],[0.7,0.5],[0,0.5],[0,1],[0.9,1]],
    F: [[0.9,0],[0,0],[0,0.5],[0.7,0.5],[0,0.5],[0,1]],
    G: [[0.9,0.2],[0.3,0],[0,0.5],[0.3,1],[0.9,0.8],[0.9,0.55],[0.55,0.55]],
    H: [[0,0],[0,1],[0,0.5],[1,0.5],[1,0],[1,1]],
    I: [[0.5,0],[0.5,1]],
    J: [[0.75,0],[0.75,0.8],[0.45,1],[0.15,0.8]],
    K: [[0,0],[0,1],[0.9,0],[0,0.5],[0.95,1]],
    L: [[0,0],[0,1],[0.9,1]],
    M: [[0,1],[0,0],[0.5,0.6],[1,0],[1,1]],
    N: [[0,1],[0,0],[1,1],[1,0]],
    O: [[0.5,0],[0.1,0.3],[0.1,0.7],[0.5,1],[0.9,0.7],[0.9,0.3],[0.5,0]],
    P: [[0,1],[0,0],[0.85,0.15],[0.85,0.45],[0,0.55]],
    Q: [[0.5,0],[0.1,0.3],[0.1,0.7],[0.5,1],[0.9,0.7],[0.9,0.3],[0.5,0],[0.65,0.7],[1,1]],
    R: [[0,1],[0,0],[0.85,0.15],[0.85,0.45],[0,0.55],[0.95,1]],
    S: [[0.85,0.15],[0.3,0],[0.1,0.25],[0.9,0.75],[0.6,1],[0.1,0.85]],
    T: [[0,0],[1,0],[0.5,0],[0.5,1]],
    U: [[0,0],[0,0.8],[0.5,1],[1,0.8],[1,0]],
    V: [[0,0],[0.5,1],[1,0]],
    W: [[0,0],[0.25,1],[0.5,0.4],[0.75,1],[1,0]],
    X: [[0,0],[1,1],[0.5,0.5],[1,0],[0,1]],
    Y: [[0,0],[0.5,0.5],[1,0],[0.5,0.5],[0.5,1]],
    Z: [[0,0],[1,0],[0,1],[1,1]]
  };

  function resample(pts, n) {
    if (pts.length < 2) return pts;
    var total = 0;
    for (var i = 1; i < pts.length; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (total < 1) return pts;
    var step = total / (n - 1), out = [{ x: pts[0].x, y: pts[0].y }], acc = 0;
    for (var j = 1; j < pts.length; j++) {
      var d = Math.hypot(pts[j].x - pts[j - 1].x, pts[j].y - pts[j - 1].y);
      while (acc + d >= step && out.length < n) {
        var t = (step - acc) / d;
        var nx = pts[j - 1].x + t * (pts[j].x - pts[j - 1].x);
        var ny = pts[j - 1].y + t * (pts[j].y - pts[j - 1].y);
        out.push({ x: nx, y: ny });
        pts.splice(j, 0, { x: nx, y: ny });
        d = Math.hypot(pts[j + 1].x - nx, pts[j + 1].y - ny);
        acc = 0;
        j++;
      }
      acc += d;
    }
    while (out.length < n) out.push(pts[pts.length - 1]);
    return out;
  }

  function normalizePts(pts) {
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(function(p) {
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    });
    var w = Math.max(12, maxX - minX), h = Math.max(12, maxY - minY);
    if (h / w > 3.2 && pts.length < 18) return null; // 'I' or 'l' shortcut
    return resample(pts.map(function(p) { return { x: (p.x - minX) / w, y: (p.y - minY) / h }; }), 24);
  }

  function matchGlyph(strokes) {
    var flat = [];
    strokes.forEach(function(s) { s.forEach(function(p) { flat.push(p); }); });
    if (flat.length < 3) return '';
    var norm = normalizePts(flat);
    if (!norm) return 'i';
    var bestChar = 'a', bestScore = Infinity;
    Object.keys(TEMPLATES).forEach(function(ch) {
      var tpl = resample(TEMPLATES[ch].map(function(a) { return { x: a[0], y: a[1] }; }), 24);
      var dist = 0;
      for (var i = 0; i < 24; i++) dist += Math.hypot(norm[i].x - tpl[i].x, norm[i].y - tpl[i].y);
      if (dist < bestScore) { bestScore = dist; bestChar = ch.toLowerCase(); }
    });
    return bestChar;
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
      if (overlap > w * 0.28) {
        groups[groups.length - 1].push(b);
        curMaxX = Math.max(curMaxX, b.maxX);
      } else {
        groups.push([b]);
        curMaxX = b.maxX;
      }
    }
    return groups.map(function(g) { return matchGlyph(g.map(function(x) { return x.pts; })); }).join('');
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
      var sep = (el.value && !/[\s\n]$/.test(el.value)) ? ' ' : '';
      var formatted = (!el.value || /[.!?]\s*$/.test(el.value))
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
      if (_scribbleOn && typeof toast === 'function') {
        toast('Scribble active — handwrite anywhere; pauses auto-type into your entry.');
      }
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
      }, 850);
    }
  };
})();
/* handwriting-ocr.js — Section 2 of 2: Toolbar Button & Canvas Hook */
(function() {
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
      btn.style.cssText = 'padding:4px 8px;font-size:11.5px;border-color:#c69c3a;';
      btn.onclick = function() { window._tlcHwState.toggle(); };
      bar.insertBefore(btn, bar.firstChild);
    }
    btn.style.background = on ? '#154c54' : '#fffdf8';
    btn.style.color = on ? '#fffaf0' : '#0f4a53';
    btn.innerHTML = on ? '🔤 Scribble: ON' : '🔤 Scribble';

    var subBar = document.getElementById('tlcScribbleKeys');
    if (!on || bar.style.display === 'none') {
      if (subBar) subBar.style.display = 'none';
      return;
    }
    if (!subBar) {
      subBar = document.createElement('div');
      subBar.id = 'tlcScribbleKeys';
      subBar.style.cssText = 'position:fixed;bottom:calc(104px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:111;background:#fffdf8;border:1px solid #c69c3a;border-radius:999px;padding:4px 10px;display:flex;gap:6px;align-items:center;box-shadow:0 4px 14px rgba(14,55,62,0.16);';
      subBar.innerHTML =
        '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\' \',true)">␣ Space</button>' +
        '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\'. \',true)">.</button>' +
        '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;" onclick="window._tlcHwInsert(\'\\n\',true)">↵ Line</button>' +
        '<button type="button" class="btn sm" style="padding:3px 10px;font-size:11px;color:#a23b3b;" onclick="window._tlcHwInsert(\'BACK\',true)">⌫ Back</button>';
      document.body.appendChild(subBar);
    }
    subBar.style.display = 'flex';
  };

  function hookInkCanvas() {
    var cvs = document.getElementById('tlcInkCanvas');
    if (cvs && !cvs.dataset.hwHooked) {
      cvs.dataset.hwHooked = '1';
      cvs.addEventListener('pointerdown', function(e) {
        if (!window._tlcHwState || !window._tlcHwState.isOn()) return;
        var r = cvs.getBoundingClientRect();
        window._tlcHwState.onStrokeStart(e.clientX - r.left, e.clientY - r.top, e.clientX, e.clientY);
      }, true);
      cvs.addEventListener('pointermove', function(e) {
        if (!window._tlcHwState || !window._tlcHwState.isOn()) return;
        var r = cvs.getBoundingClientRect();
        window._tlcHwState.onStrokeMove(e.clientX - r.left, e.clientY - r.top);
      }, true);
      var finish = function() {
        if (window._tlcHwState && window._tlcHwState.isOn()) window._tlcHwState.onStrokeEnd();
      };
      cvs.addEventListener('pointerup', finish, true);
      cvs.addEventListener('pointercancel', finish, true);
    }
    window._tlcHwSyncUI();
  }

  setInterval(hookInkCanvas, 350);
})();
