/* =====================================================================
   Academy T.L.C. — 3D Fold-Open Bible Tip-Ins, Book Info & Strong's
   ===================================================================== */

var TLC_BOOK_INFO = {
  'Genesis': ['Moses', 'c. 1445–1405 BC', 'Records Creation, the Fall, the Flood, and God\'s covenant promises to Abraham, Isaac, Jacob, and Joseph.'],
  'Exodus': ['Moses', 'c. 1445–1405 BC', 'Reveals God\'s deliverance of Israel from Egypt, the Passover lamb, the Law at Sinai, and the Tabernacle.'],
  'Leviticus': ['Moses', 'c. 1445–1405 BC', 'Calls God\'s redeemed people to holiness through sacrificial atonement, priesthood, and worship.'],
  'Numbers': ['Moses', 'c. 1405 BC', 'Chronicles Israel\'s wilderness journey, testing of faith, and God\'s faithfulness despite rebellion.'],
  'Deuteronomy': ['Moses', 'c. 1405 BC', 'Moses\' final sermons urging a new generation to love and obey the Lord before entering Canaan.'],
  'Joshua': ['Joshua', 'c. 1390–1370 BC', 'Shows God\'s faithfulness in fulfilling His land promise as Israel conquers and settles Canaan.'],
  'Judges': ['Samuel (trad.)', 'c. 1050–1000 BC', 'Illustrates the cycle of sin, oppression, repentance, and deliverance when everyone does what is right in their own eyes.'],
  'Ruth': ['Samuel (trad.)', 'c. 1010 BC', 'A story of loyal love and kinsman-redemption during the Judges, pointing to King David and Christ.'],
  '1 Samuel': ['Samuel, Nathan & Gad', 'c. 930 BC', 'Traces Israel\'s transition from judges to kingship through Samuel, King Saul, and young David.'],
  '2 Samuel': ['Nathan & Gad', 'c. 930 BC', 'Follows King David\'s reign, God\'s eternal covenant with David\'s house, and lessons of grace after failure.'],
  '1 Kings': ['Jeremiah (trad.)', 'c. 560–540 BC', 'Covers Solomon\'s Temple, the division of Israel into two kingdoms, and Elijah\'s prophetic ministry.'],
  '2 Kings': ['Jeremiah (trad.)', 'c. 560–540 BC', 'Records Elisha\'s miracles and the decline leading to the Assyrian and Babylonian exiles.'],
  '1 Chronicles': ['Ezra (trad.)', 'c. 450–425 BC', 'Reminds returning exiles of their spiritual heritage and God\'s covenant faithfulness through David.'],
  '2 Chronicles': ['Ezra (trad.)', 'c. 450–425 BC', 'Highlights Judah\'s kings, Temple worship, revival under faithful rulers, and hope of restoration.'],
  'Ezra': ['Ezra', 'c. 440 BC', 'Documents the return from Babylon, rebuilding of the Temple, and spiritual renewal through God\'s Word.'],
  'Nehemiah': ['Nehemiah', 'c. 430 BC', 'Shows prayerful leadership as Nehemiah rebuilds Jerusalem\'s walls and restores covenant faithfulness.'],
  'Esther': ['Mordecai (trad.)', 'c. 460 BC', 'Demonstrates God\'s unseen providence protecting His people through Queen Esther\'s courage.'],
  'Job': ['Job / Moses (trad.)', 'c. 2000–1500 BC', 'Explores human suffering, God\'s sovereign wisdom, and steadfast trust even without all the answers.'],
  'Psalms': ['David, Asaph, Sons of Korah & others', 'c. 1440–500 BC', 'Israel\'s inspired prayer and worship book expressing lament, thanksgiving, trust, and Messianic hope.'],
  'Proverbs': ['Solomon, Agur & Lemuel', 'c. 950–700 BC', 'Offers practical wisdom for daily living rooted in the fear of the Lord.'],
  'Ecclesiastes': ['Solomon', 'c. 935 BC', 'Examines life "under the sun" and concludes that lasting meaning is found only in fearing God.'],
  'Song of Solomon': ['Solomon', 'c. 960 BC', 'Celebrates covenant love in marriage and reflects Christ\'s devoted love for His Bride.'],
  'Isaiah': ['Isaiah', 'c. 700–680 BC', 'Warns of judgment against pride while proclaiming vivid prophecies of the Suffering Servant and coming King.'],
  'Jeremiah': ['Jeremiah', 'c. 585–570 BC', 'Calls Judah to repentance before Jerusalem\'s fall and promises a New Covenant written on the heart.'],
  'Lamentations': ['Jeremiah', 'c. 586 BC', 'Poetic laments over Jerusalem\'s destruction anchored by hope in God\'s unfailing mercies.'],
  'Ezekiel': ['Ezekiel', 'c. 571 BC', 'Visions of God\'s glory departing and returning, dry bones coming to life, and future restoration.'],
  'Daniel': ['Daniel', 'c. 535 BC', 'Demonstrates God\'s sovereignty over earthly empires and faithfulness to believers standing firm in exile.'],
  'Hosea': ['Hosea', 'c. 715 BC', 'Pictures God\'s relentless, redeeming covenant love toward an unfaithful people.'],
  'Joel': ['Joel', 'c. 835 BC', 'Calls for heartfelt repentance during a locust plague and promises the outpouring of God\'s Spirit.'],
  'Amos': ['Amos', 'c. 760 BC', 'Confronts social injustice and empty religion, calling for righteousness to roll down like waters.'],
  'Obadiah': ['Obadiah', 'c. 585 BC', 'Pronounces judgment on Edom\'s pride and affirms that the kingdom belongs to the Lord.'],
  'Jonah': ['Jonah', 'c. 760 BC', 'Reveals God\'s compassion for all nations through a reluctant prophet and repentant Nineveh.'],
  'Micah': ['Micah', 'c. 700 BC', 'Calls people to do justly, love mercy, and walk humbly with God; foretells Messiah\'s birth in Bethlehem.'],
  'Nahum': ['Nahum', 'c. 650 BC', 'Declares God\'s justice against Nineveh\'s cruelty and comfort for those who trust Him.'],
  'Habakkuk': ['Habakkuk', 'c. 607 BC', 'A prophet\'s honest dialogue with God ending in joyful faith: "The just shall live by his faith."'],
  'Zephaniah': ['Zephaniah', 'c. 630 BC', 'Warns of the Day of the Lord and rejoices that God sings over His redeemed people with joy.'],
  'Haggai': ['Haggai', '520 BC', 'Urges returning exiles to put God\'s house first and promises future glory for the Temple.'],
  'Zechariah': ['Zechariah', 'c. 520–480 BC', 'Encourages rebuilding through visions of the coming humble King, pierced Savior, and victorious Lord.'],
  'Malachi': ['Malachi', 'c. 430 BC', 'Calls Israel to wholehearted worship and faithfulness while awaiting the Messenger of the Covenant.'],
  'Matthew': ['Matthew (Levi)', 'c. AD 55–65', 'Presents Jesus as the promised Messiah and King of Israel who fulfills Old Testament prophecy.'],
  'Mark': ['John Mark', 'c. AD 55–60', 'Fast-paced portrait of Jesus as the Servant-Son of God who came to give His life as a ransom.'],
  'Luke': ['Luke', 'c. AD 60–62', 'Carefully investigated account highlighting Jesus\' compassion for outcasts, women, and all nations.'],
  'John': ['John the Apostle', 'c. AD 85–90', 'Reveals Jesus as the eternal Word and Son of God so readers may believe and have eternal life.'],
  'Acts': ['Luke', 'c. AD 62–64', 'Chronicles the birth of the Church at Pentecost and the spread of the Gospel by the Holy Spirit.'],
  'Romans': ['Paul', 'c. AD 57', 'Explains the Gospel of justification by grace through faith and new life in the Spirit.'],
  '1 Corinthians': ['Paul', 'c. AD 55', 'Addresses church unity, holiness, spiritual gifts, and the supremacy of love and the Resurrection.'],
  '2 Corinthians': ['Paul', 'c. AD 56', 'Reveals God\'s comfort in affliction and strength made perfect in human weakness.'],
  'Galatians': ['Paul', 'c. AD 49', 'Defends freedom in Christ by grace alone rather than works of the law, and walking in the Spirit.'],
  'Ephesians': ['Paul', 'c. AD 60–62', 'Celebrates believers\' identity in Christ, unity in the Church, and putting on the full Armor of God.'],
  'Philippians': ['Paul', 'c. AD 61', 'A letter of joy from prison urging humility like Christ and peace that surpasses understanding.'],
  'Colossians': ['Paul', 'c. AD 60–62', 'Proclaims the supreme sufficiency of Christ over all creation and spiritual powers.'],
  '1 Thessalonians': ['Paul', 'c. AD 51', 'Encourages young believers in holiness, mutual love, and hope in Christ\'s return.'],
  '2 Thessalonians': ['Paul', 'c. AD 51–52', 'Clarifies Christ\'s second coming and urges steadfast endurance and faithful daily work.'],
  '1 Timothy': ['Paul', 'c. AD 62–64', 'Guides Timothy in pastoral leadership, sound doctrine, prayer, and godly conduct in the church.'],
  '2 Timothy': ['Paul', 'c. AD 66–67', 'Paul\'s final letter charging Timothy to guard the Gospel, endure hardship, and preach the Word.'],
  'Titus': ['Paul', 'c. AD 63–65', 'Instructs Titus on healthy church leadership and adorning the Gospel with good works.'],
  'Philemon': ['Paul', 'c. AD 60–62', 'Appeals for reconciliation and brotherly grace between Philemon and Onesimus in Christ.'],
  'Hebrews': ['Unknown (Paul/Apollos/Barnabas)', 'c. AD 64–68', 'Shows Jesus as our superior High Priest and better Covenant, urging believers to hold fast in faith.'],
  'James': ['James (brother of Jesus)', 'c. AD 45–49', 'Calls believers to living faith demonstrated through wisdom, speech, prayer, and active love.'],
  '1 Peter': ['Peter', 'c. AD 62–64', 'Strengthens suffering believers with living hope, holy identity, and grace under trial.'],
  '2 Peter': ['Peter', 'c. AD 65–68', 'Urges growth in grace and knowledge of Christ while warning against false teachers.'],
  '1 John': ['John the Apostle', 'c. AD 85–90', 'Assures believers of eternal life through fellowship with God, walking in light, and loving one another.'],
  '2 John': ['John the Apostle', 'c. AD 85–90', 'Encourages walking in truth and love while guarding against deceivers.'],
  '3 John': ['John the Apostle', 'c. AD 85–90', 'Commends Gaius for faithful hospitality to traveling gospel workers.'],
  'Jude': ['Jude (brother of Jesus)', 'c. AD 65–70', 'Urges believers to contend earnestly for the faith and keep themselves in God\'s love.'],
  'Revelation': ['John the Apostle', 'c. AD 95', 'Unveils the risen Christ\'s victory over evil, the Lamb on the throne, and the New Heaven and New Earth.']
};

