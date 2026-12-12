/* calendar-smart.js — Smart Banners, Dual-API Location Autocomplete, Maps & 24-Hr Sync */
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

function buildGoogleMapUrl(loc) {
  if (!loc) return '';
  return 'https://google.com' + encodeURIComponent(loc);
}

function renderLocDropdownItems(box, labels, rawQuery) {
  var items = labels.map(function(lbl) {
    return '<div class="cal-loc-item" onclick="pickCalPlace(\'' + esc(lbl).replace(/'/g, "\\'") + '\')">📍 ' + esc(lbl) + '</div>';
  });
  items.push('<div class="cal-loc-item" style="font-style:italic;color:var(--rose-d);" onclick="pickCalPlace(\'' + esc(rawQuery).replace(/'/g, "\\'") + '\')">✓ Use “' + esc(rawQuery) + '”</div>');
  box.innerHTML = items.join('');
  box.style.display = 'block';
}

window.searchCalPlaces = function(query, boxId, inputId) {
  clearTimeout(_calLocTimer);
  var box = document.getElementById(boxId || 'calLocDropdown');
  window._activeLocInput = inputId || 'appt_loc';
  window._activeLocBox = boxId || 'calLocDropdown';
  if (!box) return;
  var q = String(query || '').trim();
  if (q.length < 3) { box.style.display = 'none'; return; }

  box.innerHTML = '<div class="cal-loc-item" style="color:var(--mu);">Searching addresses...</div>';
  box.style.display = 'block';

  _calLocTimer = setTimeout(function() {
    var photonUrl = 'https://komoot.io' + encodeURIComponent(q);
    fetch(photonUrl)
      .then(function(r) { return r.json(); })
      .then(function(data) {
        var labels = (data && data.features ? data.features : []).map(function(f) {
          var p = f.properties || {};
          var streetLine = [p.housenumber, p.street].filter(Boolean).join(' ');
          return [p.name, streetLine, p.city || p.town || p.village, p.state, p.postcode]
            .filter(Boolean)
            .filter(function(v, i, arr) { return arr.indexOf(v) === i; })
            .join(', ');
        }).filter(Boolean);

        if (labels.length) {
          renderLocDropdownItems(box, labels, q);
          return;
        }
        var arcUrl = 'https://arcgis.com' + encodeURIComponent(q);
        return fetch(arcUrl)
          .then(function(r2) { return r2.json(); })
          .then(function(arcData) {
            var arcLabels = (arcData && arcData.candidates ? arcData.candidates : []).map(function(c) {
              return c.address;
            }).filter(Boolean);
            renderLocDropdownItems(box, arcLabels, q);
          });
      })
      .catch(function() { renderLocDropdownItems(box, [], q); });
  }, 280);
};

window.pickCalPlace = function(val) {
  var inp = document.getElementById(window._activeLocInput || 'appt_loc');
  var box = document.getElementById(window._activeLocBox || 'calLocDropdown');
  if (inp) inp.value = val;
  if (box) box.style.display = 'none';
};

window.toggleCalStreakDrawer = function() {
  UI.calStreaksOpen = !UI.calStreaksOpen;
  render();
};

window.toggleCalApptForm = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  UI.calApptFormOpen = !UI.calApptFormOpen;
  render();
};

window.selectCalendarDate = function(dateStr) {
  UI.selectedCalDate = dateStr;
  render();
};

function syncApptTo24HrSpread_(dateKey, item) {
  if (typeof getSpreadRecord !== 'function' || typeof saveSpreadRecord !== 'function') return;
  var rec = getSpreadRecord(dateKey);
  rec.schedule = rec.schedule || [];
  var exists = rec.schedule.some(function(s) {
    return s.time === item.time && s.title === item.desc && (s.loc || '') === (item.location || '');
  });
  if (!exists) {
    rec.schedule.push({
      time: item.time,
      title: item.desc,
      loc: item.location || '',
      travel: item.travel || '',
      icon: item.icon || '🌿',
      color: item.color || ''
    });
    rec.schedule.sort(function(a, b) { return a.time.localeCompare(b.time); });
    saveSpreadRecord(dateKey, rec);
  }
}

window.addSmartCalendarAppointment = function(dateKey) {
  var timeVal = val('appt_time') || '09:00';
  var catVal = val('appt_cat') || 'appt';
  var titleVal = val('appt_desc');
  var locVal = val('appt_loc');
  var travelVal = val('appt_travel');

  if (!titleVal) { toast('Please enter an appointment or event title.'); return; }
  var style = detectCalBannerStyle(titleVal, catVal);
  var entry = {
    time: timeVal,
    desc: titleVal,
    location: locVal,
    travel: travelVal,
    icon: style.icon,
    color: style.color
  };

  S.calAppts = S.calAppts || {};
  S.calAppts[dateKey] = S.calAppts[dateKey] || [];
  S.calAppts[dateKey].push(entry);
  S.calAppts[dateKey].sort(function(a, b) { return a.time.localeCompare(b.time); });

  put('settings', { id: 'calApptsState', data: S.calAppts }, true);
  syncApptTo24HrSpread_(dateKey, entry);
  UI.calApptFormOpen = false;
  render();
  toast('Added to Calendar & 24-Hr Schedule!');
};
function renderCalAssignedReadings_(dateStr) {
  var rows = window._rawAdminPlan || [];
  var r1 = '', r2 = '', found = false;
  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    if (row && String(row[0] || '').trim() === dateStr) {
      found = true;
      r1 = String(row[1] || '').trim();
      r2 = String(row[2] || '').trim();
      break;
    }
  }
  var out = '<div style="background:rgba(220,233,230,0.45);border:1px solid rgba(27,107,120,0.25);border-radius:12px;padding:10px 12px;margin-bottom:12px;">';
  out += '<div class="ey" style="font-size:10.5px;margin-bottom:4px;color:var(--rose-d);">📖 Assigned Readings</div>';
  if (!found || (!r1 && !r2)) {
    out += '<div class="mu sm" style="font-style:italic;">No reading scheduled for this date.</div></div>';
    return out;
  }
  var formatLink = function(label, ref) {
    if (!ref) return '';
    var isRest = (ref === 'Rest Day' || ref === 'None Assigned');
    var valHtml = isRest
      ? '<span class="mu sm">' + esc(ref) + '</span>'
      : '<span style="color:var(--rose);text-decoration:underline;font-weight:600;cursor:pointer;" onclick="routeToBiblePassage(\'' + esc(ref).replace(/'/g, "\\'") + '\')">' + esc(ref) + '</span>';
    return '<div style="font-size:13.5px;margin-top:3px;"><b>' + label + ':</b> ' + valHtml + '</div>';
  };
  out += formatLink('Reading 1', r1) + formatLink('Reading 2', r2) + '</div>';
  return out;
}

window.vCalendar = function() {
  var st = streaks(), m = UI.month || today().slice(0, 7), first = pd(m + '-01'), y = first.getFullYear(), mo = first.getMonth();
  var nDays = new Date(y, mo + 1, 0).getDate(), pad = first.getDay();
  UI.selectedCalDate = UI.selectedCalDate || today();
  S.calNotes = S.calNotes || {};
  S.calAppts = S.calAppts || {};

  var h = ph('Calendar Matrix', 'My Journey', 'Select any day to view assigned readings, smart appointments, maps, and study notes.');

  h += '<div class="card" style="padding:10px 16px; margin-bottom:14px; cursor:pointer;" onclick="toggleCalStreakDrawer()">';
  h += '  <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">';
  h += '    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">';
  h += '      <span class="tag gold" style="font-weight:700;">🔥 ' + st.cur + 'd Streak</span>';
  h += '      <span class="mu sm">Best: <b>' + st.best + 'd</b> · Total: <b>' + st.total + 'd</b></span>';
  h += '    </div>';
  h += '    <span class="link" style="font-size:13px;">' + (UI.calStreaksOpen ? 'Hide Rhythm & Badges ▲' : 'View Rhythm & Badges ▼') + '</span>';
  h += '  </div>';
  if (UI.calStreaksOpen) {
    h += '  <div onclick="event.stopPropagation()" style="margin-top:12px; padding-top:12px; border-top:1px solid var(--line);">';
    h += renderWeeklyRhythmCard_() + renderFaithBadges();
    h += '  </div>';
  }
  h += '</div>';

  h += '<div class="cal-split-spread">';

  var prev = iso(new Date(y, mo - 1, 1)).slice(0, 7), next = iso(new Date(y, mo + 1, 1)).slice(0, 7);
  h += '  <div class="card" style="margin-bottom:0;">';
  h += '    <div class="hd"><button type="button" class="iconbtn" onclick="UI.month=\'' + prev + '\';render()">' + ic('back') + '</button><h2 style="text-align:center;margin:0;flex:1;">' + MONL[mo] + ' ' + y + '</h2><button type="button" class="iconbtn" onclick="UI.month=\'' + next + '\';render()">' + ic('next') + '</button></div>';
  h += '    <div class="cal" style="cursor:pointer;">' + DOW.map(function(d) { return '<div class="dh">' + d.charAt(0) + '</div>'; }).join('');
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
  h += '    </div>';
  h += '    <div class="legend" style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">';
  h += '      <div style="display:flex;gap:10px;flex-wrap:wrap;"><span><i class="k-journal"></i>Journal (' + cnt.journal + ')</span><span><i class="k-prayed"></i>Prayed (' + cnt.prayed + ')</span><span><i class="k-read"></i>Read (' + cnt.read + ')</span><span><i class="k-thanks"></i>Thanks (' + cnt.thanks + ')</span></div>';
  h += '      <span class="mu sm">📌 Saved</span>';
  h += '    </div>';
  h += '  </div>';

  var sDate = UI.selectedCalDate;
  var apptList = (S.calAppts[sDate] || []).slice().sort(function(a, b) { return a.time.localeCompare(b.time); });
  h += '  <div id="calDayPanel" class="card" style="border-top:4px solid var(--rose); margin-bottom:0; position:relative; z-index:30;">';
  h += '    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;border-bottom:1px solid var(--line);padding-bottom:8px;">';
  h += '      <div><div class="ey" style="font-size:10px;">Selected Day</div><h3 style="margin:2px 0 0;color:var(--rose-d);">' + fmtD(sDate, true) + '</h3></div>';
  h += '      <div style="display:flex;gap:6px;flex-wrap:wrap;">';
  h += '        <button type="button" class="btn sm pri" onclick="toggleCalApptForm(event)">' + (UI.calApptFormOpen ? '✕ Close' : '+ Add Event') + '</button>';
  h += '        <button type="button" class="btn sm" onclick="openSpreadDate(\'' + sDate + '\',\'planner\')">Day Spread &rarr;</button>';
  h += '      </div>';
  h += '    </div>';

  h += renderCalAssignedReadings_(sDate);
  window.deleteCalendarAppointment = function(dateKey, index) {
  if (!S.calAppts || !S.calAppts[dateKey]) return;
  var removed = S.calAppts[dateKey][index];
  S.calAppts[dateKey].splice(index, 1);
  put('settings', { id: 'calApptsState', data: S.calAppts }, true);

  if (removed && typeof getSpreadRecord === 'function' && typeof saveSpreadRecord === 'function') {
    var rec = getSpreadRecord(dateKey);
    rec.schedule = (rec.schedule || []).filter(function(s) {
      return !(s.time === removed.time && s.title === removed.desc);
    });
    saveSpreadRecord(dateKey, rec);
  }
  render();
  toast('Appointment removed from Calendar & 24-Hr Schedule.');
};


  if (UI.calApptFormOpen) {
    h += '  <div class="cal-smart-form" style="background:rgba(245,239,226,0.65);padding:12px;border-radius:14px;border:1px solid rgba(198,156,58,0.4);">';
    h += '    <input type="time" id="appt_time" value="09:00">';
    h += '    <select id="appt_cat"><option value="appt">Appointment / Event</option><option value="work">Work / School</option><option value="important">Important Matter</option><option value="note">Quick Note</option></select>';
    h += '    <input type="text" id="appt_desc" class="full-span" placeholder="Title (e.g., Dentist, Birthday, Bible Study...)">';
    h += '    <div class="cal-loc-wrap"><input type="text" id="appt_loc" oninput="searchCalPlaces(this.value)" placeholder="Business or address..." autocomplete="off"><div id="calLocDropdown" class="cal-loc-dropdown"></div></div>';
    h += '    <input type="text" id="appt_travel" placeholder="Travel (e.g., 20 mins)">';
    h += '    <button type="button" class="btn pri full-span" onclick="addSmartCalendarAppointment(\'' + sDate + '\')">Save to ' + fmtD(sDate) + '</button>';
    h += '  </div>';
  }

  if (apptList.length) {
    apptList.forEach(function(ap, idx) {
      var stInfo = ap.icon ? { icon: ap.icon, color: ap.color || '' } : detectCalBannerStyle(ap.desc, 'appt');
      var mapUrl = buildGoogleMapUrl(ap.location);
      var mapHtml = mapUrl ? ' <a class="cal-map-link" href="' + mapUrl + '" target="_blank" rel="noopener">📍 Map</a>' : '';
      var trvHtml = ap.travel ? ' • ⏱️ ' + esc(ap.travel) : '';
      h += '<div class="cal-banner ' + stInfo.color + '">';
      h += '  <div><strong>' + esc(ap.time) + ' — ' + stInfo.icon + ' ' + esc(ap.desc) + '</strong>';
      h += '  <div class="mu sm">' + esc(ap.location || '') + mapHtml + trvHtml + '</div></div>';
      h += '  <button type="button" class="iconbtn" onclick="deleteCalendarAppointment(\'' + sDate + '\',' + idx + ')">' + ic('trash') + '</button>';
      h += '</div>';
    });
  } else if (!UI.calApptFormOpen) {
    h += '<p class="mu sm" style="margin-bottom:12px;">No appointments scheduled. Tap <b>+ Add Event</b> above to add a timed block with maps.</p>';
  }

  var curNote = S.calNotes[sDate] || '';
  h += '    <div class="fld" style="margin-top:12px;margin-bottom:0;">';
  h += '      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;"><label class="ey" style="margin:0;">Daily Notes &amp; Highlights</label>';
  if (curNote.trim()) h += '<button type="button" class="link" style="font-size:12px;" onclick="clearCalendarDayNote(\'' + sDate + '\')">Clear</button>';
  h += '      </div><textarea class="lined" id="cal_day_note" placeholder="Notes or study highlights for ' + fmtD(sDate) + '..." style="min-height:110px;" onchange="saveCalendarDayNote(\'' + sDate + '\')">' + esc(curNote) + '</textarea>';
  h += '    </div>';
  h += '  </div>';
  h += '</div>';
  return h;
};

