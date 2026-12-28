/* app.js — Section 1 of 6: Core State, Storage, Sync & Reminders */
const STORAGE_KEY = 'academy_tlc_state_v1';
const GROUP_NOTICE_DISMISSED_KEY = 'academy_tlc_group_notice_dismissed_v1';
const CAL_REMINDER_CHOICE_KEY = 'academy_tlc_cal_reminder_choice_v1';
const CAL_REMINDER_SNOOZE_KEY = 'academy_tlc_cal_reminder_snooze_v1';

let S = {
  user: null,
  plan: [],
  announcements: [],
  journal: {},
  prayers: {},
  community: {},
  verses: {},
  highlights: {},
  progress: {},
  bookmarks: {},
  notes: {},
  settings: { bibleVersion: 'BSB', reminderTime: '08:00', theme: 'light', fontSize: 'normal' }
};

let UI = {
  view: 'today',
  date: todayStr(),
  month: todayStr().slice(0, 7),
  bibleBook: 'John',
  bibleChapter: 3,
  bibleVerse: '',
  bibleText: [],
  bibleLoading: false,
  journalFilter: 'all',
  prayerFilter: 'active',
  communityFilter: 'all',
  moreOpen: false,
  modal: null,
  searchQuery: ''
};

let BIBLE_CACHE = {};
let _saveTimer = null;

function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      S = Object.assign({}, S, parsed);
      S.settings = Object.assign({ bibleVersion: 'BSB', reminderTime: '08:00', theme: 'light', fontSize: 'normal' }, parsed.settings || {});
    }
  } catch (e) {}
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
}

function queueSave() {
  clearTimeout(_saveTimer);
  _saveTimer = setTimeout(saveState, 250);
}

async function syncAdminPlanData() {
  try {
    const res = await fetch('./reading-plan.json?t=' + Date.now());
    if (!res.ok) return;
    const data = await res.json();
    if (Array.isArray(data.plan) && data.plan.length) {
      S.plan = data.plan;
    }
    if (Array.isArray(data.announcements)) {
      S.announcements = data.announcements;
    }
    saveState();
  } catch (e) {}
}

function checkGroupNoticeBar() {
  const bar = document.getElementById('tlcGroupNoticeBar');
  const txtEl = document.getElementById('tlcGroupNoticeText');
  if (!bar || !txtEl || !Array.isArray(S.announcements) || !S.announcements.length) return;
  const active = S.announcements.filter(a => a && a.text && a.active !== false);
  if (!active.length) return;
  const latest = active[active.length - 1];
  const sig = String(latest.id || latest.date || latest.text).trim();
  if (localStorage.getItem(GROUP_NOTICE_DISMISSED_KEY) === sig) return;
  txtEl.textContent = latest.text;
  bar.dataset.noticeSig = sig;
  bar.style.display = 'block';
}

window.dismissGroupNoticeBar = function() {
  const bar = document.getElementById('tlcGroupNoticeBar');
  if (!bar) return;
  if (bar.dataset.noticeSig) localStorage.setItem(GROUP_NOTICE_DISMISSED_KEY, bar.dataset.noticeSig);
  bar.style.display = 'none';
};