var TLC_STRONGS_LEXICON = [
  { num: 'G26', lang: 'Greek', word: 'ἀγάπη', translit: 'agapē', pron: 'ag-ah\'-pay', def: 'Unconditional, self-sacrificial covenant love; the divine love of God toward humanity (John 3:16; 1 Cor. 13).' },
  { num: 'G5485', lang: 'Greek', word: 'χάρις', translit: 'charis', pron: 'khar\'-ece', def: 'Unmerited divine favor, grace, kindness, and the spiritual empowerment God freely gives believers (Eph. 2:8).' },
  { num: 'G4102', lang: 'Greek', word: 'πίστις', translit: 'pistis', pron: 'pis\'-tis', def: 'Faith, steadfast trust, conviction, and reliance upon God and Christ\'s promises (Heb. 11:1).' },
  { num: 'G1515', lang: 'Greek', word: 'εἰρήνη', translit: 'eirēnē', pron: 'i-ray\'-nay', def: 'Peace, wholeness, harmony, and quiet rest of soul reconciled to God through Christ (John 14:27; Phil. 4:7).' },
  { num: 'G5479', lang: 'Greek', word: 'χαρά', translit: 'chara', pron: 'khar-ah\'', def: 'Deep spiritual joy, gladness, and delight rooted in God\'s presence regardless of circumstances (Gal. 5:22).' },
  { num: 'G1680', lang: 'Greek', word: 'ἐλπίς', translit: 'elpis', pron: 'el-pece\'', def: 'Confident, joyful expectation of God\'s promised future and salvation; anchor of the soul (Heb. 6:19).' },
  { num: 'G3056', lang: 'Greek', word: 'λόγος', translit: 'logos', pron: 'log\'-os', def: 'Word, divine expression, message, and the eternal Son of God incarnate (John 1:1, 14).' },
  { num: 'G4151', lang: 'Greek', word: 'πνεῦμα', translit: 'pneuma', pron: 'pnyoo\'-mah', def: 'Spirit, breath, wind; the Holy Spirit who indwells, teaches, and empowers believers (John 14:26).' },
  { num: 'G4991', lang: 'Greek', word: 'σωτηρία', translit: 'sōtēria', pron: 'so-tay-ree\'-ah', def: 'Salvation, rescue, deliverance, preservation, and eternal wholeness in Christ (Acts 4:12).' },
  { num: 'G3341', lang: 'Greek', word: 'μετάνοια', translit: 'metanoia', pron: 'met-an\'-oy-ah', def: 'Repentance; a transformative change of mind, heart, and direction turning toward God (Acts 3:19).' },
  { num: 'G1137', lang: 'Greek', word: 'ἀκρογωνιαῖος', translit: 'akrogōniaios', pron: 'ak-rog-o-nee-ah\'-yos', def: 'Chief cornerstone; the foundational stone aligning and holding the entire building together—Christ (Eph. 2:20).' },
  { num: 'H2617', lang: 'Hebrew', word: 'חֶסֶד', translit: 'checed (hesed)', pron: 'kheh\'-sed', def: 'Steadfast covenant love, lovingkindness, mercy, and unfailing faithfulness of God (Ps. 136; Lam. 3:22).' },
  { num: 'H7965', lang: 'Hebrew', word: 'שָׁלוֹם', translit: 'shalōm', pron: 'shaw-lome\'', def: 'Completeness, wholeness, soundness, welfare, peace, and flourishing in God\'s presence (Num. 6:26; Isa. 26:3).' },
  { num: 'H530', lang: 'Hebrew', word: 'אֱמוּנָה', translit: 'ʾĕmûnāh', pron: 'em-oo-naw\'', def: 'Firmness, steadfastness, faithfulness, and enduring trust (Lam. 3:23; Hab. 2:4).' },
  { num: 'H3068', lang: 'Hebrew', word: 'יְהוָה', translit: 'YHWH (Yahweh)', pron: 'yeh-ho-vaw\'', def: 'The covenant name of the self-existent, eternal LORD ("I AM WHO I AM", Ex. 3:14).' },
  { num: 'H7462', lang: 'Hebrew', word: 'רָעָה', translit: 'rāʿāh', pron: 'raw-aw\'', def: 'To shepherd, tend, feed, pasture, and care for a flock with tender devotion (Ps. 23:1).' },
  { num: 'H2451', lang: 'Hebrew', word: 'חָכְמָה', translit: 'chokmāh', pron: 'khok-maw\'', def: 'Skillful, godly wisdom for living righteously in reverence of the Lord (Prov. 1:7; 9:10).' },
  { num: 'H8416', lang: 'Hebrew', word: 'תְּהִלָּה', translit: 'tĕhillāh', pron: 'teh-hil-law\'', def: 'Song of praise, adoration, and thanksgiving celebrating God\'s mighty deeds (Ps. 22:3).' },
  { num: 'H3444', lang: 'Hebrew', word: 'יְשׁוּעָה', translit: 'yĕshûʿāh', pron: 'yesh-oo\'-aw', def: 'Salvation, deliverance, victory, and rescue—the Hebrew root of the name Jesus (Isa. 12:2).' },
  { num: 'H6960', lang: 'Hebrew', word: 'קָוָה', translit: 'qāvāh', pron: 'kaw-vaw\'', def: 'To wait eagerly with hopeful expectation, binding oneself to God for renewed strength (Isa. 40:31).' }
];
var TLC_TIPIN_TEMPLATES = [
  { id: 'taped-note', label: 'Washi-Taped Note', img: './assets/tipins/card-taped-note.png', iconSlot: 0 },
  { id: 'sticky-cream', label: 'Curled Sticky Note', img: './assets/tipins/card-sticky-cream.png', iconSlot: 1 },
  { id: 'sticky-botanical', label: 'Botanical Sticky Note', img: './assets/tipins/card-sticky-botanical.png', iconSlot: 1 },
  { id: 'envelope-open', label: 'Wax-Seal Envelope', img: './assets/tipins/card-envelope-open.png', iconSlot: 2 },
  { id: 'ribbon-bookmark', label: 'Gold Ribbon Bookmark', img: './assets/tipins/card-ribbon-bookmark.png', iconSlot: 3 }
];

