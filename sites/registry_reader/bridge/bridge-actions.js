// The read the Registry Reader shares with other agent sites: explanations of entry
// types. It takes no registry text and no names, and returns only the public glossary,
// so every site may call it. Reading a pasted registry stays on this site's own page.
import { ReaderActions } from "../js/reader-actions.js";

class BridgeActions {
  static EVERY_SITE = ["*"];

  static registerActions(actions) {
    actions.register({ ...ReaderActions.explain(), availability: "bridge", callerOrigins: BridgeActions.EVERY_SITE });
  }
}

export const registerActions = BridgeActions.registerActions;
