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
