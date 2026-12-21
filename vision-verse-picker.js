/* vision-verse-picker.js — Section 1 of 2: Instant Dropdowns & Fast Cached Bible Lookup */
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
  var urls = ['./data/bsb.json', './data/kjv.json', 'data/bsb.json', 'data/kjv.json'];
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

window.pickVisionVerseIdx = function(idx) {
  var item = window._vbVerseChoices[idx];
  if (item) {
    var st = { paper: 'dotted', items: [] };
    try {
      var raw = localStorage.getItem('tlc_vision_board_v1');
      if (raw) st = JSON.parse(raw);
    } catch (e) {}
    st.items = Array.isArray(st.items) ? st.items : [];
    st.items.push({
      uid: 'vb_verse_' + Date.now(),
      type: 'verse',
      ref: item.ref,
      text: item.text,
      font: 'Lora',
      color: '#0f4a53',
      x: 50,
      y: 200,
      w: 265,
      rot: 0
    });
    localStorage.setItem('tlc_vision_board_v1', JSON.stringify(st));
    if (typeof render === 'function') render();
    if (typeof toast === 'function') toast('Scripture card added!');
  }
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
/* vision-verse-picker.js — Section 2 of 2: Verse Picker Modal UI */
window.openVisionVersePicker = function() {
  var old = document.getElementById('vbVerseModal');
  if (old) old.remove();

  // Warm up Bible cache quietly in the background without blocking the modal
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
