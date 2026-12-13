/* vision-verse-picker.js — Clean Full Bible, Saved/Highlighted & Presets Picker */
window._vbVerseChoices = [];

var VB_ALL_BOOKS = [
  'Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth',
  '1 Samuel','2 Samuel','1 Kings','2 Kings','1 Chronicles','2 Chronicles','Ezra','Nehemiah','Esther',
  'Job','Psalms','Proverbs','Ecclesiastes','Song of Solomon','Isaiah','Jeremiah','Lamentations',
  'Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk','Zephaniah','Haggai','Zechariah','Malachi',
  'Matthew','Mark','Luke','John','Acts','Romans','1 Corinthians','2 Corinthians','Galatians','Ephesians',
  'Philippians','Colossians','1 Thessalonians','2 Thessalonians','1 Timothy','2 Timothy','Titus','Philemon',
  'Hebrews','James','1 Peter','2 Peter','1 John','2 John','3 John','Jude','Revelation'
];

async function loadVbBibleJson() {
  var ver = (typeof UI !== 'undefined' && UI.bibleVer) ? UI.bibleVer : 'bsb';
  if (typeof CACHE !== 'undefined' && CACHE.bible) {
    if (CACHE.bible[ver] && Object.keys(CACHE.bible[ver]).length) return CACHE.bible[ver];
    if (CACHE.bible.bsb && Object.keys(CACHE.bible.bsb).length) return CACHE.bible.bsb;
    if (CACHE.bible.kjv && Object.keys(CACHE.bible.kjv).length) return CACHE.bible.kjv;
  }
  var paths = ['./' + ver + '.json', './data/' + ver + '.json', './assets/' + ver + '.json', './bsb.json', './kjv.json'];
  for (var i = 0; i < paths.length; i++) {
    try {
      var r = await fetch(paths[i]);
      if (r.ok) {
        var data = await r.json();
        if (data && data.Genesis) {
          if (typeof CACHE !== 'undefined') { CACHE.bible = CACHE.bible || {}; CACHE.bible[ver] = data; }
          return data;
        }
      }
    } catch (e) {}
  }
  return null;
}

window.syncVbChapters = async function() {
  var bk = (document.getElementById('vb_b_book') || {}).value || 'Psalms';
  var chSel = document.getElementById('vb_b_chap');
  if (!chSel) return;
  var store = await loadVbBibleJson();
  var chKeys = (store && store[bk]) ? Object.keys(store[bk]) : Array.from({ length: 50 }, function(_, i) { return String(i + 1); });
  chSel.innerHTML = chKeys.map(function(c) { return '<option value="' + c + '">' + c + '</option>'; }).join('');
  window.syncVbVerses();
};

window.syncVbVerses = async function() {
  var bk = (document.getElementById('vb_b_book') || {}).value || 'Psalms';
  var ch = (document.getElementById('vb_b_chap') || {}).value || '1';
  var vsSel = document.getElementById('vb_b_ver');
  if (!vsSel) return;
  var store = await loadVbBibleJson();
  var vsKeys = (store && store[bk] && store[bk][ch]) ? Object.keys(store[bk][ch]) : Array.from({ length: 40 }, function(_, i) { return String(i + 1); });
  vsSel.innerHTML = vsKeys.map(function(v) { return '<option value="' + v + '">' + v + '</option>'; }).join('');
};

