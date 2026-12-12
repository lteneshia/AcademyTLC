/* daily-spread.js — Multi-Page Daily Spread & Calendar Date Opener */
const SPREAD_STORE_KEY = "tlc_daily_spreads_v1";

function getActiveSpreadDate() {
  if (typeof UI !== "undefined" && UI.activeDate) return UI.activeDate;
  return typeof today === "function" ? today() : new Date().toISOString().slice(0, 10);
}

function openSpreadDate(dateStr, subPage) {
  UI.activeDate = dateStr;
  UI.dayPage = subPage || UI.dayPage || "morning";
  UI.view = "today";
  if (typeof render === "function") render();
}

function stepSpreadDate(delta) {
  const cur = getActiveSpreadDate();
  const next = typeof addDays === "function" ? addDays(cur, delta) : cur;
  openSpreadDate(next, UI.dayPage || "morning");
}

function getSpreadRecord(dateStr) {
  try {
    const all = JSON.parse(localStorage.getItem(SPREAD_STORE_KEY) || "{}");
    return all[dateStr] || {
      priorities: [{ text: "", done: false }, { text: "", done: false }, { text: "", done: false }],
      rhythm: { morning: "", afternoon: "", evening: "" },
      habits: {},
      water: 0,
      schedule: []
    };
  } catch {
    return { priorities: [{ text: "", done: false }, { text: "", done: false }, { text: "", done: false }], rhythm: { morning: "", afternoon: "", evening: "" }, habits: {}, water: 0, schedule: [] };
  }
}

function saveSpreadRecord(dateStr, rec) {
  try {
    const all = JSON.parse(localStorage.getItem(SPREAD_STORE_KEY) || "{}");
    all[dateStr] = rec;
    localStorage.setItem(SPREAD_STORE_KEY, JSON.stringify(all));
  } catch (e) {}
}

function setSpreadWater(dateStr, cups) {
  const rec = getSpreadRecord(dateStr);
  rec.water = rec.water === cups ? cups - 1 : cups;
  saveSpreadRecord(dateStr, rec);
  if (typeof render === "function") render();
}

function addSpreadScheduleItem(dateStr) {
  const timeEl = document.getElementById("sp_sched_time");
  const titleEl = document.getElementById("sp_sched_title");
  const locEl = document.getElementById("sp_sched_loc");
  if (!timeEl || !titleEl || !titleEl.value.trim()) return;

  const timeVal = timeEl.value || "09:00";
  const titleVal = titleEl.value.trim();
  const locVal = locEl ? locEl.value.trim() : "";
  const style = typeof detectCalBannerStyle === "function" ? detectCalBannerStyle(titleVal, "appt") : { icon: "🌿", color: "" };

  const rec = getSpreadRecord(dateStr);
  rec.schedule.push({ time: timeVal, title: titleVal, loc: locVal, icon: style.icon, color: style.color });
  rec.schedule.sort((a, b) => a.time.localeCompare(b.time));
  saveSpreadRecord(dateStr, rec);

  if (typeof S !== "undefined" && typeof put === "function") {
    S.calAppts = S.calAppts || {};
    S.calAppts[dateStr] = S.calAppts[dateStr] || [];
    S.calAppts[dateStr].push({ time: timeVal, desc: titleVal, location: locVal, icon: style.icon, color: style.color });
    S.calAppts[dateStr].sort((a, b) => a.time.localeCompare(b.time));
    put("settings", { id: "calApptsState", data: S.calAppts }, true);
  }
  if (typeof render === "function") render();
}

function removeSpreadScheduleItem(dateStr, idx) {
  const rec = getSpreadRecord(dateStr);
  const removed = rec.schedule[idx];
  rec.schedule.splice(idx, 1);
  saveSpreadRecord(dateStr, rec);

  if (removed && typeof S !== "undefined" && S.calAppts && S.calAppts[dateStr]) {
    S.calAppts[dateStr] = S.calAppts[dateStr].filter(a => !(a.time === removed.time && a.desc === removed.title));
    if (typeof put === "function") put("settings", { id: "calApptsState", data: S.calAppts }, true);
  }
  if (typeof render === "function") render();
}

