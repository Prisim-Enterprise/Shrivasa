// Downloads the published Framer site into ./site-original. Then run: node rebrand.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const ORIGIN = "https://aureliauk.framer.website";
const HOSTS = { "framerusercontent.com": "_fu", "fonts.gstatic.com": "_gf", "app.framerstatic.com": "_fs" };
const URL_RE = /https:\/\/(?:framerusercontent\.com|fonts\.gstatic\.com|app\.framerstatic\.com)\/[^\s"'`()<>\,{}]+/g;
const REL_RE = /["'`](\.{1,2}\/[^"'`\s${}]+\.(?:mjs|js|json|framercms|css|woff2?))["'`]/g;
const seen = new Set(), queue = [], failed = [];

function add(raw) {
  const u = new URL(raw.replace(/&amp;/g, "&"));
  u.search = u.hash = "";
  if (!HOSTS[u.host] || !/\.\w+$/.test(u.pathname) || seen.has(u.href)) return;
  seen.add(u.href); queue.push(u);
}
function scan(text, base) {
  for (const m of text.match(URL_RE) ?? []) add(m);
  if (base) for (const m of text.matchAll(REL_RE)) add(new URL(m[1], base).href);
  // CMS data files live under /cms/ although the code names them relative to /modules/
  for (const m of text.matchAll(/new URL\([`"'](\.\/[^`"']+\.framercms)[`"'],\s*[`"'](https:[^`"']+)[`"']\)/g))
    add(new URL(m[1], m[2]).href.replace("/modules/", "/cms/"));
}
async function save(file, data) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, data);
}

const sitemap = await (await fetch(`${ORIGIN}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
for (const p of new Set(["/", ...pages, "/404"])) {
  const res = await fetch(ORIGIN + p);
  if (!res.ok && p !== "/404") { failed.push(`${res.status} ${p}`); continue; }
  const html = await res.text();
  scan(html);
  await save(join("site-original", decodeURIComponent(p), "index.html"), html);
  console.log("page", p);
}
while (queue.length) {
  await Promise.all(queue.splice(0, 12).map(async (u) => {
    try {
      const res = await fetch(u);
      if (!res.ok) return failed.push(`${res.status} ${u.href}`);
      const data = Buffer.from(await res.arrayBuffer());
      if (/\.(mjs|js|css|json)$/.test(u.pathname)) scan(data.toString(), u.href);
      await save(join("site-original", HOSTS[u.host], decodeURIComponent(u.pathname)), data);
    } catch (e) { failed.push(`${e.message} ${u.href}`); }
  }));
}
console.log(`assets: ${seen.size}, failed: ${failed.length}`);
for (const f of failed) console.log(f);
