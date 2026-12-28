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

function getActivePlansList_() {
  var saved = (S.settings.tlc_active_plans_list && S.settings.tlc_active_plans_list.data) || null;
  if (saved && Array.isArray(saved) && saved.length) return saved;
  var legacy = (S.settings.tlc_active_plan_meta && S.settings.tlc_active_plan_meta.data) || {
    id: 'group_live',
    title: 'Academy T.L.C. Group Plan',
    startDate: ''
  };
  return [legacy];
}

function getActivePlanMeta_() {
  var list = getActivePlansList_();
  var targetId = UI.activePlanTabId || (list[0] && list[0].id) || 'group_live';
  return list.filter(function(p) { return p.id === targetId; })[0] || list[0];
}

function buildDatedPlanRows_(pairs, startDateStr) {
  var base = startDateStr || today();
  var rows = [['Date', 'Reading Plan 1', 'Reading Plan 2']];
  pairs.forEach(function(pair, idx) {
    rows.push([addDays(base, idx), pair[0] || 'Rest Day', pair[1] || '']);
  });
  return rows;
}

function getPlanRowsByMeta_(meta) {
  if (!meta || meta.id === 'group_live') return window._liveGroupPlanRows || window._rawAdminPlan || [];
  if (meta.rows && meta.rows.length > 1) return meta.rows;
  var found = getAllAvailablePlans_().filter(function(p) { return p.id === meta.id; })[0];
  if (found) {
    var pairs = found.staticPairs ? found.staticPairs : (found.generate ? found.generate() : []);
    meta.rows = buildDatedPlanRows_(pairs, meta.startDate || today());
    return meta.rows;
  }
  return [];
}

function syncActivePlanToGlobal_() {
  var meta = getActivePlanMeta_();
  S.adminPlanProgressById = S.adminPlanProgressById || {};
  S.adminPlanDone = S.adminPlanProgressById[meta.id] || {};
  window._rawAdminPlan = getPlanRowsByMeta_(meta);
}

function applySavedUserReadingPlan_() {
  syncActivePlanToGlobal_();
  return true;
}

function switchActivePlanSubTab(planId) {
  UI.activePlanTabId = planId;
  UI.planMonth = '';
  syncActivePlanToGlobal_();
  render();
}

function removeActivePlanFromList(planId) {
  var list = getActivePlansList_();
  if (list.length <= 1) {
    toast('You must keep at least one active reading plan.');
    return;
  }
  confirmBox('Remove this plan from your active tabs? (Your progress stays saved if you rejoin later.)', 'Remove Tab', function() {
    var next = list.filter(function(p) { return p.id !== planId; });
    put('settings', { id: 'tlc_active_plans_list', data: next }, true);
    UI.activePlanTabId = next[0].id;
    UI.planMonth = '';
    syncActivePlanToGlobal_();
    render();
    toast('Plan removed from active tabs.');
  });
}

var _rpFilterTier = 'All';
window._communityPlans = window._communityPlans || [];

function fetchCommunityPlans_() {
  return sbFetch_('/rest/v1/community_reading_plans?select=id,title,author,blurb,days_count,schedule&status=eq.approved&order=created_at.desc')
    .then(function(rows) {
      window._communityPlans = (rows || []).map(function(r) {
        return {
          id: 'comm_' + r.id,
          tier: 'Community',
          title: r.title,
          days: r.days_count || (r.schedule ? r.schedule.length : 7),
          blurb: (r.blurb ? r.blurb + ' ' : '') + '— Created by ' + (r.author || 'Anonymous'),
          staticPairs: r.schedule || []
        };
      });
    })
    .catch(function() {});
}

