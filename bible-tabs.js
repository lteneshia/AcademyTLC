/* bible-tabs.js — Full-Height Scalloped Bible Book Tabs from OT & NT Sheets */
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

const slicedBibleCache = { OT: null, NT: null };

function loadBibleSheet(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function clearEdgeGray(ctx, w, h) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const vis = new Uint8Array(w * h);
  const stack = [];
  const isGray = (i) => {
    const p = i * 4, r = d[p], g = d[p + 1], b = d[p + 2];
    return Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && r > 90 && r < 225;
  };
  for (let x = 0; x < w; x++) {
    if (isGray(x)) { vis[x] = 1; stack.push(x); }
    const bIdx = (h - 1) * w + x;
    if (isGray(bIdx)) { vis[bIdx] = 1; stack.push(bIdx); }
  }
  for (let y = 0; y < h; y++) {
    const lIdx = y * w, rIdx = y * w + (w - 1);
    if (isGray(lIdx)) { vis[lIdx] = 1; stack.push(lIdx); }
    if (isGray(rIdx)) { vis[rIdx] = 1; stack.push(rIdx); }
  }
  while (stack.length) {
    const cur = stack.pop(), cx = cur % w, cy = (cur / w) | 0;
    d[cur * 4 + 3] = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let k = 0; k < 4; k++) {
      const nx = cx + dirs[k][0], ny = cy + dirs[k][1];
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const ni = ny * w + nx;
        if (!vis[ni] && isGray(ni)) { vis[ni] = 1; stack.push(ni); }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

async function getSlicedBibleTabs(testament) {
  if (slicedBibleCache[testament]) return slicedBibleCache[testament];
  const cfg = TAB_SHEETS[testament];
  const books = BIBLE_BOOKS[testament];
  const img = await loadBibleSheet(cfg.src);
  const cellW = img.width / cfg.cols, cellH = img.height / cfg.rows;
  const lastRowStart = (cfg.rows - 1) * cfg.cols;

  slicedBibleCache[testament] = books.map((book, idx) => {
    const row = Math.floor(idx / cfg.cols);
    const colBase = idx % cfg.cols;
    const col = idx >= lastRowStart ? colBase + cfg.lastRowOffset : colBase;
    const cv = document.createElement("canvas");
    cv.width = Math.round(cellW); cv.height = Math.round(cellH);
    const ctx = cv.getContext("2d");
    ctx.drawImage(img, col * cellW, row * cellH, cellW, cellH, 0, 0, cv.width, cv.height);
    clearEdgeGray(ctx, cv.width, cv.height);
    return { book, dataUrl: cv.toDataURL("image/png") };
  });
  return slicedBibleCache[testament];
}

async function renderBibleTabs(containerId, selectId, activeTestament) {
  const host = document.getElementById(containerId);
  const bookSelect = document.getElementById(selectId);
  if (!host) return;

  const currentBook = (typeof UI !== "undefined" && UI.bibleBook) ? UI.bibleBook : (bookSelect ? bookSelect.value : "Genesis");
  const testament = activeTestament || (BIBLE_BOOKS.NT.indexOf(currentBook) >= 0 ? "NT" : "OT");

  host.innerHTML = `
    <div style="display:flex;gap:3px;margin-bottom:4px;">
      <button type="button" data-t="OT" style="flex:1;padding:4px 2px;border-radius:7px;border:1px solid #c69c3a;font-size:0.68rem;font-weight:700;cursor:pointer;background:${testament === "OT" ? "#154c54" : "#fffdf8"};color:${testament === "OT" ? "#fffaf0" : "#142b44"};">OT</button>
      <button type="button" data-t="NT" style="flex:1;padding:4px 2px;border-radius:7px;border:1px solid #c69c3a;font-size:0.68rem;font-weight:700;cursor:pointer;background:${testament === "NT" ? "#154c54" : "#fffdf8"};color:${testament === "NT" ? "#fffaf0" : "#142b44"};">NT</button>
    </div>
    <div class="bible-scallop-list" style="flex:1;display:flex;flex-direction:column;justify-content:space-between;gap:1px;"></div>
  `;

  const list = host.querySelector(".bible-scallop-list");
  const tabs = await getSlicedBibleTabs(testament);

  tabs.forEach(({ book, dataUrl }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bible-scallop-btn" + (book === currentBook ? " active" : "");
    btn.title = book;
    btn.innerHTML = `<img src="${dataUrl}" alt="${book}">`;
    btn.onclick = () => {
      if (typeof changeBibleBook === "function") changeBibleBook(book);
      else if (bookSelect) { bookSelect.value = book; bookSelect.dispatchEvent(new Event("change", { bubbles: true })); }
    };
    list.appendChild(btn);
  });

  host.querySelectorAll("button[data-t]").forEach(btn => {
    btn.onclick = () => renderBibleTabs(containerId, selectId, btn.dataset.t);
  });
}
