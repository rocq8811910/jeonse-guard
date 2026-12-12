// Registers the Registry Reader's actions with the agent runtime.
import { App } from "./js/app.js";
import { ReaderActions } from "./js/reader-actions.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "read_pasted_registry",
      description: "Read the registry text the visitor pasted into this page's box and show the entries on the page. Returns each entry's section, rank, type, date, amount, whether it was cancelled, and a summary: active mortgage total (채권최고액), oldest mortgage date, last ownership transfer, warning signs and the link that opens Jeonse Guard's checker with these numbers. Names in the text are not read. Returns ok false when the box is empty or holds no registry.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.readPasted(),
    });
    actions.register({
      name: "get_reader_state",
      description: "Read whether the visitor has pasted text, the latest reading, the link to Jeonse Guard's checker, the glossary's terms and the page's links.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.readState(),
    });
    actions.register(ReaderActions.explain());
  }
}

export const registerActions = SiteActions.registerActions;
