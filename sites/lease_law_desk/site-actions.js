// Registers the Lease Law Desk's reads with the agent runtime.
import { App } from "./js/app.js";
import { LawActions } from "./js/law-actions.js";

class SiteActions {
  /**
   * :param actions: The runtime registry facade.
   */
  static registerActions(actions) {
    // On the page, the search also highlights the matching guides for the visitor.
    actions.register(LawActions.find((args) => App.page.search(args.query)));
    actions.register(LawActions.table());
  }
}

export const registerActions = SiteActions.registerActions;
