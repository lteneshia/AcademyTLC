/* journal-polish.js — Direct Journal Routing from Today #4 & Collapsible Review Stats */
(function() {
  // 1. Route Today's '4. Daily Journal' directly to the Journal tab for that date
  var origOpenSpread = window.openSpreadDate;
  if (typeof origOpenSpread === 'function') {
    window.openSpreadDate = function(dateStr, subPage) {
      if (subPage === 'journal') {
        UI.activeDate = dateStr || (typeof getActiveSpreadDate === 'function' ? getActiveSpreadDate() : today());
        UI.view = 'journal';
        render();
        return;
      }
      return origOpenSpread.apply(this, arguments);
    };
  }

  // 2. Tag the Book dropdown column in Bible Reader so mobile uses the top Book Tabs
  var origRender = window.render;
  if (typeof origRender === 'function') {
    window.render = function() {
      origRender.apply(this, arguments);
      var bookSel = document.getElementById('bible_book_sel');
      if (bookSel && bookSel.parentElement) {
        bookSel.parentElement.classList.add('bible-book-col');
      }
    };
  }
})();

// 3. Collapsible Stats Drawer on Review Tab (Matches Calendar Streak Bar)
window.toggleReviewStatsDrawer = function() {
  UI.reviewStatsOpen = !UI.reviewStatsOpen;
  render();
};

window.vReflect = function() {
  var m = UI.rm || today().slice(0, 7);
  var first = pd(m + '-01'), y = first.getFullYear(), mo = first.getMonth();
  var prev = iso(new Date(y, mo - 1, 1)).slice(0, 7), next = iso(new Date(y, mo + 1, 1)).slice(0, 7);
  var st = streaks();
  var es = entries().filter(function(e) { return e.date.slice(0, 7) === m; });
  var ans = prayers().filter(function(p) { return p.status === 'answered' && (p.answeredDate || '').slice(0, 7) === m; });
  var r = S.reflect[m] || {};

  var h = ph('Monthly Review', MONL[mo], 'A quiet keepsake of grace, prayers answered, and lessons learned.');
  h += '<div class="row" style="margin-bottom:14px;"><button type="button" class="iconbtn" onclick="UI.rm=\'' + prev + '\';render()">' + ic('back') + '</button><h2 style="flex:1;text-align:center;margin:0;">' + MONL[mo] + ' ' + y + '</h2><button type="button" class="iconbtn" onclick="UI.rm=\'' + next + '\';render()">' + ic('next') + '</button></div>';

  // Compact Click-to-Expand Monthly Stats Bar
  h += '<div class="card" style="padding:10px 16px;margin-bottom:16px;cursor:pointer;" onclick="toggleReviewStatsDrawer()">';
  h += '  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">';
  h += '    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">';
  h += '      <span class="tag gold" style="font-weight:700;">🌿 ' + st.total + ' Days with Him</span>';
  h += '      <span class="mu sm">Entries: <b>' + es.length + '</b> · Blessings: <b>' + ans.length + '</b></span>';
  h += '    </div>';
  h += '    <span class="link" style="font-size:13px;">' + (UI.reviewStatsOpen ? 'Hide Summary ▲' : 'View Summary ▼') + '</span>';
  h += '  </div>';
  if (UI.reviewStatsOpen) {
    h += '  <div onclick="event.stopPropagation()" class="statrow" style="margin-top:12px;margin-bottom:0;padding-top:12px;border-top:1px solid var(--line);">';
    h += '    <div class="card stat"><b>' + st.total + '</b><span>Days with Him</span></div>';
    h += '    <div class="card stat"><b>' + es.length + '</b><span>Journal entries</span></div>';
    h += '    <div class="card stat"><b>' + ans.length + '</b><span>Answered blessings</span></div>';
    h += '  </div>';
  }
  h += '</div>';

  h += '<div class="card"><div class="hd"><h2>Month in Review</h2><span class="mu sm">Saves automatically</span></div>';
  var qs = [
    ['grace', 'Where did I see God’s grace most clearly this month?'],
    ['lesson', 'What did Scripture or prayer teach me?'],
    ['release', 'What am I laying down as a new month begins?'],
    ['hope', 'One prayer I am carrying forward']
  ];
  qs.forEach(function(q) {
    h += '<div class="fld"><label>' + q[1] + '</label><textarea class="lined" onchange="saveRef(\'' + m + '\',\'' + q[0] + '\',this.value)">' + esc(r[q[0]] || '') + '</textarea></div>';
  });
  h += '</div>';

  if (ans.length) {
    h += '<h3 style="margin:18px 0 8px;">Blessings Answered in ' + MONL[mo] + '</h3><div class="plist">' + ans.map(function(p) {
      return '<div class="card ans"><div class="row"><b>' + esc(p.title) + '</b><span class="sp"></span><span class="tag gold">' + fmtD(p.answeredDate) + '</span></div>' + (p.testimony ? '<p class="det">' + esc(p.testimony) + '</p>' : '') + '</div>';
    }).join('') + '</div>';
  }
  return h;
};
