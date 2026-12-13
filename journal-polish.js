/* journal-polish.js — Direct Journal Routing, Bible Selector Fix & Collapsible Review Stats */
(function() {
  // 1. Route Today's '4. Daily Journal' directly to the Journal tab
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

  // 2. Tag Bible Book/Chapter/Verse grid & Journal Prev/Next row after render
  var origRender = window.render;
  if (typeof origRender === 'function') {
    window.render = function() {
      origRender.apply(this, arguments);

           // Tag the 3-column Book / Chapter / Verse container & add '↑ Top' button in Bible Reader
      var mainEl = document.getElementById('main');
      if (mainEl && UI.view === 'bible') {
        var selects = mainEl.querySelectorAll('select');
        if (selects.length >= 3 && selects[0].parentElement && selects[0].parentElement.parentElement) {
          selects[0].parentElement.parentElement.classList.add('bible-cv-grid');
        }

        var bBtns = Array.from(mainEl.querySelectorAll('button'));
        var prevBtn = bBtns.find(function(b) { return b.textContent && b.textContent.indexOf('Previous Chapter') !== -1; });
        var nextBtn = bBtns.find(function(b) { return b.textContent && b.textContent.indexOf('Next Chapter') !== -1; });
        if (prevBtn && nextBtn && prevBtn.parentElement === nextBtn.parentElement && !prevBtn.parentElement.querySelector('.bible-top-btn')) {
          var row = prevBtn.parentElement;
          row.style.display = 'flex';
          row.style.alignItems = 'center';
          row.style.justifyContent = 'space-between';
          row.style.gap = '6px';

          var topBtn = document.createElement('button');
          topBtn.type = 'button';
          topBtn.className = 'btn sm bible-top-btn';
          topBtn.style.borderColor = '#c59b48';
          topBtn.style.background = '#fffdf8';
          topBtn.style.flex = '0 0 auto';
          topBtn.innerHTML = '↑ Top';
          topBtn.onclick = function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            var scroller = document.getElementById('main');
            if (scroller && scroller.scrollTo) scroller.scrollTo({ top: 0, behavior: 'smooth' });
          };
          row.insertBefore(topBtn, nextBtn);
        }
      }


      // Spread Prev Day & Next Day to opposite sides on Journal tab
      if (mainEl && UI.view === 'journal') {
        var btns = mainEl.querySelectorAll('button');
        btns.forEach(function(b) {
          if (b.textContent && b.textContent.indexOf('Prev Day') !== -1 && b.parentElement) {
            b.parentElement.classList.add('journal-date-nav');
          }
        });
      }
    };
  }
})();
                  // Update Page Headers Across All Remaining Views
      var mainEl = document.getElementById('main');
      if (mainEl) {
        var headerMap = {
          bible:      { eye: 'The Living Word', title: 'Holy Bible' },
          prayers:    { eye: 'Before the Throne', title: 'My Prayers' },
          prayerWall: { eye: 'Bear One Another’s Burdens', title: 'Community Prayer Wall' },
          answered:   { eye: 'Testimonies of Grace', title: 'Answered Prayers' },
          adminPlan:  { eye: 'Walk Through the Word', title: 'Reading Plan' },
          scripture:  { eye: 'Treasured Verses', title: 'Scripture Vault' },
          gratitude:  { eye: 'Count Your Blessings', title: 'Gratitude Log' },
          game:       { eye: 'Hide His Word in Your Heart', title: 'Scripture Games' }
        };
        var hdrCfg = headerMap[UI.view];
        var phEl = mainEl.querySelector('.ph');
        if (hdrCfg && phEl && !(UI.view === 'adminPlan' && UI.readingSubTab === 'shelf')) {
          var eyEl = phEl.querySelector('.ey');
          var h1El = phEl.querySelector('h1');
          if (eyEl) eyEl.textContent = hdrCfg.eye;
          if (h1El) h1El.innerHTML = '<i>' + hdrCfg.title + '</i>';
        }
      }



// 3. Collapsible Stats Drawer on Review Tab
window.toggleReviewStatsDrawer = function() {
  UI.reviewStatsOpen = !UI.reviewStatsOpen;
  render();
};

function vReflect() {
  var m = UI.rm || today().slice(0, 7);
  var first = pd(m + '-01'), y = first.getFullYear(), mo = first.getMonth();
  var prev = iso(new Date(y, mo - 1, 1)).slice(0, 7), next = iso(new Date(y, mo + 1, 1)).slice(0, 7);
  var st = streaks();
  var es = entries().filter(function(e) { return e.date.slice(0, 7) === m; });
  var ans = prayers().filter(function(p) { return p.status === 'answered' && (p.answeredDate || '').slice(0, 7) === m; });
  var r = (S.reflect && S.reflect[m]) || {};

 var h = ph('Monthly Review', 'Remember His Faithfulness', 'Look back with thanks, and look ahead with hope.',
  '<button type="button" class="btn sm" onclick="exportKeepsake(\'' + m + '\')">📥 Export Keepsake</button>');

  h += '<div class="card" style="padding:12px 16px;margin-bottom:16px;">';
  h += '  <div class="row" style="margin-bottom:10px;"><button type="button" class="iconbtn" onclick="UI.rm=\'' + prev + '\';render()">' + ic('back') + '</button><h2 style="flex:1;text-align:center;margin:0;">' + MONL[mo] + ' ' + y + '</h2><button type="button" class="iconbtn" onclick="UI.rm=\'' + next + '\';render()">' + ic('next') + '</button></div>';
  h += '  <div style="border-top:1px solid var(--line);padding-top:10px;cursor:pointer;display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;" onclick="toggleReviewStatsDrawer()">';
  h += '    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">';
  h += '      <span class="tag gold" style="font-weight:700;">🌿 ' + st.total + ' Days with Him</span>';
  h += '      <span class="mu sm">Entries: <b>' + es.length + '</b> · Blessings: <b>' + ans.length + '</b></span>';
  h += '    </div>';
  h += '    <span class="link" style="font-size:13px;">' + (UI.reviewStatsOpen ? 'Hide Counters ▲' : 'View Counters ▼') + '</span>';
  h += '  </div>';
  if (UI.reviewStatsOpen) {
    h += '  <div onclick="event.stopPropagation()" class="statrow" style="margin-top:12px;margin-bottom:0;padding-top:12px;border-top:1px solid var(--line);">';
    h += '    <div class="card stat"><b>' + st.total + '</b><span>Days with Him</span></div>';
    h += '    <div class="card stat"><b>' + es.length + '</b><span>Journal entries</span></div>';
    h += '    <div class="card stat"><b>' + ans.length + '</b><span>Blessings counted</span></div>';
    h += '  </div>';
  }
  h += '</div>';

  h += '<div class="card">';
  var qs = [
    ['grace', 'What did the scriptures you read over the last 30 days reveal or remind you about God’s heart, faithfulness, and character?'],
    ['lesson', 'Where did you see God’s grace or answered prayer most clearly this month?'],
    ['release', 'What is one distraction, worry, or habit you are laying down as a new month begins?'],
    ['hope', 'What is one prayer or scripture promise you are carrying forward into next month?']
  ];
  qs.forEach(function(q) {
    h += '<div class="fld"><label style="font-family:\'Cormorant Garamond\',serif;font-size:1.08rem;font-weight:600;color:#0f4a53;">' + q[1] + '</label><textarea class="lined" onchange="saveRef(\'' + m + '\',\'' + q[0] + '\',this.value)">' + esc(r[q[0]] || '') + '</textarea></div>';
  });
  h += '</div>';
  return h;
}
window.vReflect = vReflect;
