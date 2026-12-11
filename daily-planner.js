/* daily-planner.js — Daily Planner Spread (Top 3 Priorities, Rhythm & Habits) */
const PLANNER_KEY = "tlc_daily_planner_v1";
const DEFAULT_HABITS = [
  "Morning Prayer & Word",
  "Drink 64oz Water",
  "Move & Stretch Body",
  "Encourage Someone",
  "Evening Rest & Gratitude"
];

function getDayPlan(dateStr) {
  try {
    const all = JSON.parse(localStorage.getItem(PLANNER_KEY) || "{}");
    return all[dateStr] || {
      priorities: [
        { text: "", done: false },
        { text: "", done: false },
        { text: "", done: false }
      ],
      rhythm: { morning: "", afternoon: "", evening: "" },
      habits: {}
    };
  } catch {
    return { priorities: [{ text: "", done: false }, { text: "", done: false }, { text: "", done: false }], rhythm: { morning: "", afternoon: "", evening: "" }, habits: {} };
  }
}

function saveDayPlan(dateStr, plan) {
  try {
    const all = JSON.parse(localStorage.getItem(PLANNER_KEY) || "{}");
    all[dateStr] = plan;
    localStorage.setItem(PLANNER_KEY, JSON.stringify(all));
  } catch (e) { console.warn("Planner save failed", e); }
}

function togglePriorityDone(dateStr, idx) {
  const plan = getDayPlan(dateStr);
  plan.priorities[idx].done = !plan.priorities[idx].done;
  saveDayPlan(dateStr, plan);
  if (typeof render === "function") render();
}

function updatePriorityText(dateStr, idx, value) {
  const plan = getDayPlan(dateStr);
  plan.priorities[idx].text = value;
  saveDayPlan(dateStr, plan);
}

function updateRhythmText(dateStr, slot, value) {
  const plan = getDayPlan(dateStr);
  plan.rhythm[slot] = value;
  saveDayPlan(dateStr, plan);
}

function toggleHabitCheck(dateStr, habitName) {
  const plan = getDayPlan(dateStr);
  plan.habits[habitName] = !plan.habits[habitName];
  saveDayPlan(dateStr, plan);
  if (typeof render === "function") render();
}

function renderDailyPlannerSpread(dateStr) {
  const d = dateStr || (typeof today === "function" ? today() : "today");
  const plan = getDayPlan(d);

  const prioritiesHtml = plan.priorities.map((p, i) => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
      <input type="checkbox" ${p.done ? "checked" : ""}
        onchange="togglePriorityDone('${d}', ${i})"
        style="width:18px;height:18px;accent-color:#0f4a53;cursor:pointer;flex-shrink:0;">
      <input type="text" value="${(p.text || "").replace(/"/g, "&quot;")}"
        placeholder="Priority #${i + 1} for today..."
        oninput="updatePriorityText('${d}', ${i}, this.value)"
        style="flex:1;font-size:0.95rem;${p.done ? "text-decoration:line-through;opacity:0.6;" : ""}">
    </div>
  `).join("");

  const rhythmSlots = [
    { key: "morning", label: "🌅 Morning" },
    { key: "afternoon", label: "☀️ Afternoon" },
    { key: "evening", label: "🕯️ Evening" }
  ];

  const rhythmHtml = rhythmSlots.map((s) => `
    <div style="margin-bottom:8px;">
      <div style="font-size:0.78rem;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#1b6b78;margin-bottom:2px;">${s.label}</div>
      <input type="text" value="${(plan.rhythm[s.key] || "").replace(/"/g, "&quot;")}"
        placeholder="Focus or schedule for ${s.key}..."
        oninput="updateRhythmText('${d}', '${s.key}', this.value)"
        style="width:100%;font-size:0.92rem;">
    </div>
  `).join("");

  const habitsHtml = DEFAULT_HABITS.map((hb) => {
    const checked = !!plan.habits[hb];
    return `
      <label style="display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;border:1px solid rgba(198,156,58,0.45);background:${checked ? "rgba(15,74,83,0.1)" : "rgba(255,250,240,0.65)"};cursor:pointer;font-size:0.86rem;font-weight:${checked ? "600" : "500"};color:#142b44;">
        <input type="checkbox" ${checked ? "checked" : ""}
          onchange="toggleHabitCheck('${d}', '${hb.replace(/'/g, "\\'")}')"
          style="width:16px;height:16px;accent-color:#c69c3a;cursor:pointer;">
        <span style="${checked ? "text-decoration:line-through;opacity:0.75;" : ""}">${hb}</span>
      </label>
    `;
  }).join("");

  return `
    <div class="card" style="margin-top:16px;padding:18px 20px;">
      <div class="hd" style="margin-bottom:12px;">
        <h3>Daily Planner</h3>
        <span class="tag gold">Today's Rhythm</span>
      </div>
      <div class="grid g2" style="gap:16px;">
        <div>
          <div class="ey" style="margin-bottom:8px;color:#0f4a53;">Top 3 Priorities</div>
          ${prioritiesHtml}
        </div>
        <div>
          <div class="ey" style="margin-bottom:8px;color:#0f4a53;">Daily Rhythm</div>
          ${rhythmHtml}
        </div>
      </div>
      <div style="margin-top:14px;padding-top:12px;border-top:1px dashed rgba(198,156,58,0.5);">
        <div class="ey" style="margin-bottom:8px;color:#0f4a53;">Daily Habit Checkboxes</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:8px;">
          ${habitsHtml}
        </div>
      </div>
    </div>
  `;
}
