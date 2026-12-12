// Jeonse Guard's risk rules. Pure functions with no page access, so the page, the
// assistant's actions, the action bridge and the Node tests all run the same rules.
//
// Amounts are whole Korean won (KRW). 1억 = 100,000,000 won, 1만 = 10,000 won.
// Every number here is a published rule or a stated assumption, and each carries its source.

/**
 * The published rules and the assumptions the estimate uses.
 */
export class LeaseRules {
  /**
   * Zones of the small-tenant rule (주택임대차보호법 시행령 제10조, 제11조).
   */
  static ZONES = {
    seoul: {
      label: "Seoul (서울특별시)",
      covers: "All of Seoul.",
      capitalArea: true,
    },
    overcrowded: {
      label: "Overcrowding-control zone (과밀억제권역), Sejong, Yongin, Hwaseong, Gimpo",
      covers: "Most of Incheon and the Gyeonggi cities next to Seoul inside the 수도권정비계획법 overcrowding-control zone (such as Suwon, Seongnam, Goyang, Bucheon, Anyang, Uijeongbu, Gwacheon), plus Sejong, Yongin, Hwaseong and Gimpo.",
      capitalArea: true,
    },
    metro: {
      label: "Metropolitan city (광역시), Ansan, Gwangju (Gyeonggi), Paju, Icheon, Pyeongtaek",
      covers: "Busan, Daegu, Gwangju, Daejeon and Ulsan (not their rural 군 areas), and the Gyeonggi cities Ansan, Gwangju, Paju, Icheon and Pyeongtaek.",
      capitalArea: false,
    },
    other: {
      label: "Everywhere else (그 밖의 지역)",
      covers: "Other cities and counties.",
      capitalArea: false,
    },
  };

  /**
   * Small-tenant ceilings and protected amounts by tier, newest first. A tier applies by
   * the date of the first security interest on the home (such as the first 근저당), not
   * the lease date: 시행령 부칙 (대통령령 제33254호 부칙 제2조 and the earlier ones).
   * `deposit` is the deposit ceiling; `protected` is the amount repaid ahead of mortgages.
   */
  static SMALL_TENANT_TIERS = [
    {
      from: "2023-02-21",
      decree: "대통령령 제33254호, in force 2023-02-21",
      seoul: { deposit: 165_000_000, protected: 55_000_000 },
      overcrowded: { deposit: 145_000_000, protected: 48_000_000 },
      metro: { deposit: 85_000_000, protected: 28_000_000 },
      other: { deposit: 75_000_000, protected: 25_000_000 },
    },
    {
      from: "2021-05-11",
      decree: "시행령 개정 2021-05-11 (법무부·국토교통부 발표 2021-05-04)",
      seoul: { deposit: 150_000_000, protected: 50_000_000 },
      overcrowded: { deposit: 130_000_000, protected: 43_000_000 },
      metro: { deposit: 70_000_000, protected: 23_000_000 },
      other: { deposit: 60_000_000, protected: 20_000_000 },
    },
    {
      from: "2018-09-18",
      decree: "시행령 개정 2018-09-18 (Gimpo then counted as a metropolitan-tier city; Icheon and Pyeongtaek as 'everywhere else')",
      seoul: { deposit: 110_000_000, protected: 37_000_000 },
      overcrowded: { deposit: 100_000_000, protected: 34_000_000 },
      metro: { deposit: 60_000_000, protected: 20_000_000 },
      other: { deposit: 50_000_000, protected: 17_000_000 },
    },
  ];

  /**
   * HUG 전세보증금반환보증 limits as published for 2026: deposit cap by area, and the
   * deposit plus senior debt within 90% of the home's value, where a published price
   * (공시가격) counts at 140%. So with no senior debt the deposit may be up to 126% of it.
   */
  static HUG = {
    capCapitalArea: 700_000_000,
    capElsewhere: 500_000_000,
    officialPriceMultiplier: 1.4,
    loanToValue: 0.9,
    applyBefore: "Before half of the lease term has passed (within the first year of a 2-year lease).",
    source: "HUG 전세보증금반환보증 상품안내 (khug.or.kr), rules in force since 2023-05-01.",
  };

