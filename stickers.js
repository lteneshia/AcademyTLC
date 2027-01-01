/* stickers.js — Part 1 of 2: Fast Parallel Loader, Background Preload & Slicer */
const STICKER_CATEGORIES = [
  { id: "favorites", label: "★ Favorites", isFav: true },
  { id: "faith-and-fellowship", label: "Faith & People", prefix: "people-", count: 16 },
  { id: "scripture", label: "Scripture", prefix: "scripture-", count: 12 },
  { id: "florals-and-gold", label: "Florals & Gold", prefix: "gold-", count: 10 },
  { id: "daily-life", label: "Daily Life", prefix: "life-", count: 20 },
  { id: "tabs-and-dates", label: "Tabs & Dates", prefix: "tab-", count: 10 },
  { id: "holidays", label: "Holidays", prefix: "holiday-", count: 8 }
];

const STICKER_STORAGE_KEY = "tlc_placed_stickers_v2";
const FAVORITE_STICKERS_KEY = "tlc_favorite_stickers_v1";
const SLICED_CACHE = {};
const PENDING_CACHE = {};
let activeStickerCat = "faith-and-fellowship";
let selectedStickerUid = null;

function getStickerPageKey() {
  const view = (typeof UI !== "undefined" && UI.view) ? UI.view : "today";
  const sub = (view === "today" && UI.dayPage) ? `_${UI.dayPage}` : "";
  const date = (typeof getActiveSpreadDate === "function") ? getActiveSpreadDate() : (typeof today === "function" ? today() : "default");
  return `${view}${sub}_${date}`;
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

function getFavoriteStickers() {
  try { return JSON.parse(localStorage.getItem(FAVORITE_STICKERS_KEY) || "[]"); }
  catch { return []; }
}

function toggleFavoriteSticker(src) {
  const favs = getFavoriteStickers();
  const idx = favs.indexOf(src);
  if (idx >= 0) favs.splice(idx, 1);
  else favs.unshift(src);
  localStorage.setItem(FAVORITE_STICKERS_KEY, JSON.stringify(favs));
  if (typeof toast === "function") toast(idx >= 0 ? "Removed from Favorites" : "★ Added to Favorites!");
}

function loadStickerFast(basePath) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => {
      const png = new Image();
      png.crossOrigin = "anonymous";
      png.onload = () => resolve(png);
      png.onerror = () => resolve(null);
      png.src = basePath + ".png";
    };
    img.src = basePath + ".jpg";
  });
}



function isStickerBg(r, g, b, a) {
  if (a <= 40) return true;
  return Math.abs(r - g) < 18 && Math.abs(g - b) < 18 && r > 85 && r < 235;
}