function getAllAvailablePlans_() {
  var customSaved = (S.settings.tlc_custom_plans && S.settings.tlc_custom_plans.data) || [];
  var myPlans = customSaved.map(function(cp) {
    return {
      id: cp.id,
      tier: 'My Plans',
      title: cp.title,
      days: cp.pairs.length,
      blurb: cp.blurb || (cp.pairs.length + '-day custom reading plan.'),
      staticPairs: cp.pairs,
      isCustom: true
    };
  });
  return TLC_PLAN_LIBRARY.concat(myPlans).concat(window._communityPlans || []);
}
function openReadingPlanPickerModal(filterTier) {
  if (filterTier) _rpFilterTier = filterTier;
  if (!window._communityPlansLoaded) {
    window._communityPlansLoaded = true;
    fetchCommunityPlans_().then(function() {
      if ($('rp_start_date')) openReadingPlanPickerModal(_rpFilterTier);
    });
  }

  var activeList = getActivePlansList_();
  var activeIds = activeList.map(function(x) { return x.id; });
  var cur = getActivePlanMeta_();
  var preservedStart = ($('rp_start_date') && $('rp_start_date').value) || cur.startDate || today();
  var tiers = ['All', 'Group', 'Weekly', 'Monthly', 'Yearly', 'My Plans', 'Community'];
  var isAdm = (typeof isPrayerAdminUnlocked_ === 'function') && isPrayerAdminUnlocked_();

  var body = '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:10px;">';
  body += '  <span class="mu sm" style="flex:1;">Start multiple plans at once—each gets its own tab &amp; progress bar.</span>';
  body += '  <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">';
  if (isAdm) body += '<span class="tag gold" style="font-weight:600;">🔓 Admin</span>';
  body += '    <button type="button" class="btn sm pri" onclick="openCustomPlanBuilderModal()">+ Create Custom Plan</button>';
  body += '  </div>';
  body += '</div>';

  body += '<div class="f" style="margin-bottom:12px;"><span>Start Date</span><input type="date" id="rp_start_date" value="' + esc(preservedStart) + '"></div>';
  body += '<div class="chips" style="margin-bottom:12px;">' + tiers.map(function(t) {
    return '<button type="button" class="chip' + (_rpFilterTier === t ? ' on' : '') + '" onclick="openReadingPlanPickerModal(\'' + t + '\')">' + esc(t) + '</button>';
  }).join('') + '</div>';

  var filtered = getAllAvailablePlans_().filter(function(p) {
    return _rpFilterTier === 'All' || p.tier === _rpFilterTier;
  });

  body += '<div class="stack" style="gap:10px; max-height:48vh; overflow-y:auto;">';
  if (!filtered.length) {
    body += '<div class="card" style="text-align:center; padding:20px;"><p class="mu sm" style="margin:0;">No plans in this category yet. Tap <b>+ Create Custom Plan</b> above to build one!</p></div>';
  }
  filtered.forEach(function(p) {
    var isJoined = activeIds.indexOf(p.id) >= 0;
    var isComm = String(p.id).indexOf('comm_') === 0;
    var cardBorder = isJoined ? 'border:2px solid var(--rose); background:var(--blush);' : 'border:1px solid var(--line); background:var(--card);';
    var badgeCls = p.isGroup ? 'gold' : (p.tier === 'Weekly' || p.tier === 'Community' ? '' : 'sage');
    body += '<div style="padding:14px; border-radius:14px; ' + cardBorder + '">';
    body += '  <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">';
    body += '    <b style="color:var(--rose-d); font-size:15.5px;">' + esc(p.title) + '</b>';
    body += '    <span class="tag ' + badgeCls + '">' + esc(p.tier) + '</span>';
    body += '  </div>';
    body += '  <p class="mu sm" style="margin:0 0 10px;">' + esc(p.blurb) + '</p>';
    body += '  <div style="display:flex; gap:8px; flex-wrap:wrap;">';
    body += '    <button type="button" class="btn sm ' + (isJoined ? 'sage' : 'pri') + '" onclick="activateLibraryPlan(\'' + esc(p.id) + '\')">' + (isJoined ? '✓ Open Plan Tab' : '+ Start This Plan') + '</button>';
    if (isJoined && p.id !== 'group_live') {
      body += '  <button type="button" class="btn sm ghost" onclick="resetCurrentPlanProgress(\'' + esc(p.id) + '\')">Reset Progress</button>';
    }
    if (p.isCustom) {
      body += '  <button type="button" class="btn sm" style="border-color:var(--gold); background:var(--gold2);" onclick="publishCustomPlanToCommunity(\'' + esc(p.id) + '\')">🌍 Share to Community</button>';
      body += '  <button type="button" class="btn sm ghost" style="color:var(--rose);" onclick="deleteCustomLocalPlan(\'' + esc(p.id) + '\')">Delete</button>';
    }
    if (isAdm && isComm) {
      body += '  <button type="button" class="btn sm ghost" style="color:var(--rose);" onclick="deletePublishedCommunityPlan(\'' + esc(p.id) + '\')">Delete Published</button>';
    }
    body += '  </div>';
    body += '</div>';
  });
  body += '</div>';

  openModal('Reading Plans Library', body, '<button type="button" class="btn" onclick="closeModal()">Close</button>');
}

function resetCurrentPlanProgress(planId) {
  confirmBox('Reset your checkmarks for this plan back to 0%?', 'Reset to 0%', function() {
    S.adminPlanProgressById = S.adminPlanProgressById || {};
    S.adminPlanProgressById[planId] = {};
    if (getActivePlanMeta_().id === planId) {
      S.adminPlanDone = {};
      put('settings', { id: 'admin_plan_progress_save', data: {} }, true);
    }
    put('settings', { id: 'admin_plan_progress_by_id', data: S.adminPlanProgressById }, true);
    render();
    toast('Plan progress reset to 0%!');
  });
}

