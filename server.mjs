// Serves the copy in ./site. No dependencies: node server.mjs
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("./site", import.meta.url));
const port = Number(process.env.PORT) || 3000;
const types = { ".html": "text/html; charset=utf-8", ".mjs": "text/javascript", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif", ".svg": "image/svg+xml",
  ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf", ".otf": "font/otf", ".mp4": "video/mp4", ".webm": "video/webm" };

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  let path = join(root, decodeURIComponent(url.pathname));
  if (!extname(path)) path = join(path, "index.html");
  if (!resolve(path).startsWith(root + sep)) return res.writeHead(403).end();
  let status = 200, body;
  try { body = await readFile(path); }
  catch {
    console.log("missing", url.pathname);
    if (!path.endsWith("index.html")) return res.writeHead(404).end();
    status = 404; path = join(root, "404", "index.html");
    body = await readFile(path).catch(() => "Not found");
  }
  const ext = extname(path);
  // Framer's CMS asks for byte ranges as ?range=0-99,200-299
  const range = url.searchParams.get("range");
  if (range) body = Buffer.concat(range.split(",").map((r) => { const [a, b] = r.split("-").map(Number); return body.subarray(a, b + 1); }));
  // Point remote asset URLs at this server, and leave out Framer's analytics and editor scripts
  if ([".html", ".mjs", ".js", ".css", ".json"].includes(ext)) {
    const base = `http://${req.headers.host}`;
    body = body.toString()
      .replaceAll("https://framerusercontent.com", `${base}/_fu`)
      .replaceAll("https://fonts.gstatic.com", `${base}/_gf`)
      .replaceAll("https://app.framerstatic.com", `${base}/_fs`);
    if (ext === ".html") body = body.replace(/<script[^>]*src="https:\/\/events\.framer\.com[^>]*><\/script>/g, "");
  }
  res.writeHead(status, { "Content-Type": types[ext] || "application/octet-stream" }).end(body);
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
