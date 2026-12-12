/* calendar-smart.js — Smart Banners, Location Autocomplete, Maps & Collapsible Streaks */
var _calLocTimer = null;

function detectCalBannerStyle(title, category) {
  var t = String(title || '').toLowerCase();
  if (t.includes('birthday') || t.includes('party')) return { icon: '🎂', color: 'banner-gold' };
  if (t.includes('dentist') || t.includes('tooth') || t.includes('dental')) return { icon: '🦷', color: '' };
  if (t.includes('doctor') || t.includes('checkup') || t.includes('clinic')) return { icon: '🩺', color: '' };
  if (t.includes('eye') || t.includes('optom') || t.includes('glasses')) return { icon: '👓', color: '' };
  if (t.includes('car') || t.includes('oil') || t.includes('tire') || t.includes('service')) return { icon: '🚗', color: 'banner-orange' };
  if (t.includes('vacation') || t.includes('flight') || t.includes('trip')) return { icon: '✈️', color: 'banner-gold' };
  if (t.includes('church') || t.includes('bible') || t.includes('study') || t.includes('prayer')) return { icon: '🙏', color: 'banner-gold' };
  if (category === 'work') return { icon: '💼', color: '' };
  if (category === 'important') return { icon: '⭐', color: 'banner-orange' };
  if (category === 'note') return { icon: '📝', color: 'banner-gold' };
  return { icon: '🌿', color: '' };
}