function refreshTipInPinsNow_(scopeKey) {
  var isVision = String(scopeKey || '').indexOf('VISION|') === 0;
  var host = document.getElementById(isVision ? 'visionBoardCanvas' : 'bible_reader_card');
  if (!host) {
    if (typeof renderKeepScroll_ === 'function') renderKeepScroll_();
    else render();
    return;
  }

  // Remove existing floating pins in this container
  host.querySelectorAll('.tlc-tipin-pin').forEach(function (el) { el.remove(); });

  // Re-inject updated pins immediately without waiting for full page re-render
  if (typeof renderFloatingTipInPins_ === 'function') {
    var html = renderFloatingTipInPins_(scopeKey);
    if (html) host.insertAdjacentHTML('afterbegin', html);
  }
  if (typeof initFloatingTipInPins_ === 'function') {
    initFloatingTipInPins_(host);
  }

  // Also update the toolbar counter badge if present
  var toolbarSub = document.querySelector('.tlc-tipin-toolbar .mu.sm');
  if (toolbarSub && !isVision) {
    var cnt = getChapterTipIns_(null, null, scopeKey).length;
    toolbarSub.textContent = cnt ? ('Drag pins anywhere · Tap to unfold (' + cnt + ')') : 'Pin draggable vellum notes to verses';
  }
}


function getTipInBucketKey_(scopeKey) {
  if (scopeKey) return scopeKey;
  return (UI.bibleBook || 'Genesis') + '|' + String(UI.bibleChapter || '1');
}

