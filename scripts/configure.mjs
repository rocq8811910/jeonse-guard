// Points the three sites at each other for a target (local or production): rewrites the
// partner URLs in the .hocon files, manifests and pages, writes each site's _headers file,
// and rebuilds the networks.
//
//   node scripts/configure.mjs production
//   node scripts/configure.mjs local
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const CONFIG = JSON.parse(readFileSync(join(ROOT, "sites.config.json"), "utf8"));
const target = process.argv[2];
if (!CONFIG.targets[target]) {
  console.error(`Usage: node scripts/configure.mjs <${Object.keys(CONFIG.targets).join("|")}>`);
  process.exit(2);
}
const SITES = {
  jeonse_guard: { network: "jeonse_guard" },
  lease_law_desk: { network: "korean_lease_law" },
  registry_reader: { network: "registry_reader" },
};

// Replace every origin of every other target with this target's origin for the same site.
const wanted = CONFIG.targets[target];
const replacements = [];
for (const [name, origins] of Object.entries(CONFIG.targets)) {
  if (name === target) continue;
  for (const [site, origin] of Object.entries(origins)) {
    if (origin !== wanted[site]) replacements.push([origin, wanted[site]]);
  }
}

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "runtime" || entry === "node_modules") continue;
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else if (/\.(html|hocon|json|js)$/.test(entry)) files.push(path);
  }
  return files;
}

let changed = 0;
for (const site of Object.keys(SITES)) {
  for (const file of walk(join(ROOT, "sites", site))) {
    const before = readFileSync(file, "utf8");
    let after = before;
    for (const [from, to] of replacements) after = after.split(from).join(to);
    if (after !== before) {
      writeFileSync(file, after);
      changed += 1;
    }
  }
  const network = SITES[site].network;
  const headers = [
    "/agent-manifest.json", `/${network}.network.json`, "/links.json", "/agent-mcp.json",
    "/.well-known/nsdeploy.json", "/.well-known/nsdeploy-agent.json",
  ].map((path) => `${path}\n  Access-Control-Allow-Origin: *\n`).join("");
  writeFileSync(join(ROOT, "sites", site, "_headers"), `${headers}/runtime/sandbox-worker.js\n  Content-Security-Policy: default-src 'none'; script-src blob:; connect-src 'none'; worker-src 'none'\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n`);
  execFileSync("node", [join(ROOT, "tools/scripts/build_network.mjs"), join(ROOT, "sites", site, `${network}.hocon`), "--manifest", join(ROOT, "sites", site, "agent-manifest.json")], { stdio: "inherit" });
}
console.log(`Configured for ${target}: ${changed} files rewritten.`);