window.downloadTlcVCard = function() {
  const vcf = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Academy TLC;;;;',
    'FN:Academy TLC Ministry',
    'ORG:Academy T.L.C.',
    'TEL;TYPE=CELL,VOICE:+17064698752',
    'EMAIL;TYPE=PREF,INTERNET:AcademyTLC.ministry@gmail.com',
    'URL:https://youtube.com',
    'END:VCARD'
  ].join('\r\n');
  const blob = new Blob([vcf], { type: 'text/vcard' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Academy-TLC.vcf';
  a.click();
};

function checkCalReminderBanner() {
  const banner = document.getElementById('tlcCalBanner');
  if (!banner) return;
  const choice = localStorage.getItem(CAL_REMINDER_CHOICE_KEY);
  if (choice === 'never' || choice === 'yes') return;
  const snooze = Number(localStorage.getItem(CAL_REMINDER_SNOOZE_KEY) || 0);
  if (snooze && Date.now() < snooze) return;
  setTimeout(() => { banner.style.display = 'block'; }, 1800);
}

window.handleCalReminderChoice = function(choice) {
  const banner = document.getElementById('tlcCalBanner');
  if (banner) banner.style.display = 'none';
  localStorage.setItem(CAL_REMINDER_CHOICE_KEY, choice);
  if (choice === 'later') {
    localStorage.setItem(CAL_REMINDER_SNOOZE_KEY, String(Date.now() + 3 * 24 * 60 * 60 * 1000));
    return;
  }
  if (choice === 'yes') {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      'SUMMARY:Daily Prayer & Bible Study - Academy T.L.C.',
      'DESCRIPTION:Daily Scripture reading, prayer, and devotional reflection in Academy T.L.C.',
      'RRULE:FREQ=DAILY',
      'DTSTART:20260101T080000',
      'DURATION:PT20M',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'Academy-TLC-Daily-Reminder.ics';
    a.click();
  }
};
/* app.js — Section 2 of 6: Utilities, Books List & Offline Bible Loader */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtDate(ds) {
  if (!ds) return '';
  const parts = String(ds).split('-');
  if (parts.length !== 3) return ds;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (isNaN(d.getTime())) return ds;
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}

function toast(msg, ms = 2400) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(el._t);
  el._t = setTimeout(() => { el.hidden = true; }, ms);
}

function ph(eyebrow, title, sub) {
  return `<div class="ph"><div class="ey">${esc(eyebrow)}</div><h1>${esc(title)}</h1>${sub ? `<p class="mu">${esc(sub)}</p>` : ''}</div>`;
}

const BOOKS = [
  ['Genesis',50],['Exodus',40],['Leviticus',27],['Numbers',36],['Deuteronomy',34],['Joshua',24],['Judges',21],['Ruth',4],
  ['1 Samuel',31],['2 Samuel',24],['1 Kings',22],['2 Kings',25],['1 Chronicles',29],['2 Chronicles',36],['Ezra',10],['Nehemiah',13],['Esther',10],
  ['Job',42],['Psalms',150],['Proverbs',31],['Ecclesiastes',12],['Song of Solomon',8],['Isaiah',66],['Jeremiah',52],['Lamentations',5],
  ['Ezekiel',48],['Daniel',12],['Hosea',14],['Joel',3],['Amos',9],['Obadiah',1],['Jonah',4],['Micah',7],['Nahum',3],['Habakkuk',3],['Zephaniah',3],['Haggai',2],['Zechariah',14],['Malachi',4],
  ['Matthew',28],['Mark',16],['Luke',24],['John',21],['Acts',28],['Romans',16],['1 Corinthians',16],['2 Corinthians',13],['Galatians',6],['Ephesians',6],
  ['Philippians',4],['Colossians',4],['1 Thessalonians',5],['2 Thessalonians',3],['1 Timothy',6],['2 Timothy',4],['Titus',3],['Philemon',1],
  ['Hebrews',13],['James',5],['1 Peter',5],['2 Peter',3],['1 John',5],['2 John',1],['3 John',1],['Jude',1],['Revelation',22]
];

const BOOK_ALIASES = {
  psalm: 'Psalms', psalms: 'Psalms', song: 'Song of Solomon',
  'song of songs': 'Song of Solomon', '1sam': '1 Samuel', '2sam': '2 Samuel',
  '1kgs': '1 Kings', '2kgs': '2 Kings', '1chr': '1 Chronicles', '2chr': '2 Chronicles',
  '1cor': '1 Corinthians', '2cor': '2 Corinthians', '1thess': '1 Thessalonians',
  '2thess': '2 Thessalonians', '1tim': '1 Timothy', '2tim': '2 Timothy',
  '1pet': '1 Peter', '2pet': '2 Peter', '1jn': '1 John', '2jn': '2 John', '3jn': '3 John',
  rev: 'Revelation', gen: 'Genesis', ex: 'Exodus', matt: 'Matthew', rom: 'Romans'
};

