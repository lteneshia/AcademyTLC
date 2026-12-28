/* stylus-pen.js — Section 1 of 2: Ink Storage, Rendering & Tool Controls */
(function() {
  var INK_PREFIX = 'tlc_ink_page_v1_';
  var _penActive = false;
  var _penTool = 'pen';
  var _penColor = '#0f4a53';
  var _penSize = 2.4;
  var _strokes = [];
  var _curStroke = null;
  var _isDrawing = false;
  var _pinch = null;
  var _pageZoom = 1;

  function getInkPageKey() {
    var v = (typeof UI !== 'undefined' && UI.view) ? UI.view : 'today';
    var d = (typeof getActiveSpreadDate === 'function') ? getActiveSpreadDate() : '';
    if (v === 'bible' && typeof UI !== 'undefined') return INK_PREFIX + 'bible_' + (UI.bibleBook || 'Genesis') + '_' + (UI.bibleChapter || 1);
    if (v === 'calendar' && typeof UI !== 'undefined') return INK_PREFIX + 'cal_' + (UI.month || '');
    return INK_PREFIX + v + (d ? '_' + d : '');
  }

  function loadPageInk() {
    try {
      var raw = localStorage.getItem(getInkPageKey());
      _strokes = raw ? JSON.parse(raw) : [];
    } catch (e) { _strokes = []; }
  }

  function savePageInk() {
    try { localStorage.setItem(getInkPageKey(), JSON.stringify(_strokes)); } catch (e) {}
  }

  function redrawInkCanvas() {
    var cvs = document.getElementById('tlcInkCanvas');
    if (!cvs) return;
    var ctx = cvs.getContext('2d');
    var dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cvs.width / dpr, cvs.height / dpr);

    _strokes.forEach(function(st) {
      if (!st.pts || st.pts.length < 1) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (st.tool === 'highlighter') {
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = 16;
      } else {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = st.color;
        ctx.lineWidth = st.size || 2.4;
      }
      ctx.beginPath();
      ctx.moveTo(st.pts[0].x, st.pts[0].y);
      for (var i = 1; i < st.pts.length; i++) {
        var p = st.pts[i];
        if (st.tool === 'pen' && p.p) {
          ctx.lineWidth = Math.max(1.2, (st.size || 2.4) * (0.55 + p.p * 0.9));
        }
        ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    });
  }

    window.toggleStylusMode = function() {
    _penActive = !_penActive;
    document.body.classList.toggle('pen-writing-active', _penActive);
    if (!_penActive && _pageZoom !== 1) {
      _pageZoom = 1;
      var shell = document.querySelector('.journal-book-shell');
      if (shell) shell.style.zoom = '';
    }
    syncInkLayer();
    updatePenToolbar();
    if (_penActive && typeof toast === 'function') {
      toast('Pen active — draw with 1 finger, scroll/zoom with 2 fingers.');
    }
  };


  window.setPenTool = function(tool, color, size) {
    _penTool = tool;
    if (color) _penColor = color;
    if (size) _penSize = size;
    updatePenToolbar();
  };

  window.undoPenStroke = function() {
    _strokes.pop();
    savePageInk();
    redrawInkCanvas();
  };

  window.clearPageInk = function() {
    if (!_strokes.length) return;
    _strokes = [];
    savePageInk();
    redrawInkCanvas();
    if (typeof toast === 'function') toast('Page ink cleared.');
  };

  function eraseAtPoint(x, y) {
    var before = _strokes.length;
    _strokes = _strokes.filter(function(st) {
      return !st.pts.some(function(pt) { return Math.hypot(pt.x - x, pt.y - y) < 16; });
    });
    if (_strokes.length !== before) { savePageInk(); redrawInkCanvas(); }
  }
  /* stylus-pen.js — Section 2 of 2: 1-Finger Draw, 2-Finger Scroll/Zoom, OCR Hook & Toolbar */
  function bindInkEvents(cvs) {
    if (cvs.dataset.inkBound) return;
    cvs.dataset.inkBound = '1';

    cvs.addEventListener('touchstart', function(e) {
      if (!_penActive) return;
      if (e.touches.length === 2) {
        if (_isDrawing) {
          _isDrawing = false;
          _strokes.pop();
          _curStroke = null;
          redrawInkCanvas();
        }
        var t0 = e.touches[0], t1 = e.touches[1];
        _pinch = {
          mx: (t0.clientX + t1.clientX) / 2,
          my: (t0.clientY + t1.clientY) / 2,
          dist: Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY),
          zoom: _pageZoom
        };
      }
    }, { passive: true });

    cvs.addEventListener('touchmove', function(e) {
      if (!_penActive || e.touches.length !== 2 || !_pinch) return;
      e.preventDefault();
      var t0 = e.touches[0], t1 = e.touches[1];
      var mx = (t0.clientX + t1.clientX) / 2;
      var my = (t0.clientY + t1.clientY) / 2;
      var dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);

      window.scrollBy(_pinch.mx - mx, _pinch.my - my);
      _pinch.mx = mx;
      _pinch.my = my;

      var deltaDist = dist - _pinch.dist;
      if (Math.abs(deltaDist) > 28 && _pinch.dist > 10) {
        var effectiveRatio = (dist - (deltaDist > 0 ? 28 : -28)) / _pinch.dist;
        _pageZoom = Math.max(0.95, Math.min(2.2, _pinch.zoom * effectiveRatio));
        var shell = document.querySelector('.journal-book-shell');
        if (shell) shell.style.zoom = _pageZoom.toFixed(2);
      }
    }, { passive: false });

    cvs.addEventListener('touchend', function(e) {
      if (e.touches.length < 2) _pinch = null;
    }, { passive: true });

     cvs.addEventListener('pointerdown', function(e) {
      if (!_penActive || _pinch) return;
      if (e.button && e.button !== 0) return;

      // Check if the user touched inside a text box
      var prevPE = cvs.style.pointerEvents;
      cvs.style.pointerEvents = 'none';
      var under = document.elementFromPoint(e.clientX, e.clientY);
      var textField = under && under.closest('textarea, input[type="text"], input[type="search"], [contenteditable="true"]');

      if (textField) {
        // Leave canvas pointer-events: none while writing in this text box so OS Scribble/Handwriting works natively
        // Restore canvas ink once the user taps outside the text box
        var restoreCanvas = function(ev) {
          if (!ev.target.closest('textarea, input[type="text"], input[type="search"], [contenteditable="true"]')) {
            if (_penActive) cvs.style.pointerEvents = 'auto';
            document.removeEventListener('pointerdown', restoreCanvas, true);
          }
        };
        document.addEventListener('pointerdown', restoreCanvas, true);
        return;
      }

      cvs.style.pointerEvents = prevPE;
      e.preventDefault();
      cvs.setPointerCapture(e.pointerId);
      var r = cvs.getBoundingClientRect();
      var x = (e.clientX - r.left) / _pageZoom, y = (e.clientY - r.top) / _pageZoom;
      _isDrawing = true;
      if (_penTool === 'eraser') { eraseAtPoint(x, y); return; }
      _curStroke = { tool: _penTool, color: _penColor, size: _penSize, pts: [{ x: x, y: y, p: e.pressure || 0.5 }] };
      _strokes.push(_curStroke);
      redrawInkCanvas();
    });



    cvs.addEventListener('pointermove', function(e) {
      if (!_isDrawing || !_penActive || _pinch) return;
      e.preventDefault();
      var r = cvs.getBoundingClientRect();
      var x = (e.clientX - r.left) / _pageZoom, y = (e.clientY - r.top) / _pageZoom;
      if (_penTool === 'eraser') { eraseAtPoint(x, y); return; }
      if (_curStroke) {
        _curStroke.pts.push({ x: x, y: y, p: e.pressure || 0.5 });
        redrawInkCanvas();
      }
    });

    var endStroke = function() {
      if (!_isDrawing) return;
      _isDrawing = false;
      var finished = _curStroke;
      _curStroke = null;
      if (window._tlcHwState && window._tlcHwState.isOn() && finished && finished.pts) {
        window._tlcHwState.feedStroke(finished.pts, cvs._lastClientX, cvs._lastClientY);
      } else {
        savePageInk();
      }
    };
    cvs.addEventListener('pointerup', endStroke);
    cvs.addEventListener('pointercancel', endStroke);
  }

  function updatePenToolbar() {
    var bar = document.getElementById('tlcPenToolbar');
    var btn = document.getElementById('tlcPenToggleBtn');
    if (btn) {
      btn.style.background = _penActive ? '#c69c3a' : '';
      btn.style.color = _penActive ? '#fffaf0' : '';
      btn.innerHTML = _penActive ? '✒️ Done' : '✒️ Pen';
    }
    if (!bar) return;
    if (!_penActive) { bar.style.display = 'none'; return; }
    bar.style.display = 'flex';
    var inkColors = ['#0f4a53', '#142b44', '#c69c3a', '#a23b3b'];
    bar.innerHTML =
      inkColors.map(function(c) {
        var sel = (_penTool !== 'eraser' && _penColor === c);
        return '<button type="button" onclick="setPenTool(\'' + (_penTool === 'eraser' ? 'pen' : _penTool) + '\',\'' + c + '\')" style="width:20px;height:20px;border-radius:50%;background:' + c + ';border:2px solid ' + (sel ? '#fff' : 'transparent') + ';box-shadow:' + (sel ? '0 0 0 1.5px #0f4a53' : 'none') + ';cursor:pointer;padding:0;flex-shrink:0;"></button>';
      }).join('') +
      '<button type="button" class="btn sm ' + (_penTool === 'pen' ? 'pri' : '') + '" style="padding:4px 8px;font-size:11.5px;" onclick="setPenTool(\'pen\')">✒️</button>' +
      '<button type="button" class="btn sm ' + (_penTool === 'highlighter' ? 'pri' : '') + '" style="padding:4px 8px;font-size:11.5px;" onclick="setPenTool(\'highlighter\')">🖍️</button>' +
      '<button type="button" class="btn sm ' + (_penTool === 'eraser' ? 'pri' : '') + '" style="padding:4px 8px;font-size:11.5px;" onclick="setPenTool(\'eraser\')">⌫</button>' +
      '<button type="button" class="btn sm" style="padding:4px 8px;font-size:11.5px;" onclick="undoPenStroke()">↩</button>' +
      '<button type="button" class="btn sm" style="padding:4px 8px;font-size:11.5px;" onclick="clearPageInk()">Clear</button>';
  }

  function syncInkLayer() {
    var host = document.querySelector('.hadarah-bright-page') || document.getElementById('main');
    if (!host) return;
    var cvs = document.getElementById('tlcInkCanvas');
    if (!cvs) {
      cvs = document.createElement('canvas');
      cvs.id = 'tlcInkCanvas';
      host.appendChild(cvs);
      bindInkEvents(cvs);
    }
    var w = host.scrollWidth || host.clientWidth;
    var h = host.scrollHeight || host.clientHeight;
    var dpr = window.devicePixelRatio || 1;
    cvs.style.cssText = 'position:absolute;top:0;left:0;width:' + w + 'px;height:' + h + 'px;z-index:48;pointer-events:' + (_penActive ? 'auto' : 'none') + ';touch-action:' + (_penActive ? 'none' : 'auto') + ';';
    if (cvs.width !== Math.round(w * dpr) || cvs.height !== Math.round(h * dpr)) {
      cvs.width = Math.round(w * dpr);
      cvs.height = Math.round(h * dpr);
    }
    loadPageInk();
    redrawInkCanvas();

    if (!document.getElementById('tlcPenToolbar')) {
      var tb = document.createElement('div');
      tb.id = 'tlcPenToolbar';
      tb.style.cssText = 'display:none;position:fixed;bottom:calc(62px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:110;background:rgba(255,253,248,0.96);backdrop-filter:blur(6px);border:1.5px solid #c69c3a;border-radius:999px;padding:5px 10px;gap:5px;align-items:center;flex-wrap:nowrap;justify-content:center;box-shadow:0 6px 18px rgba(14,55,62,0.18);max-width:96vw;overflow-x:auto;';
      document.body.appendChild(tb);
    }
    updatePenToolbar();
  }

  var origRender = window.render;
  if (typeof origRender === 'function') {
    window.render = function() {
      origRender.apply(this, arguments);
      setTimeout(syncInkLayer, 30);
    };
  }
  window.addEventListener('resize', function() { setTimeout(syncInkLayer, 60); });
  document.addEventListener('DOMContentLoaded', function() { setTimeout(syncInkLayer, 80); });
})();
