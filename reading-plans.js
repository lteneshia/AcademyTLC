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

  /* -------------------- 7-DAY WEEKLY PLANS -------------------- */
  {
    id: 'weekly_peace',
    tier: 'Weekly',
    title: 'Peace & Anxiety Relief (7 Days)',
    days: 7,
    blurb: 'Quiet an anxious heart with God\'s promises of stillness, refuge, and unshakeable peace.',
    generate: function() {
      return [
        ['Philippians 4:4–9', 'Psalm 23'],
        ['Isaiah 26:1–4', 'Psalm 46'],
        ['Matthew 6:25–34', 'Psalm 91'],
        ['John 14:25–31', 'Psalm 121'],
        ['1 Peter 5:6–11', 'Psalm 55:16–23'],
        ['Isaiah 41:8–13', 'Psalm 27'],
        ['Lamentations 3:21–26', 'Psalm 131']
      ];
    }
  },
  {
    id: 'weekly_strength',
    tier: 'Weekly',
    title: 'Strength & Courage in Trials (7 Days)',
    days: 7,
    blurb: 'Stand firm when life feels heavy—remembering the Lord fights for you.',
    generate: function() {
      return [
        ['Joshua 1:1–9', 'Psalm 18:1–6'],
        ['Isaiah 40:27–31', 'Psalm 28'],
        ['Ephesians 6:10–18', 'Psalm 144:1–2'],
        ['2 Corinthians 12:7–10', 'Psalm 73:21–28'],
        ['Deuteronomy 31:1–8', 'Psalm 31:19–24'],
        ['Romans 8:31–39', 'Psalm 62'],
        ['Exodus 14:10–18', 'Psalm 118:1–14']
      ];
    }
  },
  {
    id: 'weekly_wisdom',
    tier: 'Weekly',
    title: 'Walking in Wisdom (7 Days)',
    days: 7,
    blurb: 'Seek godly discernment for everyday decisions through Proverbs, James, and Psalms.',
    generate: function() {
      return [
        ['Proverbs 1:1–7', 'James 1:1–8'],
        ['Proverbs 2:1–11', 'Psalm 119:97–105'],
        ['Proverbs 3:1–12', 'James 3:13–18'],
        ['Proverbs 4:20–27', 'Psalm 1'],
        ['Proverbs 8:1–11', 'Colossians 1:9–14'],
        ['Proverbs 15:1–15', 'Psalm 19'],
        ['Proverbs 16:1–9', 'Psalm 37:1–7']
      ];
    }
  },
  {
    id: 'weekly_jesus',
    tier: 'Weekly',
    title: 'The Life & Heart of Jesus (7 Days)',
    days: 7,
    blurb: 'A 7-day journey through Christ\'s birth, teachings, compassion, cross, and resurrection.',
    generate: function() {
      return [
        ['John 1:1–18', 'Luke 2:1–20'],
        ['Matthew 5:1–16', 'Psalm 15'],
        ['Matthew 6:5–15', 'Luke 11:1–13'],
        ['Mark 4:35–41', 'John 11:17–27'],
        ['Luke 15:11–32', 'Psalm 103:1–14'],
        ['John 19:16–30', 'Isaiah 53'],
        ['John 20:1–18', '1 Corinthians 15:50–58']
      ];
    }
  },
  {
    id: 'weekly_prayer',
    tier: 'Weekly',
    title: 'Prayer & Deepening Intimacy (7 Days)',
    days: 7,
    blurb: 'Draw closer to the Father\'s heart through prayers of surrender, praise, and intercession.',
    generate: function() {
      return [
        ['Matthew 6:5–15', 'Psalm 5'],
        ['1 Samuel 1:9–20', '1 Samuel 2:1–10'],
        ['Daniel 6:10–23', 'Psalm 86'],
        ['John 17:1–11', 'Psalm 63'],
        ['Ephesians 3:14–21', 'Psalm 145:13–21'],
        ['Hebrews 4:14–16', 'Psalm 34:1–10'],
        ['James 5:13–18', '1 John 5:13–15']
      ];
    }
  },
  {
    id: 'weekly_renewal',
    tier: 'Weekly',
    title: 'Fresh Start & Renewal (7 Days)',
    days: 7,
    blurb: 'Step into a new week with grace, forgiveness, and renewed spiritual focus.',
    generate: function() {
      return [
        ['2 Corinthians 5:14–21', 'Psalm 51:1–12'],
        ['Romans 12:1–8', 'Psalm 139:1–14'],
        ['Isaiah 43:15–21', 'Psalm 40:1–5'],
        ['Galatians 5:16–26', 'Psalm 119:9–16'],
        ['Philippians 3:12–16', 'Psalm 90:12–17'],
        ['Ephesians 2:1–10', 'Psalm 32'],
        ['Jeremiah 29:11–14', 'Psalm 16']
      ];
    }
  },

  /* -------------------- 30-DAY MONTHLY PLANS -------------------- */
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
  },
     /* -------------------- 365-DAY BIBLE-IN-A-YEAR PLANS -------------------- */
  {
    id: 'yearly_classic',
    tier: 'Yearly',
    title: 'Bible in a Year: Cover-to-Cover (365 Days)',
    days: 365,
    blurb: 'Read straight through from Genesis to Revelation in one year (~3–4 chapters daily).',
    generate: function() {
      return sliceChaptersToDays_(chaptersBetween('Genesis', 'Revelation'), 365).map(function(label) {
        return [label, ''];
      });
    }
  },
  {
    id: 'yearly_ot_nt',
    tier: 'Yearly',
    title: 'Bible in a Year: Old + New Testament (365 Days)',
    days: 365,
    blurb: 'Read from both the Old Testament (Reading 1) and New Testament (Reading 2) every day.',
    generate: function() {
      var ot = sliceChaptersToDays_(chaptersBetween('Genesis', 'Malachi'), 365);
      var nt = sliceChaptersToDays_(chaptersBetween('Matthew', 'Revelation'), 365);
      var out = [];
      for (var i = 0; i < 365; i++) out.push([ot[i], nt[i]]);
      return out;
    }
  },
  {
    id: 'yearly_wisdom_gospels',
    tier: 'Yearly',
    title: 'Bible in a Year: Torah/History + Wisdom/NT (365 Days)',
    days: 365,
    blurb: 'Balance Genesis–Esther (Reading 1) with Job–Revelation (Reading 2) all year long.',
    generate: function() {
      var part1 = sliceChaptersToDays_(chaptersBetween('Genesis', 'Esther'), 365);
      var part2 = sliceChaptersToDays_(chaptersBetween('Job', 'Revelation'), 365);
      var out = [];
      for (var i = 0; i < 365; i++) out.push([part1[i], part2[i]]);
      return out;
    }
  },
  {
    id: 'yearly_psalms_whole',
    tier: 'Yearly',
    title: 'Bible in a Year + Daily Psalms & Proverbs (365 Days)',
    days: 365,
    blurb: 'Complete the entire Bible while praying through Psalms & Proverbs twice.',
    generate: function() {
      var mainCh = chaptersBetween('Genesis', 'Job')
        .concat(chaptersBetween('Ecclesiastes', 'Malachi'))
        .concat(chaptersBetween('Matthew', 'Revelation'));
      var wisdomCh = chaptersBetween('Psalms', 'Proverbs').concat(chaptersBetween('Psalms', 'Proverbs'));
      var r1 = sliceChaptersToDays_(mainCh, 365);
      var r2 = sliceChaptersToDays_(wisdomCh, 365);
      var out = [];
      for (var i = 0; i < 365; i++) out.push([r1[i], r2[i]]);
      return out;
    }
  }

];

