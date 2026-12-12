import { test } from "node:test";
import assert from "node:assert/strict";
import { LeaseRules } from "../../sites/jeonse_guard/js/lease-rules.js";
import { Registry, SAMPLE_REGISTRY } from "../../sites/registry_reader/js/registry.js";
import { LawDesk } from "../../sites/lease_law_desk/js/law-data.js";

const base = { zone: "seoul", homeType: "apartment", depositWon: 300_000_000, marketValueWon: 600_000_000 };

test("refuses missing facts without throwing", () => {
  assert.equal(LeaseRules.assess({}).ok, false);
  assert.equal(LeaseRules.assess({ ...base, depositWon: 0 }).field, "depositWon");
  assert.equal(LeaseRules.assess({ ...base, marketValueWon: 0 }).field, "marketValueWon");
  assert.equal(LeaseRules.assess({ ...base, depositWon: -1 }).field, "depositWon");
  assert.equal(LeaseRules.assess({ ...base, firstMortgageDate: "2023-02-30" }).field, "firstMortgageDate");
  assert.equal(LeaseRules.assess({ ...base, flags: ["nope"] }).field, "flags");
});

test("low risk at 50% with no debt", () => {
  const r = LeaseRules.assess(base);
  assert.equal(r.assessment.level, "low");
  assert.equal(r.assessment.burdenRatioPercent, 50);
  assert.equal(r.assessment.hug.likely, true);
});

test("ratio bands", () => {
  assert.equal(LeaseRules.assess({ ...base, depositWon: 430_000_000 }).assessment.findings.find((f) => f.id === "ratio").severity, "caution");
  assert.equal(LeaseRules.assess({ ...base, depositWon: 500_000_000 }).assessment.findings.find((f) => f.id === "ratio").severity, "high");
  assert.equal(LeaseRules.assess({ ...base, depositWon: 650_000_000 }).assessment.level, "severe");
});

test("small-tenant tier follows the first mortgage date", () => {
  const facts = { zone: "seoul", homeType: "villa", depositWon: 160_000_000, marketValueWon: 400_000_000 };
  assert.equal(LeaseRules.assess(facts).assessment.smallTenant.eligible, true);
  assert.equal(LeaseRules.assess(facts).assessment.smallTenant.protectedWon, 55_000_000);
  const old = LeaseRules.assess({ ...facts, firstMortgageDate: "2022-01-01", seniorDebtWon: 10_000_000 }).assessment.smallTenant;
  assert.equal(old.eligible, false);
  assert.equal(old.ceilingWon, 150_000_000);
  const older = LeaseRules.assess({ ...facts, depositWon: 100_000_000, firstMortgageDate: "2019-01-01", seniorDebtWon: 10_000_000 }).assessment.smallTenant;
  assert.equal(older.protectedWon, 37_000_000);
  assert.equal(LeaseRules.assess({ ...facts, firstMortgageDate: "2010-01-01" }).assessment.smallTenant.tier, null);
});

test("small-tenant priority is capped at half the auction price and blocked by a lease registration", () => {
  const r = LeaseRules.assess({ zone: "other", homeType: "other", depositWon: 25_000_000, marketValueWon: 40_000_000 }).assessment;
  assert.equal(r.smallTenant.protectedWon, Math.floor(40_000_000 * 0.65 / 2));
  const blocked = LeaseRules.assess({ zone: "other", homeType: "other", depositWon: 25_000_000, marketValueWon: 40_000_000, flags: ["leaseRegistration"] }).assessment;
  assert.equal(blocked.smallTenant.eligible, false);
});

test("HUG: official price counts at 140% and 90% of value less senior debt", () => {
  const ok = LeaseRules.assess({ zone: "seoul", homeType: "villa", depositWon: 252_000_000, officialPriceWon: 200_000_000 }).assessment.hug;
  assert.equal(ok.likely, true);
  const over = LeaseRules.assess({ zone: "seoul", homeType: "villa", depositWon: 252_000_001, officialPriceWon: 200_000_000 }).assessment.hug;
  assert.equal(over.likely, false);
  const cap = LeaseRules.assess({ zone: "other", homeType: "apartment", depositWon: 510_000_000, marketValueWon: 2_000_000_000 }).assessment.hug;
  assert.equal(cap.likely, false);
});

test("trust flag makes it severe and adds the trust term", () => {
  const r = LeaseRules.assess({ ...base, flags: ["trust"] }).assessment;
  assert.equal(r.level, "severe");
  assert.ok(r.specialTerms.includes("trust_consent"));
});

test("won formatting", () => {
  assert.equal(LeaseRules.won(325_000_000), "3억 2,500만원 (₩325,000,000)");
  assert.equal(LeaseRules.won(0), "0원 (₩0)");
});

test("registry parser: cancellations, totals, flags, no names", () => {
  const r = Registry.parse(SAMPLE_REGISTRY);
  assert.equal(r.ok, true);
  assert.equal(r.summary.seniorDebtWon, 36_000_000);
  assert.equal(r.summary.firstMortgageDate, "2022-11-14");
  assert.deepEqual(r.summary.flags.sort(), ["leaseRegistration", "seizure"]);
  assert.ok(!JSON.stringify(r).includes("홍길동"));
  assert.ok(!JSON.stringify(r).includes("김예시"));
  assert.equal(Registry.parse("hello").ok, false);
});

test("registry glossary prefers the longest match", () => {
  assert.equal(Registry.lookup("가압류").id, "provisional_seizure");
  assert.equal(Registry.lookup("근저당권이전").id, "mortgage_transfer");
  assert.equal(Registry.lookup("2번근저당권설정등기말소").id, "cancellation");
  assert.deepEqual(Registry.explain(["신탁", "zzz"]).unknown, ["zzz"]);
});

test("law desk search finds articles", () => {
  assert.equal(LawDesk.find("확정일자").provisions[0].article, "제3조의6");
  assert.equal(LawDesk.find("deposit not returned").procedures[0].id, "deposit_not_returned");
  assert.equal(LawDesk.find("").ok, false);
});