function normalizeBookName(raw) {
  const clean = String(raw || '').trim();
  if (!clean) return 'John';
  const low = clean.toLowerCase();
  if (BOOK_ALIASES[low]) return BOOK_ALIASES[low];
  const exact = BOOKS.find(b => b[0].toLowerCase() === low);
  if (exact) return exact[0];
  const partial = BOOKS.find(b => b[0].toLowerCase().startsWith(low));
  return partial ? partial[0] : clean;
}

async function loadLocalBible(ver) {
  const code = (ver || S.settings.bibleVersion || 'BSB').toUpperCase();
  if (BIBLE_CACHE[code]) return BIBLE_CACHE[code];
  const file = code === 'KJV' ? './kjv.json' : './bsb.json';
  const res = await fetch(file);
  if (!res.ok) throw new Error('Could not load ' + file);
  const data = await res.json();
  BIBLE_CACHE[code] = data;
  return data;
}

async function loadBibleChapter(book, chapter, verseTarget) {
  UI.bibleBook = normalizeBookName(book || UI.bibleBook);
  UI.bibleChapter = Math.max(1, Number(chapter) || 1);
  UI.bibleVerse = verseTarget ? String(verseTarget) : '';
  UI.bibleLoading = true;
  render();

  try {
    const ver = S.settings.bibleVersion || 'BSB';
    const data = await loadLocalBible(ver);
    const chObj = (data[UI.bibleBook] && data[UI.bibleBook][String(UI.bibleChapter)]) || {};
    UI.bibleText = Object.keys(chObj)
      .sort((a, b) => Number(a) - Number(b))
      .map(vNum => ({ verse: Number(vNum), text: chObj[vNum] }));
  } catch (e) {
    UI.bibleText = [];
    toast('Offline Bible text could not load.');
  } finally {
    UI.bibleLoading = false;
    render();
    if (UI.bibleVerse) {
      setTimeout(() => {
        const vNum = String(UI.bibleVerse).split('-')[0].trim();
        const el = document.getElementById('bv-' + vNum);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 80);
    }
  }
}

window.openScriptureRef = function(ref) {
  const m = String(ref || '').trim().match(/^([1-3]?\s*[A-Za-z\s]+?)\s+(\d+)(?::(\d+(?:-\d+)?))?$/);
  UI.view = 'bible';
  if (m) {
    loadBibleChapter(m[1], Number(m[2]), m[3] || '');
  } else {
    render();
  }
};

window.lookupSingleVerseOffline_ = async function(ref, ver) {
  const m = String(ref || '').trim().match(/^([1-3]?\s*[A-Za-z\s]+?)\s+(\d+):(\d+)$/);
  if (!m) return { ok: false };
  const bk = normalizeBookName(m[1]);
  const ch = String(Number(m[2]));
  const vs = String(Number(m[3]));
  const data = await loadLocalBible(ver || S.settings.bibleVersion || 'BSB');
  const txt = data[bk] && data[bk][ch] && data[bk][ch][vs];
  return txt ? { ok: true, ref: `${bk} ${ch}:${vs}`, text: txt } : { ok: false };
};

/* app.js — Section 3 of 6: Highlights, Bookmarks, Verse Notes & Progress */
function getPlanForDate(ds) {
  if (!Array.isArray(S.plan) || !S.plan.length) return null;
  return S.plan.find(p => p && String(p.date || '').trim() === String(ds || '').trim()) || null;
}

function isDateComplete(ds) {
  const p = S.progress && S.progress[ds];
  if (!p) return false;
  if (p.complete) return true;
  const plan = getPlanForDate(ds);
  if (!plan) return false;
  const keys = ['r1', 'r2', 'r3'].filter(k => plan[k] && String(plan[k]).trim() && !/rest/i.test(String(plan[k])));
  return keys.length > 0 && keys.every(k => !!p[k]);
}

function verseKey(book, ch, v) {
  return `${book}|${ch}|${v}`;
}

window.toggleHighlight = function(book, ch, v, color = 'gold') {
  const k = verseKey(book, ch, v);
  if (S.highlights[k] === color) {
    delete S.highlights[k];
  } else {
    S.highlights[k] = color;
  }
  saveState();
  render();
};

window.toggleBookmark = function(book, ch, v) {
  const k = verseKey(book, ch, v);
  if (S.bookmarks[k]) {
    delete S.bookmarks[k];
    toast('Bookmark removed');
  } else {
    S.bookmarks[k] = { ref: `${book} ${ch}:${v}`, book, chapter: ch, verse: v, date: todayStr() };
    toast('Bookmarked ' + book + ' ' + ch + ':' + v);
  }
  saveState();
  render();
};

window.saveVerseNote = function(book, ch, v, text) {
  const k = verseKey(book, ch, v);
  const clean = String(text || '').trim();
  if (!clean) {
    delete S.notes[k];
  } else {
    S.notes[k] = { ref: `${book} ${ch}:${v}`, book, chapter: ch, verse: v, text: clean, updatedAt: Date.now() };
  }
  saveState();
  toast('Verse note saved');
  render();
};

window.saveVerseToVault = function(ref, text, tag = 'Saved') {
  const cleanRef = String(ref || '').trim();
  const cleanTxt = String(text || '').trim();
  if (!cleanRef || !cleanTxt) return;
  const id = 'v_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  S.verses[id] = { id, ref: cleanRef, text: cleanTxt, tag, date: todayStr(), practiced: false };
  saveState();
  toast('Saved ' + cleanRef + ' to Vault');
  render();
};

window.removeSavedVerse = function(id) {
  if (S.verses && S.verses[id]) {
    delete S.verses[id];
    saveState();
    toast('Removed from Saved Verses');
    render();
  }
};

window.toggleMemoryPracticed = function(id) {
  if (S.verses && S.verses[id]) {
    S.verses[id].practiced = !S.verses[id].practiced;
    saveState();
    render();
  }
};

/* app.js — Section 4 of 6: Journal CRUD, Prayer CRUD & Community Wall */
window.openJournalModal = function(id) {
  const existing = id && S.journal ? S.journal[id] : null;
  const d = existing ? existing.date : (UI.date || todayStr());
  openModal(`
    <h3>${existing ? 'Edit Journal Entry' : 'New Journal Reflection'}</h3>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">
      <label class="ey">Date</label>
      <input type="date" id="jm_date" value="${esc(d)}">
      <label class="ey">Title / Theme</label>
      <input type="text" id="jm_title" placeholder="What is the Lord speaking today?" value="${esc(existing ? existing.title : '')}">
      <label class="ey">Scripture Reference</label>
      <input type="text" id="jm_ref" placeholder="e.g., Psalm 23:1-3" value="${esc(existing ? existing.ref : '')}">
      <label class="ey">Reflection &amp; Notes</label>
      <textarea id="jm_body" rows="6" placeholder="Write your reflection, prayer, or study notes...">${esc(existing ? existing.body : '')}</textarea>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px;">
        <button type="button" class="btn" onclick="closeModal()">Cancel</button>
        <button type="button" class="btn pri" onclick="saveJournalModal('${esc(id || '')}')">Save Entry</button>
      </div>
    </div>
  `);
};

window.saveJournalModal = function(id) {
  const jid = id || ('j_' + Date.now());
  const date = (document.getElementById('jm_date').value || todayStr()).trim();
  const title = (document.getElementById('jm_title').value || 'Daily Reflection').trim();
  const ref = (document.getElementById('jm_ref').value || '').trim();
  const body = (document.getElementById('jm_body').value || '').trim();
  if (!body && !title) { toast('Please write a reflection first.'); return; }
  S.journal[jid] = { id: jid, date, title, ref, body, updatedAt: Date.now() };
  saveState();
  closeModal();
  toast('Journal entry saved');
  render();
};

window.deleteJournalEntry = function(id) {
  if (!S.journal || !S.journal[id]) return;
  if (!confirm('Delete this journal entry?')) return;
  delete S.journal[id];
  saveState();
  toast('Entry deleted');
  render();
};

window.openPrayerModal = function(id) {
  const existing = id && S.prayers ? S.prayers[id] : null;
  openModal(`
    <h3>${existing ? 'Edit Prayer Request' : 'New Prayer Request'}</h3>
    <div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">
      <label class="ey">Category</label>
      <select id="pm_cat">
        ${['Personal', 'Family', 'Healing', 'Guidance', 'Church & Ministry', 'Thanksgiving'].map(c =>
          `<option value="${c}" ${existing && existing.category === c ? 'selected' : ''}>${c}</option>`
        ).join('')}
      </select>
      <label class="ey">Prayer Title</label>
      <input type="text" id="pm_title" placeholder="Who or what are you praying for?" value="${esc(existing ? existing.title : '')}">
      <label class="ey">Prayer Details</label>
      <textarea id="pm_body" rows="4" placeholder="Write your prayer request or promise verse...">${esc(existing ? existing.body : '')}</textarea>
      <label style="display:flex;align-items:center;gap:8px;font-size:0.9rem;cursor:pointer;">
        <input type="checkbox" id="pm_share" ${existing && existing.shared ? 'checked' : ''}> Also share to Community Prayer Wall
      </label>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:6px;">
        <button type="button" class="btn" onclick="closeModal()">Cancel</button>
        <button type="button" class="btn pri" onclick="savePrayerModal('${esc(id || '')}')">Save Prayer</button>
      </div>
    </div>
  `);
};

window.savePrayerModal = function(id) {
  const pid = id || ('p_' + Date.now());
  const existing = S.prayers[pid] || {};
  const category = document.getElementById('pm_cat').value || 'Personal';
  const title = (document.getElementById('pm_title').value || 'Prayer Request').trim();
  const body = (document.getElementById('pm_body').value || '').trim();
  const shared = !!document.getElementById('pm_share').checked;
  if (!title && !body) { toast('Please enter a prayer request.'); return; }
  S.prayers[pid] = {
    id: pid,
    category,
    title,
    body,
    date: existing.date || todayStr(),
    answered: !!existing.answered,
    answeredDate: existing.answeredDate || '',
    answeredNote: existing.answeredNote || '',
    shared
  };
  if (shared) {
    S.community[pid] = {
      id: pid,
      author: (S.user && S.user.name) || 'Academy Member',
      category,
      title,
      body,
      date: existing.date || todayStr(),
      prayedCount: (S.community[pid] && S.community[pid].prayedCount) || 1
    };
  }
  saveState();
  closeModal();
  toast('Prayer saved');
  render();
};

window.togglePrayerAnswered = function(id) {
  const p = S.prayers && S.prayers[id];
  if (!p) return;
  p.answered = !p.answered;
  p.answeredDate = p.answered ? todayStr() : '';
  saveState();
  toast(p.answered ? 'Praise God! Marked as answered.' : 'Moved back to active prayers.');
  render();
};

window.deletePrayer = function(id) {
  if (!S.prayers || !S.prayers[id]) return;
  if (!confirm('Remove this prayer request?')) return;
  delete S.prayers[id];
  if (S.community && S.community[id]) delete S.community[id];
  saveState();
  toast('Prayer removed');
  render();
};

window.prayForCommunity = function(id) {
  const item = S.community && S.community[id];
  if (!item) return;
  item.prayedCount = (Number(item.prayedCount) || 0) + 1;
  saveState();
  toast('Praying with ' + (item.author || 'this sister/brother') + ' 🙏');
  render();
};

/* app.js — Section 5 of 6: Active Views (Reading Plan, Community, Vault & Settings) */
window.togglePlanCheck = function(ds, key) {
  if (!S.progress[ds]) S.progress[ds] = {};
  S.progress[ds][key] = !S.progress[ds][key];
  const plan = getPlanForDate(ds);
  if (plan) {
    const keys = ['r1', 'r2', 'r3'].filter(k => plan[k] && String(plan[k]).trim() && !/rest/i.test(String(plan[k])));
    S.progress[ds].complete = keys.length > 0 && keys.every(k => !!S.progress[ds][k]);
  }
  saveState();
  render();
};

function vPlan() {
  const today = todayStr();
  const rows = Array.isArray(S.plan) ? S.plan : [];
  const completedCount = rows.filter(r => r && isDateComplete(r.date)).length;
  const pct = rows.length ? Math.round((completedCount / rows.length) * 100) : 0;

  let h = ph('Scripture Schedule', 'Reading Plan', 'Tap any assigned reading to open it directly in the Bible Reader.');
  h += `<div class="card" style="padding:14px 16px;margin-bottom:14px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
      <b>Overall Progress</b>
      <span class="ey">${completedCount} / ${rows.length} Days (${pct}%)</span>
    </div>
    <div style="height:10px;border-radius:999px;background:rgba(15,74,83,0.12);overflow:hidden;">
      <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#165c66,#c69c3a);border-radius:999px;"></div>
    </div>
  </div>`;

  if (!rows.length) {
    h += `<div class="card"><p class="mu">No reading plan loaded yet. Check your <code>reading-plan.json</code> file.</p></div>`;
    return h;
  }

  rows.forEach(item => {
    if (!item || !item.date) return;
    const isToday = item.date === today;
    const done = isDateComplete(item.date);
    const prog = S.progress[item.date] || {};
    const readings = ['r1', 'r2', 'r3'].filter(k => item[k] && String(item[k]).trim());

    h += `<div class="card" style="padding:13px 15px;margin-bottom:10px;${isToday ? 'border:1.5px solid #c69c3a;background:#fffaf0;' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
        <div>
          <span class="ey" style="font-size:10.5px;">${isToday ? '✦ TODAY • ' : ''}${esc(fmtDate(item.date))}</span>
          ${item.theme ? `<div style="font-weight:700;color:#0f4a53;">${esc(item.theme)}</div>` : ''}
        </div>
        <span class="pill" style="${done ? 'background:#0f4a53;color:#fff;' : ''}">${done ? '✓ Complete' : 'In Progress'}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        ${readings.map(k => {
          const ref = String(item[k]).trim();
          const isRest = /rest/i.test(ref);
          const checked = !!prog[k];
          if (isRest) return `<span class="pill">🌿 ${esc(ref)}</span>`;
          return `<div style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;border:1px solid rgba(198,156,58,0.55);background:#fff;">
            <input type="checkbox" ${checked ? 'checked' : ''} onchange="togglePlanCheck('${esc(item.date)}','${k}')" style="cursor:pointer;">
            <button type="button" onclick="openScriptureRef('${esc(ref)}')" style="background:none;border:none;color:#0f4a53;font-weight:600;cursor:pointer;padding:0;text-decoration:underline;">📖 ${esc(ref)}</button>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  });
  return h;
}

function vCommunity() {
  const items = Object.values(S.community || {}).sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  let h = ph('Fellowship & Intercession', 'Community Prayer Wall', 'Stand in faith and lift up requests shared by sisters and brothers.');
  h += `<div style="display:flex;justify-content:flex-end;margin-bottom:12px;">
    <button type="button" class="btn sm pri" onclick="openPrayerModal()">+ Share Prayer Request</button>
  </div>`;
  if (!items.length) {
    h += `<div class="card" style="text-align:center;padding:26px;">
      <p class="mu">No shared prayer requests yet. Check “Also share to Community Prayer Wall” when saving a prayer.</p>
    </div>`;
    return h;
  }
  items.forEach(it => {
    h += `<div class="card" style="padding:14px 16px;margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <span class="ey">${esc(it.category || 'Prayer')} • ${esc(it.author || 'Member')}</span>
        <span class="mu sm">${esc(fmtDate(it.date))}</span>
      </div>
      <h3 style="margin:0 0 6px;color:#0f4a53;">${esc(it.title)}</h3>
      <p style="margin:0 0 10px;line-height:1.5;">${esc(it.body)}</p>
      <button type="button" class="btn sm" onclick="prayForCommunity('${esc(it.id)}')">🙏 Praying (${Number(it.prayedCount) || 1})</button>
    </div>`;
  });
  return h;
}

function vVault() {
  const verses = Object.values(S.verses || {});
  let h = ph('Scripture Treasury', 'Saved Verses Vault', 'Your treasured promises and memory scriptures.');
  if (!verses.length) {
    h += `<div class="card" style="text-align:center;padding:24px;"><p class="mu">No saved verses yet. Tap any verse in the Bible Reader to save it here.</p></div>`;
    return h;
  }
  verses.forEach(v => {
    h += `<div class="card" style="padding:14px 16px;margin-bottom:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <b style="color:#0f4a53;">📖 ${esc(v.ref)}</b>
        <div style="display:flex;gap:6px;">
          <button type="button" class="btn sm ${v.practiced ? 'pri' : ''}" onclick="toggleMemoryPracticed('${esc(v.id)}')">${v.practiced ? '✓ Memorized' : 'Practice'}</button>
          <button type="button" class="btn sm" onclick="removeSavedVerse('${esc(v.id)}')">✕</button>
        </div>
      </div>
      <p style="font-style:italic;margin:0;line-height:1.5;">“${esc(v.text)}”</p>
    </div>`;
  });
  return h;
}

function vSettings() {
  const ver = (S.settings && S.settings.bibleVersion) || 'BSB';
  let h = ph('Preferences & Backup', 'Journal Settings', 'Customize your Bible translation and back up your journal data.');
  h += `<div class="card" style="padding:16px;margin-bottom:12px;">
    <h3 style="margin:0 0 8px;">Default Bible Translation</h3>
    <div style="display:flex;gap:8px;">
      ${['BSB', 'KJV'].map(code => `<button type="button" class="btn sm ${ver === code ? 'pri' : ''}" onclick="S.settings.bibleVersion='${code}';saveState();BIBLE_CACHE={};loadBibleChapter(UI.bibleBook,UI.bibleChapter);toast('Switched to ${code}');">${code}</button>`).join('')}
    </div>
  </div>`;
  if (typeof renderFullBackupCard === 'function') {
    h += renderFullBackupCard();
  }
  return h;
}
/* app.js — Section 6 of 6: Modal Controls, View Router & App Boot */
window.openModal = function(html) {
  const m = document.getElementById('modal');
  if (!m) return;
  m.innerHTML = `<div class="modal-box card" style="max-width:520px;width:94%;max-height:86vh;overflow-y:auto;position:relative;">
    <button type="button" class="iconbtn" onclick="closeModal()" style="position:absolute;top:10px;right:12px;">✕</button>
    ${html}
  </div>`;
  m.hidden = false;
  m.onclick = function(e) { if (e.target === m) closeModal(); };
};

window.closeModal = function() {
  const m = document.getElementById('modal');
  if (m) { m.hidden = true; m.innerHTML = ''; }
};

window.setView = function(viewName, extra) {
  UI.view = viewName || 'today';
  UI.moreOpen = false;
  if (extra && typeof extra === 'object') Object.assign(UI, extra);
  if (UI.view === 'bible' && (!UI.bibleText || !UI.bibleText.length) && !UI.bibleLoading) {
    loadBibleChapter(UI.bibleBook, UI.bibleChapter, UI.bibleVerse);
    return;
  }
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.render = function() {
  if (typeof renderNav === 'function') renderNav();
  if (typeof renderTopBar === 'function') renderTopBar();

  const main = document.getElementById('main');
  if (!main) return;

  const routes = {
    today: typeof vToday === 'function' ? vToday : vPlan,
    journal: typeof vJournal === 'function' ? vJournal : () => '',
    prayer: typeof vPrayer === 'function' ? vPrayer : () => '',
    bible: typeof vBible === 'function' ? vBible : () => '',
    plan: vPlan,
    calendar: typeof vCalendar === 'function' ? vCalendar : vPlan,
    community: vCommunity,
    vault: vVault,
    settings: vSettings,
    vision: typeof vVisionBoard === 'function' ? vVisionBoard : () => '',
    monthly: typeof vMonthlyFocus === 'function' ? vMonthlyFocus : () => '',
    bookshelf: typeof vStudyBookshelf === 'function' ? vStudyBookshelf : () => '',
    sabbath: typeof vSabbathRest === 'function' ? vSabbathRest : () => '',
    dates: typeof vImportantDates === 'function' ? vImportantDates : () => ''
  };

  const fn = routes[UI.view] || routes.today;
  main.innerHTML = fn();

  if (typeof renderPlacedStickers === 'function') renderPlacedStickers();
};

/* Restore Patch: 20 Memory Scriptures, Verse of the Day Rotation & Boot */
const SEED_VERSES = [
  { id: 'sys_v_1', ref: 'John 3:16', text: 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.', tag: 'Salvation' },
  { id: 'sys_v_2', ref: 'Proverbs 3:5-6', text: 'Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.', tag: 'Trust' },
  { id: 'sys_v_3', ref: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.', tag: 'Strength' },
  { id: 'sys_v_4', ref: 'Jeremiah 29:11', text: 'For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.', tag: 'Hope' },
  { id: 'sys_v_5', ref: 'Romans 8:28', text: 'And we know that all things work together for good to them that love God, to them who are the called according to his purpose.', tag: 'Promise' },
  { id: 'sys_v_6', ref: 'Psalm 23:1', text: 'The LORD is my shepherd; I shall not want.', tag: 'Provision' },
  { id: 'sys_v_7', ref: 'Isaiah 41:10', text: 'Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.', tag: 'Courage' },
  { id: 'sys_v_8', ref: 'Psalm 46:10', text: 'Be still, and know that I am God: I will be exalted among the heathen, I will be exalted in the earth.', tag: 'Peace' },
  { id: 'sys_v_9', ref: 'Joshua 1:9', text: 'Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.', tag: 'Courage' },
  { id: 'sys_v_10', ref: 'Matthew 11:28', text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.', tag: 'Rest' },
  { id: 'sys_v_11', ref: 'Philippians 4:6-7', text: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God. And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.', tag: 'Peace' },
  { id: 'sys_v_12', ref: 'Isaiah 40:31', text: 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.', tag: 'Strength' },
  { id: 'sys_v_13', ref: '2 Timothy 1:7', text: 'For God hath not given us the spirit of fear; but of power, and of love, and of a sound mind.', tag: 'Victory' },
  { id: 'sys_v_14', ref: 'Psalm 119:105', text: 'Thy word is a lamp unto my feet, and a light unto my path.', tag: 'Word' },
  { id: 'sys_v_15', ref: 'Proverbs 16:3', text: 'Commit thy works unto the LORD, and thy thoughts shall be established.', tag: 'Guidance' },
  { id: 'sys_v_16', ref: 'Romans 12:2', text: 'And be not conformed to this world: but be ye transformed by the renewing of your mind, that ye may prove what is that good, and acceptable, and perfect, will of God.', tag: 'Renewal' },
  { id: 'sys_v_17', ref: 'Galatians 5:22-23', text: 'But the fruit of the Spirit is love, joy, peace, longsuffering, gentleness, goodness, faith, Meekness, temperance: against such there is no law.', tag: 'Spirit' },
  { id: 'sys_v_18', ref: 'Psalm 37:4', text: 'Delight thyself also in the LORD; and he shall give thee the desires of thine heart.', tag: 'Delight' },
  { id: 'sys_v_19', ref: '1 Peter 5:7', text: 'Casting all your care upon him; for he careth for you.', tag: 'Care' },
  { id: 'sys_v_20', ref: 'Habakkuk 2:2', text: 'Write the vision, and make it plain upon tables, that he may run that readeth it.', tag: 'Vision' }
];

function seedMemoryVerses() {
  if (!S.verses || typeof S.verses !== 'object') S.verses = {};
  let added = false;
  SEED_VERSES.forEach(sv => {
    if (!S.verses[sv.id]) {
      S.verses[sv.id] = {
        id: sv.id,
        ref: sv.ref,
        text: sv.text,
        tag: sv.tag || 'Memory',
        memory: true,
        practiced: false,
        date: '2026-01-01'
      };
      added = true;
    }
  });
  if (added) saveState();
}

window.getVotd = function(ds) {
  const target = ds || (typeof UI !== 'undefined' && UI.date) || todayStr();
  const parts = String(target).split('-');
  let dayNum = 0;
  if (parts.length === 3) {
    const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    if (!isNaN(dt.getTime())) dayNum = Math.floor(dt.getTime() / 86400000);
  }
  const idx = Math.abs(dayNum) % SEED_VERSES.length;
  return SEED_VERSES[idx];
};

window.boot = async function() {
  loadState();
  seedMemoryVerses();
  const ld = document.getElementById('loading');
  if (ld) ld.style.display = 'none';

  render();
  await syncAdminPlanData();
  render();

  checkGroupNoticeBar();
  checkCalReminderBanner();
};
