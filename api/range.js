// Framer's CMS asks for byte ranges of its data files as /_fu/cms/<file>?range=0-99,200-299
const { readFileSync } = require("node:fs");
const { join, resolve, sep } = require("node:path");

module.exports = (req, res) => {
  const { file, range } = req.query;
  const root = resolve(process.cwd(), "cmsdata");
  const path = resolve(join(root, String(file)));
  if (!path.startsWith(root + sep) || !path.endsWith(".framercms") || !/^\d+-\d+(,\d+-\d+)*$/.test(String(range))) return res.status(400).end();
  let body;
  try { body = readFileSync(path); } catch { return res.status(404).end(); }
  const parts = String(range).split(",").map((r) => { const [a, b] = r.split("-").map(Number); return body.subarray(a, b + 1); });
  res.setHeader("Content-Type", "application/octet-stream");
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.status(200).send(Buffer.concat(parts));
};
