/* =====================================================================
   Academy T.L.C. — Prepopulated & Custom Reading Plan Library
   ===================================================================== */

var TLC_PLAN_LIBRARY = [
  {
    id: 'group_live',
    tier: 'Group',
    title: 'Academy T.L.C. Group Plan',
    days: 30,
    blurb: 'Our live ministry reading schedule shared with the study group.',
    isGroup: true
  },
  {
    id: 'monthly_wisdom',
    tier: 'Monthly',
    title: 'Wisdom & Comfort (30 Days)',
    days: 30,
    blurb: 'Walk through Proverbs paired with comforting Psalms each day.',
    generate: function() {
      var psalms = [
        'Psalm 51 (Repentance)', 'Psalm 84 (Presence)', 'Psalm 40 (Waiting)', 'Psalm 23 (Comfort)',
        'Psalm 32 (Forgiveness)', 'Psalm 42 (Overwhelmed)', 'Psalm 100 (Praise)', 'Psalm 91 (Protection)',
        'Psalm 34 (Deliverance)', 'Psalm 27 (Strength)', 'Psalm 121 (Help)', 'Psalm 19 (Wisdom)',
        'Psalm 46 (Refuge)', 'Psalm 103 (Mercy)', 'Psalm 1 (Blessing)', 'Psalm 86 (Goodness)',
        'Psalm 119:105 (Guidance)', 'Psalm 139 (Knowledge)', 'Psalm 63 (Thirsting)', 'Psalm 90 (Time)',
        'Psalm 145 (Greatness)', 'Psalm 37 (Desires)', 'Psalm 73 (Strength)', 'Psalm 116 (Love)',
        'Psalm 107 (Thanksgiving)', 'Psalm 138 (Perfection)', 'Psalm 28 (Shield)', 'Psalm 147 (Healing)',
        'Psalm 148 (Creation)', 'Psalm 150 (Praise)'
      ];
      var out = [];
      for (var i = 0; i < 30; i++) {
        var p1 = (i === 0) ? 'Proverbs 1 & 2' : (i === 29) ? 'Proverbs 30 & 31' : ('Proverbs ' + (i + 2));
        out.push([p1, psalms[i]]);
      }
      return out;
    }
  },
  {
    id: 'monthly_gospels',
    tier: 'Monthly',
    title: 'Walk With Jesus: The Gospels (30 Days)',
    days: 30,
    blurb: 'Read Matthew, Mark, Luke, and John in 30 days (~3 chapters a day).',
    generate: function() {
      var ch = chaptersBetween('Matthew', 'John');
      var out = [];
      for (var i = 0; i < 30; i++) {
        var part = ch.slice(Math.floor(i * ch.length / 30), Math.floor((i + 1) * ch.length / 30));
        var groups = [];
        part.forEach(function(x) {
          var g = groups[groups.length - 1];
          if (g && g[0] === x[0]) g[2] = x[1];
          else groups.push([x[0], x[1], x[1]]);
        });
        var label = groups.map(function(g) { return g[0] + ' ' + g[1] + (g[2] !== g[1] ? '–' + g[2] : ''); }).join(' · ');
        out.push([label, 'Psalm ' + ((i * 5) + 1) + ' (Reflection)']);
      }
      return out;
    }
  },
  {
    id: 'monthly_acts_epistles',
    tier: 'Monthly',
    title: 'Early Church & Encouragement (30 Days)',
    days: 30,
    blurb: 'Pair the Book of Acts with Romans, Ephesians, Philippians, and Colossians.',
    generate: function() {
      var epistles = [
        'Romans 1', 'Romans 3', 'Romans 5', 'Romans 6', 'Romans 8', 'Romans 12', 'Romans 15',
        'Ephesians 1', 'Ephesians 2', 'Ephesians 3', 'Ephesians 4', 'Ephesians 5', 'Ephesians 6',
        'Philippians 1', 'Philippians 2', 'Philippians 3', 'Philippians 4',
        'Colossians 1', 'Colossians 2', 'Colossians 3', 'Colossians 4',
        '1 Thessalonians 4', '1 Thessalonians 5', '2 Timothy 1', '2 Timothy 3',
        'Hebrews 4', 'Hebrews 11', 'James 1', '1 Peter 5', '1 John 4'
      ];
      var out = [];
      for (var i = 0; i < 30; i++) {
        var actsCh = i < 28 ? ('Acts ' + (i + 1)) : (i === 28 ? 'Acts 27–28 (Review)' : 'Revelation 21');
        out.push([actsCh, epistles[i]]);
      }
      return out;
    }
  },
  {
    id: 'monthly_foundations',
    tier: 'Monthly',
    title: 'Foundations & Promises (30 Days)',
    days: 30,
    blurb: 'Journey through Genesis (Creation, Abraham & Joseph) with daily Psalms.',
    generate: function() {
      var out = [];
      for (var i = 0; i < 30; i++) {
        var startCh = Math.floor(i * 50 / 30) + 1;
        var endCh = Math.floor((i + 1) * 50 / 30);
        var genRef = endCh > startCh ? ('Genesis ' + startCh + '–' + endCh) : ('Genesis ' + startCh);
        out.push([genRef, 'Psalm ' + (i + 1)]);
      }
      return out;
    }
  },
   {
    id: 'monthly_isaiah_john',
    tier: 'Monthly',
    title: 'Prophecy & Fulfillment (30 Days)',
    days: 30,
    blurb: 'Key chapters of Isaiah paired alongside the Gospel of John.',
    generate: function() {
      var isaiahChs = [
        1, 2, 6, 7, 9, 11, 12, 25, 26, 28,
        30, 32, 35, 40, 41, 42, 43, 44, 45, 49,
        50, 52, 53, 54, 55, 58, 60, 61, 65, 66
      ];
      var out = [];
      for (var i = 0; i < 30; i++) {
        var johnCh = i < 21 ? ('John ' + (i + 1)) : ('1 John ' + ((i - 21) % 5 + 1));
        out.push(['Isaiah ' + isaiahChs[i], johnCh]);
      }
      return out;
    }
  }

];

