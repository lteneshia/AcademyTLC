/* journal-stationery.js — Cohesive Full-Width Hadarah Stationery Layout for Academy T.L.C. */
window.saveInlineJournalSheet = function(methodKey) {
  var d = (typeof getActiveSpreadDate === 'function') ? getActiveSpreadDate() : today();
  var titleEl = document.getElementById('js_title');
  var refEl = document.getElementById('js_ref');
  var existing = entries().filter(function(e) { return e.date === d && e.type === methodKey; })[0];
  var rec = existing ? JSON.parse(JSON.stringify(existing)) : { type: methodKey, date: d, created: Date.now() };

  if (titleEl) rec.title = titleEl.value.trim();
  if (refEl) rec.ref = refEl.value.trim();

  var m = METHODS[methodKey] || METHODS.free;
  m.fields.forEach(function(f) {
    var box = document.getElementById('js_f_' + f[0]);
    if (box) rec[f[0]] = box.value;
  });

  if (!entryText(rec) && !rec.title) return;
  put('entries', rec, true);
  setPill('Saved');
  return rec;
};

window.shareInlineJournalToLounge = function(methodKey) {
  var rec = window.saveInlineJournalSheet(methodKey);
  if (!rec || (!entryText(rec) && !rec.title)) {
    toast('Write a few notes on your page first before sharing!');
    return;
  }
  if (typeof shareJournalEntryToLounge === 'function') {
    shareJournalEntryToLounge(rec.id);
  }
};

window.stepJournalDate = function(delta) {
  var cur = (typeof getActiveSpreadDate === 'function') ? getActiveSpreadDate() : today();
  UI.activeDate = (typeof addDays === 'function') ? addDays(cur, delta) : cur;
  UI.view = 'journal';
  render();
};