function renderDateNavigatorBar(d) {
  const isToday = typeof today === "function" && d === today();
  const label = typeof fmtD === "function" ? fmtD(d, true) : d;
  return `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
      <button type="button" class="btn sm" onclick="stepSpreadDate(-1)">‹ Previous Day</button>
      <div style="text-align:center;">
        <div style="font-family:'Cormorant Garamond',serif;font-weight:700;font-size:1.25rem;color:#0f4a53;">${esc(label)}</div>
        ${!isToday ? `<button type="button" class="link" style="font-size:0.78rem;" onclick="openSpreadDate(today(),'morning')">Jump to Today</button>` : `<span class="tag gold">Today's Spread</span>`}
      </div>
      <button type="button" class="btn sm" onclick="stepSpreadDate(1)">Next Day ›</button>
    </div>
  `;
}

function renderSubPageTabs(d, activeTab) {
  const tabs = [
    { id: "morning", label: "1. Devotional & Focus" },
    { id: "planner", label: "2. Planner & 24-Hr Schedule" },
    { id: "prayer", label: "3. Prayer & Gratitude" },
    { id: "journal", label: "4. Daily Journal" }
  ];
  return `
    <div class="day-subpage-bar">
      ${tabs.map(t => `<button type="button" class="day-subpage-tab ${activeTab === t.id ? "active" : ""}" onclick="openSpreadDate('${d}','${t.id}')">${t.label}</button>`).join("")}
    </div>
  `;
}

function renderPlannerSubPage(d) {
  const rec = getSpreadRecord(d);
  const habits = ["Morning Prayer & Word", "Move & Stretch", "Encourage Someone", "Evening Unplug"];
  const cupsHtml = Array.from({ length: 8 }, (_, i) => {
    const filled = i < (rec.water || 0);
    return `<button type="button" onclick="setSpreadWater('${d}',${i + 1})" title="${i + 1} cup(s)" style="width:30px;height:34px;border-radius:6px 6px 10px 10px;border:1.5px solid #1b6b78;background:${filled ? "#1b6b78" : "#fffdf8"};color:${filled ? "#fff" : "#1b6b78"};font-size:0.75rem;font-weight:700;cursor:pointer;">💧</button>`;
  }).join("");

  const schedRows = (rec.schedule || []).map((item, idx) => {
    const gHost = "https://" + "www." + "google.com";
    const gPath = "/maps/search/?api=1&query=";
    const mapUrl = item.loc ? (gHost + gPath + encodeURIComponent(item.loc)) : "";
    const mapLink = mapUrl ? ` <a class="cal-map-link" href="${mapUrl}" target="_blank" rel="noopener">📍 Map</a>` : "";
    const travel = item.travel ? ` • ⏱️ ${esc(item.travel)}` : "";
    return `
      <div class="cal-banner ${item.color || ""}">
        <div>
          <strong>${esc(item.time)} — ${item.icon || "🌿"} ${esc(item.title)}</strong>
          <div class="mu sm">${esc(item.loc || "")}${mapLink}${travel}</div>
        </div>
        <button type="button" class="iconbtn" onclick="removeSpreadScheduleItem('${d}',${idx})">✕</button>
      </div>
    `;
  }).join("") || `<p class="mu sm">No timed events added yet for this date.</p>`;

  return `
    <div class="grid g2" style="gap:16px;">
      <div class="card">
        <div class="hd"><h3>Top 3 Priorities</h3><span class="tag gold">Focus</span></div>
        ${rec.priorities.map((p, i) => `
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <input type="checkbox" ${p.done ? "checked" : ""} onchange="const r=getSpreadRecord('${d}');r.priorities[${i}].done=this.checked;saveSpreadRecord('${d}',r);render();">
            <input type="text" value="${esc(p.text)}" placeholder="Priority #${i + 1}..." oninput="const r=getSpreadRecord('${d}');r.priorities[${i}].text=this.value;saveSpreadRecord('${d}',r);">
          </div>
        `).join("")}
        <div class="ey" style="margin:12px 0 8px;">Water Intake (${rec.water || 0}/8 Cups)</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">${cupsHtml}</div>
        <div class="ey" style="margin:14px 0 8px;">Daily Habits</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
          ${habits.map(hb => `
            <label style="display:flex;align-items:center;gap:6px;font-size:0.84rem;cursor:pointer;">
              <input type="checkbox" ${rec.habits[hb] ? "checked" : ""} onchange="const r=getSpreadRecord('${d}');r.habits['${hb}']=this.checked;saveSpreadRecord('${d}',r);">
              <span>${hb}</span>
            </label>
          `).join("")}
        </div>
      </div>

      <div class="card">
        <div class="hd"><h3>24-Hour Daily Schedule</h3><span class="tag">Time &amp; Location</span></div>
        <div class="cal-smart-form" style="margin-bottom:12px;">
          <input type="time" id="sp_sched_time" value="09:00">
          <input type="text" id="sp_sched_title" placeholder="Event or task...">
          <div class="cal-loc-wrap full-span">
            <input type="text" id="sp_sched_loc" oninput="searchCalPlaces(this.value,'spLocDropdown','sp_sched_loc')" placeholder="Business name or address..." autocomplete="off">
            <div id="spLocDropdown" class="cal-loc-dropdown"></div>
          </div>
          <button type="button" class="btn sm pri full-span" onclick="addSpreadScheduleItem('${d}')">+ Add to 24-Hr Schedule</button>
        </div>
        <div style="max-height:310px;overflow-y:auto;">${schedRows}</div>
      </div>
    </div>
  `;
}
