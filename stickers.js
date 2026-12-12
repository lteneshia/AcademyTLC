/* stickers.js — Part 1 of 2: Transparent Background Slicer */
const STICKER_CATEGORIES = [
  { id: "faith-and-fellowship", label: "Faith & People", prefix: "people-", max: 16 },
  { id: "scripture", label: "Scripture", prefix: "scripture-", max: 12 },
  { id: "florals-and-gold", label: "Florals & Gold", prefix: "gold-", max: 10 },
  { id: "daily-life", label: "Daily Life", prefix: "life-", max: 20 },
  { id: "tabs-and-dates", label: "Tabs & Dates", prefix: "tab-", max: 10 },
  { id: "holidays", label: "Holidays", prefix: "holiday-", max: 8 }
];

const STICKER_STORAGE_KEY = "tlc_placed_stickers_v2";
const SLICED_CACHE = {};
let activeStickerCat = STICKER_CATEGORIES[0].id;
let selectedStickerUid = null;

function getStickerPageKey() {
  const view = (typeof UI !== "undefined" && UI.view) ? UI.view : "today";
  const date = (typeof getActiveSpreadDate === "function") ? getActiveSpreadDate() : (typeof today === "function" ? today() : "default");
  return `${view}_${date}`;
}

function loadPageStickers() {
  try { return JSON.parse(localStorage.getItem(STICKER_STORAGE_KEY) || "{}")[getStickerPageKey()] || []; }
  catch { return []; }
}

function savePageStickers(list) {
  try {
    const all = JSON.parse(localStorage.getItem(STICKER_STORAGE_KEY) || "{}");
    all[getStickerPageKey()] = list;
    localStorage.setItem(STICKER_STORAGE_KEY, JSON.stringify(all));
  } catch (e) {}
}

function tryLoadImage(basePath) {
  const exts = [".png", ".jpg", ".jpeg", ".webp"];
  return new Promise((resolve) => {
    let i = 0;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => { i++; if (i < exts.length) img.src = basePath + exts[i]; else resolve(null); };
    img.src = basePath + exts[0];
  });
}