window.vJournal = function() {
  UI.jMode = UI.jMode || 'guided';
  var activeMethod = METHODS[UI.jMode] || METHODS.guided;
  var d = (typeof getActiveSpreadDate === 'function') ? getActiveSpreadDate() : today();
  var todayRec = entries().filter(function(e) { return e.date === d && e.type === UI.jMode; })[0] || {};
  var dateLabel = fmtD(d, true);
  var isToday = (d === today());

  var h = ph('My Journal', 'Quiet Time Reflections', 'Write on today’s lined stationery page—your reflections save automatically.');

   // Method Dropdown + Date Controls (Single Compact Row)
  h += '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;position:relative;z-index:6;">';
  h += '  <select onchange="UI.jMode=this.value;render()" aria-label="Journal Method" style="flex:1;min-width:155px;max-width:220px;font-weight:600;border-color:#c59b48;background:#fffdf8;border-radius:999px;padding:7px 14px;">' +
    [['guided', '✨ Guided Prompt'], ['acts', '🙏 ACTS Method'], ['soap', '📖 SOAP Study'], ['sermon', '⛪ Sermon Notes'], ['free', '✍️ Free Write']].map(function(t) {
      return '<option value="' + t[0] + '"' + (UI.jMode === t[0] ? ' selected' : '') + '>' + t[1] + '</option>';
    }).join('') + '</select>';
  h += '  <div style="display:flex;gap:6px;align-items:center;">';
  h += '    <button type="button" class="btn sm" onclick="stepJournalDate(-1)">‹ Prev</button>';
  if (!isToday) {
    h += '  <button type="button" class="btn sm" style="border-color:#c59b48;" onclick="UI.activeDate=today();render()">Today</button>';
  }
  h += '    <button type="button" class="btn sm" onclick="stepJournalDate(1)">Next ›</button>';
  h += '  </div>';
  h += '</div>';


  // Full-Width Cohesive Stationery Card
  h += '<div class="journal-sheet-card">';
  h += '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;padding-bottom:14px;margin-bottom:16px;border-bottom:1px solid rgba(197,155,72,0.35);">';
  h += '    <div><span class="st-pill-teal">' + esc(activeMethod.name) + ' &bull; ' + esc(dateLabel) + '</span></div>';
  h += '    <div style="display:flex;gap:8px;flex-wrap:wrap;">';
  if (UI.jMode !== 'soap' && UI.jMode !== 'sermon') {
    h += '    <button type="button" class="btn sm" style="border-color:#c59b48;background:#fffdf8;" onclick="cyclePrompt_()">↻ New Prompt</button>';
  }
  h += '      <button type="button" class="btn sm" style="border-color:#d4af37;background:var(--gold2);color:#0f4a53;font-weight:600;" onclick="shareInlineJournalToLounge(\'' + UI.jMode + '\')">☕ Share to Lounge</button>';
  h += '      <button type="button" class="btn sm tlc-dictate-btn" style="border-color:var(--rose);background:var(--blush);color:var(--rose-d);font-weight:600;" onclick="var firstTa=document.querySelector(\'.journal-sheet-card textarea\');if(firstTa)toggleVoiceDictation(firstTa.id,this)">🎙️ Dictate</button>';
h += '      <button type="button" class="btn sm" style="border-color:var(--gold);background:#fffdf8;font-weight:600;" onclick="openVoiceRecorderModal(\'Journal · \' + fmtD(today()))">🔴 Voice Memo</button>';

  h += '    </div>';
  h += '  </div>';

  if (UI.jMode === 'soap') {
    h += '<div style="margin-bottom:14px;"><input type="text" id="js_ref" class="clean-pill-input" value="' + esc(todayRec.ref || '') + '" placeholder="Scripture passage (e.g., Psalm 23 or John 15:1–11)..." oninput="saveInlineJournalSheet(\'soap\')"></div>';
  } else if (UI.jMode !== 'sermon') {
    var pText = promptOfDay(d, UI.jMode);
    h += '<div style="background:rgba(243,234,219,0.55);border-left:3.5px solid #c59b48;border-radius:12px;padding:12px 16px;margin-bottom:16px;">';
    h += '  <p style="color:#0f4a53;font-family:\'Cormorant Garamond\',serif;font-style:italic;margin:0;font-size:1.18rem;line-height:1.45;">“' + esc(pText) + '”</p>';
    h += '</div>';
  }

  h += '<div style="margin-bottom:16px;"><input type="text" id="js_title" class="clean-pill-input" value="' + esc(todayRec.title || '') + '" placeholder="' + (UI.jMode === 'sermon' ? 'Sermon title (e.g., Built on the Cornerstone)...' : 'Entry title (optional)...') + '" oninput="saveInlineJournalSheet(\'' + UI.jMode + '\')"></div>';

  activeMethod.fields.forEach(function(f) {
    var isShortPill = (UI.jMode === 'sermon' && (f[0] === 'speaker' || f[0] === 'passage'));
    var rows = (UI.jMode === 'free' || UI.jMode === 'guided') ? 9 : (UI.jMode === 'sermon' && f[0] === 'points') ? 6 : 4;
    h += '<div style="margin-bottom:16px;">';
    h += '  <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;"><span class="st-pill-gold">' + esc(f[1]) + '</span><span class="mu sm">' + esc(f[2]) + '</span></div>';
    if (isShortPill) {
      h += '<input type="text" id="js_f_' + f[0] + '" class="clean-pill-input" value="' + esc(todayRec[f[0]] || '') + '" placeholder="' + esc(f[2]) + '" oninput="saveInlineJournalSheet(\'' + UI.jMode + '\')">';
    } else {
      h += '<textarea class="hadarah-lined" id="js_f_' + f[0] + '" rows="' + rows + '" style="min-height:' + (rows * 32) + 'px;" placeholder="Write on the lines..." oninput="saveInlineJournalSheet(\'' + UI.jMode + '\')">' + esc(todayRec[f[0]] || '') + '</textarea>';
    }
    h += '</div>';
  });

  h += '</div>';

  // Past Entries Archive
  var pastList = entries();
  if (pastList.length) {
    h += '<div style="position:relative;z-index:6;margin-top:22px;">';
    h += '  <div class="hd" style="margin-bottom:10px;"><h3>Saved Journal Pages (' + pastList.length + ')</h3></div>';
    h += '  <div class="jlist">' + pastList.map(function(e) {
      var dt = pd(e.date);
      return '<div class="card je" onclick="viewEntry(\'' + e.id + '\')"><div class="dd"><b>' + dt.getDate() + '</b><span>' + DOW[dt.getDay()] + '</span></div><div class="bd"><div class="row"><h3 style="flex:1">' + esc(entryTitle(e)) + '</h3><span class="tag gold">' + (METHODS[e.type] || METHODS.free).name + '</span></div><p>' + esc(entryText(e).slice(0, 200)) + '</p></div></div>';
    }).join('') + '</div>';
    h += '</div>';
  }
  return h;
};

