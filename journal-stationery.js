/* journal-stationery.js — Hadarah Planner Stationery Sheet Layout for Academy T.L.C. Journal */
window.saveInlineJournalSheet = function(methodKey) {
  var d = today();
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
};

window.vJournal = function() {
  UI.jMode = UI.jMode || 'guided';
  var activeMethod = METHODS[UI.jMode] || METHODS.guided;
  var d = today();
  var todayRec = entries().filter(function(e) { return e.date === d && e.type === UI.jMode; })[0] || {};
  var dateLabel = fmtD(d, true);

  var h = ph('Personal Journal', 'My Daily', 'Write on today’s lined stationery sheet—everything saves automatically as you type.');

  // Method Switcher Pills (Guided Prompt, ACTS, SOAP, Free Write)
  h += '<div class="seg" style="margin-bottom:16px;">' +
    [['guided', '✨ Guided Prompt'], ['acts', '🙏 ACTS'], ['soap', '📖 SOAP'], ['free', '✍️ Free Write']].map(function(t) {
      return '<button type="button" class="' + (UI.jMode === t[0] ? 'on' : '') + '" onclick="UI.jMode=\'' + t[0] + '\';render()">' + t[1] + '</button>';
    }).join('') + '</div>';

  // Top Hadarah Stationery Sheet (Prompt / Scripture Header + Lined Writing Boxes)
  h += '<div class="stationery-frame" style="max-width:860px;margin:0 auto 22px;">';
  h += '  <div class="stationery-inner">';
  h += '    <div style="text-align:center;max-width:560px;margin:0 auto 14px;">';
  h += '      <span class="st-pill-teal">' + esc(activeMethod.name) + ' &bull; ' + esc(dateLabel) + '</span>';

  if (UI.jMode === 'soap') {
    h += '    <div style="margin-top:10px;"><input type="text" id="js_ref" value="' + esc(todayRec.ref || '') + '" placeholder="Passage reference (e.g., Psalm 23 or John 15:1–11)..." oninput="saveInlineJournalSheet(\'soap\')" style="text-align:center;border-radius:999px;"></div>';
  } else {
    var pText = promptOfDay(d, UI.jMode);
    h += '    <p style="color:#0f4a53;font-family:\'Cormorant Garamond\',serif;font-style:italic;margin:10px 0 8px;font-size:1.18rem;line-height:1.45;">“' + esc(pText) + '”</p>';
    h += '    <button type="button" class="btn sm" style="border-color:#c59b48;" onclick="cyclePrompt_()">↻ New Prompt</button>';
  }
  h += '    </div>';

  h += '    <div style="margin-bottom:12px;"><input type="text" id="js_title" value="' + esc(todayRec.title || '') + '" placeholder="Entry title (optional)..." oninput="saveInlineJournalSheet(\'' + UI.jMode + '\')" style="border-radius:999px;"></div>';

  activeMethod.fields.forEach(function(f) {
    var rows = (UI.jMode === 'free' || UI.jMode === 'guided') ? 8 : 3;
    h += '<div style="margin-bottom:14px;">';
    h += '  <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;"><span class="st-pill-gold">' + esc(f[1]) + '</span><span class="mu sm">' + esc(f[2]) + '</span></div>';
    h += '  <textarea class="hadarah-lined" id="js_f_' + f[0] + '" rows="' + rows + '" style="min-height:' + (rows * 32) + 'px;" placeholder="Write on the lines..." oninput="saveInlineJournalSheet(\'' + UI.jMode + '\')">' + esc(todayRec[f[0]] || '') + '</textarea>';
    h += '</div>';
  });

  h += '  </div>';
  h += '</div>';

  // Past Entries Archive Below
  var pastList = entries();
  if (UI.q2) {
    var q = UI.q2.toLowerCase();
    pastList = pastList.filter(function(e) {
      return (entryTitle(e) + ' ' + entryText(e) + ' ' + (e.ref || '')).toLowerCase().indexOf(q) >= 0;
    });
  }

  if (pastList.length) {
    h += '<div style="max-width:860px;margin:0 auto;">';
    h += '  <div class="hd" style="margin-bottom:10px;"><h3>Saved Journal Pages (' + pastList.length + ')</h3></div>';
    h += '  <div class="jlist">' + pastList.map(function(e) {
      var dt = pd(e.date);
      return '<div class="card je" onclick="viewEntry(\'' + e.id + '\')"><div class="dd"><b>' + dt.getDate() + '</b><span>' + DOW[dt.getDay()] + '</span></div><div class="bd"><div class="row"><h3 style="flex:1">' + esc(entryTitle(e)) + '</h3><span class="tag gold">' + (METHODS[e.type] || METHODS.free).name + '</span></div><p>' + esc(entryText(e).slice(0, 200)) + '</p></div></div>';
    }).join('') + '</div>';
    h += '</div>';
  }
  return h;
};