function searchCalPlaces(query) {
  clearTimeout(_calLocTimer);
  var box = document.getElementById('calLocDropdown');
  if (!box) return;
  if (!query || query.trim().length < 3) {
    box.style.display = 'none';
    return;
  }
  _calLocTimer = setTimeout(function() {
    var url = 'https://komoot.io' + encodeURIComponent(query.trim());
    fetch(url).then(function(r) { return r.json(); }).then(function(data) {
      if (!data.features || !data.features.length) { box.style.display = 'none'; return; }
      box.innerHTML = data.features.map(function(f) {
        var p = f.properties || {};
        var label = [p.name, p.street, p.city, p.state].filter(Boolean).join(', ');
        return '<div class="cal-loc-item" onclick="pickCalPlace(\'' + esc(label).replace(/'/g, "\\'") + '\')">📍 ' + esc(label) + '</div>';
      }).join('');
      box.style.display = 'block';
    }).catch(function() { box.style.display = 'none'; });
  }, 320);
}

function pickCalPlace(val) {
  var inp = document.getElementById('appt_loc');
  var box = document.getElementById('calLocDropdown');
  if (inp) inp.value = val;
  if (box) box.style.display = 'none';
}

function toggleCalStreakDrawer() {
  UI.calStreaksOpen = !UI.calStreaksOpen;
  render();
}
/* Upgraded Calendar View with Collapsible Streaks & Inline Smart Appointment Box */
function selectCalendarDate(dateStr) {
  UI.selectedCalDate = dateStr;
  render();
}

function addSmartCalendarAppointment(dateKey) {
  var timeVal = val('appt_time') || '09:00';
  var catVal = val('appt_cat') || 'appt';
  var titleVal = val('appt_desc');
  var locVal = val('appt_loc');
  var travelVal = val('appt_travel');

  if (!titleVal) { toast('Please enter an appointment or event title.'); return; }
  var style = detectCalBannerStyle(titleVal, catVal);

  S.calAppts = S.calAppts || {};
  S.calAppts[dateKey] = S.calAppts[dateKey] || [];
  S.calAppts[dateKey].push({
    time: timeVal,
    desc: titleVal,
    location: locVal,
    travel: travelVal,
    icon: style.icon,
    color: style.color
  });
  S.calAppts[dateKey].sort(function(a, b) { return a.time.localeCompare(b.time); });

  put('settings', { id: 'calApptsState', data: S.calAppts }, true);
  render();
  toast('Scheduled with smart banner!');
}

function vCalendar() {
  var st = streaks(), m = UI.month || today().slice(0, 7), first = pd(m + '-01'), y = first.getFullYear(), mo = first.getMonth();
  var nDays = new Date(y, mo + 1, 0).getDate(), pad = first.getDay();
  UI.selectedCalDate = UI.selectedCalDate || today();
  S.calNotes = S.calNotes || {};
  S.calAppts = S.calAppts || {};

  var h = ph('Calendar Matrix', 'My Journey', 'Tap any date to schedule smart appointments with maps, check readings, or write notes.');

  // Compact Click-to-Expand Streak & Milestones Bar
  h += '<div class="card" style="padding:12px 16px; margin-bottom:16px; cursor:pointer;" onclick="toggleCalStreakDrawer()">';
  h += '  <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">';
  h += '    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">';
  h += '      <span class="tag gold" style="font-weight:700;">🔥 ' + st.cur + 'd Streak</span>';
  h += '      <span class="mu sm">Best: <b>' + st.best + 'd</b> · Total: <b>' + st.total + 'd</b></span>';
  h += '    </div>';
  h += '    <span class="link" style="font-size:13px;">' + (UI.calStreaksOpen ? 'Hide Rhythm & Badges ▲' : 'View Rhythm & Badges ▼') + '</span>';
  h += '  </div>';
  if (UI.calStreaksOpen) {
    h += '  <div onclick="event.stopPropagation()" style="margin-top:14px; padding-top:14px; border-top:1px solid var(--line);">';
    h += renderWeeklyRhythmCard_() + renderFaithBadges();
    h += '  </div>';
  }
  h += '</div>';

  // Monthly Calendar Grid
  var prev = iso(new Date(y, mo - 1, 1)).slice(0, 7), next = iso(new Date(y, mo + 1, 1)).slice(0, 7);
  h += '<div class="card" style="margin-bottom:18px;">';
  h += '  <div class="hd"><button class="iconbtn" onclick="UI.month=\'' + prev + '\';render()">' + ic('back') + '</button><h2 style="text-align:center;margin:0;flex:1;">' + MONL[mo] + ' ' + y + '</h2><button class="iconbtn" onclick="UI.month=\'' + next + '\';render()">' + ic('next') + '</button></div>';
  h += '  <div class="cal" style="cursor:pointer;">' + DOW.map(function(d) { return '<div class="dh">' + d.charAt(0) + '</div>'; }).join('');
  for (var i = 0; i < pad; i++) h += '<div class="c out"></div>';

  var cnt = { journal: 0, prayed: 0, read: 0, thanks: 0 };
  for (var d = 1; d <= nDays; d++) {
    var k = iso(new Date(y, mo, d)), a = st.map[k] || {};
    Object.keys(a).forEach(function(x) { cnt[x]++; });
    var isSel = (k === UI.selectedCalDate);
    var dayAppts = S.calAppts[k] || [];
    var showPin = !!(S.calNotes[k] && S.calNotes[k].trim()) || dayAppts.length > 0;
    h += '<div class="c' + (Object.keys(a).length ? ' on' : '') + (k === today() ? ' tdy' : '') + '" style="' + (isSel ? 'border:2px solid var(--rose);background:var(--blush);' : '') + 'position:relative;" onclick="selectCalendarDate(\'' + k + '\')">';
    if (showPin) h += '<span style="position:absolute;top:2px;right:4px;font-size:11px;">📌</span>';
    h += '<span>' + d + '</span>';
    h += '<span class="ds">' + ['journal', 'prayed', 'read', 'thanks'].filter(function(x) { return a[x]; }).map(function(x) { return '<i class="k-' + x + '"></i>'; }).join('') + '</span></div>';
  }
  h += '  </div>';
  h += '  <div class="legend" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;">';
  h += '    <div style="display:flex;gap:12px;flex-wrap:wrap;"><span><i class="k-journal"></i>Journaled (' + cnt.journal + ')</span><span><i class="k-prayed"></i>Prayed (' + cnt.prayed + ')</span><span><i class="k-read"></i>Read (' + cnt.read + ')</span><span><i class="k-thanks"></i>Gratitude (' + cnt.thanks + ')</span></div>';
  h += '    <span class="mu sm">📌 Notes / Appointments</span>';
  h += '  </div></div>';

  // Selected Day Panel with Hadarah Smart Appointment Input Box & Banners
  var sDate = UI.selectedCalDate;
  var apptList = (S.calAppts[sDate] || []).slice().sort(function(a, b) { return a.time.localeCompare(b.time); });
  h += '<div class="card" style="border-top:4px solid var(--rose);">';
  h += '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;border-bottom:1px solid var(--line);padding-bottom:8px;">';
  h += '    <h2 style="margin:0;color:var(--rose-d);">' + fmtD(sDate, true) + '</h2>';
  h += '    <button type="button" class="btn sm" onclick="openSpreadDate(\'' + sDate + '\',\'planner\')">Open Full Day Spread &rarr;</button>';
  h += '  </div>';

  // Inline Hadarah-Style Smart Appointment Input Box
  h += '  <div class="ey" style="margin-bottom:8px;">Hourly Schedule &amp; Smart Banners</div>';
  h += '  <div class="cal-smart-form">';
  h += '    <input type="time" id="appt_time" value="09:00">';
  h += '    <select id="appt_cat"><option value="appt">Appointment / Event</option><option value="work">Work / School</option><option value="important">Important Matter</option><option value="note">Quick Note</option></select>';
  h += '    <input type="text" id="appt_desc" class="full-span" placeholder="Title (e.g., Dentist, Mom\'s Birthday, Bible Study, Oil Change...)">';
  h += '    <div class="cal-loc-wrap"><input type="text" id="appt_loc" oninput="searchCalPlaces(this.value)" placeholder="Business name or address..." autocomplete="off"><div id="calLocDropdown" class="cal-loc-dropdown"></div></div>';
  h += '    <input type="text" id="appt_travel" placeholder="Travel time (e.g., 20 mins)">';
  h += '    <button type="button" class="btn pri full-span" onclick="addSmartCalendarAppointment(\'' + sDate + '\')">+ Add to Day</button>';
  h += '  </div>';

  // Smart Banners Output with Google Maps Link
  if (apptList.length) {
    apptList.forEach(function(ap, idx) {
      var stInfo = ap.icon ? { icon: ap.icon, color: ap.color || '' } : detectCalBannerStyle(ap.desc, 'appt');
      var mapUrl = ap.location ? 'https://google.com' + encodeURIComponent(ap.location) : '';
      var mapHtml = mapUrl ? ' <a class="cal-map-link" href="' + mapUrl + '" target="_blank" rel="noopener">📍 Map</a>' : '';
      var trvHtml = ap.travel ? ' • ⏱️ ' + esc(ap.travel) + ' travel' : '';
      h += '<div class="cal-banner ' + stInfo.color + '">';
      h += '  <div><strong>' + esc(ap.time) + ' — ' + stInfo.icon + ' ' + esc(ap.desc) + '</strong>';
      h += '  <div class="mu sm">' + esc(ap.location || '') + mapHtml + trvHtml + '</div></div>';
      h += '  <button type="button" class="iconbtn" onclick="deleteCalendarAppointment(\'' + sDate + '\',' + idx + ')">' + ic('trash') + '</button>';
      h += '</div>';
    });
  } else {
    h += '<p class="mu sm" style="margin-bottom:14px;">No scheduled blocks yet. Add an appointment or note above!</p>';
  }

  // Daily Notes Auto-Saver
  var curNote = S.calNotes[sDate] || '';
  h += '  <div class="fld" style="margin-top:16px;margin-bottom:0;">';
  h += '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><label class="ey" style="margin:0;">Daily Notes &amp; Study Highlights</label>';
  if (curNote.trim()) h += '<button type="button" class="link" style="font-size:12.5px;" onclick="clearCalendarDayNote(\'' + sDate + '\')">Clear Notes</button>';
  h += '    </div><textarea class="lined" id="cal_day_note" placeholder="Write down what the Holy Spirit is teaching you today..." style="min-height:86px;" onchange="saveCalendarDayNote(\'' + sDate + '\')">' + esc(curNote) + '</textarea>';
  h += '  </div></div>';
  return h;
}
