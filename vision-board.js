/* Guaranteed Scripture Picker Modal for Vision Board */
window.openVisionVersePicker = window.addVisionVerseCard = function() {
  var old = document.getElementById('vbVerseModal');
  if (old) old.remove();

  var savedList = (typeof S !== 'undefined' && Array.isArray(S.scriptures)) ? S.scriptures : [];
  var hlMap = (typeof S !== 'undefined' && S.highlights) ? S.highlights : {};
  var hlKeys = Object.keys(hlMap);

  var presets = [
    { ref: 'Habakkuk 2:2', text: 'Write the vision, and make it plain upon tables, that he may run that readeth it.' },
    { ref: 'Proverbs 16:3', text: 'Commit thy works unto the LORD, and thy thoughts shall be established.' },
    { ref: 'Jeremiah 29:11', text: 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.' },
    { ref: 'Psalm 37:4', text: 'Delight thyself also in the LORD; and he shall give thee the desires of thine heart.' },
    { ref: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.' },
    { ref: 'Isaiah 40:31', text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.' }
  ];

  var books = (typeof BIBLE_BOOKS !== 'undefined')
    ? BIBLE_BOOKS.map(function(b) { return b[0]; })
    : ['Genesis', 'Psalms', 'Proverbs', 'Isaiah', 'Matthew', 'John', 'Romans', 'Philippians'];

  var m = document.createElement('div');
  m.id = 'vbVerseModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(14,55,62,0.58);backdrop-filter:blur(4px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;';
  m.onclick = function(e) { if (e.target === m) m.remove(); };

  var inner = '<div class="card" style="width:100%;max-width:500px;max-height:84vh;overflow-y:auto;padding:20px;background:#fffdf8;border:1.5px solid #c69c3a;border-radius:20px;box-shadow:0 16px 40px rgba(14,55,62,0.3);">';
  inner += '  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">';
  inner += '    <h3 style="margin:0;color:#0f4a53;">Add Decorated Scripture Card</h3>';
  inner += '    <button type="button" class="iconbtn" onclick="document.getElementById(\'vbVerseModal\').remove()">✕</button>';
  inner += '  </div>';

  // 1. Any Verse from Full Bible
  inner += '  <div style="background:rgba(243,234,219,0.75);border:1px solid rgba(198,156,58,0.45);border-radius:14px;padding:12px;margin-bottom:14px;">';
  inner += '    <div class="ey" style="font-size:10.5px;margin-bottom:8px;color:#0f4a53;">1. Pick Any Verse From The Bible</div>';
  inner += '    <div style="display:grid;grid-template-columns:1.5fr 0.7fr 0.7fr;gap:6px;margin-bottom:8px;">';
  inner += '      <select id="vb_b_book">' + books.map(function(bk) { return '<option value="' + esc(bk) + '">' + esc(bk) + '</option>'; }).join('') + '</select>';
  inner += '      <input type="number" id="vb_b_chap" min="1" value="1" placeholder="Ch">';
  inner += '      <input type="number" id="vb_b_ver" min="1" value="1" placeholder="Vs">';
  inner += '    </div>';
  inner += '    <button type="button" class="btn sm pri" style="width:100%;" onclick="insertBibleLookupToVision()">+ Add This Bible Verse</button>';
  inner += '  </div>';

  // 2. Saved & Highlighted Verses
  if (savedList.length || hlKeys.length) {
    inner += '  <div style="margin-bottom:14px;">';
    inner += '    <div class="ey" style="font-size:10.5px;margin-bottom:6px;color:#0f4a53;">2. Your Saved &amp; Highlighted Verses</div>';
    savedList.slice(0, 8).forEach(function(sv) {
      var ref = sv.ref || 'Saved Verse', txt = sv.text || sv.verse || '';
      inner += '<div onclick="addDecoratedVerseToBoard(\'' + esc(ref).replace(/'/g, "\\'") + '\',\'' + esc(txt).replace(/'/g, "\\'") + '\');document.getElementById(\'vbVerseModal\').remove();" style="padding:8px 10px;border:1px solid rgba(198,156,58,0.35);border-radius:10px;margin-bottom:6px;cursor:pointer;background:#fff;"><b>⭐ ' + esc(ref) + '</b><div class="mu sm">' + esc(txt.slice(0, 95)) + '</div></div>';
    });
    hlKeys.slice(0, 6).forEach(function(hk) {
      var hObj = hlMap[hk];
      var hTxt = (typeof hObj === 'string') ? hObj : (hObj && hObj.text ? hObj.text : '');
      if (hTxt) {
        inner += '<div onclick="addDecoratedVerseToBoard(\'' + esc(hk).replace(/'/g, "\\'") + '\',\'' + esc(hTxt).replace(/'/g, "\\'") + '\');document.getElementById(\'vbVerseModal\').remove();" style="padding:8px 10px;border:1px solid rgba(198,156,58,0.35);border-radius:10px;margin-bottom:6px;cursor:pointer;background:#fff;"><b>🖍️ ' + esc(hk) + '</b><div class="mu sm">' + esc(hTxt.slice(0, 95)) + '</div></div>';
      }
    });
    inner += '  </div>';
  }

  // 3. Vision & Promise Presets
  inner += '  <div class="ey" style="font-size:10.5px;margin-bottom:6px;color:#0f4a53;">3. Vision &amp; Promise Presets</div>';
  presets.forEach(function(pr) {
    inner += '<div onclick="addDecoratedVerseToBoard(\'' + esc(pr.ref).replace(/'/g, "\\'") + '\',\'' + esc(pr.text).replace(/'/g, "\\'") + '\');document.getElementById(\'vbVerseModal\').remove();" style="padding:8px 10px;border:1px solid rgba(198,156,58,0.35);border-radius:10px;margin-bottom:6px;cursor:pointer;background:#fff;"><b>📖 ' + esc(pr.ref) + '</b><div class="mu sm">' + esc(pr.text) + '</div></div>';
  });

  inner += '</div>';
  m.innerHTML = inner;
  document.body.appendChild(m);
};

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
window.openVisionVersePicker = function() {
  var savedList = (typeof S !== 'undefined' && Array.isArray(S.scriptures)) ? S.scriptures : [];
  var hlMap = (typeof S !== 'undefined' && S.highlights) ? S.highlights : {};
  var hlKeys = Object.keys(hlMap);

  var presets = [
    { ref: 'Habakkuk 2:2', text: 'Write the vision, and make it plain upon tables, that he may run that readeth it.' },
    { ref: 'Proverbs 16:3', text: 'Commit thy works unto the LORD, and thy thoughts shall be established.' },
    { ref: 'Jeremiah 29:11', text: 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.' },
    { ref: 'Psalm 37:4', text: 'Delight thyself also in the LORD; and he shall give thee the desires of thine heart.' },
    { ref: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.' },
    { ref: 'Isaiah 40:31', text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.' }
  ];

  var books = (typeof BIBLE_BOOKS !== 'undefined') ? BIBLE_BOOKS.map(function(b) { return b[0]; }) : ['Genesis', 'Psalms', 'Proverbs', 'Isaiah', 'Matthew', 'John', 'Romans', 'Philippians'];

  var modalHtml = '<div id="vbVerseModal" onclick="if(event.target===this)this.remove()" style="position:fixed;inset:0;background:rgba(14,55,62,0.55);backdrop-filter:blur(4px);z-index:200;display:flex;align-items:center;justify-content:center;padding:16px;">';
  modalHtml += '  <div class="card" style="width:100%;max-width:500px;max-height:84vh;overflow-y:auto;padding:20px;background:#fffdf8;border:1.5px solid #c69c3a;border-radius:20px;">';
  modalHtml += '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">';
  modalHtml += '      <h3 style="margin:0;color:#0f4a53;">Add Decorated Scripture Card</h3>';
  modalHtml += '      <button type="button" class="iconbtn" onclick="document.getElementById(\'vbVerseModal\').remove()">✕</button>';
  modalHtml += '    </div>';

  // Option A: Any Verse from Full Bible
  modalHtml += '    <div style="background:rgba(243,234,219,0.65);border:1px solid rgba(198,156,58,0.45);border-radius:14px;padding:12px;margin-bottom:14px;">';
  modalHtml += '      <div class="ey" style="font-size:10.5px;margin-bottom:8px;color:#0f4a53;">1. Pick Any Verse From The Bible</div>';
  modalHtml += '      <div style="display:grid;grid-template-columns:1.5fr 0.7fr 0.7fr;gap:6px;margin-bottom:8px;">';
  modalHtml += '        <select id="vb_b_book">' + books.map(function(bk) { return '<option value="' + esc(bk) + '">' + esc(bk) + '</option>'; }).join('') + '</select>';
  modalHtml += '        <input type="number" id="vb_b_chap" min="1" value="1" placeholder="Ch">';
  modalHtml += '        <input type="number" id="vb_b_ver" min="1" value="1" placeholder="Vs">';
  modalHtml += '      </div>';
  modalHtml += '      <button type="button" class="btn sm pri" style="width:100%;" onclick="insertBibleLookupToVision()">+ Add This Bible Verse</button>';
  modalHtml += '    </div>';

  // Option B: Saved & Highlighted Verses
  if (savedList.length || hlKeys.length) {
    modalHtml += '  <div style="margin-bottom:14px;">';
    modalHtml += '    <div class="ey" style="font-size:10.5px;margin-bottom:6px;color:#0f4a53;">2. Your Saved &amp; Highlighted Verses</div>';
    savedList.slice(0, 8).forEach(function(sv) {
      var ref = sv.ref || 'Saved Verse', txt = sv.text || sv.verse || '';
      modalHtml += '<div onclick="addDecoratedVerseToBoard(\'' + esc(ref).replace(/'/g, "\\'") + '\',\'' + esc(txt).replace(/'/g, "\\'") + '\');document.getElementById(\'vbVerseModal\').remove();" style="padding:8px 10px;border:1px solid rgba(198,156,58,0.35);border-radius:10px;margin-bottom:6px;cursor:pointer;background:#fff;"><b>⭐ ' + esc(ref) + '</b><div class="mu sm">' + esc(txt.slice(0, 95)) + '</div></div>';
    });
    hlKeys.slice(0, 6).forEach(function(hk) {
      var hObj = hlMap[hk];
      var hTxt = (typeof hObj === 'string') ? hObj : (hObj && hObj.text ? hObj.text : '');
      if (hTxt) {
        modalHtml += '<div onclick="addDecoratedVerseToBoard(\'' + esc(hk).replace(/'/g, "\\'") + '\',\'' + esc(hTxt).replace(/'/g, "\\'") + '\');document.getElementById(\'vbVerseModal\').remove();" style="padding:8px 10px;border:1px solid rgba(198,156,58,0.35);border-radius:10px;margin-bottom:6px;cursor:pointer;background:#fff;"><b>🖍️ ' + esc(hk) + '</b><div class="mu sm">' + esc(hTxt.slice(0, 95)) + '</div></div>';
      }
    });
    modalHtml += '  </div>';
  }

  // Option C: Vision & Promise Presets
  modalHtml += '    <div class="ey" style="font-size:10.5px;margin-bottom:6px;color:#0f4a53;">3. Vision &amp; Promise Presets</div>';
  presets.forEach(function(pr) {
    modalHtml += '<div onclick="addDecoratedVerseToBoard(\'' + esc(pr.ref).replace(/'/g, "\\'") + '\',\'' + esc(pr.text).replace(/'/g, "\\'") + '\');document.getElementById(\'vbVerseModal\').remove();" style="padding:8px 10px;border:1px solid rgba(198,156,58,0.35);border-radius:10px;margin-bottom:6px;cursor:pointer;background:#fff;"><b>📖 ' + esc(pr.ref) + '</b><div class="mu sm">' + esc(pr.text) + '</div></div>';
  });

  modalHtml += '  </div></div>';
  document.body.insertAdjacentHTML('beforeend', modalHtml);
};

window.insertBibleLookupToVision = function() {
  var bk = val('vb_b_book') || 'Psalms';
  var ch = parseInt(val('vb_b_chap'), 10) || 1;
  var vs = parseInt(val('vb_b_ver'), 10) || 1;
  var refLabel = bk + ' ' + ch + ':' + vs;
  var foundText = '';

  if (typeof getOfflinePassage === 'function') {
    var res = getOfflinePassage(refLabel, (typeof UI !== 'undefined' && UI.bibleVer) ? UI.bibleVer : 'kjv');
    if (res && res.verses && res.verses.length) {
      foundText = res.verses.map(function(v) { return v.text; }).join(' ');
    }
  }
  if (!foundText && typeof window.BIBLE_OFFLINE === 'object') {
    var verObj = window.BIBLE_OFFLINE[(typeof UI !== 'undefined' && UI.bibleVer) || 'kjv'] || window.BIBLE_OFFLINE.kjv;
    if (verObj && verObj[bk] && verObj[bk][ch] && verObj[bk][ch][vs]) {
      foundText = verObj[bk][ch][vs];
    }
  }
  if (!foundText) {
    if (typeof toast === 'function') toast('Verse not found—check chapter/verse number.');
    return;
  }
  addDecoratedVerseToBoard(refLabel, foundText);
  var m = document.getElementById('vbVerseModal');
  if (m) m.remove();
};

window.addDecoratedVerseToBoard = function(ref, text) {
  var st = loadVisionBoardState();
  var uid = 'vb_verse_' + Date.now();
  st.items.push({
    uid: uid,
    type: 'verse',
    ref: ref,
    text: text,
    font: 'Lora',
    color: '#0f4a53',
    x: 50,
    y: 200,
    w: 265,
    rot: 0
  });
  _vbSelectedId = uid;
  saveVisionBoardState(st);
  render();
  if (typeof toast === 'function') toast('Scripture card added to Vision Board!');
};


window.exportVisionBoardImage = function() {
  var canvasEl = document.getElementById('visionBoardCanvas');
  if (!canvasEl) return;
  if (typeof toast === 'function') toast('Preparing Vision Board image...');

  var rect = canvasEl.getBoundingClientRect();
  var scale = 2;
  var out = document.createElement('canvas');
  out.width = Math.round(rect.width * scale);
  out.height = Math.round(rect.height * scale);
  var ctx = out.getContext('2d');
  ctx.scale(scale, scale);

  // 1. Draw Background (Ivory + Optional Gold Dots)
  var st = loadVisionBoardState();
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, rect.width, rect.height);
  if (st.paper === 'dotted') {
    ctx.fillStyle = 'rgba(197, 155, 72, 0.55)';
    for (var gx = 11; gx < rect.width; gx += 22) {
      for (var gy = 11; gy < rect.height; gy += 22) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 2. Collect All Images (Uploaded Photos + Placed Stickers)
  var imgNodes = Array.from(canvasEl.querySelectorAll('.vb-item img'));
  var stickerNodes = Array.from(document.querySelectorAll('#journalStickerLayer .placed-sticker img'));

  var drawImageNode = function(imgEl) {
    var r = imgEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var x = r.left - rect.left;
    var y = r.top - rect.top;
    if (y + r.height < 0 || y > rect.height) return;
    ctx.drawImage(imgEl, x, y, r.width, r.height);
  };

  imgNodes.forEach(drawImageNode);

  // 3. Draw Text Boxes & Decorated Scripture Cards
  var cardNodes = Array.from(canvasEl.querySelectorAll('.vb-item'));
  cardNodes.forEach(function(itemEl) {
    var uid = itemEl.dataset.uid;
    var data = st.items.find(function(x) { return x.uid === uid; });
    if (!data || data.type === 'image') return;

    var r = itemEl.getBoundingClientRect();
    var x = r.left - rect.left;
    var y = r.top - rect.top;

    ctx.fillStyle = data.type === 'verse' ? '#faf4e6' : 'rgba(255,253,248,0.94)';
    ctx.strokeStyle = '#c69c3a';
    ctx.lineWidth = data.type === 'verse' ? 1.8 : 1;
    ctx.beginPath();
    ctx.roundRect(x, y, r.width, r.height, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = data.color || '#0f4a53';
    ctx.textAlign = 'center';
    var fSize = data.font === 'Pinyon Script' ? 24 : 15;
    ctx.font = (data.type === 'verse' ? 'italic ' : '') + fSize + 'px ' + (data.font || 'Lora') + ', Georgia, serif';

    var words = String(data.text || '').split(/\s+/);
    var lines = [], line = '';
    words.forEach(function(w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > r.width - 24 && line) {
        lines.push(line);
        line = w;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);

    var lineH = fSize * 1.32;
    var startY = y + 22;
    lines.forEach(function(ln, idx) {
      ctx.fillText(ln, x + r.width / 2, startY + idx * lineH);
    });

    if (data.type === 'verse' && data.ref) {
      ctx.fillStyle = '#9e6b1e';
      ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
      ctx.fillText('— ' + data.ref.toUpperCase() + ' —', x + r.width / 2, y + r.height - 10);
    }
  });

  // 4. Draw Any Placed Stickers Over the Board
  stickerNodes.forEach(drawImageNode);

  // 5. Trigger PNG Download
  try {
    var link = document.createElement('a');
    link.download = 'Academy-TLC-Vision-Board.png';
    link.href = out.toDataURL('image/png');
    link.click();
    if (typeof toast === 'function') toast('Vision Board image saved!');
  } catch (err) {
    if (typeof toast === 'function') toast('Could not export image on this browser.');
  }
};




window.vVisionBoard = function() {
  var st = loadVisionBoardState();
  var selItem = st.items.find(function(x) { return x.uid === _vbSelectedId; });
  var isDotted = st.paper === 'dotted';

  var h = ph('Faith & Future', 'Vision Board', 'Place Scripture cards, uploaded photos, custom text boxes, and stickers.');

  // Toolbar: Paper Toggle, Photo, Text, Verse Picker, Stickers & Save Image
  h += '<div class="card" style="padding:12px 14px;margin-bottom:14px;">';
  h += '  <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">';
  h += '    <div class="journal-method-bar" style="margin-bottom:0;width:auto;">';
  h += '      <button type="button" class="journal-method-pill ' + (isDotted ? 'active' : '') + '" onclick="setVisionPaper(\'dotted\')">⠿ Dotted Page</button>';
  h += '      <button type="button" class="journal-method-pill ' + (!isDotted ? 'active' : '') + '" onclick="setVisionPaper(\'blank\')">⬜ Blank Page</button>';
  h += '    </div>';
  h += '    <div style="display:flex;flex-wrap:wrap;gap:6px;">';
  h += '      <label class="btn sm" style="cursor:pointer;margin:0;">📷 Photo<input type="file" accept="image/*" style="display:none;" onchange="uploadVisionImage(this)"></label>';
  h += '      <button type="button" class="btn sm" onclick="addVisionTextBox()">✍️ Text</button>';
  h += '      <button type="button" class="btn sm" onclick="openVisionVersePicker()">📖 Verse</button>';
  h += '      <button type="button" class="btn sm pri" onclick="openVisionStickers()">✦ Stickers</button>';
  h += '      <button type="button" class="btn sm" style="border-color:#c69c3a;" onclick="exportVisionBoardImage()">📥 Save Image</button>';
  h += '    </div>';
  h += '  </div>';

  // Contextual Font & Ink Color Bar when a Text or Scripture Card is Selected
  if (selItem && (selItem.type === 'text' || selItem.type === 'verse')) {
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

  // Interactive Vision Board Canvas
  var dotBg = isDotted
    ? 'background-color:#fffdf8;background-image:radial-gradient(rgba(197,155,72,0.55) 1.35px, transparent 1.35px);background-size:22px 22px;'
    : 'background-color:#fffdf8;background-image:none;';

  h += '<div id="visionBoardCanvas" style="position:relative;width:100%;min-height:660px;border:1.5px solid rgba(197,155,72,0.65);border-radius:18px;overflow:hidden;touch-action:pan-y;' + dotBg + '">';

  if (!st.items.length) {
    h += '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;pointer-events:none;opacity:0.65;">';
    h += '  <div style="font-family:\'Pinyon Script\',cursive !important;font-size:2rem;color:#0f4a53;">Write the vision &amp; make it plain</div>';
    h += '  <p class="mu sm">Tap <b>Photo</b>, <b>Text</b>, <b>Verse</b>, or <b>✦ Stickers</b> above to build your board.</p>';
    h += '</div>';
  }

  st.items.forEach(function(it) {
    var isSel = it.uid === _vbSelectedId;
    var fontStack = it.font === 'Pinyon Script'
      ? "'Pinyon Script', cursive"
      : (it.font === 'Plus Jakarta Sans' ? "'Plus Jakarta Sans', sans-serif" : "'Lora', Georgia, serif");
    var fontSz = it.font === 'Pinyon Script' ? '1.7rem' : (it.font === 'Plus Jakarta Sans' ? '0.96rem' : '1.04rem');

    h += '<div class="vb-item" data-uid="' + it.uid + '" style="position:absolute;left:' + it.x + '%;top:' + it.y + 'px;width:' + it.w + 'px;transform:translate(-50%,-50%);cursor:grab;user-select:none;touch-action:none;z-index:' + (isSel ? 25 : 10) + ';' + (isSel ? 'outline:1.5px dashed #c69c3a;border-radius:12px;padding:4px;' : '') + '">';
    if (it.type === 'image') {
      h += '<img src="' + it.src + '" draggable="false" style="width:100%;height:auto;display:block;border-radius:10px;box-shadow:0 4px 14px rgba(20,43,68,0.14);pointer-events:none;">';
    } else if (it.type === 'verse') {
      if (isSel) h += '<div data-vb-drag="' + it.uid + '" style="display:inline-block;background:#0f4a53;color:#fffaf0;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px;cursor:grab;">⋮⋮ Drag to Move</div>';
      h += '<div class="vb-text-box" contenteditable="true" onfocus="selectVisionItem(\'' + it.uid + '\')" onblur="updateVisionTextProp(\'' + it.uid + '\',\'text\',this.innerText)" style="font-family:' + fontStack + ' !important;font-style:italic;font-size:' + fontSz + ' !important;color:' + (it.color || '#0f4a53') + ' !important;line-height:1.4;text-align:center;background:linear-gradient(180deg,#fffdf8 0%,#f7efe0 100%);padding:14px 14px 10px;border-radius:14px;border:1.5px solid #c69c3a;box-shadow:inset 0 0 0 3px #fffdf8, inset 0 0 0 4px rgba(198,156,58,0.35), 0 4px 14px rgba(15,74,83,0.1);outline:none;cursor:text;">';
      h += '  <div style="color:#c69c3a;font-style:normal;font-size:0.8rem;margin-bottom:4px;">✦ 🌿 ✦</div>';
      h += '  <div>“' + esc(it.text) + '”</div>';
      h += '  <div style="margin-top:8px;font-family:\'Plus Jakarta Sans\',sans-serif !important;font-style:normal;font-size:0.72rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#9e6b1e;">— ' + esc(it.ref || 'Scripture') + ' —</div>';
      h += '</div>';
    } else {
      if (isSel) h += '<div data-vb-drag="' + it.uid + '" style="display:inline-block;background:#0f4a53;color:#fffaf0;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px;cursor:grab;">⋮⋮ Drag to Move</div>';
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



window.addVisionVerseCard = window.openVisionVersePicker;

document.addEventListener('pointerdown', function(e) {
  var canvas = document.getElementById('visionBoardCanvas');
  if (!canvas) return;

  // 1. Tapping empty canvas background deselects cleanly without jumping items
  if (e.target === canvas) {
    if (_vbSelectedId) {
      _vbSelectedId = null;
      render();
    }
    return;
  }

  // 2. Corner Resize Handle
  var resUid = e.target.dataset && e.target.dataset.vbResize;
  if (resUid) {
    e.stopPropagation();
    e.preventDefault();
    var st = loadVisionBoardState(), it = st.items.find(function(x) { return x.uid === resUid; });
    if (!it) return;
    var sx = e.clientX, sw = it.w, box = e.target.parentElement;
    var onMove = function(mv) {
      it.w = Math.max(90, sw + (mv.clientX - sx) * 1.3);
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

  // 3. Ignore delete button clicks
  if (e.target.tagName === 'BUTTON') return;

  var wrap = e.target.closest('.vb-item');
  if (!wrap) return;

  var uid = wrap.dataset.uid;
  var isDragPill = e.target.dataset && e.target.dataset.vbDrag;
  var isTextEditor = e.target.classList && e.target.classList.contains('vb-text-box');

  if (isTextEditor && _vbSelectedId === uid && !isDragPill) return;

  e.preventDefault();
  _vbSelectedId = uid;

  var st2 = loadVisionBoardState(), it2 = st2.items.find(function(x) { return x.uid === uid; });
  if (!it2) return;

  var cw = canvas.clientWidth || 1;
  var ch = canvas.clientHeight || 660;
  var sx2 = e.clientX, sy2 = e.clientY;
  var startLeftPx = (it2.x / 100) * cw;
  var startTopPx = it2.y;
  var moved = false;

  var move = function(mv) {
    var dx = mv.clientX - sx2;
    var dy = mv.clientY - sy2;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
    if (!moved) return;

    var nextLeftPx = Math.max(24, Math.min(cw - 24, startLeftPx + dx));
    var nextTopPx = Math.max(24, Math.min(ch - 24, startTopPx + dy));
    it2.x = Number(((nextLeftPx / cw) * 100).toFixed(2));
    it2.y = Math.round(nextTopPx);

    wrap.style.left = it2.x + '%';
    wrap.style.top = it2.y + 'px';
  };

  var up = function() {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    if (moved) {
      saveVisionBoardState(st2);
    } else {
      render();
    }
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
});