  /**
   * Assumptions for the auction estimate. Not law: typical winning bids as a share of
   * market value, which vary by area and year. The page says so wherever it shows them.
   */
  static AUCTION_RATE = {
    apartment: 0.85,
    villa: 0.7,
    officetel: 0.7,
    multi_household: 0.7,
    other: 0.65,
  };

  /**
   * Ratio bands for the deposit against the home's value (전세가율).
   */
  static RATIO_CAUTION = 0.7;
  static RATIO_HIGH = 0.8;

  /**
   * Home types the checker knows.
   */
  static HOME_TYPES = {
    apartment: "Apartment (아파트)",
    villa: "Villa / row house (빌라, 연립·다세대)",
    officetel: "Officetel (오피스텔)",
    multi_household: "Multi-household house (다가구주택), one owner, many tenants",
    other: "Other (단독, 근린생활시설 등)",
  };

  /**
   * The registry and landlord warning signs, with what each means.
   */
  static FLAGS = {
    trust: {
      label: "Trust registration (신탁) in 갑구",
      severity: "severe",
      title: "The home is held in trust (신탁)",
      detail: "The trust company, not the person signing, owns the home. A lease signed without the trust company's written consent may not bind it, and the deposit may not be protected.",
      law: "신탁법; 주택임대차보호법 제3조",
    },
    auction: {
      label: "Auction started (경매개시결정)",
      severity: "severe",
      title: "An auction has already started",
      detail: "A tenant who moves in after the auction is registered gets neither opposability against the buyer nor small-tenant priority.",
      law: "주택임대차보호법 제8조 제1항; 민사집행법",
    },
    seizure: {
      label: "Seizure or provisional seizure (압류, 가압류)",
      severity: "high",
      title: "Creditors have seized the home",
      detail: "A seizure or provisional seizure registered before you move in ranks ahead of you, and may lead to an auction.",
      law: "민사집행법; 국세징수법",
    },
    provisionalRegistration: {
      label: "Provisional registration (가등기)",
      severity: "severe",
      title: "Someone holds a provisional registration (가등기)",
      detail: "If the holder completes it, ownership passes to them, and a lease that started later may not bind the new owner.",
      law: "부동산등기법 제88조, 제91조",
    },
    leaseRegistration: {
      label: "A past tenant's lease registration (임차권등기)",
      severity: "high",
      title: "A past tenant registered a lease (임차권등기)",
      detail: "This usually means the landlord did not return an earlier tenant's deposit. A tenant who moves in after it gets no small-tenant priority.",
      law: "주택임대차보호법 제3조의3, 제8조 제1항 단서",
    },
    ownerMismatch: {
      label: "The person signing is not the registered owner",
      severity: "high",
      title: "The person signing is not the owner on the registry",
      detail: "Ask for the owner's power of attorney with their certified seal (인감증명서), call the owner yourself, and pay the deposit only into the owner's own account.",
      law: "민법 제114조 (대리)",
    },
    taxArrears: {
      label: "The landlord has unpaid taxes (국세·지방세 체납)",
      severity: "high",
      title: "The landlord has unpaid national or local taxes",
      detail: "Taxes due on the home can be paid out of an auction before your deposit. Since 2023 you may check the landlord's unpaid national taxes before the lease starts.",
      law: "주택임대차보호법 제3조의7; 국세징수법 제109조",
    },
    refusesTaxCertificate: {
      label: "The landlord will not show tax or fixed-date records",
      severity: "high",
      title: "The landlord will not show the records the law requires",
      detail: "Since 2023 a landlord must show the fixed-date (확정일자) records of other tenants and proof of paid taxes when asked before signing.",
      law: "주택임대차보호법 제3조의7",
    },
    illegalBuilding: {
      label: "Unauthorised building (위반건축물) on the building ledger",
      severity: "caution",
      title: "The building ledger lists unauthorised work (위반건축물)",
      detail: "Deposit guarantees and jeonse loans are often refused for these homes, and the owner may be fined.",
      law: "건축법 제79조, 제80조",
    },
    nonResidential: {
      label: "Registered as a shop or office (근린생활시설), not a home",
      severity: "caution",
      title: "The building is not registered as housing",
      detail: "Using a 근린생활시설 unit as a home is a violation. Guarantees and loans are often refused, and protection is decided by actual use.",
      law: "건축법; 주택임대차보호법 제2조",
    },
  };

