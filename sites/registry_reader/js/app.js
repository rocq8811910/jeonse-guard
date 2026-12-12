// The Registry Reader page. The page's buttons and the assistant's actions call the same
// methods on App.page. The pasted text never leaves the page: only the parsed entries
// (types, ranks, dates, amounts) reach the assistant.
import { Registry, SAMPLE_REGISTRY } from "./registry.js";

/**
 * The page object.
 */
export class ReaderPage {
  /**
   * :param doc: The document.
   */
  constructor(doc) {
    this.doc = doc;
    this.result = null;
  }

  /**
   * Read the registry text in the page's box and show the entries.
   *
   * :return: Registry.parse()'s result, without the text.
   */
  readPasted() {
    const box = this.doc.querySelector("#registry-text");
    const result = Registry.parse(box ? box.value : "");
    this.result = result.ok ? result : null;
    this.render(result);
    return result;
  }

  /**
   * Put the fictional sample in the box and read it.
   *
   * :return: The parse result.
   */
  loadSample() {
    this.doc.querySelector("#registry-text").value = SAMPLE_REGISTRY;
    return this.readPasted();
  }

  /**
   * The page's state for the assistant: whether text is pasted, the latest reading and links.
   *
   * :return: Plain data.
   */
  readState() {
    const box = this.doc.querySelector("#registry-text");
    const links = {};
    for (const link of this.doc.querySelectorAll("[data-fact-link]")) {
      links[link.getAttribute("data-fact-link")] = { text: link.textContent.trim(), href: link.href };
    }
    return {
      hasPastedText: Boolean(box && box.value.trim()),
      latestReading: this.result ? JSON.parse(JSON.stringify(this.result)) : null,
      checkerLink: this.checkerLink(),
      glossaryTerms: Registry.GLOSSARY.map((entry) => `${entry.term} (${entry.english})`),
      links,
    };
  }

  /**
   * The link that opens Jeonse Guard's checker with the reading's numbers, and no names.
   *
   * :return: The URL, or "" before a reading.
   */
  checkerLink() {
    const base = this.doc.querySelector("[data-fact-link='jeonse_guard']");
    if (!this.result || !base) {
      return "";
    }
    return `${base.href.split("#")[0]}#facts=${encodeURIComponent(JSON.stringify(this.result.summary.forChecker))}`;
  }

  /**
   * Show a reading or a refusal.
   *
   * :param result: The parse result.
   */
  render(result) {
    const doc = this.doc;
    const status = doc.querySelector("#reader-status");
    const table = doc.querySelector("#entries tbody");
    const summary = doc.querySelector("#summary");
    table.replaceChildren();
    summary.hidden = !result.ok;
    if (!result.ok) {
      status.textContent = result.reason;
      return;
    }
    status.textContent = `Read ${result.entries.length} entries. Names in the text were skipped.`;
    for (const entry of result.entries) {
      const row = doc.createElement("tr");
      row.className = `risk-${entry.risk}${entry.cancelled ? " cancelled" : ""}`;
      const amount = entry.amountWon ? `${entry.amountLabel} ₩${entry.amountWon.toLocaleString("en-US")}` : "";
      const meaning = Registry.lookup(entry.term).meaning;
      for (const value of [entry.section, entry.rank, `${entry.term} — ${entry.english}`, entry.date, amount, entry.cancelled ? "Cancelled (말소)" : meaning]) {
        const cell = doc.createElement("td");
        cell.textContent = value;
        row.append(cell);
      }
      table.append(row);
    }
    const s = result.summary;
    doc.querySelector("#sum-debt").textContent = `₩${s.seniorDebtWon.toLocaleString("en-US")} in ${s.mortgages} active mortgage${s.mortgages === 1 ? "" : "s"}`;
    doc.querySelector("#sum-first").textContent = s.firstMortgageDate || "none";
    doc.querySelector("#sum-transfer").textContent = s.lastOwnershipTransfer || "none";
    const warnings = doc.querySelector("#sum-warnings");
    warnings.replaceChildren();
    for (const warning of s.warnings.length ? s.warnings : ["No high-risk entries found in the text."]) {
      const li = doc.createElement("li");
      li.textContent = warning;
      warnings.append(li);
    }
    const link = doc.querySelector("#to-checker");
    link.href = this.checkerLink();
  }
}

/**
 * Holds the one page object.
 */
export class App {
  static page = null;

  static start(doc) {
    const page = new ReaderPage(doc);
    App.page = page;
    if (!doc.querySelector("#registry-text")) {
      return page;
    }
    doc.querySelector("#read-registry").addEventListener("click", () => page.readPasted());
    doc.querySelector("#load-sample").addEventListener("click", () => page.loadSample());
    const glossary = doc.querySelector("#glossary");
    for (const entry of Registry.GLOSSARY) {
      const item = doc.createElement("article");
      item.className = `guide risk-${entry.risk}`;
      const head = doc.createElement("h3");
      const tag = doc.createElement("span");
      tag.className = "article";
      tag.textContent = entry.section;
      head.append(tag, ` ${entry.term} `);
      const en = doc.createElement("small");
      en.textContent = entry.english;
      head.append(en);
      const meaning = doc.createElement("p");
      meaning.textContent = entry.meaning;
      item.append(head, meaning);
      glossary.append(item);
    }
    return page;
  }
}

if (typeof document !== "undefined" && document.querySelector) {
  App.start(document);
}
