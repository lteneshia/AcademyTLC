/* bible-tabs.js — Clean, Unboxed Bible Book List Fitted to Page Height */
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
    <div style="display:flex;gap:4px;margin-bottom:6px;position:sticky;top:0;background:#fdfaf3;padding-bottom:4px;z-index:5;">
      <button type="button" data-t="OT" style="flex:1;padding:5px 2px;border-radius:6px;border:1px solid #c69c3a;font-size:0.72rem;font-weight:700;cursor:pointer;background:${testament === "OT" ? "#154c54" : "#fffdf8"};color:${testament === "OT" ? "#fffaf0" : "#142b44"};">OT</button>
      <button type="button" data-t="NT" style="flex:1;padding:5px 2px;border-radius:6px;border:1px solid #c69c3a;font-size:0.72rem;font-weight:700;cursor:pointer;background:${testament === "NT" ? "#154c54" : "#fffdf8"};color:${testament === "NT" ? "#fffaf0" : "#142b44"};">NT</button>
    </div>
    <div class="bible-books-list"></div>
  `;

  const list = host.querySelector(".bible-books-list");
  let activeEl = null;

  books.forEach((book) => {
    const isActive = book === currentBook;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bible-book-link" + (isActive ? " active" : "");
    btn.textContent = book;

    btn.onclick = () => {
      if (typeof changeBibleBook === "function") {
        changeBibleBook(book);
      } else if (bookSelect) {
        bookSelect.value = book;
        bookSelect.dispatchEvent(new Event("change", { bubbles: true }));
      }
    };

    if (isActive) activeEl = btn;
    list.appendChild(btn);
  });

  host.querySelectorAll("button[data-t]").forEach(btn => {
    btn.onclick = () => renderBibleTabs(containerId, selectId, btn.dataset.t);
  });

  if (activeEl) {
    setTimeout(() => activeEl.scrollIntoView({ block: "nearest" }), 20);
  }
}
