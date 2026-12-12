// The report in Korean, for the page's 한국어 view. The rules (js/lease-rules.js) and the
// assistant's actions stay in English with Korean terms; this file only rewrites the words
// the page shows, from the same numbers and ids, so the two views never disagree.
import { LeaseRules } from "./lease-rules.js";

/**
 * Korean words for the assessment that LeaseRules.assess() returns.
 */
export class ReportKo {
  static LEVEL_TEXT = {
    low: "입력한 조건으로는 위험이 낮습니다",
    caution: "주의: 계약 전에 아래 항목을 확인하세요",
    high: "위험 높음: 아래 항목이 해결될 때까지 돈을 더 보내지 마세요",
    severe: "매우 위험: 지금 계약하면 보증금을 잃을 수 있습니다",
  };

  static SEVERITY = { low: "낮음", caution: "주의", high: "높음", severe: "매우 위험" };

  static FLAGS = {
    trust: { title: "주택이 신탁되어 있습니다", detail: "계약하는 사람이 아니라 신탁회사가 소유자입니다. 신탁회사의 서면 동의 없이 맺은 임대차는 신탁회사에 대항하지 못할 수 있고, 보증금이 보호되지 않을 수 있습니다." },
    auction: { title: "이미 경매가 시작되었습니다", detail: "경매개시결정 등기 뒤에 전입한 임차인은 매수인에게 대항할 수 없고 최우선변제도 받지 못합니다." },
    seizure: { title: "채권자가 주택을 (가)압류했습니다", detail: "전입 전에 등기된 압류·가압류는 임차인보다 앞서며, 경매로 이어질 수 있습니다." },
    provisionalRegistration: { title: "가등기가 되어 있습니다", detail: "가등기권자가 본등기를 하면 소유권이 넘어가고, 그 뒤에 시작된 임대차는 새 소유자에게 대항하지 못할 수 있습니다." },
    leaseRegistration: { title: "이전 임차인이 임차권등기를 했습니다", detail: "임대인이 이전 임차인의 보증금을 돌려주지 않았다는 뜻인 경우가 많습니다. 임차권등기 뒤에 들어온 임차인은 최우선변제를 받지 못합니다." },
    ownerMismatch: { title: "계약하는 사람이 등기부상 소유자가 아닙니다", detail: "소유자의 인감증명서가 첨부된 위임장을 받고, 소유자에게 직접 전화로 확인하고, 보증금은 소유자 본인 계좌로만 보내세요." },
    taxArrears: { title: "임대인에게 국세·지방세 체납이 있습니다", detail: "주택에 부과된 세금은 경매에서 보증금보다 먼저 배당될 수 있습니다. 2023년부터 계약 전에 임대인의 국세 체납을 확인할 수 있습니다." },
    refusesTaxCertificate: { title: "임대인이 법이 정한 자료를 보여주지 않습니다", detail: "2023년부터 임대인은 계약 전 요청이 있으면 다른 임차인의 확정일자 부여 현황과 납세증명서를 보여줘야 합니다." },
    illegalBuilding: { title: "건축물대장에 위반건축물로 표시되어 있습니다", detail: "이런 주택은 전세보증보험과 전세대출이 거절되는 경우가 많고, 소유자에게 이행강제금이 부과될 수 있습니다." },
    nonResidential: { title: "주택이 아닌 근린생활시설로 등록되어 있습니다", detail: "근린생활시설을 주거용으로 쓰는 것은 위반입니다. 보증보험과 대출이 거절되는 경우가 많고, 보호 여부는 실제 용도로 판단됩니다." },
  };

  static WHEN = {
    "Before signing": "계약 전",
    "Signing day": "계약일",
    "Balance day": "잔금일",
    "Move-in day": "입주일",
    "Within the first half of the lease": "임대차 기간 절반이 지나기 전",
    "If the deposit is not returned": "보증금을 돌려받지 못하면",
    "If the home is auctioned": "경매가 진행되면",
  };

