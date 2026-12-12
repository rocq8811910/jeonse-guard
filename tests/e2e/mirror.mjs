// Serves https://<project>.pages.dev/* from sites/<dir>/, applying that site's _headers
// the way Cloudflare Pages does (exact paths and splats), so the production build can be
// exercised on a machine that cannot reach Cloudflare.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIRS = { "jeonse-guard": "jeonse_guard", "lease-law-desk": "lease_law_desk", "registry-reader": "registry_reader" };
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8", ".json": "application/json", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png" };

function readHeaders(dir) {
  const file = path.join(dir, "_headers");
  if (!fs.existsSync(file)) return [];
  const rules = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) rules.push({ pattern: line.trim(), headers: {} });
    else {
      const [name, ...rest] = line.trim().split(":");
      rules.at(-1).headers[name.trim().toLowerCase()] = rest.join(":").trim();
    }
  }
  return rules;
}
const matches = (pattern, p) => pattern.endsWith("*") ? p.startsWith(pattern.slice(0, -1)) : pattern === p;

export async function mirrorHandler(route) {
  const url = new URL(route.request().url());
  const dir = path.join(ROOT, "sites", DIRS[url.hostname.split(".")[0]]);
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith("/")) rel += "index.html";
  const file = path.join(dir, rel);
  if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    return route.fulfill({ status: 404, body: "not found" });
  }
  const headers = { "content-type": TYPES[path.extname(file)] || "application/octet-stream" };
  for (const rule of readHeaders(dir)) if (matches(rule.pattern, url.pathname)) Object.assign(headers, rule.headers);
  return route.fulfill({ status: 200, headers, body: fs.readFileSync(file) });
}
