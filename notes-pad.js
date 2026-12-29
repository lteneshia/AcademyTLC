/* =====================================================================
   Academy T.L.C. — Freeform Notes & Stylus/Finger Scribble Pad
   ===================================================================== */

function getNotesPagesList_() {
  var list = (S.settings.tlcNotesPages && S.settings.tlcNotesPages.data) || [];
  if (!list.length) {
    list = [{
      id: 'note_1',
      title: 'Study & Prayer Notes',
      updated: today(),
      text: '',
      drawing: ''
    }];
  }
  return list;
}

function saveNotesPagesList_(list) {
  put('settings', { id: 'tlcNotesPages', data: list }, true);
  setPill('Saved');
}

function getActiveNotePage_() {
  var list = getNotesPagesList_();
  UI.activeNoteId = UI.activeNoteId || list[0].id;
  var found = list.filter(function(n) { return n.id === UI.activeNoteId; })[0];
  if (!found) {
    found = list[0];
    UI.activeNoteId = found.id;
  }
  return found;
}

function createNewNotePage_() {
  var list = getNotesPagesList_();
  var nextNum = list.length + 1;
  var newPage = {
    id: 'note_' + Date.now().toString(36),
    title: 'Note Page #' + nextNum,
    updated: today(),
    text: '',
    drawing: ''
  };
  list.unshift(newPage);
  UI.activeNoteId = newPage.id;
  saveNotesPagesList_(list);
  render();
  toast('New notes page created!');
}

function deleteCurrentNotePage_() {
  var list = getNotesPagesList_();
  if (list.length <= 1) {
    toast('Keep at least one page—use Clear Text or Clear Sketch to reset it.');
    return;
  }
  var cur = getActiveNotePage_();
  confirmBox('Delete "' + (cur.title || 'this note page') + '"?', 'Delete Page', function() {
    var nextList = list.filter(function(n) { return n.id !== cur.id; });
    UI.activeNoteId = nextList[0].id;
    saveNotesPagesList_(nextList);
    render();
    toast('Note page deleted.');
  });
}

function saveActiveNoteText_() {
  var list = getNotesPagesList_();
  var cur = getActiveNotePage_();
  var tEl = document.getElementById('np_title_in');
  var bEl = document.getElementById('np_text_in');
  if (tEl) cur.title = tEl.value.trim() || 'Untitled Note';
  if (bEl) cur.text = bEl.value;
  cur.updated = today();
  saveNotesPagesList_(list);
}

function vNotesPad() {
  var list = getNotesPagesList_();
  var cur = getActiveNotePage_();
  UI.npTool = UI.npTool || 'pen';
  UI.npColor = UI.npColor || '#142b44';
  UI.npSize = UI.npSize || 2.5;
  UI.npDrawOnly = !!UI.npDrawOnly;

  var h = ph('Notes & Sketchbook', 'Open Pages', 'Type on the lined stationery paper or scribble freely with your stylus, Apple Pencil, or finger.');

  // Page Selector & New/Delete Controls
  h += '<div class="card" style="padding:12px 16px; margin-bottom:14px; display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; background:var(--paper2);">';
  h += '  <div style="display:flex; align-items:center; gap:8px; flex:1; min-width:200px;">';
  h += '    <span style="font-size:13px; font-weight:700; color:var(--rose-d); white-space:nowrap;">📒 Page:</span>';
  h += '    <select onchange="UI.activeNoteId=this.value;render()" style="flex:1; font-weight:600; padding:6px 10px;">';
  list.forEach(function(pg) {
    h += '    <option value="' + esc(pg.id) + '"' + (pg.id === cur.id ? ' selected' : '') + '>' + esc(pg.title || 'Untitled Note') + ' (' + esc(pg.updated || '') + ')</option>';
  });
  h += '    </select>';
  h += '  </div>';
  h += '  <div style="display:flex; gap:6px; flex-wrap:wrap;">';
  h += '    <button type="button" class="btn sm pri" onclick="createNewNotePage_()">+ New Page</button>';
  if (list.length > 1) {
    h += '  <button type="button" class="btn sm ghost" style="color:var(--rose);" onclick="deleteCurrentNotePage_()">✕</button>';
  }
  h += '  </div>';
  h += '</div>';

  // Main Stationery Sheet with Typed Lines + Overlay Drawing Canvas
  h += '<div class="journal-sheet-card" style="padding:18px 20px;">';
  h += '  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:12px;">';
  h += '    <input type="text" id="np_title_in" class="clean-pill-input" value="' + esc(cur.title || '') + '" placeholder="Page title..." style="flex:1; min-width:180px; font-weight:700;" oninput="saveActiveNoteText_()">';
  h += '    <button type="button" class="btn sm" style="border-color:var(--gold); background:' + (UI.npDrawOnly ? 'var(--rose);color:#fff;' : 'var(--gold2);color:var(--ink);') + ' font-weight:600;" onclick="UI.npDrawOnly=!UI.npDrawOnly;render()">' + (UI.npDrawOnly ? '✒️ Drawing Mode (Tap to Type)' : '⌨️ Type + Scribble Mode') + '</button>';
  h += '  </div>';

  // Stylus / Finger Pen Toolbar
  var colors = [
    ['#142b44', 'Navy Ink'],
    ['#0f4a53', 'Deep Teal'],
    ['#c96e3d', 'Warm Amber'],
    ['#b88924', 'Antique Gold'],
    ['#7a2e2e', 'Burgundy']
  ];
  h += '  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; padding:8px 12px; border-radius:12px; background:var(--paper2); border:1px solid rgba(198,156,58,0.45); margin-bottom:12px;">';
  h += '    <span class="ey" style="font-size:10.5px; color:var(--sage);">Pen:</span>';
  colors.forEach(function(c) {
    var sel = (UI.npTool === 'pen' && UI.npColor === c[0]);
    h += '  <button type="button" title="' + c[1] + '" onclick="UI.npTool=\'pen\';UI.npColor=\'' + c[0] + '\';render()" style="width:24px; height:24px; border-radius:50%; background:' + c[0] + '; border:' + (sel ? '3px solid #d4af37' : '1.5px solid #fff') + '; box-shadow:0 1px 4px rgba(0,0,0,0.2); padding:0;"></button>';
  });
  h += '    <button type="button" class="btn sm' + (UI.npTool === 'eraser' ? ' pri' : '') + '" style="padding:4px 10px; font-size:12px;" onclick="UI.npTool=\'eraser\';render()">🧹 Eraser</button>';
  h += '    <button type="button" class="btn sm ghost" style="padding:4px 10px; font-size:12px; margin-left:auto; color:var(--rose);" onclick="clearNotesCanvas_()">Clear Sketch</button>';
   h += '    <button type="button" class="btn sm tlc-dictate-btn" style="padding:4px 10px; font-size:12px; border-color:var(--rose); background:var(--blush); color:var(--rose-d);" onclick="toggleVoiceDictation(\'np_text_in\', this)">🎙️ Dictate</button>';
h += '    <button type="button" class="btn sm" style="padding:4px 10px; font-size:12px; border-color:var(--gold); background:#fffdf8;" onclick="openVoiceRecorderModal()">🔴 Voice Memo</button>';

  h += '  </div>';

  // Layered Lined Textarea + Transparent Drawing Canvas
  h += '  <div id="np_pad_wrap" style="position:relative; width:100%; min-height:540px; border-radius:14px; overflow:hidden; border:1px solid rgba(198,156,58,0.45); background:#fffdf8;">';
  h += '    <textarea id="np_text_in" class="hadarah-lined" rows="17" placeholder="Type your notes here, or switch to Drawing Mode / use your stylus to sketch anywhere on the page..." style="width:100%; min-height:540px; position:relative; z-index:1; ' + (UI.npDrawOnly ? 'pointer-events:none; user-select:none;' : '') + '" oninput="saveActiveNoteText_()">' + esc(cur.text || '') + '</textarea>';
  h += '    <canvas id="np_draw_canvas" style="position:absolute; inset:0; width:100%; height:100%; z-index:2; touch-action:' + (UI.npDrawOnly ? 'none' : 'pan-y') + '; pointer-events:' + (UI.npDrawOnly ? 'auto' : 'none') + ';"></canvas>';
  h += '  </div>';
  h += '</div>';

  setTimeout(initNotesDrawCanvas_, 40);
  return h;
}

