/* bible-tabs.js — Real Full-Height Cardstock Bible Book Tabs (Zero Scrollbar) */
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
    "Matthew","Mark","Luke","John","Acts","Romans",
    "1 Corinthians","2 Corinthians","Galatians","Ephesians","Philippians","Colossians",
    "1 Thessalonians","2 Thessalonians","1 Timothy","2 Timothy","Titus","Philemon",
    "Hebrews","James","1 Peter","2 Peter","1 John","2 John",
    "3 John","Jude","Revelation"
  ]
};

const TAB_TONES = [
  { bg: "#fdfaf3", fg: "#142b44" },
  { bg: "#142b44", fg: "#f7e7c4" },
  { bg: "#cfe2df", fg: "#0f4a53" },
  { bg: "#f4ead5", fg: "#142b44" }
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
    <div style="display:flex;gap:4px;margin-bottom:5px;">
      <button type="button" data-t="OT" style="flex:1;padding:5px 2px;border-radius:7px;border:1px solid #c69c3a;font-size:0.72rem;font-weight:700;cursor:pointer;background:${testament === "OT" ? "#154c54" : "#fffdf8"};color:${testament === "OT" ? "#fffaf0" : "#142b44"};">OT</button>
      <button type="button" data-t="NT" style="flex:1;padding:5px 2px;border-radius:7px;border:1px solid #c69c3a;font-size:0.72rem;font-weight:700;cursor:pointer;background:${testament === "NT" ? "#154c54" : "#fffdf8"};color:${testament === "NT" ? "#fffaf0" : "#142b44"};">NT</button>
    </div>
    <div class="bible-books-list"></div>
  `;

  const list = host.querySelector(".bible-books-list");
  books.forEach((book, idx) => {
    const tone = TAB_TONES[idx % TAB_TONES.length];
    const isActive = book === currentBook;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bible-book-tab" + (isActive ? " active" : "");
    btn.style.setProperty("--tab-bg", tone.bg);
    btn.style.setProperty("--tab-fg", tone.fg);
    btn.textContent = book;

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