function makeStickerTransparent(cv) {
  const w = cv.width, h = cv.height, ctx = cv.getContext("2d");
  const imgData = ctx.getImageData(0, 0, w, h), d = imgData.data;
  const vis = new Uint8Array(w * h), stack = [];
  const isBg = (i) => {
    const p = i * 4;
    return isStickerBg(d[p], d[p + 1], d[p + 2], d[p + 3]);
  };
  for (let x = 0; x < w; x++) {
    if (isBg(x)) { vis[x] = 1; stack.push(x); }
    const bIdx = (h - 1) * w + x;
    if (isBg(bIdx)) { vis[bIdx] = 1; stack.push(bIdx); }
  }
  for (let y = 0; y < h; y++) {
    const lIdx = y * w, rIdx = y * w + (w - 1);
    if (isBg(lIdx)) { vis[lIdx] = 1; stack.push(lIdx); }
    if (isBg(rIdx)) { vis[rIdx] = 1; stack.push(rIdx); }
  }
  while (stack.length) {
    const cur = stack.pop(), cx = cur % w, cy = (cur / w) | 0;
    d[cur * 4 + 3] = 0;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let k = 0; k < 4; k++) {
      const nx = cx + dirs[k][0], ny = cy + dirs[k][1];
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const ni = ny * w + nx;
        if (!vis[ni] && isBg(ni)) { vis[ni] = 1; stack.push(ni); }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
  return cv.toDataURL("image/png");
}

function sliceStickerImage(img) {
  const maxDim = 420, scale = Math.min(1, maxDim / Math.max(img.width, img.height));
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
      const i = y * w + x, p = i * 4;
      if (!isStickerBg(data[p], data[p + 1], data[p + 2], data[p + 3])) mask[i] = 1;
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
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const nx = cx + dx, ny = cy + dy;
            if (nx >= padX && nx < w - padX && ny >= padY && ny < h - padY) {
              const ni = ny * w + nx;
              if (mask[ni] && !visited[ni]) { visited[ni] = 1; stack.push(ni); }
            }
          }
        }
      }
      const bw = maxX - minX, bh = maxY - minY;
      if (count > 35 && bw > 12 && bh > 12 && bw < w * 0.75 && bh < h * 0.75) boxes.push({ minX, minY, maxX, maxY });
    }
  }

  const outScale = Math.min(1, 900 / Math.max(img.width, img.height));
  if (boxes.length <= 1) {
    const single = document.createElement("canvas");
    single.width = Math.round(img.width * outScale);
    single.height = Math.round(img.height * outScale);
    single.getContext("2d").drawImage(img, 0, 0, single.width, single.height);
    return [makeStickerTransparent(single)];
  }
  boxes.sort((a, b) => Math.abs(a.minY - b.minY) > 18 ? a.minY - b.minY : a.minX - b.minX);

  return boxes.map((b) => {
    const sx = Math.max(0, Math.round(b.minX / scale) - 6);
    const sy = Math.max(0, Math.round(b.minY / scale) - 6);
    const sw = Math.min(img.width - sx, Math.round((b.maxX - b.minX) / scale) + 12);
    const sh = Math.min(img.height - sy, Math.round((b.maxY - b.minY) / scale) + 12);
    const out = document.createElement("canvas");
    out.width = Math.max(1, Math.round(sw * outScale));
    out.height = Math.max(1, Math.round(sh * outScale));
    out.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, out.width, out.height);
    return makeStickerTransparent(out);
  });
}


/* stickers.js — Part 2 of 2: Free Corner Resize, Free Rotate, Favorites & Drawer */
/* IndexedDB Cache for Instant Sliced Transparent Stickers */
const STICKER_IDB_NAME = "tlc_sliced_stickers_v1";
const STICKER_IDB_STORE = "categories";

function openStickerCacheDb() {
  return new Promise((resolve) => {
    if (!window.indexedDB) { resolve(null); return; }
    const req = indexedDB.open(STICKER_IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STICKER_IDB_STORE)) {
        db.createObjectStore(STICKER_IDB_STORE);
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = () => resolve(null);
  });
}

async function readCachedStickersIdb(catId) {
  const db = await openStickerCacheDb();
  if (!db) return null;
  return new Promise((resolve) => {
    const tx = db.transaction(STICKER_IDB_STORE, "readonly");
    const req = tx.objectStore(STICKER_IDB_STORE).get(catId);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => resolve(null);
  });
}

async function writeCachedStickersIdb(catId, urls) {
  const db = await openStickerCacheDb();
  if (!db || !urls || !urls.length) return;
  try {
    const tx = db.transaction(STICKER_IDB_STORE, "readwrite");
    tx.objectStore(STICKER_IDB_STORE).put(urls, catId);
  } catch (e) {}
}

