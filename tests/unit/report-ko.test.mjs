import { test } from "node:test";
import assert from "node:assert/strict";
import { LeaseRules } from "../../sites/jeonse_guard/js/lease-rules.js";
import { ReportKo } from "../../sites/jeonse_guard/js/report-ko.js";

const english = (text) => /^[A-Za-z][A-Za-z ,.'()-]{20,}/.test(text);

test("every finding, step and sentence of the Korean report is in Korean", () => {
  const cases = [
    { zone: "overcrowded", homeType: "villa", depositWon: 245_000_000, officialPriceWon: 180_000_000, seniorDebtWon: 36_000_000, firstMortgageDate: "2022-11-14", flags: Object.keys(LeaseRules.FLAGS) },
    { zone: "seoul", homeType: "apartment", depositWon: 100_000_000, marketValueWon: 720_000_000, flags: [] },
    { zone: "other", homeType: "multi_household", depositWon: 900_000_000, marketValueWon: 1_000_000_000, firstMortgageDate: "2010-01-01", flags: [] },
  ];
  for (const facts of cases) {
    const result = LeaseRules.assess(facts);
    const ko = ReportKo.localize(result.facts, result.assessment);
    const texts = [ko.levelText, ko.smallTenant.text, ko.disclaimer, ...ko.hug.reasons,
      ...ko.findings.flatMap((f) => [f.title, f.detail]), ...ko.checklist.flatMap((s) => [s.when, s.step])];
    for (const text of texts) {
      assert.ok(text && !english(text), `not translated: ${text}`);
    }
    // The numbers and order are the rules' own.
    assert.deepEqual(ko.findings.map((f) => f.id), result.assessment.findings.map((f) => f.id));
    assert.equal(ko.burdenRatioPercent, result.assessment.burdenRatioPercent);
  }
});
