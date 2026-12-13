/* sabbath-rest.js — Weekly Sabbath & Soul-Care Rest Spread Inside TODAY Tab */
var SR_STORAGE_KEY = 'tlc_sabbath_rest_v1';

function getSabbathWeekKey(dateStr) {
  var d = (typeof pd === 'function') ? pd(dateStr) : new Date(dateStr + 'T12:00:00');
  var sun = new Date(d);
  sun.setDate(d.getDate() - d.getDay());
  return (typeof iso === 'function') ? iso(sun) : sun.toISOString().slice(0, 10);
}

function loadSabbathState(weekKey) {
  try {
    var raw = localStorage.getItem(SR_STORAGE_KEY);
    var all = raw ? JSON.parse(raw) : {};
    return all[weekKey] || { checks: {}, custom: [], delight: '', release: '', scripture: 'Matthew 11:28–30' };
  } catch (e) {
    return { checks: {}, custom: [], delight: '', release: '', scripture: 'Matthew 11:28–30' };
  }
}

function saveSabbathState(weekKey, data) {
  try {
    var raw = localStorage.getItem(SR_STORAGE_KEY);
    var all = raw ? JSON.parse(raw) : {};
    all[weekKey] = data;
    localStorage.setItem(SR_STORAGE_KEY, JSON.stringify(all));
  } catch (e) {}
  if (typeof setPill === 'function') setPill('Saved');
}

window.toggleSabbathCheck = function(weekKey, label, checked) {
  var st = loadSabbathState(weekKey);
  st.checks = st.checks || {};
  st.checks[label] = checked;
  saveSabbathState(weekKey, st);
  render();
};

window.addCustomSabbathItem = function(weekKey) {
  var inp = document.getElementById('sr_custom_inp');
  var txt = inp ? inp.value.trim() : '';
  if (!txt) return;
  var st = loadSabbathState(weekKey);
  st.custom = st.custom || [];
  st.custom.push({ text: txt, done: false });
  saveSabbathState(weekKey, st);
  render();
};

window.toggleCustomSabbathItem = function(weekKey, idx, checked) {
  var st = loadSabbathState(weekKey);
  if (st.custom && st.custom[idx]) {
    st.custom[idx].done = checked;
    saveSabbathState(weekKey, st);
    render();
  }
};

window.removeCustomSabbathItem = function(weekKey, idx) {
  var st = loadSabbathState(weekKey);
  if (st.custom) {
    st.custom.splice(idx, 1);
    saveSabbathState(weekKey, st);
    render();
  }
};

