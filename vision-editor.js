/* vision-editor.js — Section 1 of 2: Auto-Sync Layer Ordering, Flip & Bar */
(function() {
  var _veActiveUid = null;

  function getVbState() {
    return (typeof loadVisionBoardState === 'function')
      ? loadVisionBoardState()
      : { paper: 'dotted', items: [] };
  }

  function saveVbState(st) {
    if (typeof saveVisionBoardState === 'function') saveVisionBoardState(st);
    else localStorage.setItem('tlc_vision_board_v1', JSON.stringify(st));
    if (typeof render === 'function') render();
  }

  window.moveVisionLayer = function(uid, dir) {
    var st = getVbState();
    var idx = st.items.findIndex(function(x) { return x.uid === uid; });
    if (idx < 0) return;
    var next = idx + dir;
    if (next < 0 || next >= st.items.length) return;
    var item = st.items.splice(idx, 1)[0];
    st.items.splice(next, 0, item);
    _veActiveUid = uid;
    saveVbState(st);
  };

  window.flipVisionItem = function(uid, axis) {
    var st = getVbState();
    var item = st.items.find(function(x) { return x.uid === uid; });
    if (!item) return;
    if (axis === 'h') item.flipH = !item.flipH;
    if (axis === 'v') item.flipV = !item.flipV;
    _veActiveUid = uid;
    saveVbState(st);
  };

  window.renderVbTransformBar = function() {
    var canvas = document.getElementById('visionBoardCanvas');
    if (!canvas) return;
    var st = getVbState();

    st.items.forEach(function(it, idx) {
      var el = canvas.querySelector('.vb-item[data-uid="' + it.uid + '"]');
      if (!el) return;
      el.style.zIndex = (_veActiveUid === it.uid) ? 40 : (10 + idx);
      var sx = it.flipH ? -1 : 1;
      var sy = it.flipV ? -1 : 1;
      var target = el.querySelector('img, .vb-text-box');
      if (target && (it.flipH || it.flipV)) {
        target.style.transform = 'scale(' + sx + ',' + sy + ')';
      }
      if (it.type === 'image' && it.frame === 'polaroid') {
        el.style.background = '#fffdf8';
        el.style.padding = '8px 8px 24px';
        el.style.borderRadius = '6px';
        el.style.boxShadow = '0 6px 18px rgba(20,43,68,0.18)';
      }
    });

    var oldBar = document.getElementById('vbTransformBar');
    if (oldBar) oldBar.remove();

    var selItem = _veActiveUid ? st.items.find(function(x) { return x.uid === _veActiveUid; }) : null;
    var toolbarCard = canvas.previousElementSibling;
    if (!selItem || !toolbarCard) return;

    var bar = document.createElement('div');
    bar.id = 'vbTransformBar';
    bar.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px solid rgba(197,155,72,0.35);display:flex;flex-wrap:wrap;gap:6px;align-items:center;';
    bar.innerHTML =
      '<span class="ey" style="font-size:10px;">Arrange:</span>' +
      '<button type="button" class="btn sm" onclick="moveVisionLayer(\'' + selItem.uid + '\',1)">⬆️ Forward</button>' +
      '<button type="button" class="btn sm" onclick="moveVisionLayer(\'' + selItem.uid + '\',-1)">⬇️ Back</button>' +
      '<button type="button" class="btn sm" onclick="flipVisionItem(\'' + selItem.uid + '\',\'h\')">↔️ Flip H</button>' +
      '<button type="button" class="btn sm" onclick="flipVisionItem(\'' + selItem.uid + '\',\'v\')">↕️ Flip V</button>' +
      (selItem.type === 'image'
        ? '<button type="button" class="btn sm pri" onclick="openVisionPhotoEditor(\'' + selItem.uid + '\')">✂️ Crop &amp; Edit</button>'
        : '');
    toolbarCard.appendChild(bar);
  };

  document.addEventListener('pointerdown', function(e) {
    var canvas = document.getElementById('visionBoardCanvas');
    if (!canvas) return;
    if (e.target.closest('#vbTransformBar') || e.target.closest('#vbPhotoEditModal')) return;
    var wrap = e.target.closest('.vb-item');
    if (wrap && wrap.dataset.uid) {
      _veActiveUid = wrap.dataset.uid;
      window.renderVbTransformBar();
    } else if (e.target === canvas) {
      _veActiveUid = null;
      var oldBar = document.getElementById('vbTransformBar');
      if (oldBar) oldBar.remove();
    }
  }, true);

  function watchMainForVisionBoard() {
    var mainEl = document.getElementById('main');
    if (!mainEl) { setTimeout(watchMainForVisionBoard, 100); return; }
    var obs = new MutationObserver(function() {
      if (document.getElementById('visionBoardCanvas')) {
        window.renderVbTransformBar();
      }
    });
    obs.observe(mainEl, { childList: true, subtree: true });
  }
  watchMainForVisionBoard();
})();