  static STEPS = [
    "인터넷등기소(iros.go.kr)에서 등기사항전부증명서를 새로 발급받아 갑구(소유자, 신탁, 압류)와 을구(근저당, 이전 임차권)를 확인하세요.",
    "임대인에게 국세·지방세 납세증명서와 다른 임차인의 확정일자 부여 현황을 요청하세요. 임대인은 보여줄 의무가 있습니다.",
    "정부24(gov.kr)에서 건축물대장을 떼어 위반건축물 여부와 용도를 확인하세요.",
    "등기부상 소유자와 직접 계약하고 신분증을 확인하며, 보증금은 소유자 본인 계좌로만 보내세요.",
    "계약서에 보증금을 지키는 특약을 넣으세요 (도우미에게 초안을 요청할 수 있습니다).",
    "계약 즉시 온라인이나 주민센터에서 확정일자를 받으세요.",
    "잔금을 치르기 직전에 등기부를 다시 확인하고, 새 권리가 없을 때만 지급하세요.",
    "입주한 날 바로 전입신고를 하세요. 대항력은 다음 날 0시에 생기므로, 입주일에 설정된 근저당은 임차인보다 앞섭니다.",
    "보증금을 돌려받을 때까지 그 집에 살며 주민등록을 유지하세요.",
  ];

  /**
   * Write an amount in Korean only, such as "2억 4,500만원".
   *
   * :param won: Whole won.
   * :return: The amount.
   */
  static won(won) {
    return LeaseRules.won(won).split(" (")[0];
  }

  /**
   * Rewrite a LeaseRules.assess() result's words in Korean.
   *
   * :param facts: The checked facts.
   * :param a: The assessment.
   * :return: A copy of the assessment with Korean words.
   */
  static localize(facts, a) {
    const k = ReportKo;
    const out = JSON.parse(JSON.stringify(a));
    out.levelText = k.LEVEL_TEXT[a.level];
    const seniorTotal = a.seniorClaims.won;
    out.findings = a.findings.map((finding) => ({ ...finding, ...k.finding(finding, facts, a, seniorTotal) }));
    out.smallTenant.text = k.smallTenantText(facts, a.smallTenant);
    out.hug.reasons = k.hugReasons(facts, a.hug);
    out.checklist = a.checklist.map((step) => ({ ...step, when: k.WHEN[step.when] || step.when, step: k.stepText(step) }));
    out.disclaimer = "보증금 지킴이는 교육용 추정치이며 법률 자문이 아닙니다. 잔금일에 등기부를 다시 확인하고, 계약 전에 공인중개사나 변호사와 상의하세요.";
    return out;
  }

  /**
   * One finding's title and detail in Korean.
   */
  static finding(finding, facts, a, seniorTotal) {
    const k = ReportKo;
    if (finding.id === "ratio") {
      const p = a.burdenRatioPercent;
      const titles = {
        low: `보증금과 선순위 채권이 집값의 ${p}%입니다`,
        caution: `보증금과 선순위 채권이 집값의 ${p}%에 이릅니다`,
        high: `보증금과 선순위 채권이 집값의 ${p}%에 이릅니다 (깡통전세 위험)`,
        severe: `보증금과 선순위 채권이 집값을 넘습니다 (${p}%)`,
      };
      const basis = facts.marketValueWon ? "입력한 시세" : `공시가격 × ${LeaseRules.HUG.officialPriceMultiplier} (시세가 없을 때 HUG가 쓰는 배율)`;
      return {
        title: titles[finding.severity],
        detail: `기준 집값: ${k.won(a.value.won)} (${basis}). 70%를 넘으면 집값이 조금만 내려도 보증금을 다 돌려받지 못할 수 있고, 80%는 깡통전세 예방 안내에서 흔히 쓰는 경고선입니다.`,
      };
    }
    if (finding.id === "auction_shortfall") {
      const e = a.auctionEstimate;
      const priority = a.smallTenant.eligible ? `, 최우선변제 ${k.won(a.smallTenant.protectedWon)} 다음으로` : "";
      return {
        title: `경매로 넘어가면 보증금 중 약 ${k.won(e.shortfallWon)}을 잃을 수 있습니다`,
        detail: `낙찰가를 집값의 ${e.ratePercent}% (${k.won(e.won)})로 가정하면${priority} 선순위 채권 ${k.won(seniorTotal)}이 먼저 배당됩니다. 예측이 아닌 추정치입니다.`,
      };
    }
    if (finding.id === "multi_household_unknown") {
      return {
        title: "다른 임차인의 보증금이 반영되지 않았습니다",
        detail: "다가구주택에서는 먼저 들어온 임차인의 보증금이 모두 앞서며, 등기부에는 나오지 않습니다. 임대인에게 확정일자 부여 현황을 요청하세요 (2023년부터 의무).",
      };
    }
    if (finding.id === "hug_unlikely") {
      return { title: "HUG 전세보증금반환보증 가입이 어려워 보입니다", detail: ReportKo.hugReasons(facts, a.hug).join(" ") };
    }
    return k.FLAGS[finding.id] || {};
  }