function getChapterTipIns_(book, chap, customScope) {
  var all = (S.settings.bibleTipIns && S.settings.bibleTipIns.data) || {};
  var k = customScope || (book + '|' + chap);
  return all[k] || [];
}

function saveChapterTipIns_(book, chap, list, customScope) {
  var all = (S.settings.bibleTipIns && S.settings.bibleTipIns.data) || {};
  var k = customScope || (book + '|' + chap);
  all[k] = list;
  put('settings', { id: 'bibleTipIns', data: all }, true);
}

function getTipInTemplateMeta_(tplId) {
  for (var i = 0; i < TLC_TIPIN_TEMPLATES.length; i++) {
    if (TLC_TIPIN_TEMPLATES[i].id === tplId) return TLC_TIPIN_TEMPLATES[i];
  }
  return TLC_TIPIN_TEMPLATES[0];
}

/* Compact Top Bar for Book Overview, + Tip-In, and Strong's */
function renderBibleTipInsStrip_(book, chap) {
  var tipIns = getChapterTipIns_(book, chap);
  var h = '<div class="tlc-tipin-toolbar">';
  h += '  <div style="display:flex; gap:6px; flex-wrap:wrap;">';
  h += '    <button type="button" class="btn sm" style="border-color:var(--gold); background:#fffdf8; font-weight:600;" onclick="openBookOverviewVellumModal(\'' + esc(book) + '\')">📜 Book Info</button>';
  h += '    <button type="button" class="btn sm pri" onclick="openTipInEditorModal()">📌 + Tip-In</button>';
  h += '    <button type="button" class="btn sm" style="border-color:var(--rose); background:var(--blush); color:var(--rose-d); font-weight:600;" onclick="openStrongsModal()">🔍 Strong\'s</button>';
  h += '  </div>';
  h += '  <span class="mu sm" style="font-size:11.5px;">' + (tipIns.length ? ('Drag pins anywhere · Tap to unfold (' + tipIns.length + ')') : 'Pin draggable vellum notes to verses') + '</span>';
  h += '</div>';
  return h;
}

/* Renders Draggable Mini Stationery Pins Inside Either Bible Card or Vision Board */
function renderFloatingTipInPins_(scopeKey) {
  var list = getChapterTipIns_(null, null, scopeKey);
  if (!list.length) return '';

  return list.map(function (ti, idx) {
    var tpl = getTipInTemplateMeta_(ti.templateId || 'taped-note');
    var slot = (typeof ti.iconSlot === 'number') ? ti.iconSlot : tpl.iconSlot;
    var x = (typeof ti.xPct === 'number') ? ti.xPct : (78 - (idx % 3) * 14);
    var y = (typeof ti.yPct === 'number') ? ti.yPct : (12 + idx * 14);
    x = Math.max(2, Math.min(86, x));
    y = Math.max(2, Math.min(88, y));

    return '<div class="tlc-tipin-pin" data-scope="' + esc(scopeKey) + '" data-idx="' + idx + '" data-icon-slot="' + slot + '" ' +
      'style="left:' + x + '%; top:' + y + '%;" title="' + esc(ti.title || 'Bible Tip-In') + ' (Drag to move · Tap to open)">' +
      '<span class="tlc-tipin-pin-badge">' + esc(ti.title || 'Tip-In') + '</span>' +
      '</div>';
  }).join('');
}

/* Attaches Smooth Drag-and-Drop + Tap-to-Open Listeners to All Floating Pins */
function initFloatingTipInPins_(containerEl) {
  if (!containerEl) return;
  var pins = containerEl.querySelectorAll('.tlc-tipin-pin');
  if (!pins.length) return;

  getCleanDieCutUrl_('./assets/tipins/tipin-icons.png', function (cleanStripUrl) {
    pins.forEach(function (p) {
      p.style.backgroundImage = 'url("' + cleanStripUrl + '")';
    });
  });

  pins.forEach(function (pin) {

  pins.forEach(function (pin) {
    var startX = 0, startY = 0, origLeft = 0, origTop = 0, moved = false;

    pin.onpointerdown = function (e) {
      e.stopPropagation();
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      origLeft = parseFloat(pin.style.left) || 75;
      origTop = parseFloat(pin.style.top) || 15;
      pin.classList.add('dragging');
      pin.setPointerCapture(e.pointerId);
    };

    pin.onpointermove = function (e) {
      if (!pin.classList.contains('dragging')) return;
      var dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) moved = true;
      if (!moved) return;

      var rect = containerEl.getBoundingClientRect();
      var newX = origLeft + (dx / Math.max(1, rect.width)) * 100;
      var newY = origTop + (dy / Math.max(1, rect.height)) * 100;
      newX = Math.max(1, Math.min(86, newX));
      newY = Math.max(1, Math.min(88, newY));
      pin.style.left = newX.toFixed(1) + '%';
      pin.style.top = newY.toFixed(1) + '%';
    };

    pin.onpointerup = function (e) {
      if (!pin.classList.contains('dragging')) return;
      pin.classList.remove('dragging');
      var scope = pin.getAttribute('data-scope');
      var idx = parseInt(pin.getAttribute('data-idx'), 10);

      if (moved) {
        var list = getChapterTipIns_(null, null, scope);
        if (list[idx]) {
          list[idx].xPct = parseFloat(pin.style.left);
          list[idx].yPct = parseFloat(pin.style.top);
          saveChapterTipIns_(null, null, list, scope);
        }
      } else {
        openTipInVellumViewer_(scope, idx);
      }
    };
  });
}
window._cleanDieCutCache = window._cleanDieCutCache || {};

/* Flood-fills outer white pixels from the 4 corners so only the die-cut stationery shape remains */
function getCleanDieCutUrl_(src, cb) {
  if (window._cleanDieCutCache[src]) {
    cb(window._cleanDieCutCache[src]);
    return;
  }
  var img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = function () {
    try {
      var w = img.naturalWidth || img.width;
      var h = img.naturalHeight || img.height;
      var c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      var ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0);
      var imgData = ctx.getImageData(0, 0, w, h);
      var d = imgData.data;
      var visited = new Uint8Array(w * h);
      var stack = [0, w - 1, (h - 1) * w, h * w - 1];

      function isOuterWhite(idx) {
        var p = idx * 4;
        return d[p + 3] > 0 && d[p] >= 242 && d[p + 1] >= 242 && d[p + 2] >= 242;
      }

      while (stack.length) {
        var cur = stack.pop();
        if (cur < 0 || cur >= w * h || visited[cur]) continue;
        visited[cur] = 1;
        if (!isOuterWhite(cur)) continue;
        d[cur * 4 + 3] = 0; // Make outer white transparent while preserving inner cream paper!
        var x = cur % w;
        if (x > 0) stack.push(cur - 1);
        if (x < w - 1) stack.push(cur + 1);
        if (cur >= w) stack.push(cur - w);
        if (cur < (h - 1) * w) stack.push(cur + w);
      }

      ctx.putImageData(imgData, 0, 0);
      var cleanUrl = c.toDataURL('image/png');
      window._cleanDieCutCache[src] = cleanUrl;
      cb(cleanUrl);
    } catch (e) {
      cb(src);
    }
  };
  img.onerror = function () { cb(src); };
  img.src = src;
}