/* vision-editor.js — Section 2 of 2: Photo Crop & Tone Editor Modal */
window.openVisionPhotoEditor = function(uid) {
  var st = (typeof loadVisionBoardState === 'function') ? loadVisionBoardState() : { items: [] };
  var item = st.items.find(function(x) { return x.uid === uid; });
  if (!item || item.type !== 'image') return;

  var origSrc = item.origSrc || item.src;
  var old = document.getElementById('vbPhotoEditModal');
  if (old) old.remove();

  var m = document.createElement('div');
  m.id = 'vbPhotoEditModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(14,55,62,0.62);backdrop-filter:blur(4px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;';
  m.onpointerdown = function(e) { e.stopPropagation(); };

  m.innerHTML =
    '<div class="card" style="width:100%;max-width:460px;max-height:88vh;overflow-y:auto;padding:18px;background:#fffdf8;border:1.5px solid #c69c3a;border-radius:22px;">' +
    '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
    '    <h3 style="margin:0;color:#0f4a53;">✂️ Crop &amp; Edit Photo</h3>' +
    '    <button type="button" class="iconbtn" onclick="document.getElementById(\'vbPhotoEditModal\').remove()">✕</button>' +
    '  </div>' +
    '  <div style="background:#f3eadb;border-radius:14px;padding:10px;text-align:center;margin-bottom:12px;">' +
    '    <canvas id="vbEditPreview" style="max-width:100%;max-height:220px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.12);"></canvas>' +
    '  </div>' +
    '  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;margin-bottom:10px;">' +
    '    <label>Crop Top: <span id="lbl_ct">0%</span><input type="range" id="vb_ct" min="0" max="40" value="0"></label>' +
    '    <label>Crop Bottom: <span id="lbl_cb">0%</span><input type="range" id="vb_cb" min="0" max="40" value="0"></label>' +
    '    <label>Crop Left: <span id="lbl_cl">0%</span><input type="range" id="vb_cl" min="0" max="40" value="0"></label>' +
    '    <label>Crop Right: <span id="lbl_cr">0%</span><input type="range" id="vb_cr" min="0" max="40" value="0"></label>' +
    '    <label>Brightness: <span id="lbl_br">100%</span><input type="range" id="vb_br" min="60" max="150" value="100"></label>' +
    '    <label>Contrast: <span id="lbl_co">100%</span><input type="range" id="vb_co" min="60" max="150" value="100"></label>' +
    '  </div>' +
    '  <div style="display:flex;gap:8px;align-items:center;margin-bottom:14px;flex-wrap:wrap;">' +
    '    <span class="ey" style="font-size:10px;">Style:</span>' +
    '    <button type="button" id="vbFrameClean" class="btn sm pri">Rounded</button>' +
    '    <button type="button" id="vbFramePolaroid" class="btn sm">Polaroid Frame</button>' +
    '    <button type="button" id="vbEditReset" class="btn sm ghost" style="margin-left:auto;">Reset</button>' +
    '  </div>' +
    '  <button type="button" id="vbEditApply" class="btn pri" style="width:100%;border-radius:999px;">Save Photo Changes</button>' +
    '</div>';

  document.body.appendChild(m);

  var img = new Image();
  var chosenFrame = item.frame || 'rounded';
  var cvs = document.getElementById('vbEditPreview');
  var ctx = cvs.getContext('2d');

  function drawPreview() {
    if (!img.width) return;
    var ct = +document.getElementById('vb_ct').value / 100;
    var cb = +document.getElementById('vb_cb').value / 100;
    var cl = +document.getElementById('vb_cl').value / 100;
    var cr = +document.getElementById('vb_cr').value / 100;
    var br = document.getElementById('vb_br').value;
    var co = document.getElementById('vb_co').value;

    document.getElementById('lbl_ct').textContent = Math.round(ct * 100) + '%';
    document.getElementById('lbl_cb').textContent = Math.round(cb * 100) + '%';
    document.getElementById('lbl_cl').textContent = Math.round(cl * 100) + '%';
    document.getElementById('lbl_cr').textContent = Math.round(cr * 100) + '%';
    document.getElementById('lbl_br').textContent = br + '%';
    document.getElementById('lbl_co').textContent = co + '%';

    var sx = Math.round(img.width * cl);
    var sy = Math.round(img.height * ct);
    var sw = Math.max(20, Math.round(img.width * (1 - cl - cr)));
    var sh = Math.max(20, Math.round(img.height * (1 - ct - cb)));

    cvs.width = sw;
    cvs.height = sh;
    ctx.filter = 'brightness(' + br + '%) contrast(' + co + '%)';
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  }

  img.onload = drawPreview;
  img.src = origSrc;

  ['vb_ct', 'vb_cb', 'vb_cl', 'vb_cr', 'vb_br', 'vb_co'].forEach(function(id) {
    document.getElementById(id).oninput = drawPreview;
  });

  document.getElementById('vbFrameClean').onclick = function() {
    chosenFrame = 'rounded';
    this.classList.add('pri');
    document.getElementById('vbFramePolaroid').classList.remove('pri');
  };
  document.getElementById('vbFramePolaroid').onclick = function() {
    chosenFrame = 'polaroid';
    this.classList.add('pri');
    document.getElementById('vbFrameClean').classList.remove('pri');
  };
  document.getElementById('vbEditReset').onclick = function() {
    ['vb_ct', 'vb_cb', 'vb_cl', 'vb_cr'].forEach(function(id) { document.getElementById(id).value = 0; });
    ['vb_br', 'vb_co'].forEach(function(id) { document.getElementById(id).value = 100; });
    drawPreview();
  };
  document.getElementById('vbEditApply').onclick = function() {
    item.origSrc = origSrc;
    item.src = cvs.toDataURL('image/jpeg', 0.85);
    item.frame = chosenFrame;
    if (typeof saveVisionBoardState === 'function') saveVisionBoardState(st);
    m.remove();
    if (typeof render === 'function') render();
    if (typeof toast === 'function') toast('Photo updated!');
  };
};
