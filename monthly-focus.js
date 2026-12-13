/* monthly-focus.js — Word of the Year & Monthly Spiritual Goals Toggle Inside Review Tab */
var MF_STORAGE_KEY = 'tlc_monthly_focus_v1';

function loadMonthlyFocusState() {
  try {
    var raw = localStorage.getItem(MF_STORAGE_KEY);
    if (raw) {
      var parsed = JSON.parse(raw);
      return {
        years: parsed.years || {},
        months: parsed.months || {}
      };
    }
  } catch (e) {}
  return { years: {}, months: {} };
}

function saveMonthlyFocusState(st) {
  try { localStorage.setItem(MF_STORAGE_KEY, JSON.stringify(st)); } catch (e) {}
  if (typeof setPill === 'function') setPill('Saved');
}

window.updateYearAnchorField = function(yearKey, field, val) {
  var st = loadMonthlyFocusState();
  st.years[yearKey] = st.years[yearKey] || {};
  st.years[yearKey][field] = val;
  saveMonthlyFocusState(st);
};

window.updateMonthFocusField = function(monthKey, field, val) {
  var st = loadMonthlyFocusState();
  st.months[monthKey] = st.months[monthKey] || {};
  st.months[monthKey][field] = val;
  saveMonthlyFocusState(st);
};

window.addMonthEncouragementPerson = function(monthKey) {
  var inp = document.getElementById('mf_enc_input');
  var name = inp ? inp.value.trim() : '';
  if (!name) return;
  var st = loadMonthlyFocusState();
  st.months[monthKey] = st.months[monthKey] || {};
  st.months[monthKey].people = st.months[monthKey].people || [];
  st.months[monthKey].people.push({ name: name, done: false });
  saveMonthlyFocusState(st);
  render();
};

window.toggleMonthEncouragementPerson = function(monthKey, idx, checked) {
  var st = loadMonthlyFocusState();
  if (st.months[monthKey] && st.months[monthKey].people && st.months[monthKey].people[idx]) {
    st.months[monthKey].people[idx].done = checked;
    saveMonthlyFocusState(st);
    render();
  }
};

window.removeMonthEncouragementPerson = function(monthKey, idx) {
  var st = loadMonthlyFocusState();
  if (st.months[monthKey] && st.months[monthKey].people) {
    st.months[monthKey].people.splice(idx, 1);
    saveMonthlyFocusState(st);
    render();
  }
};
function renderMonthlyFocusPage_(m, y, mo) {
  var st = loadMonthlyFocusState();
  var yrData = st.years[String(y)] || {};
  var moData = st.months[m] || {};
  var people = Array.isArray(moData.people) ? moData.people : [];

  var h = '';

  // 1. Word & Anchor Scripture of the Year Card
  h += '<div class="card" style="background:linear-gradient(180deg,#fffdf8 0%,#f7efe0 100%);border:1.5px solid #c69c3a;margin-bottom:16px;">';
  h += '  <div class="hd"><h3>' + y + ' Word &amp; Anchor Scripture</h3><span class="tag gold">Yearly Anchor</span></div>';
  h += '  <div class="grid g2" style="gap:10px;margin-bottom:10px;">';
  h += '    <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;">Word of the Year</label>';
  h += '      <input type="text" class="clean-pill-input" value="' + esc(yrData.word || '') + '" placeholder="e.g., Abide, Steadfast, Peace..." oninput="updateYearAnchorField(\'' + y + '\',\'word\',this.value)"></div>';
  h += '    <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;">Anchor Verse Reference</label>';
  h += '      <input type="text" class="clean-pill-input" value="' + esc(yrData.verseRef || '') + '" placeholder="e.g., John 15:4–5" oninput="updateYearAnchorField(\'' + y + '\',\'verseRef\',this.value)"></div>';
  h += '  </div>';
  h += '  <div><label class="ey" style="display:block;font-size:10px;margin-bottom:4px;">Why God Placed This On My Heart</label>';
  h += '    <textarea class="lined" style="min-height:64px;" placeholder="Write your prayer for ' + y + '..." oninput="updateYearAnchorField(\'' + y + '\',\'vision\',this.value)">' + esc(yrData.vision || '') + '</textarea></div>';
  h += '</div>';

  // 2. Monthly Spiritual Focus & Disciplines Card
  h += '<div class="card" style="margin-bottom:16px;">';
  h += '  <div class="hd"><h3>' + MONL[mo] + ' Spiritual Intentions</h3><span class="mu sm">Saves automatically</span></div>';
  h += '  <div class="fld"><label class="ey" style="font-size:10.5px;">Scripture Memory Verse for ' + MONL[mo] + '</label>';
  h += '    <input type="text" class="clean-pill-input" value="' + esc(moData.memVerse || '') + '" placeholder="Reference &amp; verse to hide in your heart..." oninput="updateMonthFocusField(\'' + m + '\',\'memVerse\',this.value)"></div>';
  h += '  <div class="fld"><label class="ey" style="font-size:10.5px;">Prayer &amp; Fasting Focus</label>';
  h += '    <textarea class="lined" style="min-height:68px;" placeholder="What are you seeking God for specifically this month?" oninput="updateMonthFocusField(\'' + m + '\',\'prayerFocus\',this.value)">' + esc(moData.prayerFocus || '') + '</textarea></div>';
  h += '  <div class="fld" style="margin-bottom:0;"><label class="ey" style="font-size:10.5px;">Habit or Distraction to Surrender</label>';
  h += '    <textarea class="lined" style="min-height:68px;" placeholder="What rhythms are you building or laying down?" oninput="updateMonthFocusField(\'' + m + '\',\'habitGoal\',this.value)">' + esc(moData.habitGoal || '') + '</textarea></div>';
  h += '</div>';

  // 3. People to Encourage, Disciple & Pray Over
  h += '<div class="card">';
  h += '  <div class="hd"><h3>People to Encourage &amp; Bless</h3><span class="tag">' + people.length + '</span></div>';
  h += '  <div style="display:flex;gap:8px;margin-bottom:12px;">';
  h += '    <input type="text" id="mf_enc_input" class="clean-pill-input" placeholder="Name or way to reach out..." onkeydown="if(event.key===\'Enter\')addMonthEncouragementPerson(\'' + m + '\')">';
  h += '    <button type="button" class="btn sm pri" style="border-radius:999px;white-space:nowrap;" onclick="addMonthEncouragementPerson(\'' + m + '\')">+ Add</button>';
  h += '  </div>';
  if (people.length) {
    h += people.map(function(p, idx) {
      return '<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px dashed rgba(197,155,72,0.35);">' +
        '<input type="checkbox" ' + (p.done ? 'checked' : '') + ' onchange="toggleMonthEncouragementPerson(\'' + m + '\',' + idx + ',this.checked)">' +
        '<span style="flex:1;' + (p.done ? 'text-decoration:line-through;opacity:0.6;' : '') + '">' + esc(p.name) + '</span>' +
        '<button type="button" class="iconbtn" onclick="removeMonthEncouragementPerson(\'' + m + '\',' + idx + ')">✕</button></div>';
    }).join('');
  } else {
    h += '<p class="mu sm" style="margin:0;">Add friends, family, or church members you want to text, call, or pray over this month.</p>';
  }
  h += '</div>';

  return h;
}

