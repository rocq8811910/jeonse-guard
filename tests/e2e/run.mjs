// End-to-end check in headless Chrome: the three sites served on three origins, a
// scripted router, and one visitor message that fills the checker, calls both partner
// sites after consent cards, and asks the internal drafter agent.
//
//   node tests/e2e/run.mjs [--main http://localhost:8083/] [--shots <folder>]
import { createRequire } from "node:module";
import { MockRouter } from "./mock-router.mjs";

const require = createRequire("/opt/node22/lib/node_modules/");
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const MAIN = option("--main", "http://localhost:8083/");
const SHOTS = option("--shots", "");
// --mirror: open the production URLs (*.pages.dev) but answer them from this checkout,
// with each site's _headers applied, for machines that cannot reach Cloudflare.
const MIRROR = args.includes("--mirror");
const ROUTER_PORT = 9100;

const failures = [];
const check = (ok, label) => {
  console.log(`${ok ? "PASS" : "FAIL"}: ${label}`);
  if (!ok) failures.push(label);
};

const router = new MockRouter();
await router.listen(ROUTER_PORT);
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
if (MIRROR) {
  const { mirrorHandler } = await import("./mirror.mjs");
  await page.context().route(/^https:\/\/(jeonse-guard|lease-law-desk|registry-reader)\.pages\.dev\//, mirrorHandler);
  // A public https page may not call a loopback router, so the router gets a public-looking name.
  await page.context().route(/^https:\/\/router\.mock\.test\//, async (route) => {
    const request = route.request();
    if (request.method() === "OPTIONS") {
      return route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "GET, POST, OPTIONS" } });
    }
    const response = await route.fetch({ url: request.url().replace("https://router.mock.test", `http://127.0.0.1:${ROUTER_PORT}`) });
    return route.fulfill({ response, headers: { ...response.headers(), "access-control-allow-origin": "*" } });
  });
}
const ROUTER_URL = MIRROR ? "https://router.mock.test" : `http://127.0.0.1:${ROUTER_PORT}`;
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
page.on("console", (message) => { if (message.type() === "error" && !/Failed to load resource/.test(message.text())) errors.push(message.text()); });
const partnerRequests = [];
page.on("response", (r) => { if (r.status() >= 400 && !r.url().includes(`:${ROUTER_PORT}/`) && !r.url().includes("router.mock.test")) errors.push(`${r.status()} ${r.url()}`); });
page.on("request", (request) => {
  const url = request.url();
  if (!url.startsWith(MAIN) && !url.includes(`:${ROUTER_PORT}`) && !url.includes("router.mock.test")) {
    partnerRequests.push({ url, auth: request.headers().authorization || "" });
  }
});

try {
  await page.goto(MAIN, { waitUntil: "networkidle" });
  const level = await page.textContent("#report-level");
  check(/risk/i.test(level), `checker works without a key: "${level}"`);
  await page.click("[data-example='safe_apartment']");
  check(/Low risk/.test(await page.textContent("#report-level")), "example button gives a low-risk report");
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/01-checker.png`, fullPage: false });

  await page.waitForSelector("#ns-key", { state: "attached", timeout: 15000 });
  await page.evaluate(({ router }) => {
    const set = (selector, value) => {
      const el = document.querySelector(selector);
      el.value = value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    };
    set("#ns-key", "sk-test-not-a-real-key");
    set("#ns-router", router);
    set("#ns-model", "gpt-4.1-mini");
    document.querySelector("#ns-apply").click();
  }, { router: `${ROUTER_URL}/v1` });
  await page.waitForFunction(() => window.__nsweb?.engine?.byokKey === "sk-test-not-a-real-key", null, { timeout: 15000 });
  check(true, "settings accepted a key and router");

  await page.fill("#ns-input", "I'm signing a villa jeonse in Suwon: deposit 2억4500, 공시가격 1억8000, 근저당 3600만 from 2022-11-14. Registry shows 가압류 and 주택임차권.");
  await page.click("#ns-send");

  const cards = [];
  const deadline = Date.now() + 60000;
  while (Date.now() < deadline) {
    const card = await page.$(".ns-consent:not(.ns-action-window) .ns-consent-actions");
    if (card) {
      const text = await page.evaluate((el) => el.closest(".ns-consent").innerText, card);
      cards.push(text);
      if (SHOTS && cards.length === 1) await page.locator(".ns-consent").last().screenshot({ path: `${SHOTS}/02-consent.png` });
      const buttons = await card.$$("button");
      await buttons[0].click();
      await page.waitForTimeout(300);
      continue;
    }
    const finished = await page.evaluate(() => [...document.querySelectorAll("#ns-msgs .ns-msg.bot")].some((m) => m.innerText.includes("CALLER_FINAL")));
    if (finished) break;
    await page.waitForTimeout(250);
  }
  const bot = await page.evaluate(() => [...document.querySelectorAll("#ns-msgs .ns-msg.bot")].map((m) => m.innerText).join("\n---\n"));
  check(bot.includes("CALLER_FINAL"), "the assistant finished its turn");
  check(cards.length === 2, `two consent cards (got ${cards.length})`);
  check(cards.some((c) => /Registry Reader/.test(c)) && cards.some((c) => /Lease Law Desk/.test(c)), "cards name both partners");
  const deposit = await page.inputValue("input[name='depositWon']");
  check(deposit === "24500", `assistant filled the checker (deposit field ${deposit})`);
  check(/Severe/.test(await page.textContent("#report-level")), "report updated to severe");
  const agents = router.log.map((e) => e.agent);
  check(agents.includes("registry_explainer") && agents.includes("lease_law_guide"), "both partner networks ran");
  check(router.log.some((e) => e.agent === "registry_explainer" && e.offered.includes("website_explain_registry_entries")), "partner got its shared read through the bridge");
  check(router.log.some((e) => e.agent === "special_terms_drafter"), "internal drafter agent ran");
  check(bot.includes("CALLER_FINAL") && /DRAFTER_ANSWER/.test(bot), "drafter's answer reached the assistant");
  check(partnerRequests.every((r) => !r.auth), "no partner request carried the key");
  check(partnerRequests.some((r) => r.url.includes("registry_reader.network.json")) && partnerRequests.some((r) => r.url.includes("korean_lease_law.network.json")), "partner network files were fetched cross-origin");
  if (SHOTS) {
    await page.locator("#assistant").screenshot({ path: `${SHOTS}/03-chat.png` });
    await page.locator("#report").screenshot({ path: `${SHOTS}/04-report.png` });
  }
  check(errors.length === 0, `no console errors${errors.length ? `: ${errors.slice(0, 3).join(" | ")}` : ""}`);
} catch (error) {
  check(false, `run failed: ${error.stack || error}`);
} finally {
  console.log("router log:", JSON.stringify(router.log.map((e) => `${e.agent}#${e.step}`)));
  await browser.close();
  router.close();
}
process.exit(failures.length ? 1 : 0);
