/* journal-tabs.js — 6 Core Hubs, Slim Top Bar & Hub Sub-Navigation */
const JOURNAL_INDEX_TABS = [
  { view: "today", label: "TODAY" },
  { view: "bible", label: "BIBLE" },
  { view: "journal", label: "JOURNAL" },
  { view: "prayers", label: "PRAYER" },
  { view: "prayerWall", label: "COMMUNITY" },
  { view: "calendar", label: "MY WALK" }
];

const HUB_GROUPS = {
  today: {
    hub: "today",
    items: [] // Today already has its 4 sub-page tabs built in
  },
  bible: {
    hub: "bible",
    items: [
      { view: "bible", sub: "reader", label: "📖 Read Bible" },
      { view: "bible", sub: "shelf", label: "📚 66-Book Shelf" },
      { view: "adminPlan", sub: "plan", label: "📋 Reading Plans" },
      { view: "scripture", sub: "", label: "⭐ Saved & Memory" }
    ]
  },
  journal: {
    hub: "journal",
    items: [
      { view: "journal", sub: "", label: "✍️ Study Journal" },
      { view: "notes", sub: "", label: "📒 Notes & Sketchbook" }
    ]
  },
  prayer: {
    hub: "prayers",
    items: [
      { view: "prayers", sub: "", label: "🙏 My Prayers" },
      { view: "answered", sub: "", label: "✨ Testimonials" },
      { view: "gratitude", sub: "", label: "🌸 Gratitude" }
    ]
  },
  community: {
    hub: "prayerWall",
    items: [] // Community already has its 4 sub-tabs built in
  },
  mywalk: {
    hub: "calendar",
    items: [
      { view: "calendar", sub: "", label: "📅 Calendar & Dates" },
      { view: "reflect", sub: "", label: "🌿 Focus & Review" },
      { view: "vision", sub: "", label: "🖼️ Vision Board" },
      { view: "game", sub: "", label: "🎲 Faith Games" }
    ]
  }
};

function getHubForView(v) {
  if (["bible", "adminPlan", "scripture"].indexOf(v) >= 0) return HUB_GROUPS.bible;
  if (["journal", "notes"].indexOf(v) >= 0) return HUB_GROUPS.journal;
  if (["prayers", "answered", "gratitude"].indexOf(v) >= 0) return HUB_GROUPS.prayer;
  if (v === "prayerWall") return HUB_GROUPS.community;
  if (["calendar", "reflect", "vision", "game"].indexOf(v) >= 0) return HUB_GROUPS.mywalk;
  return HUB_GROUPS.today;
}

window.openHubSubItem = function(view, sub) {
  if (view === "bible" && sub) UI.bibleSubMode = sub;
  if (view === "adminPlan" && sub) UI.readingSubTab = sub;
  go(view);
};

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

  let topbar = document.getElementById("hadarahTopbar");
  if (!topbar) {
    topbar = document.createElement("div");
    topbar.id = "hadarahTopbar";
    topbar.className = "hadarah-topbar";
    shell.parentNode.insertBefore(topbar, shell);
  }

  const currentView = (typeof UI !== "undefined" && UI.view) ? UI.view : "today";
  const activeGroup = getHubForView(currentView);

  topbar.innerHTML = `
    <div>
      <div class="hadarah-brand-title">Academy T.L.C.</div>
      <div class="hadarah-brand-sub">Where Jesus is the cornerstone</div>
    </div>
    <div class="hadarah-top-pills">
      <button type="button" id="tlcPenToggleBtn" class="hadarah-pill tool-pill" onclick="if(typeof toggleStylusMode==='function')toggleStylusMode()">✒️ Pen</button>
      <button type="button" class="hadarah-pill sticker-pill tool-pill" onclick="if(typeof openStickerDrawer==='function')openStickerDrawer()">✨ Stickers</button>
      <button type="button" class="hadarah-pill tool-pill" onclick="if(typeof openVoiceRecorderModal==='function')openVoiceRecorderModal()" title="Voice Memos">🎙️</button>
      <button type="button" class="hadarah-pill tool-pill" onclick="if(typeof openGlobalAppSearchModal==='function')openGlobalAppSearchModal()" title="Search Whole Journal">🔍</button>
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
    <button type="button" class="side-tab-item ${activeGroup.hub === t.view ? "active" : ""}" onclick="go('${t.view}')">${t.label}</button>
  `).join("");

   const sheet = document.querySelector("#main .hadarah-bright-page") || document.getElementById("main");
  if (sheet) {
    let oldBar = sheet.querySelector(".tlc-hub-subbar");
    if (oldBar) oldBar.remove();

    if (activeGroup.items.length) {
      const subBar = document.createElement("div");
      subBar.className = "tlc-hub-subbar";
      subBar.innerHTML = activeGroup.items.map(it => {
        const isOn = currentView === it.view && (!it.sub || (it.view === "bible" && (UI.bibleSubMode || "reader") === it.sub) || (it.view === "adminPlan" && (UI.readingSubTab || "plan") === it.sub));
        return `<button type="button" class="tlc-hub-pill ${isOn ? "active" : ""}" onclick="openHubSubItem('${it.view}','${it.sub}')">${it.label}</button>`;
      }).join("");

           const phEl = sheet.querySelector(".ph");
      if (phEl && phEl.nextSibling) {
        sheet.insertBefore(subBar, phEl.nextSibling);
      } else {
        sheet.insertBefore(subBar, sheet.firstChild);
      }
    }
  }
}
