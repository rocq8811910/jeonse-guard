// Checks the scripted demo (?demo) in headless Chrome at the production URLs, with the
// files served from this checkout: no key, no router, no model.
//
//   node tests/e2e/demo.mjs [--shots <folder>]
import { createRequire } from "node:module";
import { mirrorHandler } from "./mirror.mjs";

const require = createRequire("/opt/node22/lib/node_modules/");
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const SHOTS = args.includes("--shots") ? args[args.indexOf("--shots") + 1] : "";
const failures = [];
const check = (ok, label) => {
  console.log(`${ok ? "PASS" : "FAIL"}: ${label}`);
  if (!ok) failures.push(label);
};

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
await page.context().route(/^https:\/\/(jeonse-guard|lease-law-desk|registry-reader)\.pages\.dev\//, mirrorHandler);
const errors = [];
const outside = [];
page.on("pageerror", (error) => errors.push(String(error)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
page.on("request", (r) => { if (!/\.pages\.dev\//.test(r.url()) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) outside.push(r.url()); });

try {
  await page.goto("https://jeonse-guard.pages.dev/", { waitUntil: "networkidle" });
  check(await page.isVisible("[data-demo-link]"), "the page offers the scripted demo");
  await page.click("[data-demo-link]");
  await page.waitForFunction(() => document.querySelector("#ns-input")?.value.includes("Suwon"), null, { timeout: 15000 });
  check(/Scripted demo/.test(await page.textContent("#assistant-status")), "the status line says it is a scripted demo");
  await page.click("#ns-send");
  const cards = [];
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    const card = await page.$(".ns-consent:not(.ns-action-window) .ns-consent-actions");
    if (card) {
      cards.push(await page.evaluate((el) => el.closest(".ns-consent").innerText, card));
      if (SHOTS && cards.length === 1) await page.locator(".ns-consent").last().screenshot({ path: `${SHOTS}/demo-consent.png` });
      await (await card.$$("button"))[0].click();
      await page.waitForTimeout(300);
      continue;
    }
    const done = await page.evaluate(() => [...document.querySelectorAll("#ns-msgs .ns-msg.bot")].some((m) => m.innerText.includes("My advice")));
    if (done) break;
    await page.waitForTimeout(250);
  }
  const bot = await page.evaluate(() => [...document.querySelectorAll("#ns-msgs .ns-msg.bot")].map((m) => m.innerText).join("\n---\n"));
  check(cards.length === 2, `two consent cards (got ${cards.length})`);
  check(/My advice/.test(bot), "the assistant answered");
  check(/97\.2%/.test(bot), "the answer quotes the checker's real ratio");
  check(/임대인은/.test(bot), "the drafter's Korean terms reached the answer");
  check(await page.inputValue("input[name='depositWon']") === "24500", "the checker was filled");
  check(/Severe/.test(await page.textContent("#report-level")), "the report shows severe risk");
  check(outside.length === 0, `nothing left the three sites${outside.length ? `: ${outside.slice(0, 3).join(" ")}` : ""}`);
  check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(" | ")}` : ""}`);
  if (SHOTS) await page.locator("#assistant").screenshot({ path: `${SHOTS}/demo-chat.png` });
} catch (error) {
  check(false, `run failed: ${error.stack || error}`);
} finally {
  await browser.close();
}
process.exit(failures.length ? 1 : 0);
