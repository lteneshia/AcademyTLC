/* vision-board.js — Interactive Vision Board with Blank/Dotted Canvas, Photo Upload, Font Text Boxes & Stickers */
var VB_STORAGE_KEY = 'tlc_vision_board_v1';
var _vbSelectedId = null;

function loadVisionBoardState() {
  try {
    var raw = localStorage.getItem(VB_STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      return { paper: parsed.paper || 'dotted', items: Array.isArray(parsed.items) ? parsed.items : [] };
    }
  } catch (e) {}
  return { paper: 'dotted', items: [] };
}

function saveVisionBoardState(st) {
  try { localStorage.setItem(VB_STORAGE_KEY, JSON.stringify(st)); } catch (e) {
    if (typeof toast === 'function') toast('Board full — try removing an older photo.');
  }
}

window.setVisionPaper = function(mode) {
  var st = loadVisionBoardState();
  st.paper = mode;
  saveVisionBoardState(st);
  render();
};

window.addVisionTextBox = function() {
  var st = loadVisionBoardState();
  var uid = 'vb_txt_' + Date.now();
  st.items.push({
    uid: uid,
    type: 'text',
    text: 'Write your vision & make it plain...',
    font: 'Lora',
    color: '#0f4a53',
    x: 50,
    y: 120,
    w: 220,
    rot: 0
  });
  _vbSelectedId = uid;
  saveVisionBoardState(st);
  render();
};

window.updateVisionTextProp = function(uid, prop, val) {
  var st = loadVisionBoardState();
  var item = st.items.find(function(x) { return x.uid === uid; });
  if (!item) return;
  item[prop] = val;
  saveVisionBoardState(st);
  if (prop !== 'text') render();
};

