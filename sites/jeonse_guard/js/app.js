// The checker page. One page object, App.page, holds the facts in the form and the latest
// assessment. The page's own form, the example buttons and the assistant's actions all
// call its methods, so they follow one set of rules (js/lease-rules.js).
import { LeaseRules } from "./lease-rules.js";
import { I18n } from "./i18n.js";
import { ReportKo } from "./report-ko.js";

/**
 * Example leases for the "Try an example" buttons. Fictional, for showing the checker.
 */
export const EXAMPLES = {
  safe_apartment: {
    title: "Seoul apartment, low debt",
    facts: { zone: "seoul", homeType: "apartment", depositWon: 350_000_000, marketValueWon: 720_000_000, seniorDebtWon: 120_000_000, firstMortgageDate: "2024-06-03", flags: [] },
  },
  empty_villa: {
    title: "Villa where the deposit tops the value (깡통전세)",
    facts: { zone: "overcrowded", homeType: "villa", depositWon: 245_000_000, officialPriceWon: 180_000_000, seniorDebtWon: 36_000_000, firstMortgageDate: "2022-11-14", flags: ["taxArrears"] },
  },
  trust_trap: {
    title: "Officetel held in trust, signer is not the owner",
    facts: { zone: "metro", homeType: "officetel", depositWon: 80_000_000, marketValueWon: 150_000_000, flags: ["trust", "ownerMismatch"] },
  },
};

/**
 * The checker page's state and operations.
 */
export class CheckerPage {
  /**
   * :param doc: The page's document.
   */
  constructor(doc) {
    this.doc = doc;
    this.facts = null;
    this.result = null;
    this.version = 0;
    this.source = "none";
  }

  /**
   * Read the page's state as plain JSON for the assistant.
   *
   * :return: The facts in the checker, the latest assessment, the choices and the page's facts.
   */
  readState() {
    const today = new Date();
    return {
      today: today.toISOString().slice(0, 10),
      todayText: today.toDateString(),
      version: this.version,
      filledBy: this.source,
      checker: this.facts ? JSON.parse(JSON.stringify(this.facts)) : null,
      assessment: this.result ? JSON.parse(JSON.stringify(this.result)) : null,
      choices: {
        zones: Object.fromEntries(Object.entries(LeaseRules.ZONES).map(([id, zone]) => [id, `${zone.label}. ${zone.covers}`])),
        homeTypes: { ...LeaseRules.HOME_TYPES },
        warningSigns: Object.fromEntries(Object.entries(LeaseRules.FLAGS).map(([id, flag]) => [id, flag.label])),
        examples: Object.fromEntries(Object.entries(EXAMPLES).map(([id, example]) => [id, example.title])),
      },
      page: this.pageFacts(),
    };
  }

  /**
   * Facts that only the page's HTML holds: the partner links and the disclaimer.
   *
   * :return: Links by name and the disclaimer text.
   */
  pageFacts() {
    const links = {};
    for (const link of this.doc.querySelectorAll("[data-fact-link]")) {
      links[link.getAttribute("data-fact-link")] = { text: link.textContent.trim(), href: link.href };
    }
    const disclaimer = this.doc.querySelector("#disclaimer");
    return { links, disclaimer: disclaimer ? disclaimer.textContent.trim() : "" };
  }

  /**
   * Put facts in the checker and assess them. Facts not given keep their value when
   * `merge` is true, so the assistant can change one number at a time.
   *
   * :param input: Facts, as LeaseRules.normalize() takes them.
   * :param options: {merge: boolean, source: "form" | "assistant" | "example" | "link"}.
   * :return: {ok: true, version, assessment} or {ok: false, reason, field}; nothing changes on a refusal.
   */
  fill(input, options = {}) {
    const merged = options.merge && this.facts ? { ...this.facts, ...input } : { ...input };
    if (options.merge && this.facts && input && Object.hasOwn(input, "zone") && !Object.hasOwn(input, "inCapitalArea")) {
      delete merged.inCapitalArea;
    }
    const outcome = LeaseRules.assess(merged);
    if (!outcome.ok) {
      return outcome;
    }
    this.facts = outcome.facts;
    this.result = outcome.assessment;
    this.version += 1;
    this.source = options.source || "form";
    this.render();
    return { ok: true, version: this.version, checker: JSON.parse(JSON.stringify(this.facts)), assessment: JSON.parse(JSON.stringify(this.result)) };
  }

