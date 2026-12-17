#!/usr/bin/env node
/*
 * Site check: run before every publish.   npm install  (once per session)   then   npm run check
 *
 * Serves docs/ the way GitHub Pages does (inside /<repo-name>/) and checks every page
 * in light + dark mode, on desktop + phone:
 *   - accessibility audit (axe-core: WCAG 2.2 A/AA + best practice)
 *   - JavaScript errors and files that fail to load (images, CSS, fonts...)
 *   - broken internal links and #anchors
 *   - sideways scrolling on a phone
 *   - screenshots saved to .screenshots/
 * Plus: every line of Arjun's text in content/*.txt must appear on the site exactly as written,
 * and the CSS must not use anything that changes how his words look.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const http = require("http");
const { execSync } = require("child_process");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const SITE = path.join(ROOT, "docs");
const CONTENT = path.join(ROOT, "content");
const SHOTS = path.join(ROOT, ".screenshots");
const AXE = path.join(ROOT, "node_modules", "axe-core", "axe.min.js");

function repoName() {
  try {
    const url = execSync("git remote get-url origin", { cwd: ROOT, stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    const m = url.match(/([^/:]+?)(?:\.git)?\/?$/);
    if (m) return m[1];
  } catch {}
  return require(path.join(ROOT, "package.json")).name;
}
const NAME = repoName();
const BASE = NAME.endsWith(".github.io") || fs.existsSync(path.join(SITE, "CNAME")) ? "/" : `/${NAME}/`;

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".avif": "image/avif", ".gif": "image/gif", ".ico": "image/x-icon", ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8", ".pdf": "application/pdf", ".mp4": "video/mp4", ".mp3": "audio/mpeg",
};

function send404(res) {
  const page = path.join(SITE, "404.html");
  res.writeHead(404, { "Content-Type": TYPES[".html"] });
  res.end(fs.existsSync(page) ? fs.readFileSync(page) : "Not found");
}
function serve(req, res) {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p + "/" === BASE) { res.writeHead(301, { Location: BASE }); return res.end(); }
  if (!p.startsWith(BASE)) return send404(res);
  let file = path.join(SITE, p.slice(BASE.length));
  if (!file.startsWith(SITE)) return send404(res);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!p.endsWith("/")) { res.writeHead(301, { Location: p + "/" }); return res.end(); }
    file = path.join(file, "index.html");
  } else if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
  if (!fs.existsSync(file)) return send404(res);
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
}

const listFiles = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((d) => (d.isDirectory() ? listFiles(path.join(dir, d.name)) : [path.join(dir, d.name)]));
const pageKey = (p) => (p.endsWith("/") ? p + "index.html" : path.extname(p) ? p : p + ".html");
const norm = (s) => s.replace(/\s+/g, " ").trim();

(async () => {
  if (!fs.existsSync(AXE)) { console.error("Run `npm install` first (needs axe-core)."); process.exit(1); }
  const server = http.createServer(serve).listen(0, "127.0.0.1");
  await new Promise((r) => server.once("listening", r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const problems = [];
  const warnings = [];
  const corpus = [];
  const ids = new Map();
  const links = new Map();
  fs.rmSync(SHOTS, { recursive: true, force: true });
  fs.mkdirSync(SHOTS, { recursive: true });

  const pages = listFiles(SITE).filter((f) => f.endsWith(".html")).map((f) => path.relative(SITE, f).split(path.sep).join("/"));
  const VIEWPORTS = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844 } };

  for (const rel of pages) {
    const url = origin + BASE + rel;
    for (const scheme of ["light", "dark"]) {
      for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
        const ctx = await browser.newContext({ viewport, colorScheme: scheme, reducedMotion: "reduce" });
        const page = await ctx.newPage();
        const where = `${rel} (${vp}, ${scheme})`;
        page.on("pageerror", (e) => problems.push(`${rel}: JavaScript error: ${e.message}`));
        page.on("console", (m) => { if (m.type() === "error") problems.push(`${rel}: console error: ${m.text()}`); });
        page.on("requestfailed", (r) => problems.push(`${rel}: failed to load ${r.url().replace(origin, "")}`));
        page.on("response", (r) => {
          if (r.status() >= 400 && !r.url().endsWith("/favicon.ico")) problems.push(`${rel}: missing file (${r.status()}) ${r.url().replace(origin, "")}`);
        });
        await page.goto(url, { waitUntil: "networkidle" });
        await page.addScriptTag({ path: AXE });
        const axe = await page.evaluate(() => window.axe.run(document, {
          runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] },
        }));
        for (const v of axe.violations) {
          problems.push(`${where}: accessibility: ${v.help} [${v.id}] at ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
        }
        if (vp === "mobile") {
          const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          if (extra > 1) problems.push(`${where}: page scrolls sideways on a phone (${extra}px too wide)`);
        }
        const shot = `${rel.replace(/\//g, "_").replace(/\.html$/, "")}-${vp}-${scheme}.png`;
        await page.screenshot({ path: path.join(SHOTS, shot), fullPage: true });
        if (vp === "desktop" && scheme === "light") {
          const info = await page.evaluate(() => ({
            text: [document.title, document.body.textContent,
              ...[...document.querySelectorAll("[alt],[aria-label],[title],[placeholder]")]
                .flatMap((el) => ["alt", "aria-label", "title", "placeholder"].map((a) => el.getAttribute(a) || ""))].join("\n"),
            ids: [...document.querySelectorAll("[id]")].map((el) => el.id),
            links: [...document.querySelectorAll("a[href]")].map((a) => a.href),
          }));
          corpus.push(info.text);
          ids.set(pageKey(new URL(url).pathname), new Set(info.ids));
          for (const l of info.links) if (l.startsWith(origin) && !links.has(l)) links.set(l, rel);
        }
        await ctx.close();
      }
    }
  }

  // Internal links and #anchors
  for (const [link, from] of links) {
    const u = new URL(link);
    const status = await new Promise((resolve) => {
      http.get(origin + u.pathname, (r) => { r.resume(); resolve(r.statusCode); }).on("error", () => resolve(0));
    });
    if (!status || status >= 400) { problems.push(`${from}: broken link to ${u.pathname}`); continue; }
    if (u.hash.length > 1) {
      const known = ids.get(pageKey(u.pathname));
      if (known && !known.has(decodeURIComponent(u.hash.slice(1)))) problems.push(`${from}: link to a missing section ${u.pathname}${u.hash}`);
    }
  }

  // 404 page must work from any folder depth
  if (fs.existsSync(path.join(SITE, "404.html"))) {
    const ctx = await browser.newContext({ viewport: VIEWPORTS.desktop });
    const page = await ctx.newPage();
    const failed = [];
    page.on("response", (r) => { if (r.status() >= 400 && !r.url().includes("/no-such-page/")) failed.push(r.url().replace(origin, "")); });
    const resp = await page.goto(origin + BASE + "no-such-page/deeper/", { waitUntil: "networkidle" });
    const baseHref = await page.evaluate(() => new URL(document.baseURI).pathname);
    if (resp.status() !== 404) problems.push("404 page: missing pages should return status 404");
    if (baseHref !== BASE) problems.push(`404 page: <base href> is "${baseHref}" but must be "${BASE}" (docs/404.html)`);
    if (failed.length) problems.push(`404 page: files fail to load from a deep address: ${failed.join(", ")}`);
    await ctx.close();
  }
  await browser.close();
  server.close();

  // Arjun's text: every line in content/*.txt must be on the site, unchanged
  const jsonStrings = [];
  const collect = (v) => (typeof v === "string" ? jsonStrings.push(v) : v && typeof v === "object" && Object.values(v).forEach(collect));
  for (const f of listFiles(SITE).filter((f) => f.endsWith(".json"))) {
    try { collect(JSON.parse(fs.readFileSync(f, "utf8"))); } catch (e) { problems.push(`${path.relative(ROOT, f)}: invalid JSON (${e.message})`); }
  }
  const haystack = norm([...corpus, ...jsonStrings].join("\n"));
  let lines = 0;
  if (fs.existsSync(CONTENT)) {
    for (const f of fs.readdirSync(CONTENT).filter((n) => n.endsWith(".txt") && !n.startsWith("_"))) {
      fs.readFileSync(path.join(CONTENT, f), "utf8").split(/\r?\n/).forEach((raw, i) => {
        const line = norm(raw.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ""));
        if (!line) return;
        lines++;
        if (!haystack.includes(line)) {
          problems.push(`content/${f} line ${i + 1}: Arjun's text is missing or changed on the site: "${line.length > 80 ? line.slice(0, 77) + "..." : line}"`);
        }
      });
    }
  }

  // CSS that would change how his words look
  for (const f of listFiles(SITE).filter((n) => n.endsWith(".css"))) {
    const css = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const banned = [
      [/text-transform\s*:\s*(?!none)/, "text-transform changes Arjun's capitalisation"],
      [/hyphens\s*:\s*auto/, "hyphens:auto splits Arjun's words"],
      [/text-overflow\s*:\s*ellipsis|line-clamp/, "truncation hides Arjun's words"],
    ];
    for (const [re, why] of banned) if (re.test(css)) problems.push(`${path.relative(ROOT, f)}: ${why}, which is not allowed (see CLAUDE.md)`);
  }

  // Heavy images slow the site down on school Wi-Fi
  for (const f of listFiles(SITE)) {
    const kb = Math.round(fs.statSync(f).size / 1024);
    if (/\.(png|jpe?g|webp|avif|gif)$/i.test(f) && kb > 400) warnings.push(`${path.relative(ROOT, f)} is ${kb} KB; compress it (aim under 300 KB)`);
  }

  const unique = [...new Set(problems)];
  warnings.forEach((w) => console.log("  ! " + w));
  console.log(`\nChecked ${pages.length} page(s) at ${BASE} in light + dark mode, desktop + phone; ${lines} line(s) of Arjun's text. Screenshots: .screenshots/`);
  if (unique.length) {
    console.log(`\n✗ ${unique.length} problem(s):`);
    unique.forEach((p) => console.log("  • " + p));
    process.exitCode = 1;
  } else {
    console.log("✓ All checks passed.");
  }
})().catch((e) => { console.error(e); process.exit(1); });
