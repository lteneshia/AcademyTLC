/* vision-board.js — Section 1 of 3: State, Photos, Text & Bible Cache */
var VB_STORAGE_KEY = 'tlc_vision_board_v1';
var _vbSelectedId = null;
window._vbVerseChoices = [];
window._vbBibleMem = null;

var VB_BOOK_COUNTS = (typeof BOOKS !== 'undefined' && Array.isArray(BOOKS)) ? BOOKS : [
  ['Genesis',50],['Exodus',40],['Leviticus',27],['Numbers',36],['Deuteronomy',34],['Joshua',24],['Judges',21],['Ruth',4],
  ['1 Samuel',31],['2 Samuel',24],['1 Kings',22],['2 Kings',25],['1 Chronicles',29],['2 Chronicles',36],['Ezra',10],['Nehemiah',13],['Esther',10],
  ['Job',42],['Psalms',150],['Proverbs',31],['Ecclesiastes',12],['Song of Solomon',8],['Isaiah',66],['Jeremiah',52],['Lamentations',5],
  ['Ezekiel',48],['Daniel',12],['Hosea',14],['Joel',3],['Amos',9],['Obadiah',1],['Jonah',4],['Micah',7],['Nahum',3],['Habakkuk',3],['Zephaniah',3],['Haggai',2],['Zechariah',14],['Malachi',4],
  ['Matthew',28],['Mark',16],['Luke',24],['John',21],['Acts',28],['Romans',16],['1 Corinthians',16],['2 Corinthians',13],['Galatians',6],['Ephesians',6],
  ['Philippians',4],['Colossians',4],['1 Thessalonians',5],['2 Thessalonians',3],['1 Timothy',6],['2 Timothy',4],['Titus',3],['Philemon',1],
  ['Hebrews',13],['James',5],['1 Peter',5],['2 Peter',3],['1 John',5],['2 John',1],['3 John',1],['Jude',1],['Revelation',22]
];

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
  try {
    localStorage.setItem(VB_STORAGE_KEY, JSON.stringify(st));
  } catch (e) {
    if (typeof toast === 'function') toast('Board full — try removing an older photo.');
  }
}

window.setVisionPaper = function(mode) {
  var st = loadVisionBoardState();
  st.paper = mode;
  saveVisionBoardState(st);
  render();
};

window.selectVisionItem = function(uid) {
  if (_vbSelectedId !== uid) {
    _vbSelectedId = uid;
    render();
  }
};

window.deleteVisionItem = function(uid) {
  var st = loadVisionBoardState();
  st.items = st.items.filter(function(x) { return x.uid !== uid; });
  if (_vbSelectedId === uid) _vbSelectedId = null;
  saveVisionBoardState(st);
  render();
};

