// The reads Jeonse Guard shares with other agent sites, through its action bridge.
// bridge/agent-manifest.json loads this module in a hidden frame on this site's origin,
// which has no checker page. So it shares only the two reads that need no page: the
// what-if assessment and the rule tables. Both return public rules run on the facts the
// caller sends, so every site on the web may call them.
import { LeaseRules } from "../js/lease-rules.js";
import { LeaseSchema } from "../js/lease-schema.js";

/**
 * Shares assess_lease and get_rule_tables, with the same names and input as the page's
 * own actions, so the network's instructions fit both.
 */
class BridgeActions {
  /**
   * Every site on the web: these reads run public rules and hold no visitor's data.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register({
      name: "assess_lease",
      description: "Assess a Korean lease's deposit risk from its facts: deposit-to-value ratio, auction estimate, small-tenant priority, HUG guarantee estimate, findings with legal references, protective steps and special-term ids. Changes nothing. Returns ok false with the reason when a fact is missing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: LeaseSchema.fullLease(),
      execute: (args) => LeaseRules.assess(args),
    });
    actions.register({
      name: "get_rule_tables",
      description: "Read the rules Jeonse Guard uses: zones, small-tenant ceilings and protected amounts by tier, HUG limits, assumed auction rates, ratio warning lines and warning signs with their meaning and law.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => JSON.parse(JSON.stringify({
        zones: LeaseRules.ZONES,
        smallTenantTiers: LeaseRules.SMALL_TENANT_TIERS,
        hug: LeaseRules.HUG,
        auctionRateAssumptions: LeaseRules.AUCTION_RATE,
        ratioWarningLines: { caution: LeaseRules.RATIO_CAUTION, high: LeaseRules.RATIO_HIGH },
        warningSigns: LeaseRules.FLAGS,
      })),
    });
  }
}

export const registerActions = BridgeActions.registerActions;