/* Tightened safe inner writing zones so text & buttons stay cleanly inside the gold frame */
function getDieCutSafeInset_(tplId) {
  var map = {
    'ribbon-bookmark': 'top:24%; bottom:22%; left:22%; right:22%;',
    'envelope-open': 'top:33%; bottom:29%; left:18%; right:18%;',
    'sticky-botanical': 'top:21%; bottom:24%; left:18%; right:18%;',
    'sticky-cream': 'top:20%; bottom:24%; left:18%; right:18%;',
    'taped-note': 'top:22%; bottom:18%; left:18%; right:18%;'
  };
  return map[tplId] || 'top:21%; bottom:20%; left:18%; right:18%;';
}

function openTipInVellumViewer_(scopeKey, idx) {
  var list = getChapterTipIns_(null, null, scopeKey);
  var ti = list[idx];
  if (!ti) return;
  var tpl = getTipInTemplateMeta_(ti.templateId || 'taped-note');
  var isBibleScope = scopeKey.indexOf('VISION|') !== 0;

  var existing = document.getElementById('tlc_active_vellum_overlay');
  if (existing) existing.remove();

  var overlay = document.createElement('div');
  overlay.id = 'tlc_active_vellum_overlay';
  overlay.className = 'tlc-vellum-backdrop';
  overlay.onclick = function (e) { if (e.target === overlay) overlay.remove(); };

  var shareBtns = isBibleScope
    ? '<button type="button" class="btn sm" style="padding:2px 7px; font-size:10px; border-color:var(--gold); background:var(--gold2);" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove();shareTipInToCommunity(' + idx + ',\'lounge\')">☕ Lounge</button>' +
      '<button type="button" class="btn sm" style="padding:2px 7px; font-size:10px;" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove();shareTipInToCommunity(' + idx + ',\'friend\')">💌 Friend</button>'
    : '';

  getCleanDieCutUrl_(tpl.img, function (cleanImg) {
    overlay.innerHTML =
      '<div class="tlc-diecut-wrap">' +
      '  <button type="button" class="tlc-diecut-close" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove()">✕</button>' +
      '  <img src="' + cleanImg + '" alt="" class="tlc-diecut-bg">' +
      '  <div class="tlc-diecut-inner" style="' + getDieCutSafeInset_(tpl.id) + '">' +
      '    <div class="tlc-diecut-scroll">' +
      '      <div class="ey" style="font-size:9px; letter-spacing:0.08em; color:#1b6b78;">' + esc(isBibleScope ? scopeKey.replace('|', ' ') : 'Vision Board') + '</div>' +
      '      <h3 style="font-family:var(--serif); font-size:17px; line-height:1.25; color:#8b3a2b; margin:2px 0 6px;">' + esc(ti.title || 'Bible Tip-In') + '</h3>' +
      (ti.strongsRef ? '<div style="font-size:11px; font-weight:700; color:#1b6b78; margin-bottom:4px;">' + esc(ti.strongsRef) + '</div>' : '') +
      '      <div style="font-family:var(--serif); font-size:14px; line-height:1.45; color:#142b44; white-space:pre-wrap;">' + nl(ti.body || '') + '</div>' +
      '    </div>' +
      '    <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; flex-wrap:wrap; padding-top:5px; margin-top:5px; border-top:1px dashed rgba(198,156,58,0.6);">' +
      '      <div style="display:flex; gap:4px;">' + shareBtns + '</div>' +
      '      <div style="display:flex; gap:3px;">' +
      '        <button type="button" class="btn sm ghost" style="padding:2px 6px; font-size:10px;" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove();openTipInEditorModal(' + idx + ',\'' + esc(scopeKey) + '\')">Edit</button>' +
      '        <button type="button" class="btn sm ghost" style="padding:2px 6px; font-size:10px; color:var(--rose);" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove();deleteChapterTipIn(' + idx + ',\'' + esc(scopeKey) + '\')">✕</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(overlay);
  });
}


