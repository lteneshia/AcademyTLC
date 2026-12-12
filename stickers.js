/* stickers.js — Multi-Extension Sticker Drawer & Interactive Placement */
const STICKER_CATEGORIES = [
  { id: "faith-and-fellowship", label: "Faith & People", prefix: "people-", count: 13 },
  { id: "scripture", label: "Scripture", prefix: "scripture-", count: 9 },
  { id: "florals-and-gold", label: "Florals & Gold", prefix: "gold-", count: 5 },
  { id: "daily-life", label: "Daily Life", prefix: "life-", count: 16 },
  { id: "tabs-and-dates", label: "Tabs & Dates", prefix: "tab-", count: 5 },
  { id: "holidays", label: "Holidays", prefix: "holiday-", count: 3 }
];

const STICKER_STORAGE_KEY = "tlc_placed_stickers_v1";
let activeStickerCat = STICKER_CATEGORIES[0].id;
let selectedStickerUid = null;

function resolveStickerImg(imgEl, basePath) {
  const exts = [".png", ".jpg", ".jpeg", ".webp"];
  let idx = 0;
  imgEl.onerror = () => {
    idx++;
    if (idx < exts.length) {
      imgEl.src = basePath + exts[idx];
    } else if (imgEl.parentElement) {
      imgEl.parentElement.style.display = "none";
    }
  };
  imgEl.src = basePath + exts[0];
}

function getStickerPageKey() {
  const view = (typeof UI !== "undefined" && UI.view) ? UI.view : "today";
  const date = (typeof UI !== "undefined" && UI.selectedCalDate) ? UI.selectedCalDate : (typeof today === "function" ? today() : "default");
  return `${view}_${date}`;
}

function loadPageStickers() {
  try {
    const all = JSON.parse(localStorage.getItem(STICKER_STORAGE_KEY) || "{}");
    return all[getStickerPageKey()] || [];
  } catch { return []; }
}

function savePageStickers(list) {
  try {
    const all = JSON.parse(localStorage.getItem(STICKER_STORAGE_KEY) || "{}");
    all[getStickerPageKey()] = list;
    localStorage.setItem(STICKER_STORAGE_KEY, JSON.stringify(all));
  } catch (e) {}
}

function ensureStickerLayer() {
  const main = document.getElementById("main");
  if (!main) return null;
  let layer = document.getElementById("journalStickerLayer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "journalStickerLayer";
    layer.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:25;overflow:hidden;";
    main.appendChild(layer);
    main.addEventListener("pointerdown", (e) => {
      if (!e.target.closest(".placed-sticker")) {
        selectedStickerUid = null;
        renderPlacedStickers();
      }
    });
  }
  return layer;
}

