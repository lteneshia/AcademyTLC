/* journal-tabs.js — Floating Header Pills, Corner Wreath & Vertical Side Index Tabs */
const JOURNAL_INDEX_TABS = [
  { view: "index", label: "INDEX" },
  { view: "today", label: "TODAY" },
  { view: "bible", label: "BIBLE" },
  { view: "scripture", label: "SCRIPTURE" },
  { view: "journal", label: "JOURNAL" },
  { view: "prayers", label: "PRAYERS" },
  { view: "answered", label: "TESTIMONIALS" },
  { view: "prayerWall", label: "COMMUNITY" },
  { view: "adminPlan", label: "READING" },
  { view: "gratitude", label: "GRATITUDE" },
  { view: "calendar", label: "CALENDAR" },
  { view: "reflect", label: "REVIEW" },
  { view: "game", label: "GAMES" },
  { view: "vision", label: "VISION" },
  { view: "notes", label: "NOTES" }
];





function stripCheckerboardToDataUrl(src, callback) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    const cv = document.createElement("canvas");
    cv.width = img.width; cv.height = img.height;
    const ctx = cv.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const imgData = ctx.getImageData(0, 0, cv.width, cv.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const maxC = Math.max(r, g, b), minC = Math.min(r, g, b);
      if ((maxC - minC) < 14 && maxC > 180) d[i + 3] = 0;
    }
    ctx.putImageData(imgData, 0, 0);
    callback(cv.toDataURL("image/png"));
  };
  img.onerror = () => callback(src);
  img.src = src;
}

window.openSettingsModal = function() {
  if (typeof openModal !== "function" || typeof vSettings !== "function") {
    if (typeof go === "function") go("settings");
    return;
  }
  const rawHtml = vSettings();
  const cleanBody = rawHtml.replace(/<div class="ph">[\s\S]*?<\/div>\s*<\/div>/, "");
  openModal("Settings &amp; Backups", cleanBody, '<button type="button" class="btn pri" onclick="closeModal()">Done</button>', true);
};



function renderSideIndexTabs() {
  const shell = document.querySelector(".journal-book-shell");
  if (!shell) return;

  if (!document.getElementById("hadarahCornerWreath")) {
    const wreath = document.createElement("img");
    wreath.id = "hadarahCornerWreath";
    wreath.className = "hadarah-corner-wreath";
    wreath.alt = "Academy T.L.C. Emblem";
    document.body.appendChild(wreath);
    stripCheckerboardToDataUrl("./assets/header-wreath.png", (cleanUrl) => { wreath.src = cleanUrl; });
  }

  let topbar = document.getElementById("hadarahTopbar");
  if (!topbar) {
    topbar = document.createElement("div");
    topbar.id = "hadarahTopbar";
    topbar.className = "hadarah-topbar";
    shell.parentNode.insertBefore(topbar, shell);
  }

  const currentView = (typeof UI !== "undefined" && UI.view) ? UI.view : "today";
       const quickPills = [
        { view: "index", label: "Index" },
        { view: "today", label: "Today" },
        { view: "bible", label: "Bible" },
        { view: "journal", label: "Journal" },
        { view: "prayers", label: "Prayers" },
        { view: "calendar", label: "Calendar" }
      ];


  topbar.innerHTML = `
    <div>
      <div class="hadarah-brand-title">Academy T.L.C.</div>
      <div class="hadarah-brand-sub">Where Jesus is the cornerstone · Study Journal &amp; Planner</div>
    </div>
       <div class="hadarah-top-pills">
      ${quickPills.map(p => `<button type="button" class="hadarah-pill ${currentView === p.view ? "active" : ""}" onclick="go('${p.view}')">${p.label}</button>`).join("")}
      <button type="button" id="tlcPenToggleBtn" class="hadarah-pill tool-pill" onclick="if(typeof toggleStylusMode==='function')toggleStylusMode()">✒️ Pen</button>
      <button type="button" class="hadarah-pill sticker-pill tool-pill" onclick="if(typeof openStickerDrawer==='function')openStickerDrawer()">✨ Stickers</button>
      <button type="button" class="hadarah-pill tool-pill" onclick="if(typeof openVoiceRecorderModal==='function')openVoiceRecorderModal()" title="Voice Memos">🎙️</button>
<button type="button" class="hadarah-pill tool-pill" onclick="if(typeof openGlobalAppSearchModal==='function')openGlobalAppSearchModal()" title="Search Whole App">🔍</button>

      <button type="button" class="hadarah-pill settings-pill tool-pill" onclick="openSettingsModal()" aria-label="Settings" title="Settings &amp; Backups">⚙️</button>
    </div>


  `;

  let rail = document.getElementById("tlcSideTabsRail");
  if (!rail) {
    rail = document.createElement("nav");
    rail.id = "tlcSideTabsRail";
    rail.className = "side-tabs-rail";
    shell.appendChild(rail);
  }

  rail.innerHTML = JOURNAL_INDEX_TABS.map(t => `
    <button type="button" class="side-tab-item ${currentView === t.view ? "active" : ""}" onclick="go('${t.view}')">${t.label}</button>
  `).join("");
}