async function getCategoryStickers(cat) {
  if (cat.isFav) return getFavoriteStickers();
  if (SLICED_CACHE[cat.id]) return SLICED_CACHE[cat.id];
  if (PENDING_CACHE[cat.id]) return PENDING_CACHE[cat.id];

  PENDING_CACHE[cat.id] = (async () => {
    const cached = await readCachedStickersIdb(cat.id);
    if (cached && cached.length) {
      SLICED_CACHE[cat.id] = cached;
      delete PENDING_CACHE[cat.id];
      return cached;
    }

    const jobs = [];
    for (let i = 1; i <= (cat.count || 16); i++) {
      jobs.push(loadStickerFast(`./assets/stickers/${cat.id}/${cat.prefix}${i}`));
    }
    const imgs = await Promise.all(jobs);
    const results = [];
    for (const img of imgs) {
      if (img) {
        results.push(...sliceStickerImage(img));
        await new Promise((r) => setTimeout(r, 12)); // Yield briefly so UI never freezes
      }
    }
    SLICED_CACHE[cat.id] = results;
    await writeCachedStickersIdb(cat.id, results);
    delete PENDING_CACHE[cat.id];
    return results;
  })();

  return PENDING_CACHE[cat.id];
}

// Warm up sticker cache gently one category at a time after launch
window.addEventListener("load", () => {
  setTimeout(async () => {
    for (const cat of STICKER_CATEGORIES) {
      if (!cat.isFav) {
        await getCategoryStickers(cat);
        await new Promise((r) => setTimeout(r, 250));
      }
    }
  }, 1800);
});