window.uploadVisionImage = function(input) {
  var file = input && input.files && input.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    var img = new Image();
    img.onload = function() {
      var maxDim = 560;
      var scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      var c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      var dataUrl = c.toDataURL('image/jpeg', 0.82);

      var st = loadVisionBoardState();
      var uid = 'vb_img_' + Date.now();
      st.items.push({
        uid: uid,
        type: 'image',
        src: dataUrl,
        x: 50,
        y: 160,
        w: 185,
        rot: 0
      });
      _vbSelectedId = uid;
      saveVisionBoardState(st);
      render();
      if (typeof toast === 'function') toast('Photo added to Vision Board!');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
};
window.deleteVisionItem = function(uid) {
  var st = loadVisionBoardState();
  st.items = st.items.filter(function(x) { return x.uid !== uid; });
  if (_vbSelectedId === uid) _vbSelectedId = null;
  saveVisionBoardState(st);
  render();
};

window.selectVisionItem = function(uid) {
  if (_vbSelectedId !== uid) {
    _vbSelectedId = uid;
    render();
  }
};
window.openVisionStickers = function() {
  if (typeof openStickerDrawer === 'function') {
    openStickerDrawer();
    return;
  }
  var topBtn = document.querySelector('.sticker-pill');
  if (topBtn) { topBtn.click(); return; }
  if (typeof toast === 'function') toast('Tap ✦ Stickers in the top bar to place stickers!');
};

window.addVisionVerseCard = function() {
  var verses = [
    '“Write the vision, and make it plain upon tables...” — Habakkuk 2:2',
    '“Commit thy works unto the LORD, and thy thoughts shall be established.” — Proverbs 16:3',
    '“Delight thyself also in the LORD; and he shall give thee the desires of thine heart.” — Psalm 37:4',
    '“I can do all things through Christ which strengtheneth me.” — Philippians 4:13',
    '“For I know the thoughts that I think toward you... thoughts of peace, and not of evil, to give you an expected end.” — Jeremiah 29:11'
  ];
  var pick = verses[Math.floor(Math.random() * verses.length)];
  var st = loadVisionBoardState();
  var uid = 'vb_txt_' + Date.now();
  st.items.push({
    uid: uid,
    type: 'text',
    text: pick,
    font: 'Lora',
    color: '#0f4a53',
    x: 50,
    y: 180,
    w: 250,
    rot: 0
  });
  _vbSelectedId = uid;
  saveVisionBoardState(st);
  render();
};


window.vVisionBoard = function() {
  var st = loadVisionBoardState();
  var selItem = st.items.find(function(x) { return x.uid === _vbSelectedId; });
  var isDotted = st.paper === 'dotted';

  var h = ph('Faith & Future', 'Vision Board', 'Tap any photo or text box to move, resize, change fonts, or delete.');

  // Toolbar: Paper Toggle, Add Photo, Add Text, Open Stickers
  h += '<div class="card" style="padding:12px 14px;margin-bottom:14px;">';
  h += '  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">';
  h += '    <div class="journal-method-bar" style="margin-bottom:0;width:auto;">';
  h += '      <button type="button" class="journal-method-pill ' + (isDotted ? 'active' : '') + '" onclick="setVisionPaper(\'dotted\')">⠿ Dotted Page</button>';
  h += '      <button type="button" class="journal-method-pill ' + (!isDotted ? 'active' : '') + '" onclick="setVisionPaper(\'blank\')">⬜ Blank Page</button>';
  h += '    </div>';
  h += '        <div style="display:flex;flex-wrap:wrap;gap:6px;">
      <label class="btn sm" style="cursor:pointer;margin:0;">📷 Photo<input type="file" accept="image/*" style="display:none;" onchange="uploadVisionImage(this)"></label>
      <button type="button" class="btn sm" onclick="addVisionTextBox()">✍️ Text</button>
      <button type="button" class="btn sm" onclick="addVisionVerseCard()">📖 Verse</button>
      <button type="button" class="btn sm pri" onclick="openVisionStickers()">✦ Stickers</button>
    </div>


  h += '  </div>';

  // Contextual Font & Color Bar when a Text Box is Selected
  if (selItem && selItem.type === 'text') {
    h += '  <div style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(197,155,72,0.35);display:flex;flex-wrap:wrap;gap:8px;align-items:center;">';
    h += '    <span class="ey" style="font-size:10px;">Font:</span>';
    [
      ['Lora', 'Serif', "'Lora', Georgia, serif"],
      ['Pinyon Script', 'Script', "'Pinyon Script', cursive"],
      ['Plus Jakarta Sans', 'Clean', "'Plus Jakarta Sans', sans-serif"]
    ].forEach(function(f) {
      var on = selItem.font === f[0];
      h += '<button type="button" class="btn sm ' + (on ? 'pri' : '') + '" style="font-family:' + f[2] + ' !important;" onclick="updateVisionTextProp(\'' + selItem.uid + '\',\'font\',\'' + f[0] + '\')">' + f[1] + '</button>';
    });
    h += '    <span class="ey" style="font-size:10px;margin-left:4px;">Ink:</span>';
    ['#0f4a53', '#142b44', '#9e6b1e', '#8c3b3b'].forEach(function(col) {
      h += '<button type="button" onclick="updateVisionTextProp(\'' + selItem.uid + '\',\'color\',\'' + col + '\')" style="width:22px;height:22px;border-radius:50%;background:' + col + ';border:2px solid ' + (selItem.color === col ? '#c69c3a' : '#fff') + ';cursor:pointer;"></button>';
    });
    h += '  </div>';
  }
  h += '</div>';

  // Scrollable Interactive Vision Board Canvas (touch-action: pan-y allows smooth mobile scrolling!)
  var dotBg = isDotted
    ? 'background-color:#fffdf8;background-image:radial-gradient(rgba(197,155,72,0.55) 1.35px, transparent 1.35px);background-size:22px 22px;'
    : 'background-color:#fffdf8;background-image:none;';

  h += '<div id="visionBoardCanvas" onclick="if(event.target===this){_vbSelectedId=null;render();}" style="position:relative;width:100%;min-height:660px;border:1.5px solid rgba(197,155,72,0.65);border-radius:18px;overflow:hidden;touch-action:pan-y;' + dotBg + '">';
  if (!st.items.length) {
    h += '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;pointer-events:none;opacity:0.65;">';
    h += '  <div style="font-family:\'Pinyon Script\',cursive !important;font-size:2rem;color:#0f4a53;">Write the vision &amp; make it plain</div>';
    h += '  <p class="mu sm">Tap <b>Upload Photo</b>, <b>Add Text</b>, or <b>✦ Stickers</b> above to build your board.</p>';
    h += '</div>';
  }

  st.items.forEach(function(it) {
    var isSel = it.uid === _vbSelectedId;
    var fontStack = it.font === 'Pinyon Script'
      ? "'Pinyon Script', cursive"
      : (it.font === 'Plus Jakarta Sans' ? "'Plus Jakarta Sans', sans-serif" : "'Lora', Georgia, serif");
    var fontSz = it.font === 'Pinyon Script' ? '1.75rem' : (it.font === 'Plus Jakarta Sans' ? '0.98rem' : '1.08rem');

    h += '<div class="vb-item" data-uid="' + it.uid + '" style="position:absolute;left:' + it.x + '%;top:' + it.y + 'px;width:' + it.w + 'px;transform:translate(-50%,-50%);cursor:grab;user-select:none;touch-action:none;z-index:' + (isSel ? 25 : 10) + ';' + (isSel ? 'outline:1.5px dashed #c69c3a;border-radius:10px;padding:4px;' : '') + '">';
    if (it.type === 'image') {
      h += '<img src="' + it.src + '" draggable="false" style="width:100%;height:auto;display:block;border-radius:10px;box-shadow:0 4px 14px rgba(20,43,68,0.14);pointer-events:none;">';
    } else {
      if (isSel) {
        h += '<div data-vb-drag="' + it.uid + '" style="display:inline-block;background:#0f4a53;color:#fffaf0;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px;cursor:grab;">⋮⋮ Drag to Move</div>';
      }
      h += '<div class="vb-text-box" contenteditable="true" onfocus="selectVisionItem(\'' + it.uid + '\')" onblur="updateVisionTextProp(\'' + it.uid + '\',\'text\',this.innerText)" style="font-family:' + fontStack + ' !important;font-size:' + fontSz + ' !important;color:' + (it.color || '#0f4a53') + ' !important;line-height:1.35;text-align:center;background:rgba(255,253,248,0.92);padding:8px 12px;border-radius:10px;border:1px solid rgba(197,155,72,0.4);outline:none;cursor:text;">' + esc(it.text) + '</div>';
    }
    if (isSel) {
      h += '<button type="button" onclick="event.stopPropagation();deleteVisionItem(\'' + it.uid + '\')" title="Delete" style="position:absolute;top:-12px;right:-12px;width:24px;height:24px;border-radius:50%;background:#a23b3b;color:#fff;border:1.5px solid #fff;font-size:12px;cursor:pointer;display:grid;place-items:center;">✕</button>';
      h += '<div data-vb-resize="' + it.uid + '" title="Drag to resize" style="position:absolute;bottom:-10px;right:-10px;width:22px;height:22px;border-radius:50%;background:#0f4a53;border:2px solid #f5d77f;cursor:nwse-resize;"></div>';
    }
    h += '</div>';
  });
  h += '</div>';
  return h;
};

document.addEventListener('pointerdown', function(e) {
  var canvas = document.getElementById('visionBoardCanvas');
  if (!canvas) return;

  // 1. Handle Corner Resize Drag (Works for both Photos & Text Boxes)
  var resUid = e.target.dataset && e.target.dataset.vbResize;
  if (resUid) {
    e.stopPropagation();
    var st = loadVisionBoardState(), it = st.items.find(function(x) { return x.uid === resUid; });
    if (!it) return;
    var sx = e.clientX, sw = it.w, box = e.target.parentElement;
    var onMove = function(mv) {
      it.w = Math.max(90, sw + (mv.clientX - sx) * 1.4);
      box.style.width = it.w + 'px';
    };
    var onUp = function() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      saveVisionBoardState(st);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return;
  }

  // 2. Ignore delete button clicks so onclick fires cleanly
  if (e.target.tagName === 'BUTTON') return;

  var wrap = e.target.closest('.vb-item');
  if (!wrap) return;

  var uid = wrap.dataset.uid;
  var isDragPill = e.target.dataset && e.target.dataset.vbDrag;
  var isTextEditor = e.target.classList && e.target.classList.contains('vb-text-box');

  // If tapping inside an already-selected text box (not the drag pill), allow typing
  if (isTextEditor && _vbSelectedId === uid && !isDragPill) return;

  _vbSelectedId = uid;
  var st2 = loadVisionBoardState(), it2 = st2.items.find(function(x) { return x.uid === uid; });
  if (!it2) return;

  var rect = canvas.getBoundingClientRect(), sx2 = e.clientX, sy2 = e.clientY, ox = it2.x, oy = it2.y, moved = false;
  var move = function(mv) {
    if (Math.abs(mv.clientX - sx2) > 3 || Math.abs(mv.clientY - sy2) > 3) moved = true;
    if (!moved) return;
    it2.x = Math.max(5, Math.min(95, ox + ((mv.clientX - sx2) / rect.width) * 100));
    it2.y = Math.max(24, Math.min(rect.height - 24, oy + (mv.clientY - sy2)));
    wrap.style.left = it2.x + '%';
    wrap.style.top = it2.y + 'px';
  };
  var up = function() {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    if (moved) saveVisionBoardState(st2);
    render();
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
});