function getActivePlanMeta_() {
  return (S.settings.tlc_active_plan_meta && S.settings.tlc_active_plan_meta.data) || {
    id: 'group_live',
    title: 'Academy T.L.C. Group Plan',
    startDate: ''
  };
}

function buildDatedPlanRows_(pairs, startDateStr) {
  var base = startDateStr || today();
  var rows = [['Date', 'Reading Plan 1', 'Reading Plan 2']];
  pairs.forEach(function(pair, idx) {
    rows.push([addDays(base, idx), pair[0] || 'Rest Day', pair[1] || '']);
  });
  return rows;
}

function applySavedUserReadingPlan_() {
  var meta = getActivePlanMeta_();
  if (!meta || meta.id === 'group_live') return false;
  if (meta.rows && meta.rows.length > 1) {
    window._rawAdminPlan = meta.rows;
    return true;
  }
  var found = TLC_PLAN_LIBRARY.filter(function(p) { return p.id === meta.id; })[0];
  if (found && found.generate) {
    var built = buildDatedPlanRows_(found.generate(), meta.startDate || today());
    window._rawAdminPlan = built;
    return true;
  }
  return false;
}

function openReadingPlanPickerModal() {
  var cur = getActivePlanMeta_();
  var body = '<p class="mu sm" style="margin-top:0;">Choose a reading plan and start date. Every day populates automatically and links straight into your Bible Reader.</p>';
  body += '<div class="f" style="margin-bottom:14px;"><span>Start Date</span><input type="date" id="rp_start_date" value="' + esc(cur.startDate || today()) + '"></div>';
  body += '<div class="stack" style="gap:10px; max-height:54vh; overflow-y:auto;">';

  TLC_PLAN_LIBRARY.forEach(function(p) {
    var isOn = (cur.id === p.id);
    var cardBorder = isOn ? 'border:2px solid var(--rose); background:var(--blush);' : 'border:1px solid var(--line); background:var(--card);';
    body += '<div style="padding:14px; border-radius:14px; ' + cardBorder + '">';
    body += '  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">';
    body += '    <b style="color:var(--rose-d); font-size:15.5px;">' + esc(p.title) + '</b>';
    body += '    <span class="tag ' + (p.isGroup ? 'gold' : 'sage') + '">' + esc(p.tier) + '</span>';
    body += '  </div>';
    body += '  <p class="mu sm" style="margin:0 0 10px;">' + esc(p.blurb) + '</p>';
    body += '  <button type="button" class="btn sm ' + (isOn ? 'sage' : 'pri') + '" onclick="activateLibraryPlan(\'' + p.id + '\')">' + (isOn ? '✓ Active Plan (Restart)' : 'Select This Plan') + '</button>';
    body += '</div>';
  });

  body += '</div>';
  openModal('Choose a Reading Plan', body, '<button type="button" class="btn" onclick="closeModal()">Close</button>');
}

function activateLibraryPlan(planId) {
  var startVal = val('rp_start_date') || today();
  if (planId === 'group_live') {
    put('settings', { id: 'tlc_active_plan_meta', data: { id: 'group_live', title: 'Academy T.L.C. Group Plan', startDate: '' } }, true);
    closeModal();
    toast('Switched back to Academy T.L.C. Group Plan!');
    loadDirectAdminPlan();
    return;
  }

  var found = TLC_PLAN_LIBRARY.filter(function(p) { return p.id === planId; })[0];
  if (!found || !found.generate) return;

  var rows = buildDatedPlanRows_(found.generate(), startVal);
  window._rawAdminPlan = rows;
  put('settings', {
    id: 'tlc_active_plan_meta',
    data: { id: found.id, title: found.title, startDate: startVal, rows: rows }
  }, true);

  closeModal();
  render();
  toast('Loaded "' + found.title + '" starting ' + fmtD(startVal) + '!');
}