function activateLibraryPlan(planId) {
  var startVal = val('rp_start_date') || today();
  var list = getActivePlansList_();
  var existingIdx = list.findIndex(function(p) { return p.id === planId; });

  if (planId === 'group_live') {
    if (existingIdx < 0) {
      list.unshift({ id: 'group_live', title: 'Academy T.L.C. Group Plan', startDate: '' });
      put('settings', { id: 'tlc_active_plans_list', data: list }, true);
    }
    UI.activePlanTabId = 'group_live';
    UI.planMonth = '';
    syncActivePlanToGlobal_();
    closeModal();
    render();
    toast('Opened Academy T.L.C. Group Plan!');
    return;
  }

  var found = getAllAvailablePlans_().filter(function(p) { return p.id === planId; })[0];
  if (!found) return;

  var pairs = found.staticPairs ? found.staticPairs : (found.generate ? found.generate() : []);
  var rows = buildDatedPlanRows_(pairs, startVal);
  var newEntry = { id: found.id, title: found.title, startDate: startVal, rows: rows };

  if (existingIdx >= 0) {
    list[existingIdx] = newEntry;
  } else {
    list.push(newEntry);
  }

  put('settings', { id: 'tlc_active_plans_list', data: list }, true);
  UI.activePlanTabId = found.id;
  UI.planMonth = '';
  syncActivePlanToGlobal_();
  closeModal();
  render();
  toast('Started "' + found.title + '"!');
}

var _customDraftDays = [['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', '']];

function openCustomPlanBuilderModal(keepDraft) {
  if (!keepDraft) {
    _customDraftDays = [['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', ''], ['', '']];
  }
  var curTitle = ($('cp_title') && $('cp_title').value) || '';
  var curBlurb = ($('cp_blurb') && $('cp_blurb').value) || '';
  var curAuthor = ($('cp_author') && $('cp_author').value) || cfg().name || '';
  var curShare = $('cp_share_comm') ? $('cp_share_comm').checked : false;

  var body = '<div class="f"><span>Plan Title</span><input type="text" id="cp_title" value="' + esc(curTitle) + '" placeholder="e.g., 7 Days of Morning Psalms"></div>';
  body += '<div class="f"><span>Short Description (optional)</span><input type="text" id="cp_blurb" value="' + esc(curBlurb) + '" placeholder="What is this plan focused on?"></div>';
  body += '<div style="display:flex; justify-content:space-between; align-items:center; margin:10px 0 6px;">';
  body += '  <span class="ey" style="color:var(--sage);">Daily Passages (' + _customDraftDays.length + ' Days)</span>';
  body += '  <div style="display:flex; gap:6px;">';
  body += '    <button type="button" class="btn sm" onclick="adjustCustomPlanDays(1)">+1 Day</button>';
  body += '    <button type="button" class="btn sm" onclick="adjustCustomPlanDays(7)">+7 Days</button>';
  body += '  </div>';
  body += '</div>';

  body += '<div class="stack" style="gap:8px; max-height:36vh; overflow-y:auto; padding-right:2px; margin-bottom:12px;">';
  _customDraftDays.forEach(function(pair, idx) {
    body += '<div style="display:grid; grid-template-columns:56px 1fr 1fr; gap:6px; align-items:center; background:var(--paper2); padding:8px; border-radius:10px;">';
    body += '  <b style="font-size:12.5px; color:var(--rose-d);">Day ' + (idx + 1) + '</b>';
    body += '  <input type="text" id="cp_r1_' + idx + '" value="' + esc(pair[0]) + '" placeholder="Reading 1 (e.g. Psalm 23)" oninput="_customDraftDays[' + idx + '][0]=this.value">';
    body += '  <input type="text" id="cp_r2_' + idx + '" value="' + esc(pair[1]) + '" placeholder="Reading 2 (optional)" oninput="_customDraftDays[' + idx + '][1]=this.value">';
    body += '</div>';
  });
  body += '</div>';

  body += '<label style="display:flex; align-items:flex-start; gap:10px; background:var(--gold2); border:1px solid var(--gold); padding:10px 12px; border-radius:12px; cursor:pointer; font-size:13.5px; margin-bottom:8px;">';
  body += '  <input type="checkbox" id="cp_share_comm" ' + (curShare ? 'checked' : '') + ' style="width:auto; margin-top:3px;">';
  body += '  <span><b>Publish to Community Plans</b><br><span class="mu sm">Allow other Academy T.L.C. members to browse and follow this plan.</span></span>';
  body += '</label>';
  body += '<div class="f" style="margin-bottom:0;"><span>Creator Name (shown if published)</span><input type="text" id="cp_author" value="' + esc(curAuthor) + '" placeholder="Your first name or Anonymous"></div>';

  var foot = '<button type="button" class="btn" onclick="openReadingPlanPickerModal()">Back</button>' +
    '<button type="button" class="btn pri" onclick="saveCustomReadingPlan()">Save &amp; Start Plan</button>';

  openModal('Create Custom Reading Plan', body, foot, true);
}

