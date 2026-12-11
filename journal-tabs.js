/* journal-tabs.js — Unified Pop-Out Binder Divider Tabs + Stickers Tab */
const JOURNAL_INDEX_TABS = [
  { view: "today", label: "Today & Planner", color: "#0f4a53" },
  { view: "bible", label: "Holy Bible", color: "#142b44" },
  { view: "journal", label: "Study Journal", color: "#d97724" },
  { view: "prayers", label: "Prayer List", color: "#1b6b78" },
  { view: "prayerWall", label: "Prayer Wall", color: "#2a556f" },
  { view: "adminPlan", label: "Reading Plan", color: "#c69c3a" },
  { view: "gratitude", label: "Gratitude", color: "#b85d28" },
  { view: "calendar", label: "Calendar", color: "#3b7a85" },
  { view: "reflect", label: "Reflection", color: "#4a6b82" },
  { view: "game", label: "Faith Game", color: "#165b67" }
];

function renderSideIndexTabs() {
  let rail = document.getElementById("tlcSideTabsRail");
  if (!rail) {
    rail = document.createElement("nav");
    rail.id = "tlcSideTabsRail";
    rail.className = "side-tabs-rail";
    rail.setAttribute("aria-label", "Journal Divider Tabs");
    document.body.appendChild(rail);

    // Tapping anywhere on the tucked rail opens ALL tabs at once on touch screens
    rail.addEventListener("click", (e) => {
      if (!rail.classList.contains("is-open") && window.matchMedia("(hover: none)").matches) {
        e.stopPropagation();
        rail.classList.add("is-open");
      }
    });

    document.addEventListener("pointerdown", (e) => {
      if (!rail.contains(e.target)) rail.classList.remove("is-open");
    });
  }

  const currentView = (typeof UI !== "undefined" && UI.view) ? UI.view : "today";

  rail.innerHTML = JOURNAL_INDEX_TABS.map((t) => `
    <button type="button"
      class="side-tab-item ${currentView === t.view ? "active" : ""}"
      style="--tab-color: ${t.color};"
      data-view="${t.view}">
      <span class="side-tab-pip"></span>
      <span>${t.label}</span>
    </button>
  `).join("") + `
    <button type="button"
      class="side-tab-item"
      style="--tab-color: #c69c3a; margin-top: 8px;"
      data-action="stickers">
      <span class="side-tab-pip" style="background: #fff3c4;"></span>
      <span>✨ Stickers</span>
    </button>
  `;

  rail.querySelectorAll(".side-tab-item").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      // On touch devices, first tap opens the whole divider set together
      if (!rail.classList.contains("is-open") && window.matchMedia("(hover: none)").matches) {
        e.stopPropagation();
        rail.classList.add("is-open");
        return;
      }
      e.stopPropagation();
      rail.classList.remove("is-open");
      if (btn.dataset.action === "stickers") {
        if (typeof openStickerDrawer === "function") openStickerDrawer();
        return;
      }
      if (btn.dataset.view && typeof go === "function") {
        go(btn.dataset.view);
      }
    });
  });
}
