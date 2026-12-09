// Prepares ./site for static hosting (e.g. Vercel): points remote asset hosts at this site's own /_fu, /_gf and /_fs folders.
// Run after rebrand.mjs, only when deploying: it moves the CMS files out of site/ (run rebrand.mjs again before using server.mjs). The local server (server.mjs) does the same thing on the fly, so this is only needed for hosting.
import { readdirSync, readFileSync, writeFileSync, copyFileSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname } from "node:path";

const hosts = { "https://framerusercontent.com": "/_fu", "https://fonts.gstatic.com": "/_gf", "https://app.framerstatic.com": "/_fs" };
// Framer's code builds some addresses with new URL(...), which needs a full address; this lets site-relative ones work
const shim = `<script>(()=>{const U=URL,o=location.origin,abs=(x)=>typeof x==="string"&&x[0]==="/"&&x[1]!=="/"?o+x:x;window.URL=new Proxy(U,{construct(t,a){a=a.length>1?[a[0],abs(a[1])]:a.length&&typeof a[0]==="string"&&a[0][0]==="/"&&a[0][1]!=="/"?[abs(a[0])]:a;return Reflect.construct(t,a)}})})()</script>`;
let changed = 0;
for (const f of readdirSync("site", { recursive: true }).filter((f) => /\.(html|mjs|js|css|json)$/.test(f))) {
  const file = `site/${f}`.replaceAll("\\", "/");
  let code = readFileSync(file, "utf8");
  const before = code;
  for (const [from, to] of Object.entries(hosts)) code = code.replaceAll(from, to);
  if (file.endsWith(".html")) code = code.replace("<head>", "<head>" + shim);
  if (code !== before) { writeFileSync(file, code); changed++; }
}
// The CMS data files are read by api/range.js (static hosting can't cut byte ranges), so they leave the public folder
rmSync("cmsdata", { recursive: true, force: true });
for (const f of readdirSync("site/_fu/cms", { recursive: true }).filter((f) => f.endsWith(".framercms"))) {
  mkdirSync(dirname(`cmsdata/${f}`), { recursive: true });
  renameSync(`site/_fu/cms/${f}`, `cmsdata/${f}`);
}
copyFileSync("site/404/index.html", "site/404.html"); // Vercel's not-found page
console.log("baked", changed, "files");
