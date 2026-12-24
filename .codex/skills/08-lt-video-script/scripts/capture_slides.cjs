#!/usr/bin/env node
// Capture the complete, already-revealed slides. The source deck is left untouched.
const fs = require("node:fs");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {parseArgs} = require("node:util");
const {chromium} = require("playwright");

async function capture() {
  const {positionals, values} = parseArgs({
    allowPositionals: true,
    options: {html: {type: "string", default: "output/index.html"}, replace: {type: "boolean"}}
  });
  if (positionals.length !== 1) throw Error("capture_slides.cjs WORK [--html output/index.html] [--replace]");
  const root = path.resolve(positionals[0]);
  const out = path.join(root, "public", "slides");
  const source = JSON.parse(fs.readFileSync(path.join(root, "source.json"), "utf8"));
  const ids = source.pages.map(p => p.slideId);
  if (!ids.length) throw Error("本編のページがありません。");
  if (!values.replace && fs.existsSync(out) && fs.readdirSync(out).some(f => f.endsWith(".png"))) {
    throw Error("画像を更新する場合は --replace を指定してください。");
  }
  const browser = await chromium.launch({headless: true}).catch(() =>
    chromium.launch({channel: "chrome", headless: true}));
  try {
    const page = await browser.newPage({
      viewport: {width: 1280, height: 720}, deviceScaleFactor: 1632 / 1280, reducedMotion: "reduce"
    });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(pathToFileURL(path.resolve(values.html)).href, {waitUntil: "load"});
    await page.addStyleTag({content: [
      "html,body{margin:0!important;padding:0!important;display:block!important;overflow:hidden!important;width:1280px!important;height:720px!important}",
      "body>*:not(main.deck){display:none!important}",
      "main.deck{position:absolute!important;left:0!important;top:0!important;transform:none!important;margin:0!important;width:1280px!important;height:720px!important;overflow:hidden!important}",
      "main.deck > section.slide{display:none!important}",
      "main.deck > section.slide.video-focused{display:block!important;visibility:visible!important;opacity:1!important;transform:none!important;z-index:12!important}",
      "main.deck > section.slide.video-focused [data-anim]{opacity:1!important;visibility:visible!important;transform:none!important;clip-path:none!important;filter:none!important}",
      "main.deck .section-label a.appendix-link,main.deck .section-label a.demo-link{display:none!important}",
      "*,*::after,*::before{animation:none!important;transition:none!important}"
    ].join("\n")});
    const indices = await page.$$eval("main.deck > section.slide", els => els
      .map((el, index) => ({index, id: el.dataset.slideId, scope: el.dataset.deliveryScope}))
      .filter(el => el.scope === "live"));
    if (JSON.stringify(ids) !== JSON.stringify(indices.map(p => p.id))) {
      throw Error("source.json と HTML の本編のページ順が異なります。");
    }
    const shots = [], positions = {};
    for (const [i, {index}] of indices.entries()) {
      const key = String(i + 1).padStart(2, "0");
      positions[key] = await page.evaluate(async index => {
        const all = [...document.querySelectorAll("main.deck > section.slide")];
        const current = all[index];
        window.slideDeck?.show?.(index, false, false);
        window.slideDeck?.revealAll?.();
        for (const s of all) s.classList.toggle("video-focused", s === current);
        await document.fonts.ready;
        await Promise.all([...current.querySelectorAll("img")].map(img => img.decode()));
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const b = current.getBoundingClientRect();
        if (b.x !== 0 || b.y !== 0 || b.width !== 1280 || b.height !== 720) {
          throw Error("1280×720 の投影範囲を確認してください。");
        }
        const regions = [];
        const px = n => Math.round(n * window.devicePixelRatio);
        for (const e of current.querySelectorAll("[data-motion-targets],[data-part],[data-zone],tr,td,th,label,img")) {
          const rect = e.getBoundingClientRect();
          const text = (e.innerText || e.alt || "").trim().replace(/\s+/g, " ");
          const left = px(rect.x), top = px(rect.y), right = px(rect.right), bottom = px(rect.bottom);
          if (!text || left < 0 || top < 0 || right > 1632 || bottom > 918 || right <= left || bottom <= top) continue;
          if (!e.checkVisibility({opacityProperty: true, visibilityProperty: true})) continue;
          const target = e.dataset.motionTargets || e.dataset.part || e.dataset.zone || e.localName;
          regions.push({target, text, focus: [left, top, right - left, bottom - top]});
        }
        return regions;
      }, index);
      const image = await page.screenshot({scale: "device", animations: "disabled", type: "png"});
      if (image.readUInt32BE(16) !== 1632 || image.readUInt32BE(20) !== 918) throw Error(key + ".png のサイズが不正です。");
      shots.push([key + ".png", image]);
    }
    if (errors.length) throw Error(errors.join("\n"));
    fs.mkdirSync(out, {recursive: true});
    for (const [name, bytes] of shots) fs.writeFileSync(path.join(out, name), bytes);
    fs.writeFileSync(path.join(root, "regions.json"), JSON.stringify(positions, null, 2) + "\n");
    console.log("OK", shots.length, "slides and regions.json");
  } finally {
    await browser.close();
  }
}
capture().catch(e => { console.error(e.message); process.exitCode = 1; });
