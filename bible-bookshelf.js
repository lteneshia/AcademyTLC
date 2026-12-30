/* =====================================================================
   Academy T.L.C. — Interactive Bible Bookshelf & Verse-Level Progress
   ===================================================================== */

(function () {
  var SPINE_PALETTE = [
    { bg: '#21445B', fg: '#FDFBF7', border: '#163143', h: 126 }, // Deep Navy
    { bg: '#7FA398', fg: '#142B44', border: '#5F8277', h: 118 }, // Sage Teal
    { bg: '#D9824B', fg: '#142B44', border: '#B56330', h: 128 }, // Terracotta Amber
    { bg: '#F2E8D5', fg: '#142B44', border: '#CBB894', h: 122 }, // Warm Cream
    { bg: '#95B5C2', fg: '#142B44', border: '#6F909E', h: 114 }, // Soft Sky Blue
    { bg: '#E6B96A', fg: '#142B44', border: '#C29545', h: 124 }, // Mustard Gold
    { bg: '#3E6E75', fg: '#FDFBF7', border: '#294D52', h: 126 }  // Muted Teal
  ];

  /* -------------------- 1. VERSE-LEVEL PROGRESS STORE -------------------- */
  function getBibleProgressMap_() {
    return (S.settings.tlcBibleVerseProgress && S.settings.tlcBibleVerseProgress.data) || {};
  }

  function saveBibleProgressMap_(map) {
    put('settings', { id: 'tlcBibleVerseProgress', data: map }, true);
  }

  // Record specific verse numbers (array of ints) or 'ALL' for a book + chapter
  window.recordBibleReadingProgress = function (bookName, chapterNum, versesOrAll, silent) {
    if (!bookName || !chapterNum) return;
    var bk = normalizeBibleBookName_(bookName);
    var ch = String(parseInt(chapterNum, 10) || 1);
    var map = getBibleProgressMap_();
    map[bk] = map[bk] || {};

    if (versesOrAll === 'ALL') {
      map[bk][ch] = 'ALL';
    } else if (Array.isArray(versesOrAll) && versesOrAll.length) {
      if (map[bk][ch] === 'ALL') return;
      var existing = Array.isArray(map[bk][ch]) ? map[bk][ch] : [];
      versesOrAll.forEach(function (v) {
        var n = parseInt(v, 10);
        if (n > 0 && existing.indexOf(n) < 0) existing.push(n);
      });
      map[bk][ch] = existing;
    }

    saveBibleProgressMap_(map);
    if (!silent && UI.view === 'bible' && UI.bibleSubMode === 'shelf') render();
  };

  // Parse passages like "John 3", "Romans 8:1-11", "Genesis 1-3", or "Psalm 23 · Proverbs 3"
  window.recordPassageStringProgress = function (passageStr) {
    if (!passageStr || passageStr === 'Rest Day' || passageStr === 'None Assigned') return;
    var clean = String(passageStr).replace(/\([^)]*\)/g, '').trim();
    var parts = clean.split(/[·;,]+/);

    parts.forEach(function (seg) {
      seg = seg.trim();
      if (!seg) return;
      // Match "Book Ch:V1-V2"
      var mVerse = seg.match(/^((?:[1-3]\s*)?[A-Za-z][A-Za-z\s]*?)\s+(\d+):(\d+)(?:\s*[-–]\s*(\d+))?$/);
      if (mVerse) {
        var bk = normalizeBibleBookName_(mVerse[1]);
        var ch = parseInt(mVerse[2], 10);
        var v1 = parseInt(mVerse[3], 10);
        var v2 = mVerse[4] ? parseInt(mVerse[4], 10) : v1;
        var arr = [];
        for (var v = Math.min(v1, v2); v <= Math.max(v1, v2); v++) arr.push(v);
        recordBibleReadingProgress(bk, ch, arr, true);
        return;
      }
      // Match "Book Ch1-Ch2" or "Book Ch"
      var mChap = seg.match(/^((?:[1-3]\s*)?[A-Za-z][A-Za-z\s]*?)\s+(\d+)(?:\s*[-–]\s*(\d+))?$/);
      if (mChap) {
        var bk2 = normalizeBibleBookName_(mChap[1]);
        var c1 = parseInt(mChap[2], 10);
        var c2 = mChap[3] ? parseInt(mChap[3], 10) : c1;
        for (var c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
          recordBibleReadingProgress(bk2, c, 'ALL', true);
        }
      }
    });
  };

  function normalizeBibleBookName_(raw) {
    var clean = String(raw || '').trim().replace(/\s+/g, ' ');
    if (/^psalm$/i.test(clean)) clean = 'Psalms';
    if (typeof BOOKS !== 'undefined') {
      for (var i = 0; i < BOOKS.length; i++) {
        if (String(BOOKS[i][0]).toLowerCase() === clean.toLowerCase()) return BOOKS[i][0];
      }
    }
    return clean;
  }

  // Compute exact percentage for each book using loaded Bible verse counts (with chapter fallback)
  window.computeAllBooksProgress = async function () {
    var bible = null;
    try { bible = await loadLocalBible(UI.bibleVersion || 'KJV'); } catch (e) {}
    var map = getBibleProgressMap_();
    var stats = {};
    var totalBooksDone = 0;
    var grandTotalVerses = 0;
    var grandReadVerses = 0;

    (BOOKS || []).forEach(function (bkTuple) {
      var bkName = bkTuple[0];
      var chapCount = bkTuple[1];
      var bkProg = map[bkName] || {};
      var bkBible = bible && bible[bkName] ? bible[bkName] : null;

      var bookTotalV = 0;
      var bookReadV = 0;

      for (var c = 1; c <= chapCount; c++) {
        var cKey = String(c);
        var chVersesObj = bkBible && bkBible[cKey] ? bkBible[cKey] : null;
        var vInChap = chVersesObj ? Object.keys(chVersesObj).length : 25;
        bookTotalV += vInChap;

        var entry = bkProg[cKey];
        if (entry === 'ALL') {
          bookReadV += vInChap;
        } else if (Array.isArray(entry)) {
          bookReadV += Math.min(vInChap, entry.length);
        }
      }

      var pct = bookTotalV > 0 ? Math.min(100, Math.round((bookReadV / bookTotalV) * 100)) : 0;
      if (pct >= 100) totalBooksDone++;
      grandTotalVerses += bookTotalV;
      grandReadVerses += bookReadV;
      stats[bkName] = { pct: pct, readV: bookReadV, totalV: bookTotalV, done: pct >= 100 };
    });

    var overallPct = grandTotalVerses > 0 ? Math.min(100, Math.round((grandReadVerses / grandTotalVerses) * 100)) : 0;
    window._tlcBookshelfStats = { byBook: stats, booksDone: totalBooksDone, overallPct: overallPct };
    return window._tlcBookshelfStats;
  };

     /* -------------------- 2. WATERCOLOR BOOKSHELF OVERLAY RENDERER -------------------- */
  function renderShelfSection_(imgSrc, altLabel, bookNames, statsByBook, startIdxOffset, rowSizes) {
    var shelves = [];
    var cursor = 0;
    (rowSizes || [14, 13, 12]).forEach(function (cnt) {
      shelves.push(bookNames.slice(cursor, cursor + cnt));
      cursor += cnt;
    });

    // Calibrated to your 3:4 empty wooden shelf artwork
    var shelfCoords = [
      { top: '26.2%', height: '17.6%', rightPad: '23.5%' }, // Leaves room on right for the white dove
      { top: '48.0%', height: '17.6%', rightPad: '21.5%' }, // Leaves room on right for the gold sprig
      { top: '70.0%', height: '18.0%', rightPad: '23.0%' }  // Leaves room on right for the gold cross
    ];

    var html = '<div class="tlc-artwork-shelf">';
    html += '  <img src="' + esc(imgSrc) + '" alt="' + esc(altLabel) + '" class="tlc-shelf-bg-img">';

    shelves.forEach(function (rowBooks, sIdx) {
      var pos = shelfCoords[sIdx] || shelfCoords[0];
      html += '  <div class="tlc-artwork-shelf-row" style="top:' + pos.top + '; height:' + pos.height + '; right:' + pos.rightPad + ';">';
      rowBooks.forEach(function (bk, bIdx) {
        var globalIdx = startIdxOffset + sIdx * 13 + bIdx;
        var pal = SPINE_PALETTE[globalIdx % SPINE_PALETTE.length];
        var st = statsByBook[bk] || { pct: 0, done: false };
        var hPct = [96, 90, 94, 98, 88, 92, 95, 89, 97, 91, 93, 87, 95, 92][bIdx % 14];
        var tilt = (bIdx === rowBooks.length - 1) ? ' tlc-spine-tilt' : '';
        var doneCls = st.done ? ' is-complete' : '';

        html += '<button type="button" class="tlc-book-spine' + tilt + doneCls + '" ' +
          'style="--sp-bg:' + pal.bg + ';--sp-fg:' + pal.fg + ';--sp-bd:' + pal.border + ';height:' + hPct + '%;--sp-pct:' + st.pct + '%;" ' +
          'title="' + esc(bk) + ' · ' + st.pct + '% read" ' +
          'onclick="openBookFromBookshelf(\'' + esc(bk) + '\')">';
        html += '  <span class="tlc-spine-cap"></span>';
        html += '  <span class="tlc-spine-fill"></span>';
        if (st.done) {
          html += '<span class="tlc-spine-crown">✓</span>';
        } else if (st.pct > 0) {
          html += '<span class="tlc-spine-pct">' + st.pct + '%</span>';
        }
        html += '  <span class="tlc-spine-title">' + esc(bk) + '</span>';
        html += '  <span class="tlc-spine-band"></span>';
        html += '</button>';
      });
      html += '  </div>';
    });

    html += '</div>';
    return html;
  }

  window.openBookFromBookshelf = function (bookName) {
    UI.bibleBook = bookName;
    UI.bibleChapter = '1';
    UI.bibleVerse = 'All';
    UI.bibleSubMode = 'reader';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.renderBibleBookshelfView = function () {
    if (!window._tlcBookshelfStats) {
      computeAllBooksProgress().then(function () {
        if (UI.view === 'bible' && UI.bibleSubMode === 'shelf') render();
      });
    } else {
      setTimeout(function () { computeAllBooksProgress(); }, 80);
    }

    var stats = window._tlcBookshelfStats || { byBook: {}, booksDone: 0, overallPct: 0 };
    var otBooks = BOOKS.slice(0, 39).map(function (b) { return b[0]; });
    var ntBooks = BOOKS.slice(39).map(function (b) { return b[0]; });

    var h = '<div class="card" style="padding:16px 20px; margin-bottom:18px; border-top:4px solid var(--gold); background:var(--gold2);">';
    h += '  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:6px;">';
    h += '    <div><div class="ey" style="font-size:11px; color:var(--rose-d);">Whole-Bible Reading Tracker</div>';
    h += '    <h3 style="margin:2px 0 0; color:var(--ink);">' + stats.booksDone + ' of 66 Books Completed · ' + stats.overallPct + '% of Scripture</h3></div>';
    h += '    <span class="tag gold" style="font-weight:700;">Tap any book to read</span>';
    h += '  </div>';
    h += '  <div class="prog" style="height:10px; border-radius:10px; background:rgba(255,255,255,0.7); overflow:hidden; margin-top:8px;">';
    h += '    <i style="display:block; height:100%; width:' + stats.overallPct + '%; background:linear-gradient(90deg, var(--rose), var(--gold)); border-radius:10px;"></i>';
    h += '  </div>';
    h += '</div>';

    h += '<div class="tlc-bookshelves-grid">';
    h += renderShelfSection_('./assets/shelf-empty-ot.png', 'Old Testament Bookshelf', otBooks, stats.byBook, 0, [14, 13, 12]);
    h += renderShelfSection_('./assets/shelf-empty-nt.png', 'New Testament Bookshelf', ntBooks, stats.byBook, 39, [9, 9, 9]);
    h += '</div>';
    return h;
  };
})();
