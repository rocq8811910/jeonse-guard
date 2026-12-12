// The explain action, shared by the page and the bridge with the same input.
import { Registry } from "./registry.js";

export class ReaderActions {
  static explain() {
    return {
      name: "explain_registry_entries",
      description: "Explain registry (등기사항전부증명서) entry types for a tenant: what each means, which section it sits in (갑구 or 을구) and how risky it is (info, caution, high, severe). Takes entry types only, such as 근저당권설정, 신탁, 가압류, 주택임차권, 가등기; never names or addresses.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["terms"],
        properties: {
          terms: {
            type: "array",
            minItems: 1,
            maxItems: 20,
            items: { type: "string", maxLength: 40 },
            description: "Entry types (등기목적) in Korean or English, one per item.",
          },
        },
      },
      execute: (args) => Registry.explain(args.terms),
    };
  }
}