window.addVisionTextBox = function() {
  var st = loadVisionBoardState();
  var uid = 'vb_txt_' + Date.now();
  st.items.push({
    uid: uid, type: 'text', text: 'Write your vision & make it plain...',
    font: 'Lora', color: '#0f4a53', x: 50, y: 130, w: 225, rot: 0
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
      var st = loadVisionBoardState();
      var uid = 'vb_img_' + Date.now();
      st.items.push({ uid: uid, type: 'image', src: c.toDataURL('image/jpeg', 0.82), x: 50, y: 170, w: 185, rot: 0 });
      _vbSelectedId = uid;
      saveVisionBoardState(st);
      render();
      if (typeof toast === 'function') toast('Photo added to Vision Board!');
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
};

window.openVisionStickers = function() {
  if (typeof openStickerDrawer === 'function') { openStickerDrawer(); return; }
  var topBtn = document.querySelector('.sticker-pill');
  if (topBtn) { topBtn.click(); return; }
  if (typeof toast === 'function') toast('Tap ✦ Stickers in the top bar to place stickers!');
};

async function getWorkingBibleData() {
  if (window._vbBibleMem) return window._vbBibleMem;
  if (typeof BIBLE_CACHE !== 'undefined') {
    if (BIBLE_CACHE.BSB && BIBLE_CACHE.BSB.Genesis) { window._vbBibleMem = BIBLE_CACHE.BSB; return window._vbBibleMem; }
    if (BIBLE_CACHE.KJV && BIBLE_CACHE.KJV.Genesis) { window._vbBibleMem = BIBLE_CACHE.KJV; return window._vbBibleMem; }
  }
  if (typeof loadLocalBible === 'function') {
    try {
      var loaded = await loadLocalBible('BSB');
      if (loaded && loaded.Genesis) { window._vbBibleMem = loaded; return window._vbBibleMem; }
    } catch (e) {}
  }
  var urls = ['./bsb.json', './kjv.json', 'bsb.json', 'kjv.json'];
  for (var i = 0; i < urls.length; i++) {
    try {
      var res = await fetch(urls[i]);
      if (res.ok) {
        var json = await res.json();
        if (json && json.Genesis) { window._vbBibleMem = json; return window._vbBibleMem; }
      }
    } catch (err) {}
  }
  return null;
}

/* vision-board.js — Section 2 of 3: Scripture Picker Modal & Export Image */
window.syncVbChapters = function() {
  var bk = ((document.getElementById('vb_b_book') || {}).value || 'Psalms').trim();
  var chSel = document.getElementById('vb_b_chap');
  if (!chSel) return;
  var found = VB_BOOK_COUNTS.find(function(b) { return b[0] === bk; });
  var maxCh = found ? found[1] : 50;
  var opts = '';
  for (var c = 1; c <= maxCh; c++) opts += '<option value="' + c + '">' + c + '</option>';
  chSel.innerHTML = opts;
  window.syncVbVerses();
};

window.syncVbVerses = function() {
  var bk = ((document.getElementById('vb_b_book') || {}).value || 'Psalms').trim();
  var ch = String((document.getElementById('vb_b_chap') || {}).value || '1').trim();
  var vsSel = document.getElementById('vb_b_ver');
  if (!vsSel) return;
  var maxVs = (bk === 'Psalms' && ch === '119') ? 176 : 60;
  if (window._vbBibleMem && window._vbBibleMem[bk] && window._vbBibleMem[bk][ch]) {
    maxVs = Object.keys(window._vbBibleMem[bk][ch]).length || maxVs;
  }
  var opts = '';
  for (var v = 1; v <= maxVs; v++) opts += '<option value="' + v + '">' + v + '</option>';
  vsSel.innerHTML = opts;
};

window.addDecoratedVerseToBoard = function(ref, text) {
  var st = loadVisionBoardState();
  var uid = 'vb_verse_' + Date.now();
  st.items.push({
    uid: uid, type: 'verse', ref: ref, text: text,
    font: 'Lora', color: '#0f4a53', x: 50, y: 200, w: 265, rot: 0
  });
  _vbSelectedId = uid;
  saveVisionBoardState(st);
  render();
  if (typeof toast === 'function') toast('Scripture card added to Vision Board!');
};

window.pickVisionVerseIdx = function(idx) {
  var item = window._vbVerseChoices[idx];
  if (item) addDecoratedVerseToBoard(item.ref, item.text);
  var m = document.getElementById('vbVerseModal');
  if (m) m.remove();
};

window.insertBibleLookupToVision = async function() {
  var statusEl = document.getElementById('vbLookupStatus');
  var btn = document.getElementById('vbAddVerseSubmitBtn');
  var bk = ((document.getElementById('vb_b_book') || {}).value || 'Psalms').trim();
  var ch = String((document.getElementById('vb_b_chap') || {}).value || '1').trim();
  var vs = String((document.getElementById('vb_b_ver') || {}).value || '1').trim();
  var refLabel = bk + ' ' + ch + ':' + vs;

  if (btn) { btn.disabled = true; btn.textContent = 'Adding...'; }
  if (statusEl) { statusEl.style.display = 'block'; statusEl.style.color = '#0f4a53'; statusEl.textContent = 'Loading ' + refLabel + '...'; }

  var store = await getWorkingBibleData();
  var bookKey = store ? Object.keys(store).find(function(k) { return k.toLowerCase().trim() === bk.toLowerCase(); }) : null;
  var foundText = (bookKey && store[bookKey] && store[bookKey][ch] && store[bookKey][ch][vs]) ? store[bookKey][ch][vs] : '';

  if (!foundText && typeof lookupSingleVerseOffline_ === 'function') {
    try {
      var res = await lookupSingleVerseOffline_(refLabel, 'BSB');
      if (res && res.ok) foundText = res.text;
    } catch (e) {}
  }

  if (!foundText) {
    if (btn) { btn.disabled = false; btn.textContent = '+ Add This Bible Verse'; }
    if (statusEl) { statusEl.style.color = '#8c3b3b'; statusEl.textContent = 'Verse ' + refLabel + ' does not exist—try a lower verse number.'; }
    return;
  }

  window._vbVerseChoices.push({ ref: refLabel, text: foundText });
  window.pickVisionVerseIdx(window._vbVerseChoices.length - 1);
};

window.openVisionVersePicker = function() {
  var old = document.getElementById('vbVerseModal');
  if (old) old.remove();
  getWorkingBibleData();

  var savedList = (typeof S !== 'undefined' && S.verses)
    ? Object.values(S.verses).filter(function(v) { return v && !String(v.id || '').startsWith('sys_v_'); })
    : [];

  var presets = [
    { ref: 'Habakkuk 2:2', text: 'Write the vision, and make it plain upon tables, that he may run that readeth it.' },
    { ref: 'Proverbs 16:3', text: 'Commit thy works unto the LORD, and thy thoughts shall be established.' },
    { ref: 'Jeremiah 29:11', text: 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.' },
    { ref: 'Psalm 37:4', text: 'Delight thyself also in the LORD; and he shall give thee the desires of thine heart.' },
    { ref: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.' },
    { ref: 'Isaiah 40:31', text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.' }
  ];

  window._vbVerseChoices = [];
  var pillSelCss = 'width:100%;min-width:0;padding:8px 14px;border-radius:999px;border:1.5px solid #d5bc82;background:#fffdf8;color:#142b44;font-size:0.86rem;font-weight:600;box-sizing:border-box;';

  var m = document.createElement('div');
  m.id = 'vbVerseModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(14,55,62,0.58);backdrop-filter:blur(4px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
  m.onpointerdown = function(e) { e.stopPropagation(); };
  m.onclick = function(e) { e.stopPropagation(); if (e.target === m) m.remove(); };

  var inner = '<div class="card" style="width:100%;max-width:480px;max-height:84vh;overflow-y:auto;padding:20px;background:#fffdf8;border:1.5px solid #c69c3a;border-radius:22px;">';
  inner += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><h3 style="margin:0;color:#0f4a53;">Add Decorated Scripture Card</h3><button type="button" class="iconbtn" onclick="document.getElementById(\'vbVerseModal\').remove()">✕</button></div>';

  inner += '<div style="background:rgba(243,234,219,0.75);border:1px solid rgba(198,156,58,0.45);border-radius:16px;padding:14px;margin-bottom:16px;">';
  inner += '<div class="ey" style="font-size:10.5px;margin-bottom:10px;color:#0f4a53;">1. Pick Any Verse From The Bible</div>';
  inner += '<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">';
  inner += '  <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;color:#6d5f4e;">Book</label><select id="vb_b_book" style="' + pillSelCss + '" onchange="syncVbChapters()">' + VB_BOOK_COUNTS.map(function(bk) { return '<option value="' + esc(bk[0]) + '"' + (bk[0] === 'Psalms' ? ' selected' : '') + '>' + esc(bk[0]) + '</option>'; }).join('') + '</select></div>';
  inner += '  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">';
  inner += '    <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;color:#6d5f4e;">Chapter</label><select id="vb_b_chap" style="' + pillSelCss + '" onchange="syncVbVerses()"></select></div>';
  inner += '    <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;color:#6d5f4e;">Verse</label><select id="vb_b_ver" style="' + pillSelCss + '"></select></div>';
  inner += '  </div>';
  inner += '</div>';
  inner += '<div id="vbLookupStatus" style="display:none;font-size:12.5px;color:#8c3b3b;margin-bottom:8px;font-weight:600;"></div>';
  inner += '<button type="button" id="vbAddVerseSubmitBtn" class="btn sm pri" style="width:100%;border-radius:999px;padding:10px 16px;" onclick="insertBibleLookupToVision()">+ Add This Bible Verse</button></div>';

  if (savedList.length) {
    inner += '<div style="margin-bottom:16px;"><div class="ey" style="font-size:10.5px;margin-bottom:8px;color:#0f4a53;">2. Your Saved Verses</div>';
    savedList.slice(0, 8).forEach(function(sv) {
      var ref = sv.ref || 'Saved Verse', txt = sv.text || '';
      var idx = window._vbVerseChoices.push({ ref: ref, text: txt }) - 1;
      inner += '<div onclick="pickVisionVerseIdx(' + idx + ')" style="padding:10px 12px;border:1px solid rgba(198,156,58,0.4);border-radius:14px;margin-bottom:8px;cursor:pointer;background:#fff;"><b>⭐ ' + esc(ref) + '</b><div class="mu sm" style="margin-top:2px;">' + esc(txt.slice(0, 100)) + '</div></div>';
    });
    inner += '</div>';
  }

  inner += '<div class="ey" style="font-size:10.5px;margin-bottom:8px;color:#0f4a53;">3. Vision &amp; Promise Presets</div>';
  presets.forEach(function(pr) {
    var idx = window._vbVerseChoices.push(pr) - 1;
    inner += '<div onclick="pickVisionVerseIdx(' + idx + ')" style="padding:10px 12px;border:1px solid rgba(198,156,58,0.4);border-radius:14px;margin-bottom:8px;cursor:pointer;background:#fff;"><b>📖 ' + esc(pr.ref) + '</b><div class="mu sm" style="margin-top:2px;">' + esc(pr.text) + '</div></div>';
  });

  inner += '</div>';
  m.innerHTML = inner;
  document.body.appendChild(m);
  window.syncVbChapters();
};

/* vision-board.js — Part 3A: PNG Image Export & Toolbar HTML */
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

  var drawImg = function(imgEl) {
    var r = imgEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var x = r.left - rect.left, y = r.top - rect.top;
    if (y + r.height < 0 || y > rect.height) return;
    ctx.drawImage(imgEl, x, y, r.width, r.height);
  };

  Array.from(canvasEl.querySelectorAll('.vb-item img')).forEach(drawImg);

  Array.from(canvasEl.querySelectorAll('.vb-item')).forEach(function(itemEl) {
    var data = st.items.find(function(x) { return x.uid === itemEl.dataset.uid; });
    if (!data || data.type === 'image') return;
    var r = itemEl.getBoundingClientRect();
    var x = r.left - rect.left, y = r.top - rect.top;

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

    var words = String(data.text || '').split(/\s+/), lines = [], line = '';
    words.forEach(function(w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > r.width - 24 && line) { lines.push(line); line = w; }
      else { line = test; }
    });
    if (line) lines.push(line);

    lines.forEach(function(ln, idx) {
      ctx.fillText(ln, x + r.width / 2, y + 22 + idx * (fSize * 1.32));
    });
    if (data.type === 'verse' && data.ref) {
      ctx.fillStyle = '#9e6b1e';
      ctx.font = 'bold 11px Plus Jakarta Sans, sans-serif';
      ctx.fillText('— ' + data.ref.toUpperCase() + ' —', x + r.width / 2, y + r.height - 10);
    }
  });

  Array.from(document.querySelectorAll('#journalStickerLayer .placed-sticker img')).forEach(drawImg);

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
  /* vision-board.js — Part 3B: Canvas Items & Drag/Resize Handlers */
  if (selItem) {
    h += '  <div id="vbTransformBar" style="margin-top:10px;padding-top:10px;border-top:1px solid rgba(197,155,72,0.35);display:flex;flex-wrap:wrap;gap:6px;align-items:center;">';
    h += '    <span class="ey" style="font-size:10px;">Arrange:</span>';
    h += '    <button type="button" class="btn sm" onclick="moveVisionLayer(\'' + selItem.uid + '\',1)">⬆️ Forward</button>';
    h += '    <button type="button" class="btn sm" onclick="moveVisionLayer(\'' + selItem.uid + '\',-1)">⬇️ Back</button>';
    h += '    <button type="button" class="btn sm" onclick="flipVisionItem(\'' + selItem.uid + '\',\'h\')">↔️ Flip H</button>';
    h += '    <button type="button" class="btn sm" onclick="flipVisionItem(\'' + selItem.uid + '\',\'v\')">↕️ Flip V</button>';
    if (selItem.type === 'image') {
      h += '  <button type="button" class="btn sm pri" onclick="openVisionPhotoEditor(\'' + selItem.uid + '\')">✂️ Crop &amp; Edit</button>';
    }
    if (selItem.type === 'text' || selItem.type === 'verse') {
      h += '  <div style="width:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:4px;">';
      h += '    <span class="ey" style="font-size:10px;">Font:</span>';
      [['Lora', 'Serif', "'Lora', Georgia, serif"], ['Pinyon Script', 'Script', "'Pinyon Script', cursive"], ['Plus Jakarta Sans', 'Clean', "'Plus Jakarta Sans', sans-serif"]].forEach(function(f) {
        var on = selItem.font === f[0];
        h += '  <button type="button" class="btn sm ' + (on ? 'pri' : '') + '" style="font-family:' + f[2] + ' !important;" onclick="updateVisionTextProp(\'' + selItem.uid + '\',\'font\',\'' + f[0] + '\')">' + f[1] + '</button>';
      });
      h += '    <span class="ey" style="font-size:10px;margin-left:4px;">Ink:</span>';
      ['#0f4a53', '#142b44', '#9e6b1e', '#8c3b3b'].forEach(function(col) {
        h += '  <button type="button" onclick="updateVisionTextProp(\'' + selItem.uid + '\',\'color\',\'' + col + '\')" style="width:22px;height:22px;border-radius:50%;background:' + col + ';border:2px solid ' + (selItem.color === col ? '#c69c3a' : '#fff') + ';cursor:pointer;"></button>';
      });
      h += '  </div>';
    }
    h += '  </div>';
  }
  h += '</div>';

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

  st.items.forEach(function(it, idx) {
    var isSel = it.uid === _vbSelectedId;
    var fontStack = it.font === 'Pinyon Script' ? "'Pinyon Script', cursive" : (it.font === 'Plus Jakarta Sans' ? "'Plus Jakarta Sans', sans-serif" : "'Lora', Georgia, serif");
    var fontSz = it.font === 'Pinyon Script' ? '1.7rem' : (it.font === 'Plus Jakarta Sans' ? '0.96rem' : '1.04rem');
    var flipCss = (it.flipH || it.flipV) ? 'transform:scale(' + (it.flipH ? -1 : 1) + ',' + (it.flipV ? -1 : 1) + ');' : '';
    var frameCss = (it.type === 'image' && it.frame === 'polaroid') ? 'background:#fffdf8;padding:8px 8px 24px;border-radius:6px;box-shadow:0 6px 18px rgba(20,43,68,0.18);' : '';

    h += '<div class="vb-item" data-uid="' + it.uid + '" style="position:absolute;left:' + it.x + '%;top:' + it.y + 'px;width:' + it.w + 'px;transform:translate(-50%,-50%);cursor:grab;user-select:none;touch-action:none;z-index:' + (10 + idx) + ';' + frameCss + (isSel ? 'outline:1.5px dashed #c69c3a;border-radius:12px;padding:4px;' : '') + '">';
    if (it.type === 'image') {
      h += '<img src="' + it.src + '" draggable="false" style="width:100%;height:auto;display:block;border-radius:10px;box-shadow:0 4px 14px rgba(20,43,68,0.14);pointer-events:none;' + flipCss + '">';
    } else if (it.type === 'verse') {
      if (isSel) h += '<div data-vb-drag="' + it.uid + '" style="display:inline-block;background:#0f4a53;color:#fffaf0;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px;cursor:grab;">⋮⋮ Drag to Move</div>';
      h += '<div class="vb-text-box" contenteditable="true" onfocus="selectVisionItem(\'' + it.uid + '\')" onblur="updateVisionTextProp(\'' + it.uid + '\',\'text\',this.innerText)" style="font-family:' + fontStack + ' !important;font-style:italic;font-size:' + fontSz + ' !important;color:' + (it.color || '#0f4a53') + ' !important;line-height:1.4;text-align:center;background:linear-gradient(180deg,#fffdf8 0%,#f7efe0 100%);padding:14px 14px 10px;border-radius:14px;border:1.5px solid #c69c3a;box-shadow:inset 0 0 0 3px #fffdf8, inset 0 0 0 4px rgba(198,156,58,0.35), 0 4px 14px rgba(15,74,83,0.1);outline:none;cursor:text;' + flipCss + '">';
      h += '  <div style="color:#c69c3a;font-style:normal;font-size:0.8rem;margin-bottom:4px;">✦ 🌿 ✦</div><div>“' + esc(it.text) + '”</div>';
      h += '  <div style="margin-top:8px;font-family:\'Plus Jakarta Sans\',sans-serif !important;font-style:normal;font-size:0.72rem;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#9e6b1e;">— ' + esc(it.ref || 'Scripture') + ' —</div></div>';
    } else {
      if (isSel) h += '<div data-vb-drag="' + it.uid + '" style="display:inline-block;background:#0f4a53;color:#fffaf0;font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;margin-bottom:4px;cursor:grab;">⋮⋮ Drag to Move</div>';
      h += '<div class="vb-text-box" contenteditable="true" onfocus="selectVisionItem(\'' + it.uid + '\')" onblur="updateVisionTextProp(\'' + it.uid + '\',\'text\',this.innerText)" style="font-family:' + fontStack + ' !important;font-size:' + fontSz + ' !important;color:' + (it.color || '#0f4a53') + ' !important;line-height:1.35;text-align:center;background:rgba(255,253,248,0.92);padding:8px 12px;border-radius:10px;border:1px solid rgba(197,155,72,0.4);outline:none;cursor:text;' + flipCss + '">' + esc(it.text) + '</div>';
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
  if (e.target === canvas) { if (_vbSelectedId) { _vbSelectedId = null; render(); } return; }
  var resUid = e.target.dataset && e.target.dataset.vbResize;
  if (resUid) {
    e.stopPropagation(); e.preventDefault();
    var st = loadVisionBoardState(), it = st.items.find(function(x) { return x.uid === resUid; });
    if (!it) return;
    var sx = e.clientX, sw = it.w, box = e.target.parentElement;
    var onMove = function(mv) { it.w = Math.max(90, sw + (mv.clientX - sx) * 1.3); box.style.width = it.w + 'px'; };
    var onUp = function() { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp); saveVisionBoardState(st); };
    window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp);
    return;
  }
  if (e.target.tagName === 'BUTTON') return;
  var wrap = e.target.closest('.vb-item');
  if (!wrap) return;
  var uid = wrap.dataset.uid;
  var isDragPill = e.target.dataset && e.target.dataset.vbDrag;
  var isTextEditor = e.target.classList && e.target.classList.contains('vb-text-box');
  if (isTextEditor && _vbSelectedId === uid && !isDragPill) return;
  e.preventDefault(); _vbSelectedId = uid;
  var st2 = loadVisionBoardState(), it2 = st2.items.find(function(x) { return x.uid === uid; });
  if (!it2) return;
  var cw = canvas.clientWidth || 1, ch = canvas.clientHeight || 660;
  var sx2 = e.clientX, sy2 = e.clientY, startLeftPx = (it2.x / 100) * cw, startTopPx = it2.y, moved = false;
  var move = function(mv) {
    var dx = mv.clientX - sx2, dy = mv.clientY - sy2;
    if (Math.abs(dx) > 2 || Math.abs(dy) > 2) moved = true;
    if (!moved) return;
    it2.x = Number(((Math.max(24, Math.min(cw - 24, startLeftPx + dx)) / cw) * 100).toFixed(2));
    it2.y = Math.round(Math.max(24, Math.min(ch - 24, startTopPx + dy)));
    wrap.style.left = it2.x + '%'; wrap.style.top = it2.y + 'px';
  };
  var up = function() {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
    if (moved) saveVisionBoardState(st2);
    render();
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
});
