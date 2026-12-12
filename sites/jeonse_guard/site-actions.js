// Registers Jeonse Guard's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
//
// Each action wraps a method of the running page (App.page) or a pure rule in
// js/lease-rules.js. Operations return {ok: false, reason, field} when they refuse input,
// before changing anything. A throw is reported as "unknown".
// js/app.js is imported by the same URL that index.html uses, so there is one page state.
import { App } from "./js/app.js";
import { LeaseRules } from "./js/lease-rules.js";
import { LeaseSchema } from "./js/lease-schema.js";

/**
 * Describes the checker's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.fillCheckerAction());
    actions.register(SiteActions.assessLeaseAction());
    actions.register(SiteActions.ruleTablesAction());
    actions.register(SiteActions.specialTermsAction());
    SiteActions.offerToBrowserAgents();
  }

  /**
   * Describe the read of the page's state.
   *
   * :return: The action definition.
   */
  static readStateAction() {
    return {
      name: "get_checker_state",
      description: "Read the deposit checker: the lease facts in it, its latest assessment (level, deposit-to-value ratio, auction estimate, small-tenant priority, HUG guarantee estimate, findings with legal references, protective steps and special-term ids), the choices for each field, today's date, and the page's links to the partner sites. Call it again in each turn that needs it: the visitor can also change the form.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.readState(),
    };
  }

  /**
   * Describe the change to the checker's facts.
   *
   * :return: The action definition.
   */
  static fillCheckerAction() {
    return {
      name: "fill_checker",
      description: "Put lease facts the visitor gave into the checker on the page and return the new assessment. Facts you leave out keep their value, so you can change one number. The visitor sees the form and report update and can edit them. Returns ok false with the reason when a fact is missing or invalid; then nothing changes.",
      effect: "write",
      inputSchema: LeaseSchema.fill(),
      execute: SiteActions.fillChecker,
    };
  }

  /**
   * Run the page's own fill.
   *
   * :param args: The facts and replaceAll.
   * :return: The page's result.
   */
  static fillChecker(args) {
    const { replaceAll, ...facts } = args || {};
    return App.page.fill(facts, { merge: !replaceAll, source: "assistant" });
  }

  /**
   * Describe the what-if assessment, which changes nothing.
   *
   * :return: The action definition.
   */
  static assessLeaseAction() {
    return {
      name: "assess_lease",
      description: "Assess a lease without changing the page, for a what-if such as a lower deposit or another home. Returns the same assessment as the checker, or ok false with the reason.",
      effect: "read",
      inputSchema: LeaseSchema.fullLease(),
      execute: (args) => LeaseRules.assess(args),
    };
  }

  /**
   * Describe the read of the rule tables.
   *
   * :return: The action definition.
   */
  static ruleTablesAction() {
    return {
      name: "get_rule_tables",
      description: "Read the rules the checker uses: the zones and what they cover, the small-tenant ceilings and protected amounts for each tier (2018-09-18, 2021-05-11, 2023-02-21, chosen by the first mortgage's date), the HUG guarantee limits, the assumed auction rates, the ratio warning lines and every warning sign with its meaning and law.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.ruleTables,
    };
  }

  /**
   * Copy the rule tables as plain data.
   *
   * :return: The tables.
   */
  static ruleTables() {
    return JSON.parse(JSON.stringify({
      zones: LeaseRules.ZONES,
      smallTenantTiers: LeaseRules.SMALL_TENANT_TIERS,
      hug: LeaseRules.HUG,
      auctionRateAssumptions: LeaseRules.AUCTION_RATE,
      ratioWarningLines: { caution: LeaseRules.RATIO_CAUTION, high: LeaseRules.RATIO_HIGH },
      warningSigns: LeaseRules.FLAGS,
    }));
  }

  /**
   * Describe the read of the special terms.
   *
   * :return: The action definition.
   */
  static specialTermsAction() {
    return {
      name: "get_special_terms",
      description: "Read protective special terms (특약) in Korean, as they go in a contract, with English. With no ids, returns the terms the latest assessment picked.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          ids: {
            type: "array",
            maxItems: 10,
            items: { type: "string", enum: Object.keys(LeaseRules.SPECIAL_TERMS) },
            description: "Term ids: keep_registry, guarantee_condition, tax_arrears, discharge_mortgage, trust_consent, owner_sale_notice. Leave out for the assessment's picks.",
          },
        },
      },
      execute: (args) => App.page.specialTerms(args && args.ids),
    };
  }

  /**
   * Also offer the two reads that need no page to a browser's own agent through WebMCP
   * (navigator.modelContext), where the browser has it. Nothing happens elsewhere.
   */
  static offerToBrowserAgents() {
    const context = typeof navigator !== "undefined" ? navigator.modelContext : undefined;
    if (!context || typeof context.registerTool !== "function") {
      return;
    }
    for (const definition of [SiteActions.assessLeaseAction(), SiteActions.ruleTablesAction()]) {
      try {
        context.registerTool({
          name: `jeonse_guard_${definition.name}`,
          description: definition.description,
          inputSchema: definition.inputSchema,
          annotations: { readOnlyHint: true },
          execute: async (args) => ({ content: [{ type: "text", text: JSON.stringify(definition.execute(args || {})) }] }),
        });
      } catch (error) {
        console.warn("WebMCP registration failed", error);
      }
    }
  }
}

export function registerActions(actions) {
  SiteActions.registerActions(actions);
}
