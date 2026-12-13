/* stylus-pen.js — Apple Pencil, Stylus & Finger Handwriting Overlay for Every Journal Page */
(function() {
  var INK_PREFIX = 'tlc_ink_page_v1_';
  var _penActive = false;
  var _penTool = 'pen'; // 'pen' | 'highlighter' | 'eraser'
  var _penColor = '#0f4a53';
  var _penSize = 2.4;
  var _strokes = [];
  var _curStroke = null;
  var _isDrawing = false;

  function getInkPageKey() {
    var v = (typeof UI !== 'undefined' && UI.view) ? UI.view : 'today';
    var d = (typeof getActiveSpreadDate === 'function') ? getActiveSpreadDate() : '';
    if (v === 'bible' && typeof UI !== 'undefined') return INK_PREFIX + 'bible_' + (UI.bBook || 'Genesis') + '_' + (UI.bChap || 1);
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
    syncInkLayer();
    updatePenToolbar();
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
      return !st.pts.some(function(pt) {
        return Math.hypot(pt.x - x, pt.y - y) < 16;
      });
    });
    if (_strokes.length !== before) {
      savePageInk();
      redrawInkCanvas();
    }
  }

  function bindInkEvents(cvs) {
    if (cvs.dataset.inkBound) return;
    cvs.dataset.inkBound = '1';

    cvs.addEventListener('pointerdown', function(e) {
      if (!_penActive) return;
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      cvs.setPointerCapture(e.pointerId);
      var r = cvs.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      _isDrawing = true;
      if (_penTool === 'eraser') {
        eraseAtPoint(x, y);
        return;
      }
      _curStroke = {
        tool: _penTool,
        color: _penColor,
        size: _penSize,
        pts: [{ x: x, y: y, p: e.pressure || 0.5 }]
      };
      _strokes.push(_curStroke);
      redrawInkCanvas();
    });

    cvs.addEventListener('pointermove', function(e) {
      if (!_isDrawing || !_penActive) return;
      e.preventDefault();
      var r = cvs.getBoundingClientRect();
      var x = e.clientX - r.left, y = e.clientY - r.top;
      if (_penTool === 'eraser') {
        eraseAtPoint(x, y);
        return;
      }
      if (_curStroke) {
        _curStroke.pts.push({ x: x, y: y, p: e.pressure || 0.5 });
        redrawInkCanvas();
      }
    });

    var endStroke = function() {
      if (!_isDrawing) return;
      _isDrawing = false;
      _curStroke = null;
      savePageInk();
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
      btn.innerHTML = _penActive ? '✒️ Done Writing' : '✒️ Pen';
    }
    if (!bar) return;
    if (!_penActive) { bar.style.display = 'none'; return; }
    bar.style.display = 'flex';
    var inkColors = ['#0f4a53', '#142b44', '#c69c3a', '#a23b3b'];
    bar.innerHTML =
      inkColors.map(function(c) {
        var sel = (_penTool !== 'eraser' && _penColor === c);
        return '<button type="button" onclick="setPenTool(\'' + (_penTool === 'eraser' ? 'pen' : _penTool) + '\',\'' + c + '\')" style="width:24px;height:24px;border-radius:50%;background:' + c + ';border:2.5px solid ' + (sel ? '#fff' : 'transparent') + ';box-shadow:' + (sel ? '0 0 0 2px #0f4a53' : 'none') + ';cursor:pointer;"></button>';
      }).join('') +
      '<button type="button" class="btn sm ' + (_penTool === 'pen' ? 'pri' : '') + '" onclick="setPenTool(\'pen\')">✒️ Pen</button>' +
      '<button type="button" class="btn sm ' + (_penTool === 'highlighter' ? 'pri' : '') + '" onclick="setPenTool(\'highlighter\')">🖍️ Highlight</button>' +
      '<button type="button" class="btn sm ' + (_penTool === 'eraser' ? 'pri' : '') + '" onclick="setPenTool(\'eraser\')">⌫ Erase</button>' +
      '<button type="button" class="btn sm" onclick="undoPenStroke()">↩ Undo</button>' +
      '<button type="button" class="btn sm" onclick="clearPageInk()">Clear</button>';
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

    var topPills = document.querySelector('.hadarah-top-pills');
    if (topPills && !document.getElementById('tlcPenToggleBtn')) {
      var pBtn = document.createElement('button');
      pBtn.id = 'tlcPenToggleBtn';
      pBtn.type = 'button';
      pBtn.className = 'hadarah-pill';
      pBtn.innerHTML = '✒️ Pen';
      pBtn.onclick = window.toggleStylusMode;
      topPills.insertBefore(pBtn, topPills.firstChild);
    }
    if (!document.getElementById('tlcPenToolbar')) {
      var tb = document.createElement('div');
      tb.id = 'tlcPenToolbar';
      tb.style.cssText = 'display:none;position:fixed;bottom:calc(64px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:110;background:#fffdf8;border:1.5px solid #c69c3a;border-radius:999px;padding:6px 12px;gap:6px;align-items:center;flex-wrap:wrap;justify-content:center;box-shadow:0 8px 24px rgba(14,55,62,0.22);max-width:94vw;';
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