function clearNotesCanvas_() {
  confirmBox('Erase all handwritten scribbles on this page? (Your typed notes stay safe.)', 'Clear Sketch', function() {
    var list = getNotesPagesList_();
    var cur = getActiveNotePage_();
    cur.drawing = '';
    saveNotesPagesList_(list);
    render();
    toast('Sketch cleared.');
  });
}

function initNotesDrawCanvas_() {
  var cv = document.getElementById('np_draw_canvas');
  var wrap = document.getElementById('np_pad_wrap');
  if (!cv || !wrap) return;

  var rect = wrap.getBoundingClientRect();
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.max(300, Math.round(rect.width * dpr));
  cv.height = Math.max(540, Math.round(rect.height * dpr));

  var ctx = cv.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  var cur = getActiveNotePage_();
  if (cur.drawing) {
    var img = new Image();
    img.onload = function() {
      ctx.drawImage(img, 0, 0, rect.width, rect.height);
    };
    img.src = cur.drawing;
  }

  // Allow Apple Pencil / Stylus to draw even when in Type + Scribble mode!
  wrap.addEventListener('pointerdown', function(e) {
    if (e.pointerType === 'pen' && !UI.npDrawOnly) {
      cv.style.pointerEvents = 'auto';
      cv.style.touchAction = 'none';
    }
  }, true);

  var drawing = false;
  var lastX = 0, lastY = 0;

  function getPt(e) {
    var r = cv.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  cv.onpointerdown = function(e) {
    if (e.pointerType === 'touch' && !UI.npDrawOnly) return;
    drawing = true;
    var pt = getPt(e);
    lastX = pt.x;
    lastY = pt.y;
    cv.setPointerCapture(e.pointerId);
  };

  cv.onpointermove = function(e) {
    if (!drawing) return;
    var pt = getPt(e);
    ctx.save();
    if (UI.npTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 18;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = UI.npColor || '#142b44';
      var pressure = (e.pressure && e.pressure > 0 && e.pressure < 1) ? e.pressure : 0.5;
      ctx.lineWidth = 1.6 + pressure * 2.4;
    }
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();
    lastX = pt.x;
    lastY = pt.y;
  };

  function finishStroke() {
    if (!drawing) return;
    drawing = false;
    var list = getNotesPagesList_();
    var page = getActiveNotePage_();
    page.drawing = cv.toDataURL('image/png');
    page.updated = today();
    saveNotesPagesList_(list);
  }

  cv.onpointerup = finishStroke;
  cv.onpointercancel = finishStroke;
}