function renderPlacedStickers() {
  const layer = ensureStickerLayer();
  if (!layer) return;
  const items = loadPageStickers();
  layer.innerHTML = "";

  items.forEach((st) => {
    const isSel = st.uid === selectedStickerUid;
    const wrap = document.createElement("div");
    wrap.className = "placed-sticker";
    wrap.style.cssText = `position:absolute;left:${st.x}%;top:${st.y}px;width:${st.w}px;transform:translate(-50%,-50%) rotate(${st.rot || 0}deg);pointer-events:auto;cursor:grab;user-select:none;touch-action:none;${isSel ? "outline:1.5px dashed #c69c3a;border-radius:8px;" : ""}`;
    wrap.innerHTML = `<img src="${st.src}" alt="" draggable="false" style="width:100%;height:auto;display:block;pointer-events:none;">` +
      (isSel ? `<div style="position:absolute;top:-30px;left:50%;transform:translateX(-50%);display:flex;gap:4px;background:#142b44;padding:3px 6px;border-radius:999px;box-shadow:0 3px 8px rgba(0,0,0,.3);">
        <button type="button" data-act="smaller" style="color:#fff;background:none;border:none;font-size:12px;cursor:pointer;">−</button>
        <button type="button" data-act="bigger" style="color:#fff;background:none;border:none;font-size:12px;cursor:pointer;">+</button>
        <button type="button" data-act="rot" style="color:#f5d77f;background:none;border:none;font-size:12px;cursor:pointer;">↻</button>
        <button type="button" data-act="del" style="color:#ff8a80;background:none;border:none;font-size:12px;cursor:pointer;">✕</button>
      </div>` : "");

    wrap.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      const act = e.target.dataset && e.target.dataset.act;
      if (act) {
        if (act === "smaller") st.w = Math.max(36, st.w - 14);
        if (act === "bigger") st.w = Math.min(240, st.w + 14);
        if (act === "rot") st.rot = ((st.rot || 0) + 15) % 360;
        if (act === "del") {
          savePageStickers(items.filter(x => x.uid !== st.uid));
          selectedStickerUid = null;
          renderPlacedStickers();
          return;
        }
        savePageStickers(items);
        renderPlacedStickers();
        return;
      }
      selectedStickerUid = st.uid;
      renderPlacedStickers();
      const rect = layer.getBoundingClientRect();
      const startX = e.clientX, startY = e.clientY, origX = st.x, origY = st.y;
      const onMove = (mv) => {
        st.x = Math.max(4, Math.min(96, origX + ((mv.clientX - startX) / rect.width) * 100));
        st.y = Math.max(20, origY + (mv.clientY - startY));
        wrap.style.left = `${st.x}%`;
        wrap.style.top = `${st.y}px`;
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        savePageStickers(items);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
    layer.appendChild(wrap);
  });
}

function addStickerToPage(src) {
  const list = loadPageStickers();
  const uid = "st_" + Date.now();
  list.push({ uid, src, x: 50, y: Math.round(window.scrollY + 220), w: 92, rot: 0 });
  savePageStickers(list);
  selectedStickerUid = uid;
  renderPlacedStickers();
  closeStickerDrawer();
}

function openStickerDrawer() {
  let drawer = document.getElementById("tlcStickerDrawer");
  if (!drawer) {
    drawer = document.createElement("div");
    drawer.id = "tlcStickerDrawer";
    drawer.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9600;background:#faf4e8;border-top:2px solid #c69c3a;border-radius:20px 20px 0 0;padding:16px;max-height:52vh;display:flex;flex-direction:column;box-shadow:0 -10px 30px rgba(0,0,0,.28);";
    document.body.appendChild(drawer);
  }
  const cat = STICKER_CATEGORIES.find(c => c.id === activeStickerCat) || STICKER_CATEGORIES[0];
  drawer.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <strong style="color:#142b44;font-size:1rem;">Journal Stickers</strong>
      <button type="button" onclick="closeStickerDrawer()" style="background:none;border:none;font-size:22px;color:#142b44;cursor:pointer;">&times;</button>
    </div>
    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:10px;">
      ${STICKER_CATEGORIES.map(c => `<button type="button" onclick="activeStickerCat='${c.id}';openStickerDrawer();" style="white-space:nowrap;padding:6px 12px;border-radius:999px;border:1px solid #c69c3a;font-size:.8rem;font-weight:600;cursor:pointer;background:${c.id === activeStickerCat ? '#142b44' : '#fffaf0'};color:${c.id === activeStickerCat ? '#fffaf0' : '#142b44'};">${c.label}</button>`).join("")}
    </div>
    <div id="stickerDrawerGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:10px;overflow-y:auto;"></div>`;

  const grid = drawer.querySelector("#stickerDrawerGrid");
  for (let i = 1; i <= cat.count; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.style.cssText = "background:rgba(255,255,255,.75);border:1px solid rgba(198,156,58,.4);border-radius:12px;padding:8px;cursor:pointer;";
    const img = document.createElement("img");
    img.style.cssText = "width:100%;height:64px;object-fit:contain;display:block;";
    resolveStickerImg(img, `./assets/stickers/${cat.id}/${cat.prefix}${i}`);
    btn.onclick = () => addStickerToPage(img.src);
    btn.appendChild(img);
    grid.appendChild(btn);
  }
  drawer.style.display = "flex";
}

function closeStickerDrawer() {
  const drawer = document.getElementById("tlcStickerDrawer");
  if (drawer) drawer.style.display = "none";
}