  /**
   * Load one of the examples.
   *
   * :param id: An EXAMPLES key.
   * :return: The fill() result.
   */
  loadExample(id) {
    if (!Object.hasOwn(EXAMPLES, id)) {
      return { ok: false, reason: `Unknown example "${id}".`, field: "example" };
    }
    return this.fill(EXAMPLES[id].facts, { source: "example" });
  }

  /**
   * The special terms for the latest assessment, or for the given term ids.
   *
   * :param ids: Term ids, or nothing for the ones the assessment picked.
   * :return: {ok, terms} with each term's id, Korean and English text.
   */
  specialTerms(ids) {
    const wanted = ids && ids.length ? ids : (this.result ? this.result.specialTerms : []);
    if (!wanted.length) {
      return { ok: false, reason: "Nothing is in the checker yet. Fill it in first, then ask for special terms." };
    }
    const terms = [];
    for (const id of wanted) {
      if (!Object.hasOwn(LeaseRules.SPECIAL_TERMS, id)) {
        return { ok: false, reason: `Unknown special term "${id}".`, field: "ids" };
      }
      terms.push({ id, ...LeaseRules.SPECIAL_TERMS[id] });
    }
    return { ok: true, terms, note: "Model wording to discuss with the landlord and agent. A lawyer can adapt it." };
  }

  /**
   * Write the latest assessment as plain text, for copying or sharing.
   *
   * :return: The report text, or "" when nothing is assessed.
   */
  reportText() {
    if (!this.result) {
      return "";
    }
    const a = this.result;
    const lines = [
      "Jeonse Guard report (보증금 지킴이)",
      `Level: ${a.levelText}`,
      `Home value used: ${a.value.text} — ${a.value.basis}`,
      `Deposit + senior claims / value: ${a.burdenRatioPercent}%`,
      `Auction estimate (${a.auctionEstimate.ratePercent}%): ${a.auctionEstimate.text}; could be lost: ${a.auctionEstimate.shortfallText}`,
      `Small-tenant priority: ${a.smallTenant.text}`,
      `HUG guarantee: ${a.hug.likely ? "looks possible" : "looks unlikely"}. ${a.hug.reasons.join(" ")}`,
      "",
      "Findings:",
    ];
    for (const finding of a.findings) {
      lines.push(`- [${finding.severity}] ${finding.title} (${finding.law})`);
    }
    lines.push("", "Special terms (특약):");
    for (const id of a.specialTerms) {
      lines.push(`- ${LeaseRules.SPECIAL_TERMS[id].ko}`);
    }
    lines.push("", a.disclaimer);
    return lines.join("\n");
  }

  /**
   * Show the facts in the form and the assessment in the report panel.
   */
  render() {
    CheckerView.writeForm(this.doc, this.facts);
    CheckerView.writeReport(this.doc, this.result, this.facts);
  }
}

/**
 * Reads and writes the page's form and report. No rules live here.
 */
export class CheckerView {
  /**
   * The amount fields, entered on the page in 만원 (10,000 won).
   */
  static AMOUNTS = ["depositWon", "monthlyRentWon", "marketValueWon", "officialPriceWon", "seniorDebtWon", "seniorDepositsWon"];

  /**
   * Read the form into facts.
   *
   * :param doc: The document.
   * :return: Facts in won.
   */
  static readForm(doc) {
    const form = doc.querySelector("#checker-form");
    const facts = {
      zone: form.elements.zone.value,
      homeType: form.elements.homeType.value,
      firstMortgageDate: form.elements.firstMortgageDate.value,
      inCapitalArea: form.elements.inCapitalArea.checked,
      flags: [],
    };
    for (const name of CheckerView.AMOUNTS) {
      const text = form.elements[name].value.replaceAll(",", "").trim();
      facts[name] = text === "" ? 0 : Math.round(Number(text) * 10_000);
    }
    for (const box of form.querySelectorAll("input[name='flags']:checked")) {
      facts.flags.push(box.value);
    }
    return facts;
  }

  /**
   * Write facts into the form.
   *
   * :param doc: The document.
   * :param facts: Checked facts, or null.
   */
  static writeForm(doc, facts) {
    const form = doc.querySelector("#checker-form");
    if (!form || !facts) {
      return;
    }
    form.elements.zone.value = facts.zone;
    form.elements.homeType.value = facts.homeType;
    form.elements.firstMortgageDate.value = facts.firstMortgageDate;
    form.elements.inCapitalArea.checked = facts.inCapitalArea;
    for (const name of CheckerView.AMOUNTS) {
      const field = form.elements[name];
      const value = facts[name] ? String(facts[name] / 10_000) : "";
      // Leave the field alone while the visitor is typing the same amount in it.
      if (doc.activeElement !== field || Number(field.value || 0) * 10_000 !== facts[name]) {
        field.value = value;
      }
      CheckerView.writeHint(doc, name, facts[name]);
    }
    for (const box of form.querySelectorAll("input[name='flags']")) {
      box.checked = facts.flags.includes(box.value);
    }
  }

