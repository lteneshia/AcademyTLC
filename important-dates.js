/* important-dates.js — Birthdays, Anniversaries & Spiritual Milestones Inside CALENDAR Tab */
var ID_STORAGE_KEY = 'tlc_important_dates_v1';

function loadImportantDatesList() {
  try {
    var raw = localStorage.getItem(ID_STORAGE_KEY);
    if (raw) {
      var list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (e) {}
  return [];
}

function saveImportantDatesList(list) {
  try { localStorage.setItem(ID_STORAGE_KEY, JSON.stringify(list)); } catch (e) {}
  if (typeof setPill === 'function') setPill('Saved');
}

window.addImportantDateRecord = function() {
  var name = val('id_person_name');
  var mmdd = val('id_date_val'); // YYYY-MM-DD
  var type = val('id_date_type') || 'Birthday';
  var prayer = val('id_prayer_note');

  if (!name || !mmdd) {
    if (typeof toast === 'function') toast('Please enter a name/event and select a date.');
    return;
  }

  var list = loadImportantDatesList();
  list.push({
    id: 'imp_' + Date.now(),
    name: name,
    monthDay: mmdd.slice(5, 10), // MM-DD so it repeats annually!
    fullDate: mmdd,
    type: type,
    prayer: prayer
  });
  list.sort(function(a, b) { return a.monthDay.localeCompare(b.monthDay); });
  saveImportantDatesList(list);
  render();
  if (typeof toast === 'function') toast('Saved to Important Dates & Calendar!');
};

window.removeImportantDateRecord = function(id) {
  var list = loadImportantDatesList().filter(function(x) { return x.id !== id; });
  saveImportantDatesList(list);
  render();
};

window.sendImportantDateToPrayers = function(id) {
  var item = loadImportantDatesList().find(function(x) { return x.id === id; });
  if (!item || typeof put !== 'function') return;
  put('prayers', {
    title: item.type + ': ' + item.name,
    cat: 'Family & Friends',
    detail: item.prayer || ('Praying God’s blessing and grace over ' + item.name + ' on their ' + item.type.toLowerCase() + '.'),
    status: 'active',
    created: Date.now()
  }, true);
  if (typeof toast === 'function') toast('Added to My Prayer List!');
};

function getImportantDatesForDay_(dateStr) {
  var md = String(dateStr || '').slice(5, 10);
  if (!md) return [];
  return loadImportantDatesList().filter(function(item) { return item.monthDay === md; });
}
function renderImportantDatesView_() {
  var list = loadImportantDatesList();
  var curMonthNum = (UI.month || today().slice(0, 7)).slice(5, 7);
  var thisMonthItems = list.filter(function(x) { return x.monthDay.slice(0, 2) === curMonthNum; });

  var h = ph('Important Dates', 'Birthdays & Spiritual Milestones', 'Remember loved ones’ birthdays, anniversaries, and faith milestones in prayer.');

  // Top Switcher Bar (Monthly Calendar vs. Important Dates)
  h += '<div class="journal-method-bar" style="margin-bottom:14px;">';
  h += '  <button type="button" class="journal-method-pill" onclick="UI.calSubTab=\'grid\';render()">1. Monthly Calendar</button>';
  h += '  <button type="button" class="journal-method-pill active" onclick="UI.calSubTab=\'dates\';render()">2. Important Dates &amp; Reminders</button>';
  h += '</div>';

  // Add Important Date Card
  h += '<div class="card" style="background:rgba(243,234,219,0.75);border:1.5px solid #c69c3a;margin-bottom:16px;">';
  h += '  <div class="ey" style="font-size:10.5px;margin-bottom:10px;color:#0f4a53;">Add Annual Birthday, Anniversary or Milestone</div>';
  h += '  <div class="grid g2" style="gap:10px;margin-bottom:10px;">';
  h += '    <input type="text" id="id_person_name" class="clean-pill-input" placeholder="Person or milestone name...">';
  h += '    <select id="id_date_type" class="clean-pill-input"><option value="Birthday">Birthday</option><option value="Wedding Anniversary">Wedding Anniversary</option><option value="Baptism / Salvation">Baptism / Salvation Day</option><option value="Memorial / Remem.">Memorial / Remembrance</option><option value="Spiritual Milestone">Spiritual Milestone</option></select>';
  h += '    <input type="date" id="id_date_val" class="clean-pill-input" value="' + today() + '">';
  h += '    <input type="text" id="id_prayer_note" class="clean-pill-input" placeholder="Prayer focus or gift/card note (optional)...">';
  h += '  </div>';
  h += '  <button type="button" class="btn sm pri" style="width:100%;border-radius:999px;" onclick="addImportantDateRecord()">+ Save Annual Reminder</button>';
  h += '</div>';

  // Upcoming This Month Highlight
  if (thisMonthItems.length) {
    h += '<div class="card" style="border-left:4px solid #c69c3a;margin-bottom:16px;">';
    h += '  <div class="hd"><h3>Celebrating &amp; Praying This Month</h3><span class="tag gold">' + thisMonthItems.length + '</span></div>';
    thisMonthItems.forEach(function(it) {
      var niceDate = fmtD(today().slice(0, 4) + '-' + it.monthDay);
      h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px dashed rgba(197,155,72,0.35);">';
      h += '  <div><strong>' + esc(niceDate) + ' — ' + esc(it.name) + '</strong> <span class="tag" style="font-size:10px;">' + esc(it.type) + '</span>';
      if (it.prayer) h += '<div class="mu sm">' + esc(it.prayer) + '</div>';
      h += '  </div>';
      h += '  <button type="button" class="btn sm" onclick="sendImportantDateToPrayers(\'' + it.id + '\')">+ Pray</button>';
      h += '</div>';
    });
    h += '</div>';
  }

  // Full Year Directory (All 12 Months)
  h += '<div class="card">';
  h += '  <div class="hd"><h3>All Saved Dates (' + list.length + ')</h3><span class="mu sm">Repeats every year</span></div>';
  if (!list.length) {
    h += '<p class="mu sm" style="margin:0;">No important dates saved yet. Add birthdays, anniversaries, or baptism dates above—they will appear automatically on your calendar every year.</p>';
  } else {
    list.forEach(function(it) {
      var dispDate = fmtD(today().slice(0, 4) + '-' + it.monthDay);
      h += '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px dashed rgba(197,155,72,0.35);">';
      h += '  <div style="flex:1;"><strong>' + esc(dispDate) + '</strong> · <span style="font-weight:600;color:#0f4a53;">' + esc(it.name) + '</span> <span class="tag gold" style="font-size:10px;">' + esc(it.type) + '</span>';
      if (it.prayer) h += '<div class="mu sm">' + esc(it.prayer) + '</div>';
      h += '  </div>';
      h += '  <div style="display:flex;gap:6px;align-items:center;">';
      h += '    <button type="button" class="btn sm" onclick="sendImportantDateToPrayers(\'' + it.id + '\')">+ Pray</button>';
      h += '    <button type="button" class="iconbtn" onclick="removeImportantDateRecord(\'' + it.id + '\')">✕</button>';
      h += '  </div>';
      h += '</div>';
    });
  }
  h += '</div>';
  return h;
}

/* Hook Switcher & Selected-Day Banner into vCalendar */
(function() {
  var _origVCalendar = window.vCalendar;
  window.vCalendar = function() {
    UI.calSubTab = UI.calSubTab || 'grid';
    if (UI.calSubTab === 'dates') return renderImportantDatesView_();

    var calHtml = (typeof _origVCalendar === 'function') ? _origVCalendar() : '';
    var toggleBar = '<div class="journal-method-bar" style="margin-bottom:14px;">' +
      '<button type="button" class="journal-method-pill active" onclick="UI.calSubTab=\'grid\';render()">1. Monthly Calendar</button>' +
      '<button type="button" class="journal-method-pill" onclick="UI.calSubTab=\'dates\';render()">2. Important Dates &amp; Reminders</button>' +
      '</div>';

    var sDate = UI.selectedCalDate || today();
    var dayMatches = getImportantDatesForDay_(sDate);
    var alertHtml = '';
    if (dayMatches.length) {
      alertHtml = dayMatches.map(function(m) {
        return '<div class="cal-banner banner-gold" style="margin-bottom:10px;">' +
          '<div><strong>✦ ' + esc(m.type) + ': ' + esc(m.name) + '</strong>' +
          (m.prayer ? '<div class="mu sm">' + esc(m.prayer) + '</div>' : '') + '</div>' +
          '<button type="button" class="btn sm" onclick="sendImportantDateToPrayers(\'' + m.id + '\')">+ Pray</button>' +
          '</div>';
      }).join('');
    }

    calHtml = calHtml.replace('<div class="card"', toggleBar + '<div class="card"');
    if (alertHtml) {
      calHtml = calHtml.replace('<div class="fld" style="margin-top:12px;margin-bottom:0;">', alertHtml + '<div class="fld" style="margin-top:12px;margin-bottom:0;">');
    }
    return calHtml;
  };
})();