function openTipInVellumViewer_(scopeKey, idx) {
  var list = getChapterTipIns_(null, null, scopeKey);
  var ti = list[idx];
  if (!ti) return;
  var tpl = getTipInTemplateMeta_(ti.templateId || 'taped-note');
  var isBibleScope = scopeKey.indexOf('VISION|') !== 0;

  var existing = document.getElementById('tlc_active_vellum_overlay');
  if (existing) existing.remove();

  var overlay = document.createElement('div');
  overlay.id = 'tlc_active_vellum_overlay';
  overlay.className = 'tlc-vellum-backdrop';
  overlay.onclick = function (e) { if (e.target === overlay) overlay.remove(); };

  var shareBtns = isBibleScope
    ? '<button type="button" class="btn sm" style="padding:3px 8px; font-size:11px; border-color:var(--gold); background:var(--gold2);" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove();shareTipInToCommunity(' + idx + ',\'lounge\')">☕ Lounge</button>' +
      '<button type="button" class="btn sm" style="padding:3px 8px; font-size:11px;" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove();shareTipInToCommunity(' + idx + ',\'friend\')">💌 Friend</button>'
    : '';

  getCleanDieCutUrl_(tpl.img, function (cleanImg) {
    overlay.innerHTML =
      '<div class="tlc-diecut-wrap">' +
      '  <button type="button" class="tlc-diecut-close" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove()">✕</button>' +
      '  <img src="' + cleanImg + '" alt="" class="tlc-diecut-bg">' +
      '  <div class="tlc-diecut-inner" style="' + getDieCutSafeInset_(tpl.id) + '">' +
      '    <div class="tlc-diecut-scroll">' +
      '      <div class="ey" style="font-size:9.5px; color:#1b6b78;">' + esc(isBibleScope ? scopeKey.replace('|', ' ') : 'Vision Board') + '</div>' +
      '      <h3 style="font-family:var(--serif); font-size:18.5px; color:#8b3a2b; margin:1px 0 6px;">' + esc(ti.title || 'Bible Tip-In') + '</h3>' +
      (ti.strongsRef ? '<div style="font-size:11.5px; font-weight:700; color:#1b6b78; margin-bottom:4px;">' + esc(ti.strongsRef) + '</div>' : '') +
      '      <div style="font-family:var(--serif); font-size:15px; line-height:1.48; color:#142b44; white-space:pre-wrap;">' + nl(ti.body || '') + '</div>' +
      '    </div>' +
      '    <div style="display:flex; justify-content:space-between; align-items:center; gap:4px; flex-wrap:wrap; padding-top:6px; margin-top:6px; border-top:1px dashed rgba(198,156,58,0.65);">' +
      '      <div style="display:flex; gap:4px;">' + shareBtns + '</div>' +
      '      <div style="display:flex; gap:4px;">' +
      '        <button type="button" class="btn sm ghost" style="padding:3px 6px; font-size:11px;" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove();openTipInEditorModal(' + idx + ',\'' + esc(scopeKey) + '\')">Edit</button>' +
      '        <button type="button" class="btn sm ghost" style="padding:3px 6px; font-size:11px; color:var(--rose);" onclick="document.getElementById(\'tlc_active_vellum_overlay\').remove();deleteChapterTipIn(' + idx + ',\'' + esc(scopeKey) + '\')">✕</button>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(overlay);
  });
}


function openTipInEditorModal(editIdx, customScope) {
  var scope = getTipInBucketKey_(customScope);
  var list = getChapterTipIns_(null, null, scope);
  var item = (typeof editIdx === 'number' && list[editIdx]) ? list[editIdx] : { templateId: 'taped-note', title: '', body: '' };
  var curTpl = item.templateId || 'taped-note';

  var tplCards = TLC_TIPIN_TEMPLATES.map(function (t) {
    var active = (t.id === curTpl);
    return '<label style="display:flex; flex-direction:column; align-items:center; gap:4px; padding:8px 6px; border-radius:12px; border:2px solid ' + (active ? 'var(--rose)' : 'var(--line)') + '; background:' + (active ? 'var(--gold2)' : '#fffdf8') + '; cursor:pointer; text-align:center;">' +
      '<input type="radio" name="ti_tpl_radio" value="' + t.id + '"' + (active ? ' checked' : '') + ' style="display:none;" onchange="this.closest(\'.ti-tpl-grid\').querySelectorAll(\'label\').forEach(function(l){l.style.borderColor=\'var(--line)\';l.style.background=\'#fffdf8\';});this.parentElement.style.borderColor=\'var(--rose)\';this.parentElement.style.background=\'var(--gold2)\';">' +
      '<img src="' + t.img + '" alt="' + esc(t.label) + '" style="width:52px; height:64px; object-fit:contain;">' +
      '<span style="font-size:11px; font-weight:600; line-height:1.2;">' + esc(t.label) + '</span>' +
      '</label>';
  }).join('');

  var body =
    '<div class="f"><span>Choose Vellum Stationery Design</span>' +
    '  <div class="ti-tpl-grid" style="display:grid; grid-template-columns:repeat(3, 1fr); gap:8px;">' + tplCards + '</div>' +
    '</div>' +
    '<div class="f"><span>Tip-In Label / Title</span><input type="text" id="ti_title" value="' + esc(item.title) + '" placeholder="e.g., Verse 16 Note"></div>' +
    '<div class="f"><span>Study Note / Reflection / Prayer</span><textarea id="ti_body" class="lined" rows="5" placeholder="Write your translucent vellum study note...">' + esc(item.body) + '</textarea></div>';

  openModal(typeof editIdx === 'number' ? 'Edit Vellum Tip-In' : 'New Draggable Tip-In', body,
    '<button type="button" class="btn" onclick="closeModal()">Cancel</button>' +
    '<button type="button" class="btn pri" onclick="saveTipInFromModal(' + (typeof editIdx === 'number' ? editIdx : 'null') + ',\'' + esc(scope) + '\')">Pin to Page</button>'
  );
}

function saveTipInFromModal(editIdx, customScope) {
  var scope = getTipInBucketKey_(customScope);
  var title = val('ti_title');
  var body = val('ti_body');
  if (!title || !body) { toast('Please add both a title and note text.'); return; }
  var checkedRadio = document.querySelector('input[name="ti_tpl_radio"]:checked');
  var tplId = checkedRadio ? checkedRadio.value : 'taped-note';
  var tpl = getTipInTemplateMeta_(tplId);

  var list = getChapterTipIns_(null, null, scope);
  var existing = (typeof editIdx === 'number' && list[editIdx]) ? list[editIdx] : {};
  var rec = {
    templateId: tplId,
    iconSlot: tpl.iconSlot,
    icon: '📌',
    title: title,
    strongsRef: existing.strongsRef || '',
    body: body,
    xPct: (typeof existing.xPct === 'number') ? existing.xPct : (74 - (list.length % 3) * 12),
    yPct: (typeof existing.yPct === 'number') ? existing.yPct : (12 + (list.length % 5) * 14)
  };
  if (typeof editIdx === 'number') list[editIdx] = rec;
  else list.push(rec);
  saveChapterTipIns_(null, null, list, scope);
  closeModal();
  refreshTipInPinsNow_(scope);
  toast('Tip-In pinned! Drag the mini icon anywhere on the page.');
}

function deleteChapterTipIn(idx, customScope) {
  var scope = getTipInBucketKey_(customScope);
  var list = getChapterTipIns_(null, null, scope);
  list.splice(idx, 1);
  saveChapterTipIns_(null, null, list, scope);
  refreshTipInPinsNow_(scope);
  toast('Tip-In removed.');
}