  /**
   * Show an amount in words under its field.
   *
   * :param doc: The document.
   * :param name: The field name.
   * :param won: The amount in won.
   */
  static writeHint(doc, name, won) {
    const hint = doc.querySelector(`#${name}-hint`);
    if (hint) {
      hint.textContent = won ? LeaseRules.won(won) : "";
    }
  }

  /**
   * Show the assessment.
   *
   * :param doc: The document.
   * :param a: The assessment, or null.
   */
  static writeReport(doc, assessment, facts) {
    const panel = doc.querySelector("#report");
    if (!panel) {
      return;
    }
    if (!assessment) {
      panel.dataset.level = "none";
      return;
    }
    // The Korean view rewrites the words from the same numbers.
    const a = I18n.lang === "ko" && facts ? ReportKo.localize(facts, assessment) : assessment;
    const t = (key, values) => I18n.t(key, values);
    panel.dataset.level = a.level;
    CheckerView.text(doc, "#report-level", a.levelText);
    CheckerView.text(doc, "#metric-ratio", `${a.burdenRatioPercent}%`);
    CheckerView.text(doc, "#metric-ratio-note", t("of_value", { v: a.value.text.split(" (")[0] }));
    CheckerView.text(doc, "#metric-loss", a.auctionEstimate.shortfallWon ? a.auctionEstimate.shortfallText.split(" (")[0] : t("none"));
    CheckerView.text(doc, "#metric-loss-note", t("at_auction", { p: a.auctionEstimate.ratePercent }));
    CheckerView.text(doc, "#metric-small", a.smallTenant.eligible ? a.smallTenant.protectedText.split(" (")[0] : t("no"));
    CheckerView.text(doc, "#metric-small-note", a.smallTenant.eligible ? t("protected_first") : a.smallTenant.ceilingText ? t("ceiling", { v: a.smallTenant.ceilingText.split(" (")[0] }) : t("older_rules"));
    CheckerView.text(doc, "#metric-hug", a.hug.likely ? t("likely") : t("unlikely"));
    CheckerView.text(doc, "#metric-hug-note", t("max_deposit", { v: a.hug.maxDepositText.split(" (")[0] }));

    const findings = doc.querySelector("#report-findings");
    findings.replaceChildren();
    for (const finding of a.findings) {
      const item = doc.createElement("li");
      item.className = `finding sev-${finding.severity}`;
      const title = doc.createElement("strong");
      title.textContent = finding.title;
      const detail = doc.createElement("p");
      detail.textContent = finding.detail;
      const law = doc.createElement("small");
      law.textContent = finding.law;
      item.append(title, detail, law);
      findings.append(item);
    }
    const steps = doc.querySelector("#report-steps");
    steps.replaceChildren();
    for (const step of a.checklist) {
      const item = doc.createElement("li");
      const when = doc.createElement("span");
      when.className = "when";
      when.textContent = step.when;
      const text = doc.createElement("span");
      text.textContent = ` ${step.step} `;
      const law = doc.createElement("small");
      law.textContent = step.law;
      item.append(when, text, law);
      steps.append(item);
    }
    const terms = doc.querySelector("#report-terms");
    terms.replaceChildren();
    for (const id of a.specialTerms) {
      const term = LeaseRules.SPECIAL_TERMS[id];
      const item = doc.createElement("li");
      const ko = doc.createElement("p");
      ko.lang = "ko";
      ko.textContent = term.ko;
      const en = doc.createElement("p");
      en.className = "en";
      en.textContent = term.en;
      item.append(ko, en);
      terms.append(item);
    }
  }

  /**
   * Set an element's text.
   *
   * :param doc: The document.
   * :param selector: The element.
   * :param text: The text.
   */
  static text(doc, selector, text) {
    const element = doc.querySelector(selector);
    if (element) {
      element.textContent = text;
    }
  }

  /**
   * Show a refusal next to its field.
   *
   * :param doc: The document.
   * :param outcome: A refusal with reason and field.
   */
  static showRefusal(doc, outcome) {
    const status = doc.querySelector("#checker-status");
    if (status) {
      let reason = outcome.reason;
      if (I18n.lang === "ko") {
        const amount = ["depositWon", "monthlyRentWon", "marketValueWon", "officialPriceWon", "seniorDebtWon", "seniorDepositsWon"].includes(outcome.field) && / must be /.test(reason);
        reason = I18n.t(amount ? "refusal_amount" : `refusal_${outcome.field}`);
        if (reason.startsWith("refusal_")) reason = outcome.reason;
      }
      status.textContent = reason;
    }
  }