window.pickVisionVerseIdx = function(idx) {
  var item = window._vbVerseChoices[idx];
  if (item) {
    var st = { paper: 'dotted', items: [] };
    try {
      var raw = localStorage.getItem('tlc_vision_board_v1');
      if (raw) st = JSON.parse(raw);
    } catch (e) {}
    st.items = st.items || [];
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
  var bk = (document.getElementById('vb_b_book') || {}).value || 'Psalms';
  var ch = String((document.getElementById('vb_b_chap') || {}).value || '1');
  var vs = String((document.getElementById('vb_b_ver') || {}).value || '1');
  var refLabel = bk + ' ' + ch + ':' + vs;

  var store = await loadVbBibleJson();
  var foundText = (store && store[bk] && store[bk][ch] && store[bk][ch][vs]) ? store[bk][ch][vs] : '';

  if (!foundText) {
    try {
      var apiHost = 'https://' + 'bible-api.' + 'com/';
      var res = await fetch(apiHost + encodeURIComponent(refLabel) + '?translation=kjv');
      var json = await res.json();
      if (json && json.text) foundText = json.text.replace(/\s+/g, ' ').trim();
    } catch (err) {}
  }

  if (!foundText) {
    if (typeof toast === 'function') toast('Verse not found for ' + refLabel);
    return;
  }
  window._vbVerseChoices.push({ ref: refLabel, text: foundText });
  window.pickVisionVerseIdx(window._vbVerseChoices.length - 1);
};

window.openVisionVersePicker = function() {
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

  window._vbVerseChoices = [];
  var pillSelCss = 'width:100%;min-width:0;padding:8px 14px;border-radius:999px;border:1.5px solid #d5bc82;background:#fffdf8;color:#142b44;font-size:0.86rem;font-weight:600;box-sizing:border-box;';

  var m = document.createElement('div');
  m.id = 'vbVerseModal';
  m.style.cssText = 'position:fixed;inset:0;background:rgba(14,55,62,0.58);backdrop-filter:blur(4px);z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;';
  m.onclick = function(e) { if (e.target === m) m.remove(); };

  var inner = '<div class="card" style="width:100%;max-width:480px;max-height:84vh;overflow-y:auto;padding:20px;background:#fffdf8;border:1.5px solid #c69c3a;border-radius:22px;">';
  inner += '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><h3 style="margin:0;color:#0f4a53;">Add Decorated Scripture Card</h3><button type="button" class="iconbtn" onclick="document.getElementById(\'vbVerseModal\').remove()">✕</button></div>';

  inner += '<div style="background:rgba(243,234,219,0.75);border:1px solid rgba(198,156,58,0.45);border-radius:16px;padding:14px;margin-bottom:16px;">';
  inner += '<div class="ey" style="font-size:10.5px;margin-bottom:10px;color:#0f4a53;">1. Pick Any Verse From The Bible</div>';
  inner += '<div style="display:flex;flex-direction:column;gap:10px;margin-bottom:12px;">';
  inner += '  <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;color:#6d5f4e;">Book</label><select id="vb_b_book" style="' + pillSelCss + '" onchange="syncVbChapters()">' + VB_ALL_BOOKS.map(function(bk) { return '<option value="' + esc(bk) + '"' + (bk === 'Psalms' ? ' selected' : '') + '>' + esc(bk) + '</option>'; }).join('') + '</select></div>';
  inner += '  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">';
  inner += '    <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;color:#6d5f4e;">Chapter</label><select id="vb_b_chap" style="' + pillSelCss + '" onchange="syncVbVerses()"></select></div>';
  inner += '    <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;color:#6d5f4e;">Verse</label><select id="vb_b_ver" style="' + pillSelCss + '"></select></div>';
  inner += '  </div>';
  inner += '</div>';
  inner += '<button type="button" class="btn sm pri" style="width:100%;border-radius:999px;padding:10px 16px;" onclick="insertBibleLookupToVision()">+ Add This Bible Verse</button></div>';

  if (savedList.length || hlKeys.length) {
    inner += '<div style="margin-bottom:16px;"><div class="ey" style="font-size:10.5px;margin-bottom:8px;color:#0f4a53;">2. Your Saved &amp; Highlighted Verses</div>';
    savedList.slice(0, 8).forEach(function(sv) {
      var ref = sv.ref || 'Saved Verse', txt = sv.text || sv.verse || '';
      var idx = window._vbVerseChoices.push({ ref: ref, text: txt }) - 1;
      inner += '<div onclick="pickVisionVerseIdx(' + idx + ')" style="padding:10px 12px;border:1px solid rgba(198,156,58,0.4);border-radius:14px;margin-bottom:8px;cursor:pointer;background:#fff;"><b>⭐ ' + esc(ref) + '</b><div class="mu sm" style="margin-top:2px;">' + esc(txt.slice(0, 100)) + '</div></div>';
    });
    hlKeys.slice(0, 6).forEach(function(hk) {
      var hObj = hlMap[hk];
      var hTxt = (typeof hObj === 'string') ? hObj : (hObj && hObj.text ? hObj.text : '');
      if (hTxt) {
        var idx = window._vbVerseChoices.push({ ref: hk, text: hTxt }) - 1;
        inner += '<div onclick="pickVisionVerseIdx(' + idx + ')" style="padding:10px 12px;border:1px solid rgba(198,156,58,0.4);border-radius:14px;margin-bottom:8px;cursor:pointer;background:#fff;"><b>🖍️ ' + esc(hk) + '</b><div class="mu sm" style="margin-top:2px;">' + esc(hTxt.slice(0, 100)) + '</div></div>';
      }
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

document.addEventListener('pointerdown', function(e) {
  if (e.target.closest('#vbVerseModal')) return;
  var btn = e.target.closest('button');
  if (btn && btn.textContent && btn.textContent.indexOf('Verse') !== -1 && typeof UI !== 'undefined' && UI.view === 'vision') {
    e.preventDefault();
    e.stopImmediatePropagation();
    window.openVisionVersePicker();
  }
}, true);
