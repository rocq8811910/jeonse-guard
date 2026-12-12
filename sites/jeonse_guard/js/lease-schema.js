// JSON Schemas for lease facts, shared by the page's actions and the action bridge so
// that both take the same input.
import { LeaseRules } from "./lease-rules.js";

/**
 * Builds the input schemas.
 */
export class LeaseSchema {
  /**
   * An amount in whole won.
   *
   * :param description: What the amount is.
   * :return: The schema.
   */
  static amount(description) {
    return {
      type: "integer",
      minimum: 0,
      maximum: 100_000_000_000,
      description: `${description} In whole won: 3억 = 300000000, 2,500만 = 25000000.`,
    };
  }

  /**
   * The properties of a lease's facts.
   *
   * :return: The properties.
   */
  static properties() {
    return {
      zone: {
        type: "string",
        enum: Object.keys(LeaseRules.ZONES),
        description: "Small-tenant zone: seoul; overcrowded (most of Incheon and the Gyeonggi cities next to Seoul, plus Sejong, Yongin, Hwaseong, Gimpo); metro (Busan, Daegu, Gwangju, Daejeon, Ulsan, plus Ansan, Gwangju-si in Gyeonggi, Paju, Icheon, Pyeongtaek); other.",
      },
      homeType: {
        type: "string",
        enum: Object.keys(LeaseRules.HOME_TYPES),
        description: "apartment (아파트), villa (빌라, 연립, 다세대), officetel, multi_household (다가구: one owner, many tenants), other.",
      },
      depositWon: LeaseSchema.amount("The tenant's deposit (보증금)."),
      monthlyRentWon: LeaseSchema.amount("Monthly rent (월세), 0 for jeonse."),
      marketValueWon: LeaseSchema.amount("The home's market value (시세, 실거래가 or KB시세). Give this or officialPriceWon."),
      officialPriceWon: LeaseSchema.amount("The home's published price (공시가격), used only when there is no market value."),
      seniorDebtWon: LeaseSchema.amount("Total maximum secured amounts (채권최고액) of mortgages in 을구 that are not cancelled (말소)."),
      seniorDepositsWon: LeaseSchema.amount("Deposits of tenants ahead of this one, mainly in a multi_household house."),
      firstMortgageDate: {
        type: "string",
        format: "date",
        description: "Registration date (접수일) of the oldest mortgage still on the registry, YYYY-MM-DD. Leave out if none.",
      },
      inCapitalArea: {
        type: "boolean",
        description: "True if the home is in Seoul, Incheon or Gyeonggi (for the HUG cap). Leave out to use the zone's usual answer.",
      },
      flags: {
        type: "array",
        maxItems: 10,
        items: { type: "string", enum: Object.keys(LeaseRules.FLAGS) },
        description: "Warning signs the visitor confirmed: trust (신탁), auction (경매개시결정), seizure (압류/가압류), provisionalRegistration (가등기), leaseRegistration (past tenant's 임차권등기), ownerMismatch (signer is not the owner), taxArrears, refusesTaxCertificate, illegalBuilding (위반건축물), nonResidential (근린생활시설). Only ones the visitor confirmed.",
      },
    };
  }

  /**
   * The schema of a full lease, for an assessment that changes nothing.
   *
   * :return: The schema.
   */
  static fullLease() {
    return {
      type: "object",
      additionalProperties: false,
      required: ["zone", "homeType", "depositWon"],
      properties: LeaseSchema.properties(),
    };
  }

  /**
   * The schema of a change to the checker: any facts, and whether to keep the others.
   *
   * :return: The schema.
   */
  static fill() {
    return {
      type: "object",
      additionalProperties: false,
      properties: {
        ...LeaseSchema.properties(),
        replaceAll: {
          type: "boolean",
          description: "True to clear facts not given here. Leave out to keep the checker's other facts.",
        },
      },
    };
  }
}