(function() {
  var _origVReflect = window.vReflect;
  window.vReflect = function() {
    UI.reflectTab = UI.reflectTab || 'focus';
    var m = UI.rm || today().slice(0, 7);
    var first = pd(m + '-01'), y = first.getFullYear(), mo = first.getMonth();
    var prev = iso(new Date(y, mo - 1, 1)).slice(0, 7), next = iso(new Date(y, mo + 1, 1)).slice(0, 7);

    if (UI.reflectTab === 'review' && typeof _origVReflect === 'function') {
      var reviewHtml = _origVReflect();
      var toggleBar = '<div class="journal-method-bar" style="margin-bottom:14px;">' +
        '<button type="button" class="journal-method-pill" onclick="UI.reflectTab=\'focus\';render()">1. Monthly Focus &amp; Word</button>' +
        '<button type="button" class="journal-method-pill active" onclick="UI.reflectTab=\'review\';render()">2. End-of-Month Review</button>' +
        '</div>';
      return reviewHtml.replace('<div class="card"', toggleBar + '<div class="card"');
    }

    var h = ph('Monthly Focus', 'Word & Spiritual Goals', 'Set your Word of the Year and prayer intentions at the start of each month.');
    h += '<div class="journal-method-bar" style="margin-bottom:14px;">' +
      '<button type="button" class="journal-method-pill active" onclick="UI.reflectTab=\'focus\';render()">1. Monthly Focus &amp; Word</button>' +
      '<button type="button" class="journal-method-pill" onclick="UI.reflectTab=\'review\';render()">2. End-of-Month Review</button>' +
      '</div>';
    h += '<div class="card" style="padding:10px 16px;margin-bottom:16px;"><div class="row" style="margin:0;"><button type="button" class="iconbtn" onclick="UI.rm=\'' + prev + '\';render()">' + ic('back') + '</button><h2 style="flex:1;text-align:center;margin:0;">' + MONL[mo] + ' ' + y + '</h2><button type="button" class="iconbtn" onclick="UI.rm=\'' + next + '\';render()">' + ic('next') + '</button></div></div>';
    h += renderMonthlyFocusPage_(m, y, mo);
    return h;
  };
})();
