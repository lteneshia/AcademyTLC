/* bible-tabs.js — Auto-slicer for OT (6x7) & NT (5x6) Scalloped Book Tabs */
const BIBLE_BOOKS = {
  OT: [
    "Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua",
    "Judges","Ruth","1 Samuel","2 Samuel","1 Kings","2 Kings",
    "1 Chronicles","2 Chronicles","Ezra","Nehemiah","Esther","Job",
    "Psalms","Proverbs","Ecclesiastes","Song of Solomon","Isaiah","Jeremiah",
    "Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos",
    "Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah",
    "Haggai","Zechariah","Malachi"
  ],
  NT: [
    "Matthew","Mark","Luke","John","Acts",
    "Romans","1 Corinthians","2 Corinthians","Galatians","Ephesians",
    "Philippians","Colossians","1 Thessalonians","2 Thessalonians","1 Timothy",
    "2 Timothy","Titus","Philemon","Hebrews","James",
    "1 Peter","2 Peter","1 John","2 John","3 John",
    "Jude","Revelation"
  ]
};

const TAB_SHEETS = {
  OT: { src: "./assets/bible-tabs/ot-tabs.png", cols: 6, rows: 7, lastRowOffset: 0 },
  NT: { src: "./assets/bible-tabs/nt-tabs.png", cols: 5, rows: 6, lastRowOffset: 1.5 }
};

const slicedTabCache = { OT: null, NT: null };

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function removeSheetGray(ctx, w, h) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], b = d[i + 2];
    const isNeutralGray = Math.abs(r - g) < 12 && Math.abs(g - b) < 12;
    if (isNeutralGray && r > 155 && r < 238) d[i + 3] = 0;
  }
  ctx.putImageData(imgData, 0, 0);
}

async function sliceTestamentSheet(testament) {
  if (slicedTabCache[testament]) return slicedTabCache[testament];
  const cfg = TAB_SHEETS[testament];
  const books = BIBLE_BOOKS[testament];
  const img = await loadImage(cfg.src);
  const cellW = img.width / cfg.cols;
  const cellH = img.height / cfg.rows;
  const lastRowStart = (cfg.rows - 1) * cfg.cols;

  slicedTabCache[testament] = books.map((book, idx) => {
    const row = Math.floor(idx / cfg.cols);
    const colBase = idx % cfg.cols;
    const col = idx >= lastRowStart ? colBase + cfg.lastRowOffset : colBase;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(cellW);
    canvas.height = Math.round(cellH);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, col * cellW, row * cellH, cellW, cellH, 0, 0, canvas.width, canvas.height);
    removeSheetGray(ctx, canvas.width, canvas.height);
    return { book, dataUrl: canvas.toDataURL("image/png") };
  });
  return slicedTabCache[testament];
}

async function renderBibleTabs(containerId, selectId, activeTestament = "OT") {
  const host = document.getElementById(containerId);
  const bookSelect = document.getElementById(selectId);
  if (!host) return;

  host.innerHTML = `
    <div class="bible-tabs-bar">
      <div class="bible-testament-switch">
        <button type="button" data-t="OT" class="${activeTestament === "OT" ? "active" : ""}">Old Testament</button>
        <button type="button" data-t="NT" class="${activeTestament === "NT" ? "active" : ""}">New Testament</button>
      </div>
      <div class="bible-scallop-strip"></div>
    </div>`;

  const strip = host.querySelector(".bible-scallop-strip");
  const tabs = await sliceTestamentSheet(activeTestament);
  const currentBook = bookSelect ? bookSelect.value : "";

  tabs.forEach(({ book, dataUrl }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bible-scallop-btn" + (book === currentBook ? " active" : "");
    btn.title = book;
    btn.innerHTML = `<img src="${dataUrl}" alt="${book}">`;
    btn.onclick = () => {
      strip.querySelectorAll(".bible-scallop-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      if (bookSelect) {
        bookSelect.value = book;
        bookSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    };
    strip.appendChild(btn);
  });

  host.querySelectorAll(".bible-testament-switch button").forEach(btn => {
    btn.onclick = () => renderBibleTabs(containerId, selectId, btn.dataset.t);
  });
}
