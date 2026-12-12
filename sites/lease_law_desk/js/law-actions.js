// Action definitions shared by the page (site-actions.js) and the bridge
// (bridge/bridge-actions.js), so both take the same input and run the same code.
import { LawDesk } from "./law-data.js";

export class LawActions {
  /**
   * :param execute: The function that runs the search.
   * :return: The find_lease_law definition.
   */
  static find(execute) {
    return {
      name: "find_lease_law",
      description: "Find plain-language guides to the Korean Housing Lease Protection Act (주택임대차보호법) and step-by-step procedures that match a question or topic, in Korean or English, such as 대항력, 확정일자, 임차권등기명령, 계약갱신요구권, rent increase, small tenant, deposit not returned or fraud victim. Each guide has its article, summary, practical tip and a link to the official text.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: { type: "string", minLength: 2, maxLength: 300, description: "Topic words or the question, Korean or English." },
        },
      },
      execute,
    };
  }

  /**
   * :return: The get_small_tenant_table definition.
   */
  static table() {
    return {
      name: "get_small_tenant_table",
      description: "Read the small-tenant (소액임차인) ceilings and priority amounts by zone for each period, chosen by the date of the first mortgage, with how to read it and a link to the decree.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => JSON.parse(JSON.stringify(LawDesk.SMALL_TENANT_TABLE)),
    };
  }
}