  /**
   * The small-tenant sentence in Korean.
   */
  static smallTenantText(facts, s) {
    if (!s.tier) return "첫 근저당이 2018-09-18 이전이라 더 오래된 기준이 적용됩니다. 법률 안내 데스크나 변호사에게 문의하세요.";
    if (facts.flags.includes("auction") || facts.flags.includes("leaseRegistration")) {
      return "최우선변제 대상이 아닙니다: 경매개시결정이나 이전 임차인의 임차권등기 뒤에 들어온 임차인은 제외됩니다.";
    }
    if (s.eligible) return `소액임차인: 경매 등기 전에 전입신고를 마치면 최대 ${ReportKo.won(s.protectedWon)}을 근저당보다 먼저 돌려받습니다.`;
    return `소액임차인이 아닙니다: 보증금이 이 지역 기준 ${ReportKo.won(s.ceilingWon)}을 넘습니다.`;
  }

  /**
   * HUG's likely reasons for refusing, in Korean.
   */
  static hugReasons(facts, hug) {
    const reasons = [];
    const cap = facts.inCapitalArea ? LeaseRules.HUG.capCapitalArea : LeaseRules.HUG.capElsewhere;
    if (facts.depositWon > cap) reasons.push(`보증금이 ${facts.inCapitalArea ? "수도권" : "이 지역"} HUG 한도 ${ReportKo.won(cap)}을 넘습니다.`);
    const value = facts.marketValueWon || Math.round(facts.officialPriceWon * LeaseRules.HUG.officialPriceMultiplier);
    const limit = Math.floor(value * LeaseRules.HUG.loanToValue) - facts.seniorDebtWon - facts.seniorDepositsWon;
    if (facts.depositWon > limit) reasons.push(`보증금과 선순위 채권의 합이 집값의 90% 이내여야 합니다: 이 집은 최대 ${ReportKo.won(Math.max(0, limit))}까지입니다.`);
    const names = { trust: "신탁", auction: "경매개시결정", seizure: "압류·가압류", provisionalRegistration: "가등기", illegalBuilding: "위반건축물", nonResidential: "근린생활시설" };
    for (const flag of Object.keys(names)) {
      if (facts.flags.includes(flag)) reasons.push(`HUG는 보통 ${names[flag]}이(가) 있는 주택을 받지 않습니다.`);
    }
    return reasons.length || hug.likely ? reasons : hug.reasons;
  }

  /**
   * One checklist step in Korean.
   */
  static stepText(step) {
    const fixed = LeaseRules.checklist({}, { eligible: false }, { likely: false }).map((s) => s.step);
    const index = fixed.indexOf(step.step);
    if (index >= 0 && index < ReportKo.STEPS.length) return ReportKo.STEPS[index];
    if (step.step.startsWith("Apply for a HUG")) return "HUG 전세보증금반환보증에 가입하세요. 임대차 기간의 절반이 지나기 전(2년 계약이면 첫 1년 안)에 신청해야 합니다.";
    if (step.step.startsWith("Before you move out")) return "이사 나가기 전에 법원에 임차권등기명령을 신청해야 이사 후에도 보호가 유지됩니다.";
    if (step.step.startsWith("File a distribution claim")) return "배당요구 종기 전에 법원에 배당요구를 해야 최우선변제를 받을 수 있습니다.";
    return step.step;
  }
}