function shareTipInToCommunity(idx, target) {
  var list = getChapterTipIns_(UI.bibleBook, UI.bibleChapter);
  var ti = list[idx];
  if (!ti) return;

  var payload = {
    book: UI.bibleBook || 'Genesis',
    chapter: String(UI.bibleChapter || '1'),
    cardStyle: ti.cardStyle || 'envelope',
    icon: ti.icon || '✉️',
    title: ti.title || 'Bible Study Tip-In',
    strongsRef: ti.strongsRef || '',
    body: ti.body || ''
  };
  var encoded = '[[TLC_TIPIN:' + encodeURIComponent(JSON.stringify(payload)) + ']]';

  if (target === 'lounge') {
    confirmBox('Share your "' + payload.title + '" Tip-In (' + payload.book + ' ' + payload.chapter + ') to the Fellowship Lounge so others can paste it into their Bible?', 'Share to Lounge', async function() {
      try {
        await sbFetch_('/rest/v1/tlc_fellowship_posts', {
          method: 'POST',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify([{
            author_id: getMyDeviceId_(),
            author_name: (cfg().name || localStorage.getItem('tlc_user_name_v1') || 'Believer').trim(),
            author_avatar: getMyAvatarValue_(),
            category: 'Reflection',
            verse_ref: payload.book + ' ' + payload.chapter,
            body: encoded
          }])
        });
        toast('Shared Tip-In to the Fellowship Lounge!');
        UI.commSubTab = 'lounge';
        if (typeof loadFellowshipLounge_ === 'function') loadFellowshipLounge_();
        go('prayerWall');
      } catch (err) {
        toast('Could not share Tip-In: ' + (err.message || err));
      }
    });
  } else if (target === 'friend') {
    var friends = window._tlcFriends || [];
    if (!friends.length) {
      toast('Connect with a friend in the Community tab first to send Tip-Ins directly!');
      UI.commSubTab = 'friends';
      go('prayerWall');
      return;
    }
    window._pendingTipInShare = { payload: payload, encoded: encoded };
    var fBtns = friends.map(function(fr) {
      return '<button type="button" class="btn" style="width:100%; justify-content:flex-start; gap:10px;" onclick="sendTipInToFriend_(\'' + esc(fr.device_id) + '\',\'' + esc(fr.display_name) + '\')">' +
        '<span>💌</span> <b>' + esc(fr.display_name || 'Friend') + '</b> <span class="mu sm">(' + esc(fr.friend_code || '') + ')</span>' +
      '</button>';
    }).join('');
    openModal('Send Tip-In to a Friend',
      '<p class="mu sm" style="margin-top:0;">Choose a friend to receive <b>' + esc(payload.title) + '</b> (' + esc(payload.book + ' ' + payload.chapter) + ') so they can paste it into their Bible:</p>' +
      '<div class="stack" style="gap:8px;">' + fBtns + '</div>',
      '<button type="button" class="btn" onclick="closeModal()">Cancel</button>'
    );
  }
}

async function sendTipInToFriend_(friendId, friendName) {
  var pending = window._pendingTipInShare;
  if (!pending || !friendId) return;
  closeModal();
  try {
    await sbFetch_('/rest/v1/tlc_messages', {
      method: 'POST',
      headers: { 'Prefer': 'return=minimal' },
      body: JSON.stringify([{
        sender_id: getMyDeviceId_(),
        sender_name: (cfg().name || localStorage.getItem('tlc_user_name_v1') || 'Friend').trim(),
        recipient_id: friendId,
        plan_context: '📌 Shared Bible Tip-In · ' + pending.payload.book + ' ' + pending.payload.chapter,
        body: pending.encoded
      }])
    });
    toast('Sent Tip-In to ' + (friendName || 'your friend') + '!');
    if (typeof openFriendChat_ === 'function') openFriendChat_(friendId);
    go('prayerWall');
  } catch (err) {
    toast('Could not send Tip-In: ' + (err.message || err));
  }
}


/* -------------------- FULL 14,198-ENTRY STRONG'S CONCORDANCE LOADER -------------------- */
window._fullStrongsCache = window._fullStrongsCache || null;
window._fullStrongsLoading = false;
window._fullStrongsPromise = null;

function parseStrongsText_(txt) {
  if (!txt) return null;
  var s = String(txt).trim();
  // 1. Strip leading /* ... */ block comments first so { inside comments doesn't break parsing
  s = s.replace(/^\s*\/\*[\s\S]*?\*\/\s*/, '');
  // 2. Strip "var strongs... =" assignment if present
  s = s.replace(/^\s*(?:var|let|const)\s+[A-Za-z0-9_$]+\s*=\s*/, '');
  // 3. Strip trailing semicolon
  s = s.replace(/;\s*$/, '').trim();
  if (!s || s.charAt(0) !== '{') return null;
  return JSON.parse(s);
}

function fetchStrongsFile_(paths, globalVarName) {
  if (window[globalVarName] && typeof window[globalVarName] === 'object') {
    return Promise.resolve(window[globalVarName]);
  }
  var i = 0;
  function tryNext() {
    if (i >= paths.length) return Promise.resolve({});
    var url = paths[i++];
    return fetch(url)
      .then(function(r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      })
      .then(function(txt) {
        var parsed = parseStrongsText_(txt);
        if (parsed && Object.keys(parsed).length > 10) return parsed;
        throw new Error('Invalid dict payload');
      })
      .catch(function() {
        // Fallback: load via <script> tag (works on file:// and with raw JS assignment files)
        return new Promise(function(resScript) {
          var el = document.createElement('script');
          el.src = url;
          el.onload = function() {
            if (window[globalVarName] && Object.keys(window[globalVarName]).length > 10) {
              resScript(window[globalVarName]);
            } else {
              resScript(tryNext());
            }
          };
          el.onerror = function() {
            resScript(tryNext());
          };
          document.head.appendChild(el);
        });
      });
  }
  return tryNext();
}

