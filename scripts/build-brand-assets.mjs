// Builds derived brand assets from the master SVGs in /public/brand (branding.md §2.1):
//   stampede-patch-outlined.svg, stampede-lockup-outlined.svg  (live text -> glyph outlines)
//   stampede-patch.png (2000²), stampede-lockup.png and -transparent.png (2768×960),
//   apple-touch-icon.png (180²), og-image.png (1200×630)
//
// Layout comes from a real browser (so textPath, letter-spacing and kerning match exactly),
// glyph outlines come from the same font files via opentype.js.
// Run: npm run brand:assets   (set BROWSER_PATH if Edge/Chrome is not at the default path)

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import opentype from "opentype.js";
import wawoff2 from "wawoff2";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const brand = path.join(root, "public", "brand");
// Archivo variable font (weight + width axes): the logo uses the 125% "expanded" width.
const fontFile = path.join(root, "node_modules", "@fontsource-variable", "archivo", "files", "archivo-latin-standard-normal.woff2");
const fontBytes = fs.readFileSync(fontFile);

const BROWSER_CANDIDATES = [
  process.env.BROWSER_PATH,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const executablePath = BROWSER_CANDIDATES.find((p) => fs.existsSync(p));
if (!executablePath) throw new Error("No Chromium-based browser found; set BROWSER_PATH.");

const fontFaceCss =
  `@font-face{font-family:"Archivo";font-weight:100 900;font-stretch:62% 125%;font-style:normal;` +
  `src:url(data:font/woff2;base64,${fontBytes.toString("base64")}) format("woff2");}`;

const font = opentype.parse(toArrayBuffer(Buffer.from(await wawoff2.decompress(fontBytes))));
function toArrayBuffer(buf) {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

/** Serialise opentype.js path commands ourselves: toPathData() in v2 flips/optimises some glyphs incorrectly. */
function pathData(cmds) {
  const n = (v) => String(Math.round(v * 100) / 100);
  return cmds
    .map((c) => {
      switch (c.type) {
        case "M": case "L": return `${c.type}${n(c.x)} ${n(c.y)}`;
        case "Q": return `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`;
        case "C": return `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}`;
        case "Z": return "Z";
      }
    })
    .join("");
}

/** Strip the XML prolog and the network @import so the SVG can be inlined offline. */
const inlineable = (svg) => svg.replace(/<\?xml[^>]*>\s*/, "").replace(/<style>@import[^<]*<\/style>\s*/g, "");

const browser = await puppeteer.launch({ executablePath, headless: true });
const page = await browser.newPage();

async function setPage(html, width, height, scale = 1) {
  await page.setViewport({ width, height, deviceScaleFactor: scale });
  await page.setContent(
    `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaceCss}
     html,body{margin:0;padding:0;background:transparent}svg{display:block}</style></head><body>${html}</body></html>`,
    { waitUntil: "load" }
  );
  await page.evaluate(async () => {
    // Force every face used in the document to load before measuring/rendering.
    await Promise.all([...document.fonts].map((f) => f.load()));
    await document.fonts.ready;
  });
}

/** Replace each <text> in `svg` with outlined glyph paths, using browser-measured positions. */
async function outline(svg) {
  const clean = inlineable(svg);
  await setPage(clean, 1400, 900);
  const texts = await page.evaluate(() => {
    return [...document.querySelectorAll("text")].map((t) => {
      const cs = getComputedStyle(t);
      const fontSize = parseFloat(cs.fontSize);
      const family = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
      const weight = Number(cs.fontWeight);
      const width = parseFloat(cs.fontStretch) || 100;
      // lengthAdjust="spacingAndGlyphs" also stretches the letters themselves; measure by how much.
      let xScale = 1;
      if (t.getAttribute("lengthAdjust") === "spacingAndGlyphs") {
        const plain = t.cloneNode(true);
        plain.removeAttribute("textLength");
        t.after(plain);
        xScale = parseFloat(t.getAttribute("textLength")) / plain.getComputedTextLength();
        plain.remove();
      }
      // Map each character index to the fill of its nearest ancestor (tspan or text).
      const chars = [];
      const walker = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
      let i = 0;
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const el = node.parentElement;
        const fill = el.getAttribute("fill") || el.closest("[fill]")?.getAttribute("fill") || "#000";
        for (const ch of node.data) {
          if (ch.trim()) {
            const p = t.getStartPositionOfChar(i);
            chars.push({ ch, x: p.x, y: p.y, rot: t.getRotationOfChar(i), fill });
          }
          i++;
        }
      }
      return { fontSize, family, weight, width, xScale, chars, fill: t.getAttribute("fill"), content: t.textContent };
    });
  });

  let n = 0;
  return clean.replace(/<text\b[\s\S]*?<\/text>/g, () => {
    const t = texts[n++];
    if (t.family !== "Archivo") throw new Error(`Unexpected font ${t.family}`);
    const variation = { wght: t.weight, wdth: t.width };
    const r = (v) => Math.round(v * 100) / 100;
    const paths = t.chars
      .map((c) => {
        const d = pathData(font.charToGlyph(c.ch).getPath(0, 0, t.fontSize, { variation }, font).commands);
        const rot = Math.abs(c.rot) > 0.001 ? ` rotate(${r(c.rot)})` : "";
        const scale = Math.abs(t.xScale - 1) > 0.0005 ? ` scale(${t.xScale.toFixed(4)} 1)` : "";
        const fill = c.fill !== t.fill ? ` fill="${c.fill}"` : "";
        return `<path transform="translate(${r(c.x)} ${r(c.y)})${rot}${scale}"${fill} d="${d}"/>`;
      })
      .join("");
    return `<g fill="${t.fill}" aria-label="${t.content.trim()}">${paths}</g>`;
  });
}

const read = (f) => fs.readFileSync(path.join(brand, f), "utf8");
const write = (f, data) => {
  fs.writeFileSync(path.join(brand, f), data);
  console.log("wrote", path.relative(root, path.join(brand, f)));
};
const xmlHead = '<?xml version="1.0" encoding="UTF-8"?>\n';

const patchSvg = read("stampede-patch.svg");
const lockupSvg = read("stampede-lockup.svg");
// The lockup master has a full-size white background box; drop it where the background must show through.
const lockupClear = lockupSvg.replace('<rect width="1384" height="480" fill="#FFFFFF"/>', "");
if (lockupClear === lockupSvg) throw new Error("Lockup background rect not found");

const patchOutlined = await outline(patchSvg);
write("stampede-patch-outlined.svg", xmlHead + patchOutlined);
const lockupOutlined = await outline(lockupSvg);
write("stampede-lockup-outlined.svg", xmlHead + lockupOutlined);

async function shot(file, html, w, h, scale = 1, transparent = true) {
  await setPage(html, w, h, scale);
  await page.screenshot({ path: path.join(brand, file), omitBackground: transparent, clip: { x: 0, y: 0, width: w, height: h } });
  console.log("wrote", `public/brand/${file}`);
}

// 1. Patch PNG 2000×2000 (transparent outside the circle) and lockup PNGs, rendered with fonts loaded.
const sized = (svg, w, h) => inlineable(svg).replace(/<svg\b([^>]*?)width="\d+" height="\d+"/, `<svg$1width="${w}" height="${h}"`);
await shot("stampede-patch.png", sized(patchSvg, 800, 800), 800, 800, 2.5);
await shot("stampede-lockup-transparent.png", inlineable(lockupClear), 1384, 480, 2);
await shot("stampede-lockup.png", `<div style="background:#fff">${inlineable(lockupSvg)}</div>`, 1384, 480, 2, false);

// 2. Apple touch icon 180×180 from favicon.svg, on cream so iOS never fills the corners with black.
const fav = inlineable(read("favicon.svg")).replace(/<metadata>[\s\S]*?<\/metadata>/, "");
await shot(
  "apple-touch-icon.png",
  `<div style="width:180px;height:180px;background:#F7F1E6;display:grid;place-items:center">${fav.replace(/width="64" height="64"/, 'width="148" height="148"')}</div>`,
  180, 180, 1, false
);

// 3. Open Graph image 1200×630: the lockup on cream.
await shot(
  "og-image.png",
  `<div style="width:1200px;height:630px;background:#F7F1E6;display:grid;place-items:center">${sized(lockupClear, 1120, 388)}</div>`,
  1200, 630, 1, false
);

await browser.close();