function sliceChaptersToDays_(chList, totalDays) {
  var out = [];
  for (var i = 0; i < totalDays; i++) {
    var part = chList.slice(Math.floor(i * chList.length / totalDays), Math.floor((i + 1) * chList.length / totalDays));
    var groups = [];
    part.forEach(function(x) {
      var g = groups[groups.length - 1];
      if (g && g[0] === x[0]) g[2] = x[1];
      else groups.push([x[0], x[1], x[1]]);
    });
    out.push(groups.map(function(g) {
      return g[0] + ' ' + g[1] + (g[2] !== g[1] ? '–' + g[2] : '');
    }).join(' · '));
  }
  return out;
}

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

var _rpFilterTier = 'All';

function openReadingPlanPickerModal(filterTier) {
  if (filterTier) _rpFilterTier = filterTier;
  var cur = getActivePlanMeta_();
  var preservedStart = ($('rp_start_date') && $('rp_start_date').value) || cur.startDate || today();

    var tiers = ['All', 'Group', 'Weekly', 'Monthly', 'Yearly'];

  var body = '<p class="mu sm" style="margin-top:0;">Choose a reading plan and start date. Every day populates automatically and links straight into your Bible Reader.</p>';
  body += '<div class="f" style="margin-bottom:12px;"><span>Start Date</span><input type="date" id="rp_start_date" value="' + esc(preservedStart) + '"></div>';

  body += '<div class="chips" style="margin-bottom:12px;">' + tiers.map(function(t) {
    return '<button type="button" class="chip' + (_rpFilterTier === t ? ' on' : '') + '" onclick="openReadingPlanPickerModal(\'' + t + '\')">' + esc(t) + '</button>';
  }).join('') + '</div>';

  var filtered = TLC_PLAN_LIBRARY.filter(function(p) {
    return _rpFilterTier === 'All' || p.tier === _rpFilterTier;
  });

  body += '<div class="stack" style="gap:10px; max-height:50vh; overflow-y:auto;">';
  filtered.forEach(function(p) {
    var isOn = (cur.id === p.id);
    var cardBorder = isOn ? 'border:2px solid var(--rose); background:var(--blush);' : 'border:1px solid var(--line); background:var(--card);';
    var badgeCls = p.isGroup ? 'gold' : (p.tier === 'Weekly' ? '' : 'sage');
    body += '<div style="padding:14px; border-radius:14px; ' + cardBorder + '">';
    body += '  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">';
    body += '    <b style="color:var(--rose-d); font-size:15.5px;">' + esc(p.title) + '</b>';
    body += '    <span class="tag ' + badgeCls + '">' + esc(p.tier) + '</span>';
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
