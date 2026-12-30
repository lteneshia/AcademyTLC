/* =====================================================================
   Academy T.L.C. — Whole-App Global Keyword & Scripture Search
   ===================================================================== */

(function () {
  window.openGlobalAppSearchModal = function (initialQ) {
    var q = String(initialQ || '').trim();
    var body =
      '<div style="display:flex; gap:8px; margin-bottom:10px;">' +
      '  <input type="text" id="tlc_gsearch_in" value="' + esc(q) + '" ' +
      '    placeholder="Search journal, sermon notes, prayers, verses, gratitude, tip-ins, notes..." ' +
      '    oninput="runGlobalAppSearch_()" style="flex:1;" autofocus>' +
      '</div>' +
      '<div id="tlc_gsearch_status" class="mu sm" style="margin-bottom:8px;">Type any keyword, person, or verse reference to search your entire journal.</div>' +
      '<div id="tlc_gsearch_results" class="stack" style="gap:8px; max-height:54vh; overflow-y:auto;"></div>';

    openModal('🔍 Search Whole Journal', body,
      '<button type="button" class="btn" onclick="closeModal()">Close</button>'
    );
    if (q) setTimeout(runGlobalAppSearch_, 20);
  };

  window.runGlobalAppSearch_ = function () {
    var box = document.getElementById('tlc_gsearch_results');
    var lbl = document.getElementById('tlc_gsearch_status');
    if (!box) return;

    var rawQ = (val('tlc_gsearch_in') || '').trim();
    var q = rawQ.toLowerCase();
    if (!q) {
      if (lbl) lbl.textContent = 'Type any keyword, person, or verse reference to search your entire journal.';
      box.innerHTML = '';
      return;
    }

    var hits = [];

    // 1. Journal & Sermon Notes (S.entries)
    (typeof entries === 'function' ? entries() : []).forEach(function (e) {
      var title = (typeof entryTitle === 'function') ? entryTitle(e) : (e.title || 'Journal Entry');
      var full = [title, e.ref, e.speaker, e.passage, e.points, e.apply, e.adoration, e.confession, e.thanksgiving, e.supplication, e.scripture, e.observation, e.application, e.prayer, e.body].filter(Boolean).join(' · ');
      if (full.toLowerCase().indexOf(q) >= 0) {
        hits.push({
          badge: (e.type === 'sermon' ? '⛪ Sermon' : '✍️ Journal'),
          tagCls: 'gold',
          title: title,
          sub: (fmtD(e.date) || e.date || '') + (e.ref || e.passage ? ' · ' + (e.ref || e.passage) : ''),
          snippet: full.slice(0, 140),
          action: "closeModal();go('journal');setTimeout(function(){if(typeof viewEntry==='function')viewEntry('" + esc(e.id) + "');},60);"
        });
      }
    });

    // 2. Saved Scriptures (S.verses)
    (typeof verses === 'function' ? verses() : Object.values(S.verses || {})).forEach(function (v) {
      var hay = [v.ref, v.text, v.note, v.tag].filter(Boolean).join(' · ');
      if (hay.toLowerCase().indexOf(q) >= 0) {
        hits.push({
          badge: '⭐ Saved Verse',
          tagCls: 'sage',
          title: v.ref || 'Scripture',
          sub: v.tag || '',
          snippet: (v.text || v.note || '').slice(0, 140),
          action: "closeModal();go('scripture');"
        });
      }
    });

    // 3. Personal Prayers & Answered Testimonials (S.prayers)
    Object.values(S.prayers || {}).forEach(function (p) {
      if (!p || p.id === 'dummy_potd_log' || p.deleted) return;
      var hay = [p.title, p.who, p.details, p.how, p.verse].filter(Boolean).join(' · ');
      if (hay.toLowerCase().indexOf(q) >= 0) {
        var isAns = !!p.answered;
        hits.push({
          badge: isAns ? '✨ Answered Prayer' : '🙏 Prayer',
          tagCls: isAns ? 'sage' : 'rose',
          title: p.title || 'Prayer Request',
          sub: p.who ? 'For ' + p.who : (fmtD(p.start) || ''),
          snippet: (p.how || p.details || '').slice(0, 140),
          action: "closeModal();go('" + (isAns ? 'answered' : 'prayers') + "');"
        });
      }
    });

    // 4. Gratitude Log (S.gratitude)
    Object.values(S.gratitude || {}).forEach(function (g) {
      if (!g) return;
      var items = Array.isArray(g.items) ? g.items : [g.text, g.a, g.b, g.c];
      var joined = items.filter(Boolean).join(' · ');
      if (joined && joined.toLowerCase().indexOf(q) >= 0) {
        hits.push({
          badge: '🌸 Gratitude',
          tagCls: 'gold',
          title: fmtD(g.date || g.id, true) || (g.date || g.id),
          sub: '31-Day Gratitude Log',
          snippet: joined.slice(0, 140),
          action: "closeModal();go('gratitude');"
        });
      }
    });

    // 5. Bible Tip-Ins & Chapter Study Notes
    var tipMap = (S.settings.bibleTipIns && S.settings.bibleTipIns.data) || {};
    Object.keys(tipMap).forEach(function (bkCh) {
      var parts = bkCh.split('|');
      (tipMap[bkCh] || []).forEach(function (ti) {
        var hay = [parts[0] + ' ' + parts[1], ti.title, ti.strongsRef, ti.body].filter(Boolean).join(' · ');
        if (hay.toLowerCase().indexOf(q) >= 0) {
          hits.push({
            badge: '📌 Bible Tip-In',
            tagCls: 'gold',
            title: (ti.title || 'Tip-In') + ' (' + parts[0] + ' ' + parts[1] + ')',
            sub: ti.strongsRef || 'Margin Insert',
            snippet: (ti.body || '').slice(0, 140),
            action: "closeModal();UI.bibleBook='" + esc(parts[0]) + "';UI.bibleChapter='" + esc(parts[1]) + "';UI.bibleSubMode='reader';go('bible');"
          });
        }
      });
    });

    var chapNotes = (S.settings.bibleStudyNotes && S.settings.bibleStudyNotes.data) || {};
    Object.keys(chapNotes).forEach(function (bkCh) {
      var txt = String(chapNotes[bkCh] || '');
      if (txt && (bkCh + ' ' + txt).toLowerCase().indexOf(q) >= 0) {
        var parts = bkCh.split('|');
        hits.push({
          badge: '📝 Chapter Note',
          tagCls: 'sage',
          title: parts[0] + ' ' + parts[1] + ' Study Note',
          sub: 'Bible Reader Margin',
          snippet: txt.slice(0, 140),
          action: "closeModal();UI.bibleBook='" + esc(parts[0]) + "';UI.bibleChapter='" + esc(parts[1]) + "';UI.bibleNotesOpen=true;UI.bibleSubMode='reader';go('bible');"
        });
      }
    });

    // 6. Notes & Sketchbook Pages
    var notePages = (S.settings.tlcNotesPages && S.settings.tlcNotesPages.data) || [];
    notePages.forEach(function (pg) {
      var hay = [pg.title, pg.text].filter(Boolean).join(' · ');
      if (hay.toLowerCase().indexOf(q) >= 0) {
        hits.push({
          badge: '📒 Notes Page',
          tagCls: 'gold',
          title: pg.title || 'Untitled Note',
          sub: pg.updated ? 'Updated ' + (fmtD(pg.updated) || pg.updated) : 'Notes & Sketchbook',
          snippet: (pg.text || '').slice(0, 140),
          action: "closeModal();UI.activeNoteId='" + esc(pg.id) + "';go('notes');"
        });
      }
    });

    window._lastGlobalSearchHits = hits.slice(0, 60);
    if (lbl) {
      lbl.textContent = hits.length
        ? ('Found ' + hits.length + ' matching ' + (hits.length === 1 ? 'item' : 'items') + ' across your journal')
        : ('No matches found for "' + rawQ + '"');
    }

    if (!window._lastGlobalSearchHits.length) {
      box.innerHTML = '<p class="mu sm" style="text-align:center; padding:18px;">No matching entries found. Try another keyword, name, or Scripture reference.</p>';
      return;
    }

    box.innerHTML = window._lastGlobalSearchHits.map(function (h) {
      return '<div class="card" style="padding:12px 14px; border-left:4px solid var(--gold); cursor:pointer;" onclick="' + h.action + '">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">' +
        '  <b style="color:var(--rose-d); font-size:15px;">' + esc(h.title) + '</b>' +
        '  <span class="tag ' + esc(h.tagCls) + '" style="font-size:10.5px;">' + esc(h.badge) + '</span>' +
        '</div>' +
        (h.sub ? '<div class="mu sm" style="font-size:11.5px; margin-bottom:3px;">' + esc(h.sub) + '</div>' : '') +
        (h.snippet ? '<p style="font-size:13.5px; line-height:1.4; margin:0; color:var(--ink);">' + esc(h.snippet) + '…</p>' : '') +
        '</div>';
    }).join('');
  };
})();