function adjustCustomPlanDays(addCount) {
  if (_customDraftDays.length + addCount > 60) {
    toast('Custom plans can be up to 60 days.');
    return;
  }
  for (var i = 0; i < addCount; i++) _customDraftDays.push(['', '']);
  openCustomPlanBuilderModal(true);
}

function saveCustomReadingPlan() {
  var title = val('cp_title');
  if (!title) { toast('Please give your reading plan a title.'); return; }

  var cleaned = _customDraftDays.map(function(pair) {
    return [String(pair[0] || '').trim(), String(pair[1] || '').trim()];
  }).filter(function(pair) { return pair[0] || pair[1]; });

  if (!cleaned.length) {
    toast('Add at least one Bible passage (e.g. John 3 or Psalm 23).');
    return;
  }

  var blurb = val('cp_blurb');
  var author = val('cp_author') || 'Anonymous';
  var shareToComm = !!($('cp_share_comm') && $('cp_share_comm').checked);
  var newId = 'custom_' + uid();

  var existing = (S.settings.tlc_custom_plans && S.settings.tlc_custom_plans.data) || [];
  existing.unshift({ id: newId, title: title, blurb: blurb, author: author, pairs: cleaned });
  put('settings', { id: 'tlc_custom_plans', data: existing }, true);

  if (shareToComm) {
    sbFetch_('/rest/v1/community_reading_plans', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify([{
        title: title,
        author: author,
        blurb: blurb,
        days_count: cleaned.length,
        schedule: cleaned
      }])
    }).then(function() {
      window._communityPlansLoaded = false;
      toast('Published "' + title + '" to Community Plans!');
    }).catch(function(err) {
      toast('Saved privately, but community share failed: ' + err.message);
    });
  }

  activateLibraryPlan(newId);
}

function publishCustomPlanToCommunity(planId) {
  var existing = (S.settings.tlc_custom_plans && S.settings.tlc_custom_plans.data) || [];
  var found = existing.filter(function(p) { return p.id === planId; })[0];
  if (!found) return;

  confirmBox('Share "' + found.title + '" with the Academy T.L.C. community so others can follow it?', 'Publish Plan', function() {
    sbFetch_('/rest/v1/community_reading_plans', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify([{
        title: found.title,
        author: found.author || cfg().name || 'Anonymous',
        blurb: found.blurb || '',
        days_count: found.pairs.length,
        schedule: found.pairs
      }])
    }).then(function() {
      window._communityPlansLoaded = false;
      toast('Published to Community Plans!');
      openReadingPlanPickerModal('Community');
    }).catch(function(err) {
      toast('Could not publish plan: ' + err.message);
    });
  });
}
function deleteCustomLocalPlan(planId) {
  confirmBox('Delete this custom plan from your device?', 'Delete Plan', function() {
    var existing = (S.settings.tlc_custom_plans && S.settings.tlc_custom_plans.data) || [];
    var next = existing.filter(function(p) { return p.id !== planId; });
    put('settings', { id: 'tlc_custom_plans', data: next }, true);
    if (getActivePlanMeta_().id === planId) {
      activateLibraryPlan('group_live');
    } else {
      openReadingPlanPickerModal(_rpFilterTier);
    }
    toast('Custom plan deleted.');
  });
}

function deletePublishedCommunityPlan(commId) {
  var rawUuid = String(commId).replace(/^comm_/, '');
  var pin = sessionStorage.getItem('tlc_admin_pin') || '';
  confirmBox('Permanently delete this published plan from the Community tab for all users?', 'Delete Published Plan', function() {
    sbFetch_('/rest/v1/rpc/admin_delete_community_plan', {
      method: 'POST',
      body: JSON.stringify({ p_id: rawUuid, p_pin: pin })
    }).then(function() {
      window._communityPlansLoaded = false;
      window._communityPlans = (window._communityPlans || []).filter(function(p) { return p.id !== commId; });
      if (getActivePlanMeta_().id === commId) {
        activateLibraryPlan('group_live');
      } else {
        openReadingPlanPickerModal(_rpFilterTier);
      }
      toast('Published plan deleted from Community!');
    }).catch(function(err) {
      toast('Could not delete plan: ' + err.message);
    });
  });
}