window.saveSabbathField = function(weekKey, field, val) {
  var st = loadSabbathState(weekKey);
  st[field] = val;
  saveSabbathState(weekKey, st);
};
window.renderSabbathRestSubPage = function(dateStr) {
  var wk = getSabbathWeekKey(dateStr);
  var st = loadSabbathState(wk);

  var rhythms = [
    ['Unplug from screens & notifications for a quiet hour', 'Silence & Solitude'],
    ['Gather for worship, fellowship, or listening to hymns', 'Worship'],
    ['Take an unhurried walk outdoors in God’s creation', 'Creation'],
    ['Set aside striving, errands & unfinished to-do lists', 'Surrender'],
    ['Share an unhurried meal or conversation with loved ones', 'Table Fellowship'],
    ['Take a restful afternoon nap or go to bed early', 'Physical Rest']
  ];

  var doneCount = rhythms.filter(function(r) { return st.checks && st.checks[r[0]]; }).length +
    (st.custom || []).filter(function(c) { return c.done; }).length;
  var totalCount = rhythms.length + (st.custom || []).length;

  var h = '';

  // 1. Sabbath Anchor Scripture Card
  h += '<div class="card" style="background:linear-gradient(180deg,#fffdf8 0%,#f7efe0 100%);border:1.5px solid #c69c3a;margin-bottom:16px;">';
  h += '  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">';
  h += '    <span class="st-pill-teal">Weekly Sabbath &amp; Soul-Care</span>';
  h += '    <span class="tag gold">' + doneCount + ' / ' + totalCount + ' Rest Rhythms</span>';
  h += '  </div>';
  h += '  <p style="font-family:\'Lora\',Georgia,serif;font-style:italic;color:#0f4a53;font-size:1.05rem;line-height:1.5;margin:4px 0 6px;">';
  h += '    “Come unto me, all ye that labour and are heavy laden, and I will give you rest. Take my yoke upon you, and learn of me... and ye shall find rest unto your souls.”</p>';
  h += '  <div class="ey" style="font-size:10px;color:#9e6b1e;">— Matthew 11:28–29 &bull; Week of ' + fmtD(wk) + '</div>';
  h += '</div>';

  // 2. Two-Column Sabbath Rhythm Checklist & Soul-Care Reflection
  h += '<div class="grid g2" style="gap:16px;">';

  // Left Card: Sabbath & Soul-Care Rhythms
  h += '  <div class="card" style="margin-bottom:0;">';
  h += '    <div class="hd"><h3>Sabbath Rest Checklist</h3><span class="tag gold">Rhythm</span></div>';
  rhythms.forEach(function(item) {
    var checked = !!(st.checks && st.checks[item[0]]);
    h += '<label style="display:flex;align-items:flex-start;gap:10px;padding:9px 6px;border-bottom:1px dashed rgba(197,155,72,0.35);cursor:pointer;">';
    h += '  <input type="checkbox" style="margin-top:3px;" ' + (checked ? 'checked' : '') + ' onchange="toggleSabbathCheck(\'' + wk + '\',\'' + esc(item[0]).replace(/'/g, "\\'") + '\',this.checked)">';
    h += '  <div style="flex:1;"><div style="font-size:0.9rem;font-weight:600;color:#142b44;' + (checked ? 'text-decoration:line-through;opacity:0.6;' : '') + '">' + esc(item[0]) + '</div>';
    h += '  <span class="mu sm" style="font-size:0.74rem;color:#9e6b1e;">' + esc(item[1]) + '</span></div>';
    h += '</label>';
  });

  // Custom Soul-Care Items
  (st.custom || []).forEach(function(c, idx) {
    h += '<div style="display:flex;align-items:center;gap:8px;padding:8px 6px;border-bottom:1px dashed rgba(197,155,72,0.35);">';
    h += '  <input type="checkbox" ' + (c.done ? 'checked' : '') + ' onchange="toggleCustomSabbathItem(\'' + wk + '\',' + idx + ',this.checked)">';
    h += '  <span style="flex:1;font-size:0.9rem;' + (c.done ? 'text-decoration:line-through;opacity:0.6;' : '') + '">' + esc(c.text) + '</span>';
    h += '  <button type="button" class="iconbtn" onclick="removeCustomSabbathItem(\'' + wk + '\',' + idx + ')">✕</button>';
    h += '</div>';
  });

  h += '    <div style="display:flex;gap:6px;margin-top:12px;">';
  h += '      <input type="text" id="sr_custom_inp" class="clean-pill-input" placeholder="Add personal rest practice..." onkeydown="if(event.key===\'Enter\')addCustomSabbathItem(\'' + wk + '\')">';
  h += '      <button type="button" class="btn sm pri" style="border-radius:999px;white-space:nowrap;" onclick="addCustomSabbathItem(\'' + wk + '\')">+ Add</button>';
  h += '    </div>';
  h += '  </div>';

  // Right Card: Soul-Care & Sabbath Reflection Prompts
  h += '  <div class="card" style="margin-bottom:0;">';
  h += '    <div class="hd"><h3>Soul-Care Reflection</h3><span class="mu sm">Saves automatically</span></div>';
  h += '    <div class="fld"><label class="ey" style="font-size:10.5px;">What Worries Am I Laying Down Before God?</label>';
  h += '      <textarea class="lined" style="min-height:96px;" placeholder="Cast every care upon Him so your mind can truly rest..." onchange="saveSabbathField(\'' + wk + '\',\'release\',this.value)">' + esc(st.release || '') + '</textarea></div>';
  h += '    <div class="fld" style="margin-bottom:0;"><label class="ey" style="font-size:10.5px;">What Brings Life &amp; Joy to My Soul This Week?</label>';
  h += '      <textarea class="lined" style="min-height:96px;" placeholder="Reading, worship music, time with family, stillness..." onchange="saveSabbathField(\'' + wk + '\',\'delight\',this.value)">' + esc(st.delight || '') + '</textarea></div>';
  h += '  </div>';

  h += '</div>';
  return h;
};

/* Hook All 4 Today Sub-Tabs & '4. Sabbath & Soul-Care' View */
(function() {
  var _origOpenSpread = window.openSpreadDate;
  window.openSpreadDate = function(dateStr, subPage) {
    var targetDate = dateStr || (typeof getActiveSpreadDate === 'function' ? getActiveSpreadDate() : today());
    var tab = subPage || 'morning';
    UI.activeDate = targetDate;
    UI.activeSubPage = tab;
    UI.spreadTab = tab;
    UI.todayTab = tab;

    if (tab === 'sabbath') {
      UI.view = 'today';
      render();
      return;
    }
    if (typeof _origOpenSpread === 'function') {
      return _origOpenSpread.call(this, targetDate, tab);
    }
    UI.view = 'today';
    render();
  };

  window.renderSubPageTabs = function(d, activeTab) {
    var cur = UI.activeSubPage || activeTab || 'morning';
    var tabs = [
      { id: 'morning', label: '1. Devotional & Focus' },
      { id: 'planner', label: '2. Planner & 24-Hr Schedule' },
      { id: 'prayer', label: '3. Prayer & Gratitude' },
      { id: 'sabbath', label: '4. Sabbath & Soul-Care' }
    ];
    return '<div class="day-subpage-bar">' +
      tabs.map(function(t) {
        return '<button type="button" class="day-subpage-tab ' + (cur === t.id ? 'active' : '') + '" onclick="openSpreadDate(\'' + d + '\',\'' + t.id + '\')">' + t.label + '</button>';
      }).join('') + '</div>';
  };

  var _origRender = window.render;
  if (typeof _origRender === 'function') {
    window.render = function() {
      _origRender.apply(this, arguments);
      if (typeof UI !== 'undefined' && UI.view === 'today' && UI.activeSubPage === 'sabbath') {
        var mainEl = document.getElementById('main');
        var d = (typeof getActiveSpreadDate === 'function') ? getActiveSpreadDate() : today();
        if (mainEl) {
          var navHtml = (typeof renderDateNavigatorBar === 'function') ? renderDateNavigatorBar(d) : '';
          var tabsHtml = window.renderSubPageTabs(d, 'sabbath');
          var sheet = mainEl.querySelector('.hadarah-bright-page') || mainEl;
          sheet.innerHTML = navHtml + tabsHtml + window.renderSabbathRestSubPage(d);
        }
      }
    };
  }
})();