function makeStickerTransparent(cv) {
  const w = cv.width, h = cv.height, ctx = cv.getContext("2d");
  const imgData = ctx.getImageData(0, 0, w, h), d = imgData.data;
  const vis = new Uint8Array(w * h), stack = [];
  const isSheetGray = (i) => {
    const p = i * 4, r = d[p], g = d[p + 1], b = d[p + 2];
    return Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && r > 85 && r < 230;
  };
  for (let x = 0; x < w; x++) {
    if (isSheetGray(x)) { vis[x] = 1; stack.push(x); }
    const bIdx = (h - 1) * w + x;
    if (isSheetGray(bIdx)) { vis[bIdx] = 1; stack.push(bIdx); }
  }
  for (let y = 0; y < h; y++) {
    const lIdx = y * w, rIdx = y * w + (w - 1);
    if (isSheetGray(lIdx)) { vis[lIdx] = 1; stack.push(lIdx); }
    if (isSheetGray(rIdx)) { vis[rIdx] = 1; stack.push(rIdx); }
  }
  while (stack.length) {
    const cur = stack.pop(), cx = cur % w, cy = (cur / w) | 0;
    d[cur * 4 + 3] = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let k = 0; k < 4; k++) {
      const nx = cx + dirs[k][0], ny = cy + dirs[k][1];
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const ni = ny * w + nx;
        if (!vis[ni] && isSheetGray(ni)) { vis[ni] = 1; stack.push(ni); }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return cv.toDataURL("image/png");
}

function sliceStickerImage(img) {
  const maxDim = 760, scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const ctx = cv.getContext("2d");
  ctx.drawImage(img, 0, 0, w, h);

  const { data } = ctx.getImageData(0, 0, w, h);
  const mask = new Uint8Array(w * h);
  const padX = Math.round(w * 0.04), padY = Math.round(h * 0.04);

  for (let y = padY; y < h - padY; y++) {
    for (let x = padX; x < w - padX; x++) {
      const i = y * w + x, p = i * 4, r = data[p], g = data[p + 1], b = data[p + 2], a = data[p + 3];
      const isGray = Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && r > 85 && r < 230;
      if (a > 40 && !isGray) mask[i] = 1;
    }
  }

  const visited = new Uint8Array(w * h), boxes = [];
  for (let y = padY; y < h - padY; y++) {
    for (let x = padX; x < w - padX; x++) {
      const idx = y * w + x;
      if (!mask[idx] || visited[idx]) continue;
      let minX = x, maxX = x, minY = y, maxY = y, count = 0;
      const stack = [idx];
      visited[idx] = 1;
      while (stack.length) {
        const cur = stack.pop(), cx = cur % w, cy = (cur / w) | 0;
        count++;
        if (cx < minX) minX = cx; if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy; if (cy > maxY) maxY = cy;
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx >= padX && nx < w - padX && ny >= padY && ny < h - padY) {
              const ni = ny * w + nx;
              if (mask[ni] && !visited[ni]) { visited[ni] = 1; stack.push(ni); }
            }
          }
        }
      }
      const bw = maxX - minX, bh = maxY - minY;
      if (count > 90 && bw > 20 && bh > 20 && bw < w * 0.75 && bh < h * 0.75) boxes.push({ minX, minY, maxX, maxY });
    }
  }

  if (boxes.length <= 1) {
    const single = document.createElement("canvas");
    single.width = img.width; single.height = img.height;
    single.getContext("2d").drawImage(img, 0, 0);
    return [makeStickerTransparent(single)];
  }
  boxes.sort((a, b) => Math.abs(a.minY - b.minY) > 30 ? a.minY - b.minY : a.minX - b.minX);

  return boxes.map((b) => {
    const sx = Math.max(0, Math.round(b.minX / scale) - 6);
    const sy = Math.max(0, Math.round(b.minY / scale) - 6);
    const sw = Math.min(img.width - sx, Math.round((b.maxX - b.minX) / scale) + 12);
    const sh = Math.min(img.height - sy, Math.round((b.maxY - b.minY) / scale) + 12);
    const out = document.createElement("canvas");
    out.width = sw; out.height = sh;
    out.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    return makeStickerTransparent(out);
  });
}
/* stickers.js — Part 2 of 2: Category Loader, Placement Layer & Drawer */
async function getCategoryStickers(cat) {
  if (SLICED_CACHE[cat.id]) return SLICED_CACHE[cat.id];
  const results = [];
  for (let i = 1; i <= cat.max; i++) {
    const img = await tryLoadImage(`./assets/stickers/${cat.id}/${cat.prefix}${i}`);
    if (img) results.push(...sliceStickerImage(img));
  }
  SLICED_CACHE[cat.id] = results;
  return results;
}