/* Automatically wrap every rendered view inside the Bright Ivory Page Sheet */
(function() {
  var origRender = window.render;
  if (typeof origRender === 'function') {
    window.render = function() {
      origRender.apply(this, arguments);
      var mainEl = document.getElementById('main');
      if (mainEl && !mainEl.querySelector('.hadarah-bright-page')) {
        var sheet = document.createElement('div');
        sheet.className = 'hadarah-bright-page';
        while (mainEl.firstChild) {
          if (mainEl.firstChild.id === 'journalStickerLayer') break;
          sheet.appendChild(mainEl.firstChild);
        }
        mainEl.insertBefore(sheet, mainEl.firstChild);
      }
    };
  }
})();
window.vIndex = function() {
  var h = ph('Table of Contents', 'Academy T.L.C.', 'Tap any section below to step directly into your study and devotional pages.');
  h += '<div class="grid g2" style="gap:16px;margin-top:10px;">';

  var sections = [
    {
      title: 'I. Daily Devotional & Word',
      links: [
        ['today', '☀️ Today’s Devotional & 24-Hr Schedule'],
        ['bible', '📖 Holy Bible Reader (BSB & KJV)'],
        ['adminPlan', '📋 Group Bible Reading Plan', 'UI.readingSubTab=\'plan\';'],
        ['adminPlan', '📚 Study & Devotional Bookshelf', 'UI.readingSubTab=\'shelf\';'],
        ['scripture', '⭐ Saved Scriptures & Memory Vault'],
        ['today', '🌿 Weekly Sabbath & Soul-Care Rest', 'UI.activeSubPage=\'sabbath\';']
      ]
    },
    {
      title: 'II. Prayer & Spiritual Growth',
      links: [
        ['prayers', '🙏 My Personal Prayer List'],
        ['prayerWall', '🕊️ Community Prayer Wall'],
        ['answered', '✨ Answered Prayers & Testimonials'],
        ['journal', '✍️ My Journal (ACTS, SOAP & Prompts)']
      ]
    },
    {
      title: 'III. Reflection, Goals & Vision',
      links: [
        ['reflect', '🌿 Monthly Focus & Word of the Year', 'UI.reflectTab=\'focus\';'],
        ['reflect', '🌙 End-of-Month Review Keepsake', 'UI.reflectTab=\'review\';'],
        ['vision', '🖼️ Vision Board (Photos, Verses & Fonts)'],
        ['gratitude', '🌸 31-Day Gratitude Log']
      ]
    },
    {
      title: 'IV. Schedule, Games & Settings',
      links: [
        ['calendar', '📅 My Calendar & Smart Events'],
        ['game', '🎲 Scripture Trivia, Crossword & Games'],
        ['settings', '⚙️ Settings, Theme & Backup'],
        ['calendar', '✦ Important Dates & Prayer Reminders', 'UI.calSubTab=\'dates\';']
      ]
    }
  ];

  sections.forEach(function(sec) {
    h += '<div class="card" style="padding:18px 20px;">';
    h += '  <h3 style="color:#0f4a53;border-bottom:1px solid rgba(197,155,72,0.35);padding-bottom:8px;margin-bottom:10px;">' + esc(sec.title) + '</h3>';
    sec.links.forEach(function(item) {
      var pre = item[2] || '';
      h += '<div style="padding:7px 4px;border-bottom:1px dashed rgba(197,155,72,0.3);"><button type="button" class="link" style="color:#142b44;font-weight:500;text-align:left;" onclick="' + pre + 'go(\'' + item[0] + '\')">' + esc(item[1]) + ' &rarr;</button></div>';
    });
    h += '</div>';
  });

  h += '</div>';
  return h;
};

