/* journal-tabs.js — Hadarah Top Bar & Vertical Cover Divider Tabs */
const JOURNAL_INDEX_TABS = [
  { view: "today", label: "TODAY" },
  { view: "bible", label: "BIBLE" },
  { view: "journal", label: "JOURNAL" },
  { view: "prayers", label: "PRAYERS" },
  { view: "prayerWall", label: "WALL" },
  { view: "adminPlan", label: "PLAN" },
  { view: "gratitude", label: "THANKS" },
  { view: "calendar", label: "DATES" },
  { view: "reflect", label: "REVIEW" },
  { view: "game", label: "GAME" }
];

function renderSideIndexTabs() {
  const shell = document.querySelector(".journal-book-shell");
  if (!shell) return;

  // 1. Top Hadarah-style Header Bar above the Teal Leather Cover
  let topbar = document.getElementById("hadarahTopbar");
  if (!topbar) {
    topbar = document.createElement("div");
    topbar.id = "hadarahTopbar";
    topbar.className = "hadarah-topbar";
    shell.parentNode.insertBefore(topbar, shell);
  }

  const currentView = (typeof UI !== "undefined" && UI.view) ? UI.view : "today";
  const quickPills = [
    { view: "today", label: "Today" },
    { view: "journal", label: "Journal" },
    { view: "prayers", label: "Prayers" },
    { view: "bible", label: "Bible" },
    { view: "adminPlan", label: "Plan" }
  ];

    topbar.innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;">
      <img src="./assets/header-wreath.png" alt="Academy T.L.C." style="width:58px;height:58px;object-fit:contain;mix-blend-mode:multiply;">
      <div>
        <div class="hadarah-brand-title">Academy T.L.C.</div>
        <div class="hadarah-brand-sub">Where Jesus is the cornerstone · Study Journal &amp; Planner</div>
      </div>
    </div>
    <div class="hadarah-top-pills">
      ${quickPills.map(p => `<button type="button" class="hadarah-pill ${currentView === p.view ? "active" : ""}" onclick="go('${p.view}')">${p.label}</button>`).join("")}
      <button type="button" class="hadarah-pill sticker-pill" onclick="if(typeof openStickerDrawer==='function')openStickerDrawer()">✨ Stickers</button>
    </div>
  `;


  // 2. Vertical Cardstock Divider Tabs attached inside the right teal leather edge
  let rail = document.getElementById("tlcSideTabsRail");
  if (!rail) {
    rail = document.createElement("nav");
    rail.id = "tlcSideTabsRail";
    rail.className = "side-tabs-rail";
    shell.appendChild(rail);
  }

  rail.innerHTML = JOURNAL_INDEX_TABS.map(t => `
    <button type="button"
      class="side-tab-item ${currentView === t.view ? "active" : ""}"
      onclick="go('${t.view}')">${t.label}</button>
  `).join("");
}
