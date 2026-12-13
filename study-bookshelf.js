/* study-bookshelf.js — Christian Bookshelf & Study Tracker Inside READING Tab */
var SB_STORAGE_KEY = 'tlc_study_bookshelf_v1';

function loadStudyBookshelf() {
  try {
    var raw = localStorage.getItem(SB_STORAGE_KEY);
    if (raw) {
      var list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (e) {}
  return [];
}

function saveStudyBookshelf(list) {
  try { localStorage.setItem(SB_STORAGE_KEY, JSON.stringify(list)); } catch (e) {}
  if (typeof setPill === 'function') setPill('Saved');
}

window.toggleShelfAddForm = function() {
  UI.sbFormOpen = !UI.sbFormOpen;
  render();
};

window.addStudyBook = function() {
  var title = val('sb_title');
  if (!title) {
    if (typeof toast === 'function') toast('Please enter a book, devotional, or study title.');
    return;
  }
  var list = loadStudyBookshelf();
  list.unshift({
    id: 'sb_' + Date.now(),
    title: title,
    author: val('sb_author'),
    category: val('sb_cat') || 'Devotional',
    status: val('sb_status') || 'reading',
    curCh: parseInt(val('sb_cur_ch'), 10) || 0,
    totCh: parseInt(val('sb_tot_ch'), 10) || 12,
    rating: 5,
    takeaway: val('sb_takeaway')
  });
  saveStudyBookshelf(list);
  UI.sbFormOpen = false;
  render();
  if (typeof toast === 'function') toast('Added to your Study Shelf!');
};

window.updateStudyBookProgress = function(id, delta) {
  var list = loadStudyBookshelf();
  var bk = list.find(function(x) { return x.id === id; });
  if (!bk) return;
  bk.curCh = Math.max(0, Math.min(bk.totCh || 999, (bk.curCh || 0) + delta));
  if (bk.totCh && bk.curCh >= bk.totCh) bk.status = 'finished';
  saveStudyBookshelf(list);
  render();
};

window.setStudyBookStatus = function(id, status) {
  var list = loadStudyBookshelf();
  var bk = list.find(function(x) { return x.id === id; });
  if (!bk) return;
  bk.status = status;
  if (status === 'finished' && bk.totCh) bk.curCh = bk.totCh;
  saveStudyBookshelf(list);
  render();
};

window.setStudyBookRating = function(id, stars) {
  var list = loadStudyBookshelf();
  var bk = list.find(function(x) { return x.id === id; });
  if (!bk) return;
  bk.rating = stars;
  saveStudyBookshelf(list);
  render();
};

window.saveStudyBookNote = function(id, text) {
  var list = loadStudyBookshelf();
  var bk = list.find(function(x) { return x.id === id; });
  if (!bk) return;
  bk.takeaway = text;
  saveStudyBookshelf(list);
};

window.deleteStudyBook = function(id) {
  var list = loadStudyBookshelf().filter(function(x) { return x.id !== id; });
  saveStudyBookshelf(list);
  render();
};
function renderStudyShelfView_() {
  var list = loadStudyBookshelf();
  UI.sbFilter = UI.sbFilter || 'all';
  var filtered = list.filter(function(b) {
    return UI.sbFilter === 'all' || b.status === UI.sbFilter;
  });

  var h = ph('Study Library', 'Devotional & Book Shelf', 'Track Christian books, Bible studies, sermon series, and favorite quotes.');

  // Top Switcher Bar (Reading Plan vs. Study Shelf)
  h += '<div class="journal-method-bar" style="margin-bottom:14px;">';
  h += '  <button type="button" class="journal-method-pill" onclick="UI.readingSubTab=\'plan\';render()">1. Group Reading Plan</button>';
  h += '  <button type="button" class="journal-method-pill active" onclick="UI.readingSubTab=\'shelf\';render()">2. Study &amp; Book Shelf</button>';
  h += '</div>';

  // Filter Pills + Add Book Button
  h += '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">';
  h += '  <div style="display:flex;gap:6px;flex-wrap:wrap;">';
  [['all', 'All (' + list.length + ')'], ['reading', 'Reading'], ['want', 'Up Next'], ['finished', 'Finished']].forEach(function(f) {
    var on = UI.sbFilter === f[0];
    h += '<button type="button" class="btn sm ' + (on ? 'pri' : '') + '" style="border-radius:999px;" onclick="UI.sbFilter=\'' + f[0] + '\';render()">' + f[1] + '</button>';
  });
  h += '  </div>';
  h += '  <button type="button" class="btn sm pri" style="border-radius:999px;" onclick="toggleShelfAddForm()">' + (UI.sbFormOpen ? '✕ Close' : '+ Add Book / Study') + '</button>';
  h += '</div>';

  // Collapsible Add Book / Study Form
  if (UI.sbFormOpen) {
    h += '<div class="card" style="background:rgba(243,234,219,0.75);border:1.5px solid #c69c3a;margin-bottom:16px;">';
    h += '  <div class="ey" style="font-size:10.5px;margin-bottom:10px;color:#0f4a53;">Add to Your Christian Bookshelf</div>';
    h += '  <div class="grid g2" style="gap:10px;margin-bottom:10px;">';
    h += '    <input type="text" id="sb_title" class="clean-pill-input" placeholder="Book, devotional, or sermon series title...">';
    h += '    <input type="text" id="sb_author" class="clean-pill-input" placeholder="Author or speaker...">';
    h += '    <select id="sb_cat" class="clean-pill-input"><option value="Devotional">Devotional</option><option value="Bible Study">Bible Study Workbook</option><option value="Christian Living">Christian Living</option><option value="Theology">Theology &amp; Commentary</option><option value="Sermon Series">Sermon Series</option></select>';
    h += '    <select id="sb_status" class="clean-pill-input"><option value="reading">Currently Reading</option><option value="want">Up Next / Wishlist</option><option value="finished">Finished</option></select>';
    h += '    <input type="number" id="sb_cur_ch" class="clean-pill-input" min="0" value="1" placeholder="Current chapter / lesson">';
    h += '    <input type="number" id="sb_tot_ch" class="clean-pill-input" min="1" value="12" placeholder="Total chapters / lessons">';
    h += '  </div>';
    h += '  <textarea id="sb_takeaway" class="lined" style="min-height:64px;margin-bottom:10px;" placeholder="Key takeaway, prayer, or favorite quote..."></textarea>';
    h += '  <button type="button" class="btn sm pri" style="width:100%;border-radius:999px;" onclick="addStudyBook()">Save to Bookshelf</button>';
    h += '</div>';
  }

  // Bookshelf Cards
  if (!filtered.length) {
    h += '<div class="card" style="text-align:center;padding:28px 18px;">';
    h += '  <div style="font-family:\'Pinyon Script\',cursive;font-size:1.95rem;color:#0f4a53;">Your Spiritual Library</div>';
    h += '  <p class="mu sm">Tap <b>+ Add Book / Study</b> above to track devotionals, Bible studies, or Christian books alongside your daily Scripture reading.</p>';
    h += '</div>';
    return h;
  }

  filtered.forEach(function(bk) {
    var pct = bk.totCh ? Math.min(100, Math.round(((bk.curCh || 0) / bk.totCh) * 100)) : 0;
    var starsHtml = [1, 2, 3, 4, 5].map(function(n) {
      return '<span onclick="setStudyBookRating(\'' + bk.id + '\',' + n + ')" style="cursor:pointer;font-size:15px;color:' + (n <= (bk.rating || 5) ? '#c69c3a' : '#d5cbb8') + ';">★</span>';
    }).join('');

    h += '<div class="card" style="margin-bottom:14px;">';
    h += '  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:6px;">';
    h += '    <div><span class="tag gold" style="font-size:10px;margin-bottom:4px;">' + esc(bk.category) + '</span>';
    h += '      <h3 style="margin:2px 0;color:#0f4a53;">' + esc(bk.title) + '</h3>';
    if (bk.author) h += '      <div class="mu sm">by ' + esc(bk.author) + '</div>';
    h += '    </div>';
    h += '    <div style="display:flex;align-items:center;gap:6px;"><div>' + starsHtml + '</div><button type="button" class="iconbtn" onclick="deleteStudyBook(\'' + bk.id + '\')">✕</button></div>';
    h += '  </div>';

    // Chapter Progress Bar & +/- Stepper
    h += '  <div style="display:flex;align-items:center;gap:8px;margin:10px 0;">';
    h += '    <button type="button" class="btn sm" style="padding:4px 10px;" onclick="updateStudyBookProgress(\'' + bk.id + '\',-1)">−</button>';
    h += '    <div style="flex:1;height:10px;background:#efe5d5;border-radius:999px;overflow:hidden;border:1px solid rgba(198,156,58,0.4);"><div style="width:' + pct + '%;height:100%;background:#0f4a53;transition:width 0.25s;"></div></div>';
    h += '    <button type="button" class="btn sm" style="padding:4px 10px;" onclick="updateStudyBookProgress(\'' + bk.id + '\',1)">+</button>';
    h += '    <span class="mu sm" style="min-width:68px;text-align:right;">' + (bk.curCh || 0) + '/' + (bk.totCh || 1) + ' (' + pct + '%)</span>';
    h += '  </div>';

    // Status Switcher Pills
    h += '  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">';
    [['reading', 'Reading'], ['want', 'Up Next'], ['finished', 'Finished']].forEach(function(stPill) {
      var active = bk.status === stPill[0];
      h += '<button type="button" class="btn sm ' + (active ? 'pri' : '') + '" style="font-size:11px;padding:4px 10px;" onclick="setStudyBookStatus(\'' + bk.id + '\',\'' + stPill[0] + '\')">' + stPill[1] + '</button>';
    });
    h += '  </div>';

    h += '  <textarea class="lined" style="min-height:60px;" placeholder="Key quote, chapter notes, or prayer takeaway..." onchange="saveStudyBookNote(\'' + bk.id + '\',this.value)">' + esc(bk.takeaway || '') + '</textarea>';
    h += '</div>';
  });

  return h;
}

(function() {
  var _origVAdminPlan = window.vAdminPlan;
  window.vAdminPlan = function() {
    UI.readingSubTab = UI.readingSubTab || 'plan';
    if (UI.readingSubTab === 'shelf') return renderStudyShelfView_();

    var planHtml = (typeof _origVAdminPlan === 'function') ? _origVAdminPlan() : '';
    var toggleBar = '<div class="journal-method-bar" style="margin-bottom:14px;">' +
      '<button type="button" class="journal-method-pill active" onclick="UI.readingSubTab=\'plan\';render()">1. Group Reading Plan</button>' +
      '<button type="button" class="journal-method-pill" onclick="UI.readingSubTab=\'shelf\';render()">2. Study &amp; Book Shelf</button>' +
      '</div>';
    return planHtml.replace('<div class="card"', toggleBar + '<div class="card"');
  };
})();
