// Builds ./site from the untouched copy in ./site-original plus content.mjs
import * as acorn from "acorn";
import { cpSync, rmSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { company, projects, posts, text } from "./content.mjs";
import { details } from "./project-details.mjs";

rmSync("site", { recursive: true, force: true });
cpSync("site-original", "site", { recursive: true });
mkdirSync("site/brand");
for (const f of ["logo.png", "logo-white.png", "icon.png", "details.js", "projects"]) cpSync(`brand/${f}`, `site/brand/${f}`, { recursive: true });

const find = (dir, re) => readdirSync(dir, { recursive: true }).filter((f) => re.test(f)).map((f) => `${dir}/${f}`);
const read = (f) => readFileSync(f, "utf8");

// ---------- 1. page code ----------
const searchData = JSON.stringify(projects.map((x) => ({ status: x.done ? "completed" : "ongoing", type: x.type, location: x.location })));
const places = { "Austin, Texas": "Ramanagara", "San Diego, CA": "North Bengaluru", "Scottsdale, Arizona": "Hassan", "Raleigh, NC": "Karnataka", "Seattle, WA": "Mysore Expressway", "Denver, CO": "Mysore Highway" };
const patches = [
  // animated counters on the home page
  ["un(1200,e=>`${Math.round(e)}+`)", "un(2013,e=>`${Math.round(e)}`)"],
  ["un(2e3,(e,t)=>t?`2k+`:`${(e/1e3).toFixed(1)}k+`)", "un(6,e=>`${Math.round(e)}`)"],
  ["un(5,e=>`${Math.round(e)}+`,1.4)", "un(10,e=>`${Math.round(e)}+`,1.4)"],
  ["locations:r=[" + Object.keys(places).map((p) => `\`${p}\``).join(",") + "]", "locations:r=" + JSON.stringify(Object.values(places))],
  ["f(`rent`),[ee,m]", "f(`all`),[ee,m]"],
  ["[`rent`,`buy`].map", "[`all`,`ongoing`,`completed`].map"],
  ["[`Apartment`,`House`,`Villa`,`Loft`,`Townhouse`]", "[`Farmland`,`Villa Plots`,`Township`,`Eco Living`]"],
  ["{style:g,children:[`Price Range`", "{style:{display:`none`},children:[`Price Range`"],
  ["repeat(3, minmax(0,1fr)) auto", "repeat(2, minmax(0,1fr)) auto"],
  ["style:ne,children:/*#__PURE__*/ l(`span`,{\"aria-hidden\":`true`,style:{display:`flex`},dangerouslySetInnerHTML:{__html:sn}", "style:{...ne,display:`none`},children:/*#__PURE__*/ l(`span`,{\"aria-hidden\":`true`,style:{display:`flex`},dangerouslySetInnerHTML:{__html:sn}"],
  ["optionTitles:[`For Sale`,`For Rent`]", "optionTitles:[`Ongoing`,`Completed`]"],
  ["return`For Sale`", "return`Ongoing`"], ["return`For Rent`", "return`Completed`"],
  ["[`Austin, Texas`,`San Diego, CA`,`Scottsdale, Arizona`,`Raleigh, NC`,`Seattle, WA`,`Denver, CO`]", JSON.stringify(Object.values(places))],
  ["(u===`rent`?[[`0-2500`,`Up to $2,500 / month`],[`2500-4000`,`$2,500–$4,000 / month`],[`4000-999999999`,`$4,000+ / month`]]:[[`0-500000`,`Up to $500,000`],[`500000-1000000`,`$500,000–$1,000,000`],[`1000000-999999999`,`$1,000,000+`]])", "[]"],
  // search: "all" status by default, and the location and type lists only offer what exists for the chosen status
  ["function an({style:e,resultsPath", "const SV=" + searchData + ";function an({style:e,resultsPath"],
  ["{type:`hidden`,name:`status`,value:u}", "{type:`hidden`,name:`status`,value:u===`all`?``:u}"],
  ["c(`select`,{name:`type`,", "c(`select`,{key:u,name:`type`,"],
  ["[`Farmland`,`Villa Plots`,`Township`,`Eco Living`].map(e=>/*#__PURE__*/ l(`option`,{value:e.toLowerCase(),children:e},e))", "SV.filter(p=>u===`all`||p.status===u).map(p=>p.type).filter((v,i,a)=>a.indexOf(v)===i).map(e=>/*#__PURE__*/ l(`option`,{value:e,children:e.split(` `).map(w=>w[0].toUpperCase()+w.slice(1)).join(` `)},e))"],
  ["{name:`price`,\"aria-label\"", "{\"aria-label\""],
  ["| Aurelia.uk Journal`", "| Shrivasa Journal`"], ["| Aurelia.uk`,viewport", "| Shrivasa`,viewport"],
];
// the "Made in Framer" badge: never rendered
for (const file of find("site/_fu/sites", /script_main[^/\\]*\.mjs$/)) {
  const code = read(file), re = /\w+\(document\.getElementById\(`__framer-badge-container`\),\w+\(\w+,\{\},\w+\(\w+\(\(\)=>import\(`\.\/PX9hIOIVM[^`]*`\)\)\)\)\)/;
  if (!re.test(code)) console.log("badge render call not found in", file);
  writeFileSync(file, code.replace(re, "0"));
}
// The theme's Terms page repeats its privacy text; this is the Terms copy (to be reviewed by the business)
const termsText = {
  "Privacy Overview": "Using This Website",
  "At Aurelia, your privacy is our priority. This Privacy Policy outlines how we handle your personal information when you interact with our website and services.": "These terms govern your use of the Shrivasa Realty & Developers website. By using the site you agree to them.",
  "Information We Collect": "About Our Projects",
  "We may collect various types of information, including:": "Project details on this website are shared for general information:",
  "- Personal Information (such as your name, email, and company)": "- Layouts, sizes, amenities and prices may change without notice",
  "- Details about projects submitted via forms": "- Images are indicative and may not show the final development",
  "- Usage data (including pages visited, duration of visits, and browser type)": "- Availability of plots and farm houses is confirmed only by our team",
  "Usage of Your Data": "Enquiries and Bookings",
  "We utilize your information to:": "When you contact us through this website:",
  "- Address inquiries and deliver services": "- A site visit and written confirmation are needed before any booking",
  "- Enhance our website and overall user experience": "- Payment plans and approvals are shared by our team directly",
  "- Share updates or pertinent information": "- Nothing on this website is a binding offer",
  "- Evaluate website performance": "- Please confirm all details with our team before paying",
  "Data Sharing Practices": "Intellectual Property",
  "We do not sell or trade your personal information. We may share data with trusted third-party service providers solely as needed to facilitate our operations.": "Text, logos and images on this website belong to Shrivasa Realty & Developers or its partners and may not be copied without permission.",
  "Data Security Measures": "Limitation of Liability",
  "We employ robust security measures to safeguard your information against unauthorized access, disclosure, or misuse.": "We take care to keep this website accurate, but we are not liable for losses from relying on it without confirming the details with us.",
  "Cookies and Tracking Technologies": "Changes to These Terms",
  "Our website may utilize cookies to enhance user experience and analyze site traffic. You can manage cookie preferences through your browser settings.": "We may update these terms from time to time. Continued use of the website means you accept the updated terms.",
  "Your Rights Regarding Data": "Your Responsibilities",
  "You are entitled to:": "When using this website you agree to:",
  "- Request access to your personal data": "- Provide accurate information in your enquiries",
  "- Request corrections or deletions of your data": "- Not misuse or try to disrupt the website",
  "- Opt out of receiving communications from us": "- Not copy or republish our content without permission",
};
const used = new Set(), patched = new Set(), skipKeys = new Set(["data-framer-name", "name", "className", "layoutId"]);
for (const file of find("site/_fu/sites", /\.mjs$/)) {
  if (/\/(framer|react|motion|rolldown-runtime|script_main)\.[^/\\]*$/.test(file.replaceAll("\\", "/"))) continue;
  let code = read(file);
  const before = code;
  // search form: the Location dropdown filters by place and also matches nearby words (e.g. "Mysore" finds both Mysore projects)
  code = code.replace(/\/\*#__PURE__\*\/ c\(`label`,\{style:g,children:\[`Location`,[\s\S]*?\]\}\)\]\}\),(?=\/\*#__PURE__\*\/ c\(`label`,\{style:g,children:\[`Type`)/,
    "/*#__PURE__*/ c(`label`,{style:g,children:[`Location`,/*#__PURE__*/ c(`select`,{key:u,name:`q`,\"aria-label\":`Project location`,defaultValue:``,style:_,children:[/*#__PURE__*/ l(`option`,{value:``,children:`All locations`}),SV.filter(p=>u===`all`||p.status===u).map(p=>p.location).filter((v,i,a)=>a.indexOf(v)===i).map(e=>/*#__PURE__*/ l(`option`,{value:e,children:e},e))]})]}),");
  patches.forEach(([a, b], i) => { if (code.includes(a)) { patched.add(i); code = code.replaceAll(a, b); } });
  const edits = [];
  (function walk(n, key) {
    if (!n || typeof n.type !== "string") return;
    const v = n.type === "Literal" ? n.value : n.type === "TemplateLiteral" && !n.expressions.length ? n.quasis[0].value.cooked : null;
    if (typeof v === "string") {
      const dict = file.includes("b0wofLf3") && Object.hasOwn(termsText, v) ? termsText : text;
      if (Object.hasOwn(dict, v) && !skipKeys.has(key)) { edits.push([n.start, n.end, JSON.stringify(dict[v])]); used.add(v); }
      else if (key === "children" && v === "you@example.com") edits.push([n.start, n.end, JSON.stringify(company.email)]);
      // contact form choices
      else if (key === "title" && file.includes("UE7qX1") && ["Buy", "Sell", "Rent"].includes(v))
        edits.push([n.start, n.end, JSON.stringify({ Buy: "Villa Plot", Sell: "Farm House", Rent: "Services" }[v])]);
      return;
    }
    for (const k in n) {
      if (k === "key" && n.type === "Property") continue;
      const next = n.type === "Property" ? n.key.name ?? n.key.value : key;
      for (const child of [n[k]].flat()) if (child && typeof child === "object") walk(child, next);
    }
  })(acorn.parse(code, { ecmaVersion: "latest", sourceType: "module" }));
  for (const [s, e, r] of edits.sort((a, b) => b[0] - a[0])) code = code.slice(0, s) + r + code.slice(e);
  if (code !== before) writeFileSync(file, code);
}

// ---------- 2. CMS data (project and journal lists) ----------
function reader(buf) {
  let p = 0;
  const int = (n) => { let v = 0; for (let i = 0; i < n; i++) v = v * 256 + buf[p++]; return v; };
  const raw = (n) => buf.subarray(p, (p += n));
  const str = () => raw(int(4)).toString();
  // keeps each value's exact bytes so untouched fields round-trip
  const value = () => {
    const start = p, type = int(1);
    let v = null;
    if ([3, 5, 6, 7, 10, 12].includes(type)) v = str();
    else if (type === 4) v = Number(raw(8).readBigInt64BE());
    else if (type === 8) v = raw(8).readDoubleBE();
    else if (type === 2) v = int(1);
    else if (type === 11) v = int(1) ? str() : int(4);
    else if (type !== 0) throw new Error(`Unknown CMS type ${type}`);
    return { type, v, bytes: buf.subarray(start, p) };
  };
  return { int, str, value, at: () => p, done: () => p >= buf.length };
}
const u = (v, n) => { const b = Buffer.alloc(n); b.writeUIntBE(v, 0, n); return b; };
const S = (s) => { const b = Buffer.from(s); return Buffer.concat([u(b.length, 4), b]); };
// string-like values; rich text (11) carries an extra "inline" flag
const val = (type, v) => ({ type, v, bytes: Buffer.concat([u(type, 1), type === 11 ? u(1, 1) : Buffer.alloc(0), S(v)]) });
const NULL = { type: 0, v: null, bytes: Buffer.from([0]) };

function rewrite(id, count, edit) {
  const [chunkFile] = find("site/_fu/cms", new RegExp(`${id}-chunk`)), [indexFile] = find("site/_fu/cms", new RegExp(`${id}-indexes`));
  const r = reader(readFileSync(chunkFile));
  const items = Array.from({ length: r.int(4) }, () => new Map(Array.from({ length: r.int(2) }, () => [r.str(), r.value()]))).slice(0, count);
  items.forEach(edit);
  items[count - 1].delete("nextItemId");

  const parts = [u(count, 4)], pointers = [];
  let offset = 4;
  for (const item of items) {
    const body = Buffer.concat([u(item.size, 2), ...[...item].flatMap(([k, x]) => [S(k), x.bytes])]);
    pointers.push([offset, body.length]); offset += body.length; parts.push(body);
  }
  writeFileSync(chunkFile, Buffer.concat(parts));

  const ix = reader(readFileSync(indexFile)), out = [], ranges = new Map();
  let written = 0;
  while (!ix.done()) {
    const from = ix.at(), first = out.length;
    const collation = ix.str(), names = Array.from({ length: ix.int(1) }, () => ix.str()), n = ix.int(4);
    for (let i = 0; i < n; i++) { names.forEach(() => ix.value()); ix.int(2); ix.int(4); ix.int(4); }
    const fold = (x) => (typeof x === "string" && JSON.parse(collation).type === 0 ? x.toLowerCase() : x);
    const rows = items.map((item, i) => ({ values: names.map((k) => item.get(k) ?? NULL), at: pointers[i] }));
    rows.sort((a, b) => {
      for (let j = 0; j < names.length; j++) {
        const x = fold(a.values[j].v), y = fold(b.values[j].v);
        if (x !== y) return x === null ? -1 : y === null ? 1 : x < y ? -1 : 1;
      }
      return a.at[0] - b.at[0];
    });
    out.push(S(collation), u(names.length, 1), ...names.map(S), u(count, 4), ...rows.flatMap((row) => [...row.values.map((x) => x.bytes), u(0, 2), u(row.at[0], 4), u(row.at[1], 4)]));
    const size = out.slice(first).reduce((sum, b) => sum + b.length, 0);
    ranges.set(`range:{from:${from},to:${ix.at()}}`, `range:{from:${written},to:${(written += size)}}`);
  }
  // the page code records where each index starts and ends, so update those numbers
  for (const f of find("site/_fu/sites", new RegExp(`${id}[.].*[.]mjs$`)))
    writeFileSync(f, read(f).replace(/range:\{from:\d+,to:\d+\}/g, (r) => ranges.get(r) ?? r));
  writeFileSync(indexFile, Buffer.concat(out));
}

// a project photo with its real size, so cards and banners crop it correctly
const photo = (item, key, slug, file, alt) => item.set(key, val(10, JSON.stringify({ src: `/brand/projects/${slug}/${file}`, alt })));
const image = (item, key, alt, src) => {
  const data = JSON.parse(item.get(key).v);
  if (src) { data.src = src; delete data.srcSet; data.pixelWidth = data.pixelHeight = 192; }
  item.set(key, val(10, JSON.stringify({ ...data, alt })));
};
// initials instead of the template's stock faces, so no stranger is shown as a named client
const avatar = (name) => {
  const initials = name.split(" ").map((w) => w[0]).join("");
  writeFileSync(`site/brand/${initials}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192"><rect width="192" height="192" fill="#70391d"/><text x="96" y="120" font-family="sans-serif" font-size="68" fill="#fff" text-anchor="middle">${initials}</text></svg>`);
  return `/brand/${initials}.svg`;
};
const p = (t) => [4, "p", { dir: "auto" }, [5, t]];

const oldSlugs = { properties: [], blog: [] };
rewrite("BNiWTjY8s", projects.length, (item, i) => {
  const x = projects[i], set = (k, v) => item.set(k, val(12, v));
  oldSlugs.properties.push(item.get("L56gsgnAR").v);
  set("mlt6ejLuG", x.title); set("L56gsgnAR", x.slug);
  item.set("NAdIvnRUk", val(5, x.done ? "p91mYEdsd" : "rXjbfoUEY"));
  set("yv_kX_MKj", x.size); set("SjMbqI9tj", x.location); set("mlVivcfcZ", x.kind);
  set("MITi9YHpd", company.full); set("zB6pXP8ZV", x.kind); set("DuGrxopQq", x.highlight); set("aNZpaiW3o", x.connect);
  item.set("siE5hw1Qp", val(11, JSON.stringify([1, ...x.about.map(p)])));
  set("TGk1qA3VG", x.review[2]); set("YctQCYNNQ", x.review[0]); set("BXzZkoj1h", x.review[1]);
  image(item, "twyFDHuyi", x.review[0], avatar(x.review[0]));
  photo(item, "RDfgqMvkO", x.slug, details[x.slug].main, x.title);
  photo(item, "s0zuNYP_S", x.slug, details[x.slug].second, `Surroundings of ${x.title}`);
  set("oHczgpqoG", `${x.title}: ${x.kind}, ${x.location}. ${x.highlight}.`);
});
const postPhotos = {
  "villa-plots-or-farmland": ["shrivasa-palm-greens", "palm-heaven-galllery-5.jpeg"],
  "what-to-check-before-buying-a-plot": ["svv-montana-vista", "banner-5.jpg"],
  "life-at-mango-dew": ["mango-dew", "gallery-1.jpg"],
  "inside-heritage-city": ["heritage-city", "1.jpg"],
  "natural-farming-at-bhusiri": ["bhusiri", "dew-banner.jpg"],
  "design-and-turnkey-services": ["mango-dew", "highlights.jpg"],
};
rewrite("CxpMIDvY5", posts.length, (item, i) => {
  const [title, slug, tag, excerpt, sections] = posts[i], set = (k, v) => item.set(k, val(12, v));
  oldSlugs.blog.push(item.get("a6H7LsP6X").v);
  set("KbL4e8Px3", title); set("a6H7LsP6X", slug); set("kuotQtLVu", tag); set("thYP_qWgH", excerpt); set("OckW_vyju", "2 min read");
  set("S3DOeLveD", "Shrivasa Team"); set("KtImr_Oj7", company.full);
  image(item, "TJk_VJCml", company.name, "/brand/icon.png");
  photo(item, "CgrGHFps0", ...postPhotos[slug], title);
  item.set("L8brf4He3", val(11, JSON.stringify([1, ...sections.flatMap(([h, body]) => [[4, "h2", null, [5, h]], [4, "p", null, [5, body]]])])));
});

// the three featured cards on the home page have their photos written into the page code
const avatars = ["SI2Borm8fovrFghM3SYL4j9dr94", "y0arjPdzhTFwDhODt1bLXww9s", "Ebh1vghWmjhBeWevcR0z0pIzTU", "6uQQJT9MlNUlHJ7VGVbkLxL9IIs", "CmxPmlXnUe4Tk5HNajihEWeTpKw"];
const featured = ["1J7zIg2KIVuULevmJ8Ky9GDKr3g", "HguiDf4Jp03G05HxSysXkUFTqI4", "pERefXI8X7fWlNEtAqRIMG9kE"];
for (const file of find("site/_fu/sites", /QoO8ZVGA.*[.]mjs$/)) {
  let code = read(file);
  featured.forEach((id, i) => {
    const x = projects[i], url = new RegExp("https://framerusercontent[.]com/images/" + id + "[.][A-Za-z]+([?][A-Za-z0-9=&;_-]*)?", "g");
    if (!url.test(code)) console.log("home photo not found:", x.slug);
    code = code.replace(url, `/brand/projects/${x.slug}/${details[x.slug].main}`);
  });
  writeFileSync(file, code);
}
// the theme's own property filter carries its sample listings; the filter injected below replaces it
for (const file of find("site/_fu/sites", /jABrOM[^/\\]*\.mjs$/)) {
  const code = read(file), re = /const records=\[.*?\];/s;
  if (!re.test(code)) console.log("sample listings not found in", file);
  writeFileSync(file, code.replace(re, "const records=[];"));
}
// every other photo still in the page code is the template's stock imagery: use the projects' own photos
// (the small round portraits become the logo mark)
const pool = projects.flatMap((x) => readdirSync(`brand/projects/${x.slug}`).map((f, i) => [i, `/brand/projects/${x.slug}/${f}`]))
  .sort((a, b) => a[0] - b[0]).map((x) => x[1]).filter((u) => !/test\.jpg$/.test(u));
const keep = ["LaYIU85eHuPeKgKzkFDCgoAEdE", "wOxEj4jSGNUQkk513qkGpSIYJk"]; // the home page hero photo and the dark overlay on top of it stay as they were
const stock = new Map();
for (const file of find("site/_fu/sites", /\.mjs$/)) {
  let code = read(file);
  code = code.replace(/https:\/\/framerusercontent[.]com\/images\/([A-Za-z0-9]+)[.](?:png|jpe?g|webp)(?:[?][A-Za-z0-9=&;_-]*)?/g, (all, id) => {
    if (keep.includes(id)) return all;
    if (!stock.has(id)) stock.set(id, avatars.includes(id) ? "/brand/icon.png" : pool[stock.size % pool.length]);
    return stock.get(id);
  });
  writeFileSync(file, code);
}
console.log("template images replaced:", stock.size);
if (process.env.SHOW_STOCK) console.log([...stock].map(([id, u]) => id + " -> " + u).join(String.fromCharCode(10)));
const pageData = JSON.stringify({ details, company, titles: Object.fromEntries(projects.map((x) => [x.slug, x.title])) }).replaceAll("<", "\u003c");
writeFileSync("site/brand/data.js", `window.SHRIVASA=${pageData};`);

// ---------- 3. HTML ----------
const css = `<style>
[data-framer-name="Aurelia.uk"]:has(.framer-text){width:138px!important;height:39px!important;margin-block:-5px!important;background:url(/brand/logo-white.png) left center/contain no-repeat}
[data-framer-name="Aurelia.uk"]:has([style*="#17171b"]){background-image:url(/brand/logo.png)}
[data-framer-name="Aurelia.uk"] .framer-text{visibility:hidden}
[data-framer-name="TM"],[data-framer-name="Aurelia mark"]{display:none!important}
/* plots have no bedroom or bathroom counts */
.framer-86oltq,.framer-dnm4ah,.framer-1xwk9g2,.framer-1dmsd86,.framer-tge6s7,.framer-1y9zddp{display:none!important}
.shrivasa-hidden{display:none!important}
#__framer-badge-container,.__framer-badge{display:none!important}
/* the theme's footer link to its 404 page */
a[href$="/404"]{display:none!important}
/* project details section */
#main [data-framer-name="Property gallery"]{display:none!important}
#sv-details{width:100%;box-sizing:border-box;padding:80px max(20px,calc((100% - 1280px)/2));background:#f7f2ec;color:#17171b;font-family:Inter,sans-serif;font-size:16px;line-height:1.55}
#sv-details *{box-sizing:border-box;margin:0;padding:0}
#sv-details .sv-block+.sv-block{margin-top:64px}
#sv-details h2{font:500 32px/1.2 Geist,Inter,sans-serif;letter-spacing:-.02em;margin-bottom:24px}
#sv-details ul{list-style:none}
#sv-details dl,#sv-details .sv-ticks,#sv-details .sv-gallery{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr))}
#sv-details dl>div,#sv-details .sv-ticks li,#sv-details details{background:#fff;border-radius:12px;padding:18px 20px}
#sv-details dt{font-size:13px;color:#777}
#sv-details dd{font-size:18px;font-weight:500}
#sv-details .sv-ticks li{border-left:3px solid #ff5a00}
#sv-details .sv-chips,#sv-details .sv-actions{display:flex;flex-wrap:wrap;gap:10px}
#sv-details .sv-chips li{background:#fff;border-radius:99px;padding:10px 18px}
#sv-details .sv-gallery button{border:0;background:none;cursor:zoom-in;border-radius:12px;overflow:hidden;aspect-ratio:4/3}
#sv-details .sv-gallery img{width:100%;height:100%;object-fit:cover;display:block}
#sv-details iframe{width:100%;max-width:900px;aspect-ratio:16/9;border:0;border-radius:12px}
#sv-details details+details{margin-top:10px}
#sv-details summary{cursor:pointer;font-weight:600}
#sv-details details p{margin-top:8px;color:#555}
#sv-details .sv-btn{background:#ff5a00;color:#fff;border-radius:99px;padding:14px 24px;text-decoration:none}
.sv-zoom{margin:auto;border:0;padding:0;background:none;cursor:zoom-out}
.sv-zoom img{max-width:92vw;max-height:90vh;display:block}
.sv-zoom::backdrop{background:rgba(0,0,0,.85)}
</style>`;
const records = projects.map((x) => ({ slug: x.slug, status: x.done ? "completed" : "ongoing", type: x.type, location: x.location, text: [x.title, x.location, x.type, x.kind, x.size].join(" ").toLowerCase() }));
// replaces the template's search filter on the projects page
const filter = `<script>(()=>{const records=${JSON.stringify(records)};
const apply=()=>{if(!/\\/properties\\/?$/.test(location.pathname))return;const q=new URLSearchParams(location.search);const grids=document.querySelectorAll('[id="aurelia-properties-grid"]');if(!grids.length)return;let n=0;
const words=(q.get("q")||"").toLowerCase().split(/[\\s,]+/).filter(Boolean);
for(const r of records){const ok=["status","type","location"].every(k=>!q.get(k)||q.get(k)===r[k])&&(!words.length||words.some(w=>r.text.includes(w)));if(ok)n++;grids.forEach(g=>g.querySelectorAll('a[href*="'+r.slug+'"]').forEach(a=>{let el=a;while(el.parentElement!==g&&el.parentElement.children.length===1)el=el.parentElement;el.classList.toggle("shrivasa-hidden",!ok)}))}
document.querySelectorAll('[id="aurelia-result-count"] .framer-text').forEach(e=>{const t=n+(n===1?" project":" projects");if(e.textContent!==t)e.textContent=t});
document.querySelectorAll('[id="aurelia-no-property-results"]').forEach(e=>{e.style.display=n?"none":"flex";e.style.height=n?"0px":"auto";e.style.opacity=n?"0":"1"})};
let raf=0;new MutationObserver(()=>{raf||(raf=requestAnimationFrame(()=>{raf=0;apply()}))}).observe(document.documentElement,{childList:true,subtree:true});apply()})()</script>`;

for (const [dir, list, fresh] of [["properties", oldSlugs.properties, projects.map((x) => x.slug)], ["blog", oldSlugs.blog, posts.map((x) => x[1])]]) {
  const shell = read(`site-original/${dir}/${list[0]}/index.html`);
  for (const old of readdirSync(`site/${dir}`, { withFileTypes: true }).filter((d) => d.isDirectory())) rmSync(`site/${dir}/${old.name}`, { recursive: true });
  for (const slug of fresh) { mkdirSync(`site/${dir}/${slug}`); writeFileSync(`site/${dir}/${slug}/index.html`, shell); }
}
const attr = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const home = "Aurelia.uk | Homes for Sale, Rentals & Property Advice";
const homeDesc = "Find your next home with Aurelia.uk. Explore homes for sale and rent, get personal property guidance, and discover spaces that fit your lifestyle.";
for (const file of find("site", /index\.html$/)) {
  let html = read(file);
  const path = file.replaceAll("\\", "/").replace(/^site|\/index\.html$/g, "") || "/";
  const project = projects.find((x) => path === `/properties/${x.slug}`), post = posts.find((x) => path === `/blog/${x[1]}`);
  const swap = (s) => text[s.replaceAll("&amp;", "&")];
  const title = project ? `${project.title} in ${project.location} | Shrivasa` : post ? `${post[0]} | Shrivasa Journal` : swap(html.match(/<title>(.*?)<\/title>/s)?.[1] ?? "") ?? text[home];
  const desc = project?.about[0] ?? post?.[3] ?? swap(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "") ?? text[homeDesc];
  html = html
    .replace(/<title>.*?<\/title>/s, `<title>${attr(title)}</title>`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?title" content=")[^"]*/g, `$1${attr(title)}`)
    .replace(/(<meta (?:name|property)="(?:og:|twitter:)?description" content=")[^"]*/g, `$1${attr(desc)}`)
    .replace(/<link[^>]*rel="canonical"[^>]*>|<meta property="og:url"[^>]*>|<meta[^>]*(?:og|twitter):image[^>]*>/g, "")
    // cached copy of the old project and journal data
    .replace(/<script type="framer\/handover"[^>]*>.*?<\/script>/s, "")
    .replace(/<link[^>]*rel="(?:icon|apple-touch-icon)"[^>]*>/g, "")
    // Framer branding: comments, generator tag, editor-bar loader, analytics script
    .replace(/<!-- (?:Made in Framer|Published)[^>]*-->\s*/g, "")
    .replace(/<meta name="generator"[^>]*>\s*/g, "")
    .replace(/<script>try\{if\(localStorage\.getItem\("__framer_force_showing_editorbar_since"\)\).*?<\/script>\s*/s, "")
    .replace(/<script async src="https:\/\/events\.framer\.com[^>]*><\/script>\s*/g, "")
    .replace(/@supports \(z-index:calc\(infinity\)\)\{#__framer-badge-container\{[^}]*\}\}#__framer-badge-container\{[^}]*\}/g, "")
    .replace(/<script>\(\(\)=>\{window\.__aureliaPropertyFilterCleanup.*?<\/script>/gs, "")
    .replace("</head>", `<link rel="icon" href="/brand/icon.png">${css}</head>`);
  // Drop the pre-rendered old text so the browser renders the page from the updated code
  const start = html.indexOf('<div id="main"'), open = html.indexOf(">", start) + 1;
  let depth = 1, end = open;
  for (const m of html.slice(open).matchAll(/<div\b|<\/div>/g)) {
    depth += m[0] === "</div>" ? -1 : 1;
    if (!depth) { end = open + m.index; break; }
  }
  html = html.slice(0, start) + '<div id="main">' + html.slice(end);
  // the badge container holds only the badge; the next <script> follows it
  const badge = html.indexOf('<div id="__framer-badge-container">'), tail = html.indexOf("<script", badge);
  if (badge >= 0 && tail > badge) html = html.slice(0, badge) + html.slice(tail);
  else console.log("badge container not removed in", file);
  writeFileSync(file, html.replace("</body>", `${filter}<script src="/brand/data.js"></script><script src="/brand/details.js"></script></body>`));
}

console.log("built ./site");
console.log("unused text:", Object.keys(text).filter((k) => !used.has(k)));
console.log("unapplied patches:", patches.filter((_, i) => !patched.has(i)).map((x) => x[0]));