  /**
   * Severity order for findings and the overall level.
   */
  static SEVERITY_ORDER = ["low", "caution", "high", "severe"];

  /**
   * Turn loose input into checked facts, or refuse with the first problem.
   *
   * :param input: The facts the visitor gave, as plain data.
   * :return: {ok: true, facts} or {ok: false, reason, field}.
   */
  static normalize(input) {
    const raw = input || {};
    const facts = {
      zone: raw.zone || "",
      homeType: raw.homeType || "",
      depositWon: LeaseRules.amount(raw.depositWon),
      monthlyRentWon: LeaseRules.amount(raw.monthlyRentWon),
      marketValueWon: LeaseRules.amount(raw.marketValueWon),
      officialPriceWon: LeaseRules.amount(raw.officialPriceWon),
      seniorDebtWon: LeaseRules.amount(raw.seniorDebtWon),
      seniorDepositsWon: LeaseRules.amount(raw.seniorDepositsWon),
      firstMortgageDate: raw.firstMortgageDate || "",
      inCapitalArea: typeof raw.inCapitalArea === "boolean" ? raw.inCapitalArea : null,
      flags: [],
    };
    if (!Object.hasOwn(LeaseRules.ZONES, facts.zone)) {
      return { ok: false, reason: "Choose the zone the home is in (Seoul, overcrowding-control zone, metropolitan city or elsewhere).", field: "zone" };
    }
    if (!Object.hasOwn(LeaseRules.HOME_TYPES, facts.homeType)) {
      return { ok: false, reason: "Choose the home type (apartment, villa, officetel, multi-household house or other).", field: "homeType" };
    }
    for (const name of ["depositWon", "monthlyRentWon", "marketValueWon", "officialPriceWon", "seniorDebtWon", "seniorDepositsWon"]) {
      if (Number.isNaN(facts[name])) {
        return { ok: false, reason: `${LeaseRules.FIELD_NAMES[name]} must be a whole number of won, 0 or more.`, field: name };
      }
    }
    if (!facts.depositWon) {
      return { ok: false, reason: "Enter the deposit (보증금) in won.", field: "depositWon" };
    }
    if (!facts.marketValueWon && !facts.officialPriceWon) {
      return { ok: false, reason: "Enter the home's market value (시세) or its published price (공시가격), so the deposit can be compared with what the home is worth.", field: "marketValueWon" };
    }
    if (facts.firstMortgageDate && !LeaseRules.isDate(facts.firstMortgageDate)) {
      return { ok: false, reason: "Give the first mortgage date as YYYY-MM-DD, or leave it empty.", field: "firstMortgageDate" };
    }
    const flags = Array.isArray(raw.flags) ? raw.flags : [];
    for (const flag of flags) {
      if (!Object.hasOwn(LeaseRules.FLAGS, flag)) {
        return { ok: false, reason: `Unknown warning sign "${flag}".`, field: "flags" };
      }
      if (!facts.flags.includes(flag)) {
        facts.flags.push(flag);
      }
    }
    if (facts.inCapitalArea === null) {
      facts.inCapitalArea = LeaseRules.ZONES[facts.zone].capitalArea;
    }
    return { ok: true, facts };
  }

  /**
   * Readable names of the amount fields, for refusals.
   */
  static FIELD_NAMES = {
    depositWon: "The deposit",
    monthlyRentWon: "The monthly rent",
    marketValueWon: "The market value",
    officialPriceWon: "The published price",
    seniorDebtWon: "The senior debt",
    seniorDepositsWon: "Other tenants' senior deposits",
  };

