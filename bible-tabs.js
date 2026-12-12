/* bible-tabs.js — Horizontal Bible Book Tabs Lined Up in a Straight Rail */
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

const TAB_PALETTE = [
  { bg: "#154c54", fg: "#fffaf0" }, // Deep Teal
  { bg: "#f5efe2", fg: "#142b44" }, // Warm Cream
  { bg: "#245c63", fg: "#fffaf0" }, // Medium Teal
  { bg: "#e8decb", fg: "#142b44" }, // Parchment Tan
  { bg: "#142b44", fg: "#f5d77f" }  // Midnight Navy & Gold
];

function renderBibleTabs(containerId, selectId, activeTestament) {
  const host = document.getElementById(containerId);
  const bookSelect = document.getElementById(selectId);
  if (!host) return;

  const currentBook = (typeof UI !== "undefined" && UI.bibleBook)
    ? UI.bibleBook
    : (bookSelect ? bookSelect.value : "Genesis");

  const testament = activeTestament || (BIBLE_BOOKS.NT.indexOf(currentBook) >= 0 ? "NT" : "OT");
  const books = BIBLE_BOOKS[testament] || BIBLE_BOOKS.OT;

  host.innerHTML = `
    <div style="display:flex;gap:4px;margin-bottom:6px;position:sticky;top:0;z-index:5;background:#fcf9f2;padding-bottom:4px;">
      <button type="button" data-t="OT" style="flex:1;padding:6px 4px;border-radius:8px;border:1px solid #c69c3a;font-size:0.72rem;font-weight:700;cursor:pointer;background:${testament === "OT" ? "#154c54" : "#fffdf8"};color:${testament === "OT" ? "#fffaf0" : "#142b44"};">Old Test.</button>
      <button type="button" data-t="NT" style="flex:1;padding:6px 4px;border-radius:8px;border:1px solid #c69c3a;font-size:0.72rem;font-weight:700;cursor:pointer;background:${testament === "NT" ? "#154c54" : "#fffdf8"};color:${testament === "NT" ? "#fffaf0" : "#142b44"};">New Test.</button>
    </div>
    <div class="bible-horiz-list" style="display:flex;flex-direction:column;gap:3px;"></div>
  `;

  const list = host.querySelector(".bible-horiz-list");
  let activeBtn = null;

  books.forEach((book, idx) => {
    const tone = TAB_PALETTE[idx % TAB_PALETTE.length];
    const isActive = book === currentBook;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bible-horiz-tab" + (isActive ? " active" : "");
    btn.style.setProperty("--tab-bg", isActive ? "#c69c3a" : tone.bg);
    btn.style.setProperty("--tab-fg", isActive ? "#142b44" : tone.fg);
    btn.title = book;
    btn.textContent = book;

    btn.onclick = () => {
      if (typeof changeBibleBook === "function") {
        changeBibleBook(book);
      } else if (bookSelect) {
        bookSelect.value = book;
        bookSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    };

    if (isActive) activeBtn = btn;
    list.appendChild(btn);
  });

  host.querySelectorAll("button[data-t]").forEach(btn => {
    btn.onclick = () => renderBibleTabs(containerId, selectId, btn.dataset.t);
  });

  if (activeBtn) {
    setTimeout(() => activeBtn.scrollIntoView({ block: "nearest" }), 20);
  }
}