function ensureFullStrongsLoaded_() {
  if (window._fullStrongsCache) return Promise.resolve(window._fullStrongsCache);
  if (window._fullStrongsPromise) return window._fullStrongsPromise;
  window._fullStrongsLoading = true;

  window._fullStrongsPromise = Promise.all([
    fetchStrongsFile_(
      ['./data/strongs-hebrew.json', './data/strongs-hebrew.json.js', './strongs-hebrew.json'],
      'strongsHebrewDictionary'
    ),
    fetchStrongsFile_(
      ['./data/strongs-greek.json', './data/strongs-greek.json.js', './strongs-greek.json'],
      'strongsGreekDictionary'
    )
  ]).then(function(results) {
    var hebObj = results[0] || {};
    var grkObj = results[1] || {};
    var combined = [];

    Object.keys(hebObj).forEach(function(k) {
      var e = hebObj[k];
      if (!e || typeof e !== 'object') return;
      var code = k.toUpperCase();
      if (code.charAt(0) !== 'H') code = 'H' + code;
      combined.push({
        num: code,
        lang: 'Hebrew',
        word: e.lemma || '',
        translit: e.xlit || e.translit || '',
        pron: e.pron || '',
        def: String((e.strongs_def || '') + (e.kjv_def ? ' — KJV: ' + e.kjv_def : '')).trim()
      });
    });

    Object.keys(grkObj).forEach(function(k) {
      var e = grkObj[k];
      if (!e || typeof e !== 'object') return;
      var code = k.toUpperCase();
      if (code.charAt(0) !== 'G') code = 'G' + code;
      combined.push({
        num: code,
        lang: 'Greek',
        word: e.lemma || '',
        translit: e.translit || e.xlit || '',
        pron: e.pron || '',
        def: String((e.strongs_def || '') + (e.kjv_def ? ' — KJV: ' + e.kjv_def : '')).trim()
      });
    });

    if (combined.length > 50) {
      window._fullStrongsCache = combined;
    }
    window._fullStrongsLoading = false;
    return window._fullStrongsCache;
  }).catch(function() {
    window._fullStrongsLoading = false;
    window._fullStrongsPromise = null;
    return null;
  });

  return window._fullStrongsPromise;
}

function openStrongsModal(initialQuery) {
  var q = String(initialQuery || '').trim();
  var body = '<div style="display:flex; gap:8px; margin-bottom:10px;">' +
    '  <input type="text" id="str_q_in" value="' + esc(q) + '" placeholder="Search Strong\'s # (G26, H2617) or any word (grace, peace, love)..." oninput="filterStrongsResults()" style="flex:1;" autofocus>' +
    '</div>' +
    '<div id="str_status_lbl" class="mu sm" style="margin-bottom:8px;">Loading full Strong\'s Concordance...</div>' +
    '<div id="str_results_box" class="stack" style="gap:8px; max-height:52vh; overflow-y:auto;"></div>';
  openModal('🔍 Strong\'s Greek & Hebrew Concordance', body, '<button type="button" class="btn" onclick="closeModal()">Close</button>');

  ensureFullStrongsLoaded_().then(function() {
    filterStrongsResults();
  });
  setTimeout(filterStrongsResults, 20);
}

function filterStrongsResults() {
  var box = document.getElementById('str_results_box');
  var lbl = document.getElementById('str_status_lbl');
  if (!box) return;

  var pool = window._fullStrongsCache || TLC_STRONGS_LEXICON;
  if (lbl) {
    lbl.textContent = window._fullStrongsCache
      ? ('Full Strong\'s Lexicon Ready (' + pool.length.toLocaleString() + ' Greek & Hebrew entries)')
      : (window._fullStrongsLoading
          ? 'Loading all 14,198 Greek & Hebrew entries...'
          : 'Showing starter lexicon (check that strongs-hebrew.json & strongs-greek.json are in /data/)');
  }

  var q = (val('str_q_in') || '').toLowerCase().trim();
  var exact = [];
  var prefix = [];
  var partial = [];

  for (var i = 0; i < pool.length; i++) {
    var item = pool[i];
    if (!q) {
      partial.push(item);
      if (partial.length >= 40) break;
      continue;
    }
    var numLow = item.num.toLowerCase();
    if (numLow === q) {
      exact.push(item);
    } else if (numLow.indexOf(q) === 0 || item.translit.toLowerCase().indexOf(q) === 0) {
      if (prefix.length < 30) prefix.push(item);
    } else {
      var hay = (numLow + ' ' + item.translit + ' ' + item.word + ' ' + item.def).toLowerCase();
      if (hay.indexOf(q) >= 0 && partial.length < 50) {
        partial.push(item);
      }
    }
  }

  var hits = exact.concat(prefix, partial).slice(0, 50);

  if (!hits.length) {
    box.innerHTML = '<p class="mu sm" style="text-align:center; padding:18px;">No matching Strong\'s entry found for "<b>' + esc(q) + '</b>". Try a Strong\'s number like <b>G26</b> or <b>H7965</b>, or an English keyword.</p>';
    return;
  }

  window._lastStrongsHits = hits;
  box.innerHTML = hits.map(function(it, idx) {
    return '<div class="card" style="padding:12px 14px; border-left:4px solid var(--gold);">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">' +
      '  <div><b style="color:var(--rose-d); font-size:15px;">' + esc(it.num) + ' · ' + esc(it.word) + '</b>' +
      (it.translit ? ' <span class="mu sm">(' + esc(it.translit) + (it.pron ? ' · <i>' + esc(it.pron) + '</i>' : '') + ')</span>' : '') + '</div>' +
      '  <span class="tag ' + (it.lang === 'Greek' ? 'sage' : 'gold') + '">' + esc(it.lang) + '</span>' +
      '</div>' +
      '<p style="font-size:14px; line-height:1.45; margin:4px 0 8px;">' + esc(it.def) + '</p>' +
      '<button type="button" class="btn sm" style="border-color:var(--gold); background:var(--gold2);" onclick="pinStrongsHitByIdx(' + idx + ')">📌 Pin as Chapter Tip-In</button>' +
      '</div>';
  }).join('');
}

function pinStrongsHitByIdx(idx) {
  var it = (window._lastStrongsHits || [])[idx];
  if (!it) return;
  var list = getChapterTipIns_(UI.bibleBook, UI.bibleChapter);
  list.push({
    icon: '🔍',
    title: 'Strong\'s ' + it.num + (it.translit ? ': ' + it.translit : ''),
    strongsRef: it.lang + ' · ' + it.word + (it.pron ? ' (' + it.pron + ')' : ''),
    body: it.def
  });
  saveChapterTipIns_(UI.bibleBook, UI.bibleChapter, list);
  closeModal();
  render();
  toast('Pinned Strong\'s ' + it.num + ' Tip-In to ' + UI.bibleBook + ' ' + UI.bibleChapter + '!');
}