function renderPlacedStickers() {
  const main = document.getElementById("main");
  if (!main) return;
  let layer = document.getElementById("journalStickerLayer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "journalStickerLayer";
    layer.style.cssText = "position:absolute;inset:0;pointer-events:none;z-index:55;overflow:hidden;";
    main.appendChild(layer);
    main.addEventListener("pointerdown", (e) => {
      if (!e.target.closest(".placed-sticker") && selectedStickerUid) {
        selectedStickerUid = null;
        renderPlacedStickers();
      }
    });
  }
  const items = loadPageStickers(), favs = getFavoriteStickers();
  layer.innerHTML = "";
  items.forEach((st, idx) => {
    const isSel = st.uid === selectedStickerUid, isFav = favs.indexOf(st.src) >= 0;
    const sx = st.flipH ? -1 : 1, sy = st.flipV ? -1 : 1;
    const wrap = document.createElement("div");
    wrap.className = "placed-sticker";
    wrap.style.cssText = `position:absolute;left:${st.x}%;top:${st.y}px;width:${st.w}px;z-index:${10 + idx};transform:translate(-50%,-50%) rotate(${st.rot || 0}deg);pointer-events:auto;cursor:grab;user-select:none;touch-action:none;${isSel ? "outline:1.5px dashed #c69c3a;border-radius:8px;" : ""}`;
    wrap.innerHTML = `<img src="${st.src}" alt="" draggable="false" style="width:100%;height:auto;display:block;pointer-events:none;transform:scale(${sx},${sy});">` +
      (isSel ? `
        <button type="button" data-act="rot-drag" title="Drag to rotate" style="position:absolute;top:-26px;left:50%;transform:translateX(-50%);width:24px;height:24px;border-radius:50%;background:#142b44;color:#f5d77f;border:1.5px solid #c69c3a;font-size:13px;cursor:grab;display:grid;place-items:center;">↻</button>
        <button type="button" data-act="fav" title="Favorite" style="position:absolute;top:-12px;left:-12px;width:22px;height:22px;border-radius:50%;background:#fffdf8;color:${isFav ? "#d89b3c" : "#888"};border:1px solid #c69c3a;font-size:12px;cursor:pointer;display:grid;place-items:center;">★</button>
        <button type="button" data-act="del" title="Delete" style="position:absolute;top:-12px;right:-12px;width:22px;height:22px;border-radius:50%;background:#a23b3b;color:#fff;border:1px solid #fff;font-size:11px;cursor:pointer;display:grid;place-items:center;">✕</button>
        <div data-act="resize-drag" title="Drag corner to resize" style="position:absolute;bottom:-10px;right:-10px;width:20px;height:20px;border-radius:50%;background:#154c54;border:2px solid #f5d77f;cursor:nwse-resize;"></div>
        <div style="position:absolute;bottom:-34px;left:50%;transform:translateX(-50%);display:flex;gap:4px;background:#fffdf8;border:1px solid #c69c3a;border-radius:999px;padding:2px 6px;box-shadow:0 3px 10px rgba(0,0,0,0.16);white-space:nowrap;">
          <button type="button" data-act="layer-up" title="Bring Forward" style="border:0;background:none;font-size:11px;padding:2px 4px;cursor:pointer;">⬆️</button>
          <button type="button" data-act="layer-dn" title="Send Back" style="border:0;background:none;font-size:11px;padding:2px 4px;cursor:pointer;">⬇️</button>
          <button type="button" data-act="flip-h" title="Flip Horizontal" style="border:0;background:none;font-size:11px;padding:2px 4px;cursor:pointer;">↔️</button>
          <button type="button" data-act="flip-v" title="Flip Vertical" style="border:0;background:none;font-size:11px;padding:2px 4px;cursor:pointer;">↕️</button>
        </div>
      ` : "");

    wrap.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      const act = e.target.dataset && e.target.dataset.act;
      if (act === "del") { savePageStickers(items.filter(x => x.uid !== st.uid)); selectedStickerUid = null; renderPlacedStickers(); return; }
      if (act === "fav") { toggleFavoriteSticker(st.src); renderPlacedStickers(); return; }
      if (act === "flip-h") { st.flipH = !st.flipH; savePageStickers(items); renderPlacedStickers(); return; }
      if (act === "flip-v") { st.flipV = !st.flipV; savePageStickers(items); renderPlacedStickers(); return; }
      if (act === "layer-up" && idx < items.length - 1) {
        items.splice(idx, 1); items.splice(idx + 1, 0, st);
        savePageStickers(items); renderPlacedStickers(); return;
      }
      if (act === "layer-dn" && idx > 0) {
        items.splice(idx, 1); items.splice(idx - 1, 0, st);
        savePageStickers(items); renderPlacedStickers(); return;
      }

      selectedStickerUid = st.uid;
      if (act === "resize-drag") {
        const startX = e.clientX, startW = st.w;
        const onMove = (mv) => { st.w = Math.max(20, startW + (mv.clientX - startX) * 1.5); wrap.style.width = `${st.w}px`; };
        const onUp = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); savePageStickers(items); renderPlacedStickers(); };
        window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
        return;
      }
      if (act === "rot-drag") {
        const box = wrap.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
        const onMove = (mv) => { st.rot = Math.round(Math.atan2(mv.clientY - cy, mv.clientX - cx) * (180 / Math.PI) + 90); wrap.style.transform = `translate(-50%,-50%) rotate(${st.rot}deg)`; };
        const onUp = () => { window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerup", onUp); savePageStickers(items); renderPlacedStickers(); };
        window.addEventListener("pointermove", onMove); window.addEventListener("pointerup", onUp);
        return;
      }

      wrap.style.cursor = "grabbing";
      wrap.style.outline = "1.5px dashed #c69c3a";
      wrap.style.borderRadius = "8px";
      const rect = layer.getBoundingClientRect(), sx = e.clientX, sy = e.clientY, ox = st.x, oy = st.y;
      let moved = false;
      const move = (mv) => {
        moved = true;
        st.x = Math.max(2, Math.min(98, ox + ((mv.clientX - sx) / rect.width) * 100));
        st.y = Math.max(16, oy + (mv.clientY - sy));
        wrap.style.left = `${st.x}%`;
        wrap.style.top = `${st.y}px`;
      };
      const up = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        wrap.style.cursor = "grab";
        if (moved) savePageStickers(items);
        renderPlacedStickers();
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
    layer.appendChild(wrap);
  });
}


