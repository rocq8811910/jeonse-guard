// The reads the Lease Law Desk shares with other agent sites. They return only the public
// guides this page shows, so every site may call them.
import { LawDesk } from "../js/law-data.js";
import { LawActions } from "../js/law-actions.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  /**
   * :param actions: The runtime registry facade.
   */
  static registerActions(actions) {
    for (const definition of [LawActions.find((args) => LawDesk.find(args.query)), LawActions.table()]) {
      actions.register({ ...definition, availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE });
    }
  }
}

export const registerActions = BridgeActions.registerActions;
