/* bible-tabs.js — Side-Mounted OT & NT Bible Book Tabs */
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

function loadSheetImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function sliceTestamentSheet(testament) {
  if (slicedTabCache[testament]) return slicedTabCache[testament];
  const cfg = TAB_SHEETS[testament];
  const books = BIBLE_BOOKS[testament];
  try {
    const img = await loadSheetImage(cfg.src);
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
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        if (Math.abs(d[i] - d[i + 1]) < 12 && Math.abs(d[i + 1] - d[i + 2]) < 12 && d[i] > 155 && d[i] < 238) {
          d[i + 3] = 0;
        }
      }
      ctx.putImageData(imgData, 0, 0);
      return { book, dataUrl: canvas.toDataURL("image/png") };
    });
  } catch (e) {
    slicedTabCache[testament] = books.map(book => ({ book, dataUrl: null }));
  }
  return slicedTabCache[testament];
}

async function renderBibleTabs(containerId, selectId, activeTestament = "OT") {
  const host = document.getElementById(containerId);
  const bookSelect = document.getElementById(selectId);
  if (!host) return;

  const tabs = await sliceTestamentSheet(activeTestament);
  const currentBook = (typeof UI !== "undefined" && UI.bibleBook) ? UI.bibleBook : (bookSelect ? bookSelect.value : "");

  host.innerHTML = `
    <div style="display:flex;gap:4px;margin-bottom:6px;">
      <button type="button" data-t="OT" style="flex:1;padding:5px 4px;border-radius:8px;border:1px solid #c69c3a;font-size:0.72rem;font-weight:700;cursor:pointer;background:${activeTestament === "OT" ? "#154c54" : "#fffdf8"};color:${activeTestament === "OT" ? "#fffaf0" : "#142b44"};">OT</button>
      <button type="button" data-t="NT" style="flex:1;padding:5px 4px;border-radius:8px;border:1px solid #c69c3a;font-size:0.72rem;font-weight:700;cursor:pointer;background:${activeTestament === "NT" ? "#154c54" : "#fffdf8"};color:${activeTestament === "NT" ? "#fffaf0" : "#142b44"};">NT</button>
    </div>
    <div class="bible-side-rail-list"></div>
  `;

  const list = host.querySelector(".bible-side-rail-list");
  tabs.forEach(({ book, dataUrl }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bible-scallop-btn" + (book === currentBook ? " active" : "");
    btn.title = book;
    btn.innerHTML = dataUrl
      ? `<img src="${dataUrl}" alt="${book}">`
      : `<div class="bible-fallback-tab">${book}</div>`;
    btn.onclick = () => {
      if (typeof changeBibleBook === "function") {
        changeBibleBook(book);
      } else if (bookSelect) {
        bookSelect.value = book;
        bookSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    };
    list.appendChild(btn);
  });

  host.querySelectorAll("button[data-t]").forEach(btn => {
    btn.onclick = () => renderBibleTabs(containerId, selectId, btn.dataset.t);
  });
}