  /**
   * Clear the form's message.
   *
   * :param doc: The document.
   */
  static clearRefusal(doc) {
    const status = doc.querySelector("#checker-status");
    if (status) {
      status.textContent = "";
    }
  }
}

/**
 * Reads facts another site put in the address, such as the Registry Reader's "Check in
 * Jeonse Guard" link: #facts=<url-encoded JSON>. Only known fields are taken.
 */
export class LinkedFacts {
  static FIELDS = ["zone", "homeType", "depositWon", "marketValueWon", "officialPriceWon", "seniorDebtWon", "seniorDepositsWon", "firstMortgageDate", "flags"];

  /**
   * :param hash: location.hash.
   * :return: The facts, or null.
   */
  static read(hash) {
    const match = /^#facts=(.+)$/.exec(hash || "");
    if (!match) {
      return null;
    }
    try {
      const data = JSON.parse(decodeURIComponent(match[1]));
      const facts = {};
      for (const field of LinkedFacts.FIELDS) {
        if (Object.hasOwn(data, field)) {
          facts[field] = data[field];
        }
      }
      return facts;
    } catch {
      return null;
    }
  }
}

/**
 * Holds the one page object.
 */
export class App {
  static page = null;

  /**
   * Create the page object and connect the form.
   *
   * :param doc: The document.
   * :return: The page object.
   */
  static start(doc) {
    const page = new CheckerPage(doc);
    App.page = page;
    I18n.listeners.push(() => {
      page.render();
      App.showMoneyLine(doc);
    });
    I18n.start(doc);
    const form = doc.querySelector("#checker-form");
    if (!form) {
      return page;
    }
    const update = () => {
      const facts = CheckerView.readForm(doc);
      for (const name of CheckerView.AMOUNTS) {
        CheckerView.writeHint(doc, name, Number.isFinite(facts[name]) ? facts[name] : 0);
      }
      const outcome = page.fill(facts, { source: "form" });
      if (outcome.ok) {
        CheckerView.clearRefusal(doc);
      } else {
        CheckerView.showRefusal(doc, outcome);
      }
    };
    form.addEventListener("input", update);
    form.addEventListener("change", (event) => {
      // Choosing a zone sets the capital-area box to that zone's usual answer.
      if (event.target.name === "zone" && LeaseRules.ZONES[event.target.value]) {
        form.elements.inCapitalArea.checked = LeaseRules.ZONES[event.target.value].capitalArea;
      }
      update();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      update();
      doc.querySelector("#report")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    for (const button of doc.querySelectorAll("[data-example]")) {
      button.addEventListener("click", () => {
        const outcome = page.loadExample(button.getAttribute("data-example"));
        if (outcome.ok) {
          CheckerView.clearRefusal(doc);
        }
      });
    }
    doc.querySelector("#copy-report")?.addEventListener("click", async () => {
      const text = page.reportText();
      const status = doc.querySelector("#copy-status");
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = text ? I18n.t("copied") : I18n.t("fill_first");
      } catch {
        status.textContent = I18n.t("copy_failed");
      }
    });
    doc.querySelector("#print-report")?.addEventListener("click", () => window.print());
    const linked = LinkedFacts.read(doc.defaultView?.location.hash);
    if (linked) {
      const outcome = page.fill(linked, { source: "link" });
      if (!outcome.ok) {
        CheckerView.showRefusal(doc, outcome);
      }
    } else {
      page.loadExample("empty_villa");
    }
    return page;
  }
}

/**
 * Write the hero's worked example: what the 깡통전세 example could lose, from the rules.
 *
 * :param doc: The document.
 */
App.showMoneyLine = (doc) => {
  const line = doc.querySelector("#hero-money-line");
  const result = LeaseRules.assess(EXAMPLES.empty_villa.facts);
  if (!line || !result.ok) {
    return;
  }
  const deposit = LeaseRules.won(result.facts.depositWon).split(" (")[0];
  const loss = result.assessment.auctionEstimate.shortfallText.split(" (")[0];
  line.textContent = I18n.lang === "ko"
    ? `예: 깡통전세 빌라, 보증금 ${deposit} → 경매 시 약 ${loss} 손실 가능`
    : `Example: a 깡통전세 villa with a ${deposit} deposit could lose about ${loss} at auction.`;
};

if (typeof document !== "undefined" && document.querySelector) {
  App.start(document);
}