  /**
   * Read an amount: a whole number of won, a numeric string with commas, or empty.
   *
   * :param value: The raw value.
   * :return: The amount, 0 when empty, or NaN when it is not a whole amount of 0 or more.
   */
  static amount(value) {
    if (value === undefined || value === null || value === "") {
      return 0;
    }
    const number = typeof value === "number" ? value : Number(String(value).replaceAll(",", "").trim());
    if (!Number.isFinite(number) || number < 0 || !Number.isInteger(number)) {
      return Number.NaN;
    }
    return number;
  }

  /**
   * Tell whether a string is a real calendar date in YYYY-MM-DD form.
   *
   * :param text: The string.
   * :return: True for a real date.
   */
  static isDate(text) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) {
      return false;
    }
    const date = new Date(`${text}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
  }

  /**
   * Pick the small-tenant tier that applies, by the first security interest's date.
   *
   * :param firstMortgageDate: YYYY-MM-DD, or "" when there is none or it is unknown.
   * :return: The tier, or null when the date is older than the tiers this checker holds.
   */
  static tierFor(firstMortgageDate) {
    if (!firstMortgageDate) {
      return LeaseRules.SMALL_TENANT_TIERS[0];
    }
    for (const tier of LeaseRules.SMALL_TENANT_TIERS) {
      if (firstMortgageDate >= tier.from) {
        return tier;
      }
    }
    return null;
  }

  /**
   * Assess a lease. Changes nothing.
   *
   * :param input: The facts, as normalize() takes them.
   * :return: {ok: true, facts, assessment} or the refusal from normalize().
   */
  static assess(input) {
    const checked = LeaseRules.normalize(input);
    if (!checked.ok) {
      return checked;
    }
    const facts = checked.facts;
    const findings = [];
    const value = LeaseRules.homeValue(facts);
    const seniorTotal = facts.seniorDebtWon + facts.seniorDepositsWon;
    const depositRatio = facts.depositWon / value.won;
    const burdenRatio = (facts.depositWon + seniorTotal) / value.won;
    const auctionRate = LeaseRules.AUCTION_RATE[facts.homeType];
    const auctionWon = Math.round(value.won * auctionRate);
    const smallTenant = LeaseRules.smallTenant(facts, auctionWon);
    const hug = LeaseRules.hug(facts);
    // What is left for this deposit after senior claims, at an estimated auction price.
    // Small-tenant priority comes first, up to its cap, ahead of senior mortgages.
    const priorityWon = smallTenant.eligible ? smallTenant.protectedWon : 0;
    const afterSeniorWon = Math.max(0, auctionWon - priorityWon - seniorTotal);
    const recoveredWon = Math.min(facts.depositWon, priorityWon + afterSeniorWon);
    const shortfallWon = facts.depositWon - recoveredWon;

    findings.push(LeaseRules.ratioFinding(depositRatio, burdenRatio, value));
    if (shortfallWon > 0) {
      findings.push({
        id: "auction_shortfall",
        severity: shortfallWon >= facts.depositWon * 0.2 ? "high" : "caution",
        title: `If the home were auctioned, about ${LeaseRules.won(shortfallWon)} of the deposit could be lost`,
        detail: `At an assumed winning bid of ${Math.round(auctionRate * 100)}% of the value (${LeaseRules.won(auctionWon)}), senior claims of ${LeaseRules.won(seniorTotal)} come first${priorityWon ? `, after ${LeaseRules.won(priorityWon)} of small-tenant priority` : ""}. This is an estimate, not a prediction.`,
        law: "주택임대차보호법 제3조의2, 제8조; 민사집행법 (배당 순위)",
      });
    }
    if (facts.homeType === "multi_household" && !facts.seniorDepositsWon) {
      findings.push({
        id: "multi_household_unknown",
        severity: "caution",
        title: "Other tenants' deposits are not counted",
        detail: "In a multi-household house every earlier tenant's deposit ranks ahead of yours, and the registry does not show them. Ask the landlord for the fixed-date (확정일자) records of all tenants, which they must show since 2023.",
        law: "주택임대차보호법 제3조의6 제4항, 제3조의7",
      });
    }
    for (const flag of facts.flags) {
      const sign = LeaseRules.FLAGS[flag];
      findings.push({ id: flag, severity: sign.severity, title: sign.title, detail: sign.detail, law: sign.law });
    }
    if (!hug.likely) {
      findings.push({
        id: "hug_unlikely",
        severity: "caution",
        title: "A HUG deposit guarantee looks unlikely",
        detail: hug.reasons.join(" "),
        law: LeaseRules.HUG.source,
      });
    }

    const level = LeaseRules.levelOf(findings);
    return {
      ok: true,
      facts,
      assessment: {
        level,
        levelText: LeaseRules.LEVEL_TEXT[level],
        value: { won: value.won, basis: value.basis, text: LeaseRules.won(value.won) },
        depositRatioPercent: Math.round(depositRatio * 1000) / 10,
        burdenRatioPercent: Math.round(burdenRatio * 1000) / 10,
        seniorClaims: { won: seniorTotal, text: LeaseRules.won(seniorTotal) },
        auctionEstimate: {
          ratePercent: Math.round(auctionRate * 100),
          won: auctionWon,
          text: LeaseRules.won(auctionWon),
          recoveredText: LeaseRules.won(recoveredWon),
          shortfallWon,
          shortfallText: LeaseRules.won(shortfallWon),
          note: "Assumed winning bid as a share of the value; real auctions vary by area and year. Costs of the auction and taxes due on the home itself (당해세) also come first and are not counted.",
        },
        smallTenant,
        hug,
        findings: LeaseRules.sortFindings(findings),
        checklist: LeaseRules.checklist(facts, smallTenant, hug),
        specialTerms: LeaseRules.termIdsFor(facts, findings),
        disclaimer: "Jeonse Guard is an educational estimate, not legal advice. Check the registry (등기사항전부증명서) on the day you pay, and ask a licensed agent or lawyer before you sign.",
      },
    };
  }

  /**
   * The words for each level.
   */
  static LEVEL_TEXT = {
    low: "Low risk on the facts given",
    caution: "Caution: check the points below before you sign",
    high: "High risk: do not pay more until each point below is resolved",
    severe: "Severe risk: signing now could cost you the deposit",
  };

  /**
   * Work out the home's value from the facts.
   *
   * :param facts: Checked facts.
   * :return: {won, basis}.
   */
  static homeValue(facts) {
    if (facts.marketValueWon) {
      return { won: facts.marketValueWon, basis: "Market value (시세) you entered" };
    }
    return {
      won: Math.round(facts.officialPriceWon * LeaseRules.HUG.officialPriceMultiplier),
      basis: `Published price (공시가격) × ${LeaseRules.HUG.officialPriceMultiplier}, the multiplier HUG uses for homes without a market price`,
    };
  }

  /**
   * Describe the deposit against the home's value.
   *
   * :param depositRatio: Deposit / value.
   * :param burdenRatio: (Deposit + senior claims) / value.
   * :param value: The home's value.
   * :return: The finding.
   */
  static ratioFinding(depositRatio, burdenRatio, value) {
    const ratio = Math.max(depositRatio, burdenRatio);
    let severity = "low";
    if (ratio >= 1) {
      severity = "severe";
    } else if (ratio >= LeaseRules.RATIO_HIGH) {
      severity = "high";
    } else if (ratio >= LeaseRules.RATIO_CAUTION) {
      severity = "caution";
    }
    const percent = Math.round(burdenRatio * 1000) / 10;
    const titles = {
      low: `Deposit and senior claims are ${percent}% of the home's value`,
      caution: `Deposit and senior claims reach ${percent}% of the home's value`,
      high: `Deposit and senior claims reach ${percent}% of the home's value (깡통전세 risk)`,
      severe: `Deposit and senior claims exceed the home's value (${percent}%)`,
    };
    return {
      id: "ratio",
      severity,
      title: titles[severity],
      detail: `Value used: ${LeaseRules.won(value.won)} (${value.basis}). Above ${Math.round(LeaseRules.RATIO_CAUTION * 100)}% a price drop can leave too little to repay you; ${Math.round(LeaseRules.RATIO_HIGH * 100)}% is the warning line commonly used in Korean deposit-fraud (깡통전세) guidance.`,
      law: "전세가율 (deposit-to-value ratio); see 안심전세 guidance",
    };
  }

  /**
   * Work out small-tenant priority (최우선변제).
   *
   * :param facts: Checked facts.
   * :param auctionWon: The estimated auction price.
   * :return: What applies and why.
   */
  static smallTenant(facts, auctionWon) {
    const tier = LeaseRules.tierFor(facts.firstMortgageDate);
    if (!tier) {
      return {
        eligible: false,
        protectedWon: 0,
        text: "The first mortgage is older than 2018-09-18; older ceilings apply. Ask the Lease Law Desk or a lawyer.",
        tier: null,
      };
    }
    const rule = tier[facts.zone];
    const eligibleByDeposit = facts.depositWon <= rule.deposit;
    const blocked = facts.flags.includes("auction") || facts.flags.includes("leaseRegistration");
    const halfValue = Math.floor(auctionWon / 2);
    const protectedWon = eligibleByDeposit && !blocked ? Math.min(facts.depositWon, rule.protected, halfValue) : 0;
    let text;
    if (blocked) {
      text = "No small-tenant priority: a tenant who moves in after an auction or a past tenant's lease registration is excluded.";
    } else if (eligibleByDeposit) {
      text = `Small tenant: up to ${LeaseRules.won(protectedWon)} is repaid ahead of mortgages, if you move in and register (전입신고) before any auction is registered.`;
    } else {
      text = `Not a small tenant: the deposit is above the ${LeaseRules.won(rule.deposit)} ceiling for this zone.`;
    }
    return {
      eligible: eligibleByDeposit && !blocked,
      ceilingWon: rule.deposit,
      ceilingText: LeaseRules.won(rule.deposit),
      protectedCapText: LeaseRules.won(rule.protected),
      protectedWon,
      protectedText: LeaseRules.won(protectedWon),
      tier: { from: tier.from, decree: tier.decree, basis: facts.firstMortgageDate ? `first mortgage dated ${facts.firstMortgageDate}` : "no earlier mortgage given, so the current rules" },
      text,
      note: "Limited to half the home's sale price, shared with other small tenants. 주택임대차보호법 제8조, 시행령 제10조·제11조.",
    };
  }

  /**
   * Estimate whether a HUG deposit guarantee would accept the lease.
   *
   * :param facts: Checked facts.
   * :return: {likely, reasons, limitText}.
   */
  static hug(facts) {
    const reasons = [];
    const cap = facts.inCapitalArea ? LeaseRules.HUG.capCapitalArea : LeaseRules.HUG.capElsewhere;
    if (facts.depositWon > cap) {
      reasons.push(`The deposit is above HUG's ${LeaseRules.won(cap)} cap for ${facts.inCapitalArea ? "the capital area" : "this area"}.`);
    }
    const value = facts.marketValueWon || Math.round(facts.officialPriceWon * LeaseRules.HUG.officialPriceMultiplier);
    const limit = Math.floor(value * LeaseRules.HUG.loanToValue) - facts.seniorDebtWon - facts.seniorDepositsWon;
    if (facts.depositWon > limit) {
      reasons.push(`Deposit plus senior claims must be within ${Math.round(LeaseRules.HUG.loanToValue * 100)}% of the value: the most this home allows is ${LeaseRules.won(Math.max(0, limit))}.`);
    }
    for (const flag of ["trust", "auction", "seizure", "provisionalRegistration", "illegalBuilding", "nonResidential"]) {
      if (facts.flags.includes(flag)) {
        reasons.push(`HUG usually refuses a home with this sign: ${LeaseRules.FLAGS[flag].label}.`);
      }
    }
    return {
      likely: reasons.length === 0,
      maxDepositWon: Math.max(0, Math.min(cap, limit)),
      maxDepositText: LeaseRules.won(Math.max(0, Math.min(cap, limit))),
      reasons,
      applyBefore: LeaseRules.HUG.applyBefore,
      note: `An estimate from the published rules; HUG decides. ${LeaseRules.HUG.source}`,
    };
  }

  /**
   * Work out the overall level: the most severe finding.
   *
   * :param findings: The findings.
   * :return: "low", "caution", "high" or "severe".
   */
  static levelOf(findings) {
    let index = 0;
    for (const finding of findings) {
      index = Math.max(index, LeaseRules.SEVERITY_ORDER.indexOf(finding.severity));
    }
    return LeaseRules.SEVERITY_ORDER[index];
  }

  /**
   * Sort findings, most severe first, keeping the order within a level.
   *
   * :param findings: The findings.
   * :return: A sorted copy.
   */
  static sortFindings(findings) {
    return findings
      .map((finding, index) => ({ finding, index }))
      .sort((a, b) => (LeaseRules.SEVERITY_ORDER.indexOf(b.finding.severity) - LeaseRules.SEVERITY_ORDER.indexOf(a.finding.severity)) || (a.index - b.index))
      .map((entry) => entry.finding);
  }

  /**
   * The steps that protect a deposit, in order, with the ones these facts make urgent.
   *
   * :param facts: Checked facts.
   * :param smallTenant: The small-tenant result.
   * :param hug: The HUG estimate.
   * :return: Steps, each with when, step and law.
   */
  static checklist(facts, smallTenant, hug) {
    const steps = [
      { when: "Before signing", step: "Pull a fresh registry (등기사항전부증명서) from iros.go.kr and check 갑구 (owner, trust, seizures) and 을구 (mortgages, earlier leases).", law: "부동산등기법" },
      { when: "Before signing", step: "Ask the landlord for proof of paid national and local taxes and the fixed-date records of other tenants; they must show them.", law: "주택임대차보호법 제3조의7" },
      { when: "Before signing", step: "Check the building ledger (건축물대장) on gov.kr for unauthorised work and the registered use.", law: "건축법" },
      { when: "Signing day", step: "Sign with the registered owner in person, check their ID, and pay only into the owner's own account.", law: "민법" },
      { when: "Signing day", step: "Write protective special terms into the contract (ask the assistant to draft them).", law: "민법 제105조" },
      { when: "Signing day", step: "Get a fixed date (확정일자) on the contract right away, online or at the community centre.", law: "주택임대차보호법 제3조의6" },
      { when: "Balance day", step: "Pull the registry again just before paying the balance, and pay only if nothing new appears.", law: "부동산등기법" },
      { when: "Move-in day", step: "Move in and report your address (전입신고) the same day. Protection starts at 00:00 the next day, so a mortgage registered on your move-in day ranks ahead of you.", law: "주택임대차보호법 제3조 제1항" },
      { when: "Move-in day", step: "Keep living there and keep your registered address there until the deposit is back.", law: "주택임대차보호법 제3조, 제3조의2" },
    ];
    if (hug.likely) {
      steps.push({ when: "Within the first half of the lease", step: `Apply for a HUG deposit guarantee (전세보증금반환보증). ${hug.applyBefore}`, law: LeaseRules.HUG.source });
    }
    steps.push({ when: "If the deposit is not returned", step: "Before you move out, apply to court for a lease registration order (임차권등기명령) so you keep your protection after moving.", law: "주택임대차보호법 제3조의3" });
    if (smallTenant.eligible) {
      steps.push({ when: "If the home is auctioned", step: "File a distribution claim (배당요구) with the court before the deadline to receive your small-tenant priority.", law: "민사집행법 제88조; 주택임대차보호법 제8조" });
    }
    return steps;
  }

  /**
   * Protective special terms (특약), in Korean as they go in a contract, with English.
   */
  static SPECIAL_TERMS = {
    keep_registry: {
      ko: "임대인은 잔금 지급일 다음 날까지 본 주택에 근저당권 등 담보권이나 그 밖의 권리를 설정하지 않으며, 이를 위반하면 임차인은 계약을 해제할 수 있고 임대인은 받은 금액 전부를 즉시 반환한다.",
      en: "Until the day after the balance is paid, the landlord will not register any mortgage or other right on the home. If they do, the tenant may cancel, and the landlord returns everything paid at once.",
    },
    guarantee_condition: {
      ko: "임차인이 전세보증금반환보증에 가입할 수 없게 되면 계약은 무효로 하고, 임대인은 받은 계약금을 즉시 반환한다.",
      en: "If the tenant cannot obtain a deposit-return guarantee, the contract is void and the landlord returns the down payment at once.",
    },
    tax_arrears: {
      ko: "임대인은 계약일 현재 국세 및 지방세 체납이 없음을 확인하며, 잔금일 전에 체납 사실이 확인되면 임차인은 계약을 해제할 수 있고 임대인은 받은 금액 전부를 즉시 반환한다.",
      en: "The landlord states they owe no national or local taxes. If arrears appear before the balance day, the tenant may cancel and the landlord returns everything paid at once.",
    },
    discharge_mortgage: {
      ko: "임대인은 잔금 지급과 동시에 을구의 근저당권을 말소하고, 말소 접수증을 임차인에게 교부한다.",
      en: "When the balance is paid, the landlord discharges the mortgage in 을구 and gives the tenant the filing receipt.",
    },
    trust_consent: {
      ko: "임대인은 신탁회사의 임대차 동의서를 계약 전에 제출하며, 보증금은 신탁원부에 따른 계좌로만 지급한다.",
      en: "Before signing, the landlord provides the trust company's written consent to the lease, and the deposit is paid only to the account the trust register names.",
    },
    owner_sale_notice: {
      ko: "임대인은 임대차 기간 중 주택을 매도할 경우 사전에 임차인에게 알리며, 매수인이 보증금 반환 의무를 승계함을 확인한다.",
      en: "If the landlord sells during the lease, they tell the tenant first, and the buyer takes over the duty to return the deposit.",
    },
  };

  /**
   * Pick the special terms that fit the facts and findings.
   *
   * :param facts: Checked facts.
   * :param findings: The findings so far.
   * :return: Term ids, in contract order.
   */
  static termIdsFor(facts, findings) {
    const ids = ["keep_registry", "tax_arrears"];
    if (findings.every((finding) => finding.id !== "hug_unlikely")) {
      ids.push("guarantee_condition");
    }
    if (facts.seniorDebtWon > 0) {
      ids.push("discharge_mortgage");
    }
    if (facts.flags.includes("trust")) {
      ids.push("trust_consent");
    }
    ids.push("owner_sale_notice");
    return ids;
  }

  /**
   * Write an amount the way Koreans read it, with won as well.
   *
   * :param won: Whole won.
   * :return: Such as "3억 2,000만원 (₩320,000,000)".
   */
  static won(won) {
    const eok = Math.floor(won / 100_000_000);
    const man = Math.floor((won % 100_000_000) / 10_000);
    const rest = won % 10_000;
    const parts = [];
    if (eok) {
      parts.push(`${eok.toLocaleString("en-US")}억`);
    }
    if (man) {
      parts.push(`${man.toLocaleString("en-US")}만`);
    }
    let korean = parts.length ? `${parts.join(" ")}원` : `${rest.toLocaleString("en-US")}원`;
    if (parts.length && rest) {
      korean = `${parts.join(" ")} ${rest.toLocaleString("en-US")}원`;
    }
    return `${korean} (₩${won.toLocaleString("en-US")})`;
  }
}
