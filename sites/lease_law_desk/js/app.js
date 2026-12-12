// The Lease Law Desk page: renders the guides from js/law-data.js and runs the search.
// The page's search box and the assistant's actions call the same LawDesk.find().
import { LawDesk } from "./law-data.js";

/**
 * The page object.
 */
export class LawPage {
  /**
   * :param doc: The document.
   */
  constructor(doc) {
    this.doc = doc;
    this.lastQuery = "";
  }

  /**
   * The page's state for the assistant.
   *
   * :return: The guide list, the last search and the page's links.
   */
  readState() {
    const links = {};
    for (const link of this.doc.querySelectorAll("[data-fact-link]")) {
      links[link.getAttribute("data-fact-link")] = { text: link.textContent.trim(), href: link.href };
    }
    return {
      act: LawDesk.ACT,
      guides: LawDesk.PROVISIONS.map((p) => ({ id: p.id, article: p.article, title: p.title })),
      procedures: LawDesk.PROCEDURES.map((p) => ({ id: p.id, title: p.title })),
      lastSearch: this.lastQuery,
      links,
    };
  }

  /**
   * Search the guides and show the matches on the page.
   *
   * :param query: The question or topic.
   * :return: LawDesk.find()'s result.
   */
  search(query) {
    const result = LawDesk.find(query);
    if (result.ok) {
      this.lastQuery = String(query);
      const box = this.doc.querySelector("#search");
      if (box && this.doc.activeElement !== box) {
        box.value = this.lastQuery;
      }
      this.highlight(result);
    }
    return result;
  }

  /**
   * Mark the matching guides on the page and scroll to the first.
   *
   * :param result: A search result.
   */
  highlight(result) {
    const ids = new Set([...result.provisions, ...result.procedures].map((entry) => entry.id));
    for (const card of this.doc.querySelectorAll("[data-guide]")) {
      card.classList.toggle("match", ids.has(card.getAttribute("data-guide")));
    }
    const status = this.doc.querySelector("#search-status");
    if (status) {
      status.textContent = ids.size ? `${ids.size} matching guide${ids.size > 1 ? "s" : ""} highlighted.` : "No guide matched; browse the list below.";
    }
  }

  /**
   * Draw the guides, the table and the procedures.
   */
  render() {
    const doc = this.doc;
    const list = doc.querySelector("#guides");
    for (const p of LawDesk.PROVISIONS) {
      const card = doc.createElement("article");
      card.className = "guide";
      card.id = p.id;
      card.setAttribute("data-guide", p.id);
      const head = doc.createElement("h3");
      const art = doc.createElement("span");
      art.className = "article";
      art.textContent = p.article;
      head.append(art, ` ${p.title}`);
      const summary = doc.createElement("p");
      summary.textContent = p.summary;
      const tip = doc.createElement("p");
      tip.className = "tip";
      tip.textContent = p.practical;
      const link = doc.createElement("a");
      link.href = p.official;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = `Official text: 주택임대차보호법 ${p.article} ↗`;
      card.append(head, summary, tip, link);
      list.append(card);
    }
    const table = doc.querySelector("#tier-table");
    const headRow = doc.createElement("tr");
    for (const column of LawDesk.SMALL_TENANT_TABLE.columns) {
      const th = doc.createElement("th");
      th.textContent = column;
      headRow.append(th);
    }
    table.querySelector("thead").append(headRow);
    for (const row of LawDesk.SMALL_TENANT_TABLE.rows) {
      const tr = doc.createElement("tr");
      for (const cell of row) {
        const td = doc.createElement("td");
        td.textContent = cell;
        tr.append(td);
      }
      table.querySelector("tbody").append(tr);
    }
    doc.querySelector("#tier-note").textContent = `${LawDesk.SMALL_TENANT_TABLE.reading} ${LawDesk.SMALL_TENANT_TABLE.note}`;
    const procedures = doc.querySelector("#procedures");
    for (const p of LawDesk.PROCEDURES) {
      const card = doc.createElement("article");
      card.className = "guide";
      card.setAttribute("data-guide", p.id);
      const head = doc.createElement("h3");
      head.textContent = p.title;
      const steps = doc.createElement("ol");
      for (const step of p.steps) {
        const li = doc.createElement("li");
        li.textContent = step;
        steps.append(li);
      }
      const law = doc.createElement("small");
      law.textContent = p.law;
      card.append(head, steps, law);
      procedures.append(card);
    }
  }
}

/**
 * Holds the one page object.
 */
export class App {
  static page = null;

  /**
   * :param doc: The document.
   * :return: The page object.
   */
  static start(doc) {
    const page = new LawPage(doc);
    App.page = page;
    if (!doc.querySelector("#guides")) {
      return page;
    }
    page.render();
    doc.querySelector("#search-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const result = page.search(doc.querySelector("#search").value);
      if (!result.ok) {
        doc.querySelector("#search-status").textContent = result.reason;
      } else {
        doc.querySelector(".match")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
    return page;
  }
}

if (typeof document !== "undefined" && document.querySelector) {
  App.start(document);
}
