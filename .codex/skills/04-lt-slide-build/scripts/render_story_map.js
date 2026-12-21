#!/usr/bin/env node
// Build a self-contained vertical reading view of the Mermaid tree from story_map.py.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const mermaidBundle = require.resolve("mermaid/dist/mermaid.min.js");
const [input, output] = process.argv.slice(2);
if (!input || !output || !/\.svg$/i.test(output) || path.resolve(input) === path.resolve(output)) {
  throw Error("Usage: node render_story_map.js <story.md|01-story.mmd> <story.svg>");
}
const source = path.resolve(input);
const raw = fs.readFileSync(source, "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
const diagram = source.endsWith(".md") ? raw.match(/^```mermaid\n([\s\S]+?)\n```$/m)?.[1] : raw;
assert(diagram, "Expected the Mermaid tree from story_map.py");
const lines = diagram.split("\n").map(x => x.trim()).filter(x => x && !x.startsWith("%%"));
const code = lines.join("\n");
assert.equal(lines.shift(), "flowchart LR");
const labels = new Map(), parents = new Map();
for (const line of lines) {
  const node = line.match(/^([a-zA-Z_][\w-]*)\["([^"<>]+)"\]$/);
  if (node) {
    assert(!labels.has(node[1]), "Duplicate: " + line);
    labels.set(node[1], node[2]);
    continue;
  }
  const edge = line.match(/^([a-zA-Z_][\w-]*)\s+-->\s+([a-zA-Z_][\w-]*)$/);
  assert(edge, "Unexpected syntax: " + line);
  assert(!parents.has(edge[2]), "Multiple parents: " + line);
  parents.set(edge[2], edge[1]);
}
const root = "overall";
assert(labels.get(root)?.startsWith("全体のテーマ："));
assert.equal(labels.size, parents.size + 1);
const children = id => [...labels.keys()].filter(key => parents.get(key) === id);
const groups = children(root).map(id => ({id, pages: children(id)}));
const leaves = groups.flatMap(group => group.pages);
assert(groups.length && groups.every(group => group.pages.length));
assert.equal(leaves.length + groups.length + 1, labels.size);
leaves.forEach((id, i) => {
  const section = labels.get(parents.get(id)).split("：")[0];
  assert(labels.get(id).startsWith((i + 1) + ". " + section + "："), "Bad leaf: " + id);
});

async function render(browser) {
  const ctx = await browser.newContext({ offline: true, serviceWorkers: "block", locale: "ja-JP",
    viewport: {width: 1640, height: 960} });
  await ctx.route("**/*", route => route.abort());
  const page = await ctx.newPage();
  await page.setContent('<!DOCTYPE html><meta charset="UTF-8"><style>body{margin:0}svg{display:block}</style><main></main>');
  await page.addScriptTag({path: mermaidBundle});
  const data = {code, root, groups, labels: Object.fromEntries(labels), edges: [...parents.entries()]};
  const result = await page.evaluate(async ({code, root, groups, labels, edges}) => {
    mermaid.initialize({securityLevel: "strict", startOnLoad: false, htmlLabels: false,
      fontFamily: "Meiryo, sans-serif", flowchart: {useMaxWidth: false, htmlLabels: false, wrappingWidth: 1300}});
    await mermaid.parse(code);
    const rendered = await mermaid.render("story", code);
    document.querySelector("main").innerHTML = rendered.svg;
    await document.fonts.ready;
    const svg = document.querySelector("svg#story");
    const nodes = [...svg.querySelectorAll("g.node")], links = [...svg.querySelectorAll("path.flowchart-link")];
    const norm = s => s.replace(/\s+/g, "");
    if (nodes.length !== Object.keys(labels).length || links.length !== edges.length)
      throw Error("Mermaid graph size mismatch");
    const byKey = Object.fromEntries(Object.keys(labels).map(id => {
      const node = nodes.find(n => n.id.replace(/-\d+$/, "") === "story-flowchart-" + id);
      if (!node || norm(node.textContent) !== norm(labels[id])) throw Error("Mermaid label mismatch: " + id);
      return [id, node];
    }));
    const byTo = Object.fromEntries(edges.map(([to, from]) => {
      const edge = links.find(el => el.dataset.id === "L_" + from + "_" + to + "_0");
      if (!edge || !edge.hasAttribute("marker-end")) throw Error("Mermaid edge mismatch: " + from + " -> " + to);
      return [to, edge];
    }));
    // Reuse Mermaid's nodes and paths. The root spans the entire page; two ordered columns
    // below it avoid the large unused left margin of an LR graph with many leaves.
    svg.replaceChildren();
    const ns = svg.namespaceURI;
    function el(parent, tag, attrs, text) {
      const elem = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) elem.setAttribute(k, String(v));
      if (text !== undefined) elem.textContent = text;
      parent.append(elem);
      return elem;
    }
    const W = 1490, pad = 26, sx = 78, sw = 422, px = 562, pw = W - pad - px;
    const navy = "#092954", teal = "#006B72", muted = "#365D80";
    svg.setAttribute("width", W);
    svg.setAttribute("font-family", "Meiryo, 'Yu Gothic', sans-serif");
    svg.setAttribute("aria-label", "全体、セクション、ページのテーマを結んだストーリー図");
    const paper = el(svg, "rect", {x:0, y:0, width:W, fill:"#ffffff"});
    const marker = el(el(svg, "defs", {}), "marker", {id:"arrow", markerUnits:"userSpaceOnUse",
       viewBox:"0 0 9 10", refX:9, refY:5, markerWidth:9, markerHeight:10, orient:"auto"});
    el(marker, "path", {d:"M0 0 L9 5 L0 10 Z", fill:"#458898"});
    const edgesLayer = el(svg, "g", {"aria-hidden":true});
    const labelsLayer = el(svg, "g", {});
    const probe = el(svg, "text", {visibility:"hidden"});
    const widths = new Map();
    function width(t, size, bold) {
      const key = [size, bold, t].join("/");
      if (!widths.has(key)) {
        probe.setAttribute("font-size", size);
        probe.setAttribute("font-weight", bold ? 700 : 400);
        probe.textContent = t;
        widths.set(key, probe.getComputedTextLength());
      }
      return widths.get(key);
    }
    // Balance Japanese lines at punctuation or phrase boundaries and avoid orphan punctuation.
    function wrap(t, max, size, bold) {
      const parts = Array.from(t);
      const opt = new Array(parts.length + 1);
      opt[parts.length] = {cost:0, lines:[]};
      for (let i = parts.length - 1; i >= 0; i--) {
        const choices = [];
        for (let j = i + 1; j <= parts.length; j++) {
          const piece = parts.slice(i,j).join("");
          const w = width(piece, size, bold);
          if (w > max) break;
          if (!opt[j] || /[「（『【]$/.test(piece) || /^[。、」』）！？】]/.test(parts[j] || "")) continue;
          if (/[a-zA-Z0-9]/.test(parts[j] || "") && /[a-zA-Z0-9]/.test(parts[j-1])) continue;
          const breakCost = j === parts.length || /[。、]/.test(parts[j-1]) ? 0 : /[をがはのもにとでしらて]/.test(parts[j-1]) ? 0.12 : 0.36;
          choices.push({cost: opt[j].cost + 1 + ((max - w) / max) ** 2 + breakCost, lines:[piece, ...opt[j].lines]});
        }
        opt[i] = choices.sort((a,b) => a.cost - b.cost)[0];
      }
      if (!opt[0]) throw Error("Could not fit label: " + t);
      return opt[0].lines;
    }
    function text(block, x, y, str, size, fill, bold) {
      return el(block, "tspan", {x,y, "font-size":size, "font-weight":bold?700:400,fill}, str);
    }
    function box(id, kind, x, y, w, h, fill, stroke) {
      const n = byKey[id];
      n.replaceChildren();
      n.setAttribute("class", "node " + kind);
      n.setAttribute("transform", "translate(" + x + " " + y + ")");
      n.setAttribute("data-key", id);
      n.setAttribute("aria-label", labels[id]);
      labelsLayer.append(n);
      el(n,"rect",{class:"label-container",x:0,y:0,width:w,height:h,fill,stroke,rx:kind==="page"?6:10});
      return el(n,"text",{"xml:space":"preserve"});
    }
    const split = id => {
      const k = labels[id].indexOf("：") + 1;
      return [labels[id].slice(0,k), labels[id].slice(k)];
    };
    const [title, claim] = split(root);
    const claimLines = wrap(claim, W - pad*2 - 60, 25, true);
    const rh = 72 + claimLines.length * 36;
    const intro = box(root, "overall", pad,pad,W - 2*pad,rh,navy,navy);
    text(intro,24,34,title,18,"#7CE5DC",true);
    claimLines.forEach((t,i) => text(intro,24,71+36*i,t,25,"white",true));
    let top = pad + rh + 72;
    const guide = el(svg,"g",{"font-size":18, "font-weight":700,fill:muted});
    el(guide,"text",{x:sx+4,y:top-24},"セクションのテーマ");
    el(guide,"text",{x:px+4,y:top-24},"ページのテーマ");
    function arrow(id, d) {
      const e = byTo[id];
      e.removeAttribute("style");
      e.setAttribute("d",d);
      e.setAttribute("marker-end","url(#arrow)");
      e.setAttribute("stroke","#458898");
      e.setAttribute("stroke-width",1.8);
      e.setAttribute("stroke-linejoin","round");
      e.setAttribute("fill","none");
      edgesLayer.append(e);
    }
    const stem = 44, fork = sx + sw + 28;
    for (const group of groups) {
      const [section, theme] = split(group.id);
      const lines = wrap(theme, sw - 45, 17, false);
      const sh = 56 + 24 * lines.length;
      const body = group.pages.map(id => {
        const [label,topic] = split(id);
        const tw = width(label,17,true);
        const lines = wrap(topic, pw - 52 - tw, 17, false);
        return {id,label,tw,lines,h:30 + 24 * lines.length};
      });
      const total = body.reduce((sum,b) => sum+b.h,0) + (body.length-1)*8;
      const cy = top + Math.max(sh,total)/2;
      const node = box(group.id, "section", sx,cy-sh/2,sw,sh,"#E7F2FB","#B8D4EA");
      text(node,18,29,section,19,navy,true);
      lines.forEach((t,i) => text(node,18,56+24*i,t,17,"#23476D",false));
      arrow(group.id,"M"+stem+" "+(pad+rh)+" V"+cy+" H"+(sx-3));
      let y = cy-total/2;
      for (const b of body) {
        const p = box(b.id, "page", px,y,pw,b.h,"#F8FBFC","#CBDDE6");
        text(p,17,33,b.label,17,teal,true);
        b.lines.forEach((t,i) => text(p,17+b.tw,33+i*24,t,17,"#162F49",false));
        arrow(b.id,"M"+(sx+sw)+" "+cy+" H"+fork+" V"+(y+b.h/2)+" H"+(px-3));
        y+=b.h+8;
      }
      top += Math.max(sh,total)+16;
    }
    probe.remove();
    const H = Math.ceil(top - 16 + pad);
    paper.setAttribute("height",H);
    svg.setAttribute("height",H);
    svg.setAttribute("viewBox","0 0 "+W+" "+H);
    return {svg:new XMLSerializer().serializeToString(svg), width:W,height:H};
  }, data);
  // Reopen the exported SVG separately to verify the actual file, including font metrics.
  await page.goto("data:image/svg+xml;base64," + Buffer.from(result.svg).toString("base64"));
  const stats = await page.evaluate(async ({labels,groups,edges}) => {
    await document.fonts.ready;
    const svg = document.getElementById("story");
    if (!svg || svg.querySelector("foreignObject,script")) throw Error("Unexpected standalone SVG");
    const nodes = [...svg.querySelectorAll("g.node")];
    const keys = [ "overall", ...groups.flatMap(g => [g.id,...g.pages]) ];
    if (keys.length !== nodes.length || nodes.some((n,i) => n.dataset.key!==keys[i] || n.textContent!==labels[keys[i]]))
      throw Error("Standalone SVG labels differ");
    const arrows = [...svg.querySelectorAll("path.flowchart-link")];
    if (arrows.length !== edges.length || arrows.some(e=>!e.hasAttribute("marker-end")))
      throw Error("Standalone SVG connectors differ");
    const clipped = [], overlaps = [];
    const boxes = nodes.map(n => n.querySelector("rect").getBoundingClientRect());
    nodes.forEach((node,i) => {
      const box = boxes[i], t = node.querySelector("text").getBoundingClientRect();
      if (t.left < box.left+5 || t.top < box.top+3 || t.right > box.right-5 || t.bottom > box.bottom-3)
        clipped.push(node.dataset.key);
      boxes.slice(0,i).forEach((b,j) => {
        if (b.right>box.left && b.left<box.right && b.bottom>box.top && b.top<box.bottom)
          overlaps.push([keys[j],keys[i]]);
      });
    });
    for (const kind of ["section","page"]) {
      const top = [...svg.querySelectorAll("g.node."+kind)].map(g => g.getBoundingClientRect().top);
      if (top.some((y,i) => i>0 && y<=top[i-1])) throw Error("Out of order "+kind);
    }
    return {nodes:nodes.length, sections:groups.length, pages:keys.length-groups.length-1, arrows:arrows.length,
      clipped,overlaps};
  }, data);
  console.log(JSON.stringify({width:result.width,height:result.height,...stats}));
  assert(!stats.clipped.length && !stats.overlaps.length);
  fs.mkdirSync(path.dirname(output), {recursive: true});
  fs.writeFileSync(output, result.svg, "utf8");
  await ctx.close();
}

(async () => {
  const browser = await chromium.launch({headless:true, args:["--disable-background-networking"]});
  try { await render(browser); }
  finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