function renderPlacedStickers() {
  const main = document.getElementById("main");
  if (!main) return;
  let layer = document.getElementById("journalStickerLayer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "journalStickerLayer";
    layer.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:25;overflow:hidden;";
    main.appendChild(layer);
    main.addEventListener("pointerdown", (e) => {
      if (!e.target.closest(".placed-sticker")) { selectedStickerUid = null; renderPlacedStickers(); }
    });
  }
  const items = loadPageStickers();
  layer.innerHTML = "";
  items.forEach((st) => {
    const isSel = st.uid === selectedStickerUid;
    const wrap = document.createElement("div");
    wrap.className = "placed-sticker";
    wrap.style.cssText = `position:absolute;left:${st.x}%;top:${st.y}px;width:${st.w}px;transform:translate(-50%,-50%) rotate(${st.rot || 0}deg);pointer-events:auto;cursor:grab;user-select:none;touch-action:none;${isSel ? "outline:1.5px dashed #c69c3a;border-radius:8px;" : ""}`;
    wrap.innerHTML = `<img src="${st.src}" alt="" draggable="false" style="width:100%;height:auto;display:block;pointer-events:none;">` +
      (isSel ? `<div style="position:absolute;top:-30px;left:50%;transform:translateX(-50%);display:flex;gap:4px;background:#142b44;padding:3px 6px;border-radius:999px;">
        <button type="button" data-act="smaller" style="color:#fff;background:none;border:none;cursor:pointer;">−</button>
        <button type="button" data-act="bigger" style="color:#fff;background:none;border:none;cursor:pointer;">+</button>
        <button type="button" data-act="rot" style="color:#f5d77f;background:none;border:none;cursor:pointer;">↻</button>
        <button type="button" data-act="del" style="color:#ff8a80;background:none;border:none;cursor:pointer;">✕</button>
      </div>` : "");
    wrap.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      const act = e.target.dataset && e.target.dataset.act;
      if (act) {
        if (act === "smaller") st.w = Math.max(36, st.w - 14);
        if (act === "bigger") st.w = Math.min(240, st.w + 14);
        if (act === "rot") st.rot = ((st.rot || 0) + 15) % 360;
        if (act === "del") { savePageStickers(items.filter(x => x.uid !== st.uid)); selectedStickerUid = null; renderPlacedStickers(); return; }
        savePageStickers(items); renderPlacedStickers(); return;
      }
      selectedStickerUid = st.uid; renderPlacedStickers();
      const rect = layer.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = st.x, oy = st.y;
      const move = (mv) => {
        st.x = Math.max(4, Math.min(96, ox + ((mv.clientX - sx) / rect.width) * 100));
        st.y = Math.max(20, oy + (mv.clientY - sy));
        wrap.style.left = `${st.x}%`; wrap.style.top = `${st.y}px`;
      };
      const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); savePageStickers(items); };
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    });
    layer.appendChild(wrap);
  });
}

async function openStickerDrawer() {
  let drawer = document.getElementById("tlcStickerDrawer");
  if (!drawer) {
    drawer = document.createElement("div");
    drawer.id = "tlcStickerDrawer";
    drawer.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9600;background:#faf4e8;border-top:2px solid #c69c3a;border-radius:20px 20px 0 0;padding:16px;max-height:54vh;display:flex;flex-direction:column;box-shadow:0 -10px 30px rgba(0,0,0,.28);";
    document.body.appendChild(drawer);
  }
  const cat = STICKER_CATEGORIES.find(c => c.id === activeStickerCat) || STICKER_CATEGORIES[0];
  drawer.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
      <strong style="color:#142b44;">Journal Stickers</strong>
      <button type="button" onclick="document.getElementById('tlcStickerDrawer').style.display='none'" style="background:none;border:none;font-size:22px;color:#142b44;cursor:pointer;">&times;</button>
    </div>
    <div style="display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;">
      ${STICKER_CATEGORIES.map(c => `<button type="button" onclick="activeStickerCat='${c.id}';openStickerDrawer();" style="white-space:nowrap;padding:5px 12px;border-radius:999px;border:1px solid #c69c3a;font-size:.8rem;font-weight:600;cursor:pointer;background:${c.id === activeStickerCat ? '#142b44' : '#fffaf0'};color:${c.id === activeStickerCat ? '#fffaf0' : '#142b44'};">${c.label}</button>`).join("")}
    </div>
    <div id="stickerDrawerGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:10px;overflow-y:auto;"><p class="mu sm">Slicing stickers...</p></div>`;
  drawer.style.display = "flex";

  const urls = await getCategoryStickers(cat);
  const grid = drawer.querySelector("#stickerDrawerGrid");
  grid.innerHTML = urls.map(src => `<button type="button" style="background:rgba(255,255,255,.78);border:1px solid rgba(198,156,58,.4);border-radius:12px;padding:6px;cursor:pointer;"><img src="${src}" style="width:100%;height:64px;object-fit:contain;display:block;"></button>`).join("") || `<p class="mu sm">No stickers found in ${cat.label}.</p>`;
  grid.querySelectorAll("button").forEach((btn, idx) => {
    btn.onclick = () => {
      const list = loadPageStickers(), uid = "st_" + Date.now();
      list.push({ uid, src: urls[idx], x: 50, y: Math.round(window.scrollY + 220), w: 92, rot: 0 });
      savePageStickers(list); selectedStickerUid = uid; renderPlacedStickers();
      drawer.style.display = "none";
    };
  });
}