async function openStickerDrawer() {
  let drawer = document.getElementById("tlcStickerDrawer");
  let prevScroll = 0;
  if (!drawer) {
    drawer = document.createElement("div");
    drawer.id = "tlcStickerDrawer";
    drawer.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:9600;background:#faf4e8;border-top:2px solid #c69c3a;border-radius:20px 20px 0 0;padding:16px;height:52vh;display:flex;flex-direction:column;box-shadow:0 -10px 30px rgba(0,0,0,.28);";
    document.body.appendChild(drawer);
  } else {
    const oldBar = drawer.querySelector("#stickerCatBar");
    if (oldBar) prevScroll = oldBar.scrollLeft;
  }

  const cat = STICKER_CATEGORIES.find(c => c.id === activeStickerCat) || STICKER_CATEGORIES[1];
  drawer.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-shrink:0;margin-bottom:10px;">
      <strong style="color:#142b44;font-size:1.05rem;">Journal Stickers</strong>
      <button type="button" onclick="document.getElementById('tlcStickerDrawer').style.display='none'" style="background:none;border:none;font-size:22px;color:#142b44;cursor:pointer;">&times;</button>
    </div>
    <div id="stickerCatBar" style="display:flex;gap:8px;overflow-x:auto;flex-shrink:0;padding-bottom:10px;margin-bottom:8px;align-items:center;">
      ${STICKER_CATEGORIES.map(c => `<button type="button" data-cat="${c.id}" onclick="activeStickerCat='${c.id}';openStickerDrawer();" style="flex:0 0 auto;white-space:nowrap;padding:7px 14px;border-radius:999px;border:1.5px solid #c69c3a;font-size:0.82rem;font-weight:600;line-height:1.2;cursor:pointer;background:${c.id === activeStickerCat ? '#154c54' : '#fffdf8'};color:${c.id === activeStickerCat ? '#fffaf0' : '#142b44'};">${c.label}</button>`).join("")}
    </div>
    <div id="stickerDrawerGrid" style="flex:1;min-height:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:10px;overflow-y:auto;padding-right:4px;"><p class="mu sm">Loading stickers...</p></div>`;
  drawer.style.display = "flex";

  const catBar = drawer.querySelector("#stickerCatBar");
  if (catBar) {
    catBar.scrollLeft = prevScroll;
    const activeBtn = catBar.querySelector(`button[data-cat="${activeStickerCat}"]`);
    if (activeBtn && prevScroll === 0) {
      activeBtn.scrollIntoView({ behavior: "instant", inline: "nearest", block: "nearest" });
    }
  }

  const urls = await getCategoryStickers(cat), favs = getFavoriteStickers();
  const grid = drawer.querySelector("#stickerDrawerGrid");
  grid.innerHTML = urls.map((src, idx) => {
    const isFav = favs.indexOf(src) >= 0;
    return `<div style="position:relative;background:rgba(255,255,255,.85);border:1px solid rgba(198,156,58,.45);border-radius:12px;padding:8px;">
      <button type="button" data-fav="${idx}" title="Favorite" style="position:absolute;top:4px;right:4px;background:none;border:none;font-size:14px;color:${isFav ? '#d89b3c' : '#b8b0a2'};cursor:pointer;">★</button>
      <button type="button" data-pick="${idx}" style="width:100%;background:none;border:none;padding:0;cursor:pointer;"><img src="${src}" style="width:100%;height:64px;object-fit:contain;display:block;"></button>
    </div>`;
  }).join("") || `<p class="mu sm">${cat.isFav ? "Tap ★ on any sticker to save it to Favorites!" : "No stickers found in this category."}</p>`;

  grid.querySelectorAll("button[data-fav]").forEach(btn => {
    btn.onclick = (e) => { e.stopPropagation(); toggleFavoriteSticker(urls[+btn.dataset.fav]); openStickerDrawer(); };
  });
  grid.querySelectorAll("button[data-pick]").forEach(btn => {
    btn.onclick = () => {
      const mainEl = document.getElementById("main");
      const list = loadPageStickers(), uid = "st_" + Date.now();
      list.push({ uid, src: urls[+btn.dataset.pick], x: 50, y: Math.round((mainEl ? mainEl.scrollTop : 0) + 180), w: 96, rot: 0 });
      savePageStickers(list); selectedStickerUid = uid; renderPlacedStickers();
      drawer.style.display = "none";
    };
  });
}
