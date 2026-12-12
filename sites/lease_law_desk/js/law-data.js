// The Lease Law Desk's content: plain-language guides to the Housing Lease Protection Act
// (주택임대차보호법) and its Enforcement Decree, each linked to the official text on
// law.go.kr. These are summaries, not the statute's wording.

/**
 * Link to an article's official text.
 *
 * :param article: Such as "제3조의2".
 * :return: The law.go.kr address.
 */
function official(article) {
  return `https://www.law.go.kr/법령/주택임대차보호법/${article}`;
}

/**
 * The guides and how to search them.
 */
export class LawDesk {
  static ACT = "주택임대차보호법 (Housing Lease Protection Act)";

  static PROVISIONS = [
    {
      id: "opposability",
      article: "제3조",
      title: "Opposability: when your lease binds a new owner (대항력)",
      keywords: ["대항력", "opposability", "전입신고", "move-in", "moving in", "registration of residence", "new owner", "sale", "next day", "다음 날", "인도", "주민등록"],
      summary: "A lease binds third parties, such as someone who buys the home, once the tenant has moved in (인도) and registered their address (주민등록, by 전입신고). It takes effect from the next day, at 00:00, not on the day you register, so a mortgage registered on your move-in day ranks ahead of you. A buyer of the home takes over the landlord's duties, including returning your deposit.",
      practical: "Move in and file 전입신고 on the same day you pay the balance, and ask in the contract that the landlord registers nothing new until the next day.",
      official: official("제3조"),
    },
    {
      id: "priority_repayment",
      article: "제3조의2",
      title: "Priority repayment: getting the deposit from an auction (우선변제권)",
      keywords: ["우선변제", "priority", "확정일자", "fixed date", "auction", "경매", "공매", "배당", "distribution", "repayment"],
      summary: "A tenant with opposability (move-in and address registration) and a fixed date (확정일자) on the contract is paid from the proceeds of an auction or public sale ahead of creditors who rank later. Rank is set by the later of the fixed date and the day opposability starts. To be paid you must hand the home back, and you must file a distribution claim (배당요구) with the court in time.",
      practical: "Get the fixed date on the signing day; it costs little and can be done online.",
      official: official("제3조의2"),
    },
    {
      id: "lease_registration_order",
      article: "제3조의3",
      title: "Lease registration order: keep your protection after moving out (임차권등기명령)",
      keywords: ["임차권등기", "임차권등기명령", "lease registration", "move out", "not returned", "deposit not returned", "court", "법원"],
      summary: "If the lease has ended and the deposit has not been returned, the tenant can apply alone to the court where the home is for a lease registration order. Once the lease is registered, the tenant keeps opposability and priority even after moving out and changing address. The landlord can be made to pay the cost. A tenant who moves into a home after such a registration gets no small-tenant priority.",
      practical: "Do not move out or change your address before the registration appears on the registry. A past tenant's 임차권 entry on a home you are viewing is a strong warning sign.",
      official: official("제3조의3"),
    },
    {
      id: "fixed_date",
      article: "제3조의6",
      title: "Fixed date and checking other tenants' records (확정일자)",
      keywords: ["확정일자", "fixed date", "주민센터", "community centre", "online", "iros", "other tenants", "다가구", "records"],
      summary: "A fixed date is given by community centres (읍·면·동 주민센터), court registry offices and the online registry service. Its record shows the fixed date, deposit and rent. A tenant can see the records for the home they rent, and someone about to sign can see them with the landlord's consent.",
      practical: "In a multi-household house (다가구), ask for the fixed-date records of every tenant: their deposits rank ahead of yours.",
      official: official("제3조의6"),
    },
    {
      id: "landlord_disclosure",
      article: "제3조의7",
      title: "The landlord must show tax and fixed-date records (임대인의 정보 제시 의무)",
      keywords: ["정보 제시", "disclosure", "tax", "세금", "체납", "unpaid taxes", "납세증명서", "landlord must show", "records"],
      summary: "Since 2023, when signing a lease the landlord must show the prospective tenant the fixed-date and deposit information for the home and proof that taxes are paid (납세증명서), or consent to the tenant viewing it. Separately, the National Tax Collection Act lets a tenant check the landlord's unpaid national taxes before the lease starts.",
      practical: "A landlord who will not show these records is a warning sign; you can make showing them a condition of the contract.",
      official: official("제3조의7"),
    },
    {
      id: "minimum_term",
      article: "제4조",
      title: "Minimum term of two years (존속기간)",
      keywords: ["2년", "two years", "term", "기간", "minimum", "존속기간", "short lease"],
      summary: "A lease with no term, or a term under two years, counts as two years. The tenant, but not the landlord, may rely on a shorter agreed term. Until the deposit is returned, the lease is treated as continuing.",
      practical: "A one-year lease protects you for two years if you want to stay.",
      official: official("제4조"),
    },
    {
      id: "implied_renewal",
      article: "제6조",
      title: "Automatic renewal (묵시적 갱신)",
      keywords: ["묵시적 갱신", "automatic renewal", "implied renewal", "renewal", "notice", "통지", "terminate", "해지"],
      summary: "If the landlord does not refuse renewal or propose new terms between six and two months before the end, and the tenant gives no notice by two months before, the lease renews on the same terms for two years. The tenant may then end it at any time; it ends three months after the landlord receives notice (제6조의2).",
      practical: "Put notices in writing (text message or content-certified mail, 내용증명).",
      official: official("제6조"),
    },
    {
      id: "renewal_right",
      article: "제6조의3",
      title: "The right to ask for renewal (계약갱신요구권)",
      keywords: ["계약갱신요구권", "renewal right", "renew", "갱신", "5%", "once", "landlord moving in", "실거주"],
      summary: "Between six and two months before the end, the tenant may ask to renew once, for two more years. The landlord may refuse only for reasons the Act lists, such as unpaid rent of two months, or the landlord or their direct family moving in. A rent or deposit increase on renewal is capped at 5%.",
      practical: "Ask in writing within the window. If the landlord refused to move in and then rents to someone else, you may claim damages.",
      official: official("제6조의3"),
    },
    {
      id: "rent_increase",
      article: "제7조",
      title: "Limits on rent and deposit increases (차임 등의 증감청구권)",
      keywords: ["증액", "increase", "rent increase", "5%", "1/20", "차임", "증감"],
      summary: "Either side may ask to change the rent or deposit when circumstances change. An increase may not exceed one twentieth (5%) of the current amount, nor come within one year of the lease or the last increase. Cities may set a lower cap.",
      practical: "Refuse an increase above 5% during the lease or on a renewal you asked for.",
      official: official("제7조"),
    },
    {
      id: "small_tenant",
      article: "제8조",
      title: "Small-tenant protection (소액임차인 최우선변제)",
      keywords: ["소액임차인", "최우선변제", "small tenant", "small deposit", "priority", "ahead of mortgage", "1억6500", "5500"],
      summary: "A tenant whose deposit is at or below the decree's ceiling for the area is repaid a fixed amount ahead of every other secured creditor, even an earlier mortgage, if they moved in and registered their address before the auction was registered. The amounts depend on the area and on the date of the first mortgage (see the table), and together they may not exceed half the home's value.",
      practical: "Check the date of the oldest mortgage still on the registry: it decides which table row applies.",
      official: official("제8조"),
    },
    {
      id: "mandatory",
      article: "제10조",
      title: "Terms against the tenant are void (강행규정)",
      keywords: ["강행규정", "void", "무효", "unfair term", "contract term", "against the tenant"],
      summary: "A contract term that breaks the Act and is against the tenant has no effect.",
      practical: "Signing a term that waives your rights under the Act does not take them away.",
      official: official("제10조"),
    },
  ];

  /**
   * Small-tenant ceilings and protected amounts by the first mortgage's date
   * (시행령 제10조·제11조 and their earlier versions).
   */
  static SMALL_TENANT_TABLE = {
    note: "The row is chosen by the date of the first security interest (such as the oldest 근저당) still on the registry, not by the lease date. The protected amount is limited to half the home's value, shared among small tenants. Zone lists changed: in the 2018 row Gimpo counted with the metropolitan cities, and Icheon and Pyeongtaek with everywhere else.",
    columns: ["From", "Seoul", "Overcrowding zone, Sejong, Yongin, Hwaseong, Gimpo", "Metropolitan cities, Ansan, Gwangju, Paju, Icheon, Pyeongtaek", "Everywhere else"],
    rows: [
      ["2023-02-21", "≤ 1억6,500만 → 5,500만", "≤ 1억4,500만 → 4,800만", "≤ 8,500만 → 2,800만", "≤ 7,500만 → 2,500만"],
      ["2021-05-11", "≤ 1억5,000만 → 5,000만", "≤ 1억3,000만 → 4,300만", "≤ 7,000만 → 2,300만", "≤ 6,000만 → 2,000만"],
      ["2018-09-18", "≤ 1억1,000만 → 3,700만", "≤ 1억 → 3,400만", "≤ 6,000만 → 2,000만", "≤ 5,000만 → 1,700만"],
    ],
    reading: "Each cell: deposit ceiling → amount repaid first (in 원).",
    official: "https://www.law.go.kr/법령/주택임대차보호법시행령",
  };

  /**
   * Step-by-step procedures.
   */
  static PROCEDURES = [
    {
      id: "move_in_and_fixed_date",
      title: "Register your address and get a fixed date (전입신고 + 확정일자)",
      keywords: ["전입신고", "확정일자", "how to", "register address", "fixed date", "online", "gov.kr", "정부24"],
      steps: [
        "On the day you move in, file 전입신고 at the community centre (주민센터) or online at gov.kr (정부24). Foreign residents report a change of address (체류지 변경신고) at the community centre or hikorea.go.kr, which has the same effect.",
        "Get a fixed date on the contract at the same time: at the community centre, or online at iros.go.kr (인터넷등기소) by uploading the contract.",
        "Keep the receipt; check that your address shows on your resident or residence-card record.",
      ],
      law: "주택임대차보호법 제3조, 제3조의6",
    },
    {
      id: "deposit_not_returned",
      title: "If the deposit is not returned at the end",
      keywords: ["not returned", "deposit back", "반환", "돌려받", "lawsuit", "소송", "지급명령", "payment order", "임차권등기명령"],
      steps: [
        "Send the landlord a content-certified letter (내용증명) asking for the deposit by a date.",
        "Before moving out, apply to the district court for a lease registration order (임차권등기명령) and wait until it appears on the registry.",
        "If you have a HUG or other guarantee, file the claim with the guarantor.",
        "Ask the court for a payment order (지급명령) or file a deposit-return suit (보증금반환청구소송); with a judgment you can force an auction.",
        "Free legal aid: 대한법률구조공단 (132). Housing lease disputes: 주택임대차분쟁조정위원회.",
      ],
      law: "주택임대차보호법 제3조의3, 제14조",
    },
    {
      id: "fraud_victim_support",
      title: "If you may be a deposit-fraud victim (전세사기 피해자)",
      keywords: ["전세사기", "fraud", "victim", "피해자", "special act", "특별법", "support"],
      steps: [
        "Apply to your city or province (시·도) to be recognised as a victim under the Special Act on Support for Victims of Jeonse Fraud (전세사기피해자 지원 및 주거안정에 관한 특별법, in force since 2023-06-01).",
        "Recognised victims can get help such as a priority right to buy the home at auction, public rental housing and low-interest loans; the rules change, so check the current list.",
        "Report suspected fraud to the police, and get free legal help from 대한법률구조공단 (132).",
      ],
      law: "전세사기피해자 지원 및 주거안정에 관한 특별법",
    },
  ];

  /**
   * Find the guides and procedures that match a question.
   *
   * :param query: Words from the question, in Korean or English.
   * :param limit: The most results to return.
   * :return: {ok, provisions, procedures} or {ok: false, reason}.
   */
  static find(query, limit = 3) {
    const text = String(query || "").toLowerCase().trim();
    if (!text) {
      return { ok: false, reason: "Ask about a topic, such as 대항력, 확정일자, 임차권등기명령 or the renewal right.", field: "query" };
    }
    const score = (entry) => {
      let points = 0;
      for (const keyword of entry.keywords) {
        if (text.includes(keyword.toLowerCase())) {
          points += keyword.length > 3 ? 2 : 1;
        }
      }
      if (entry.article && text.includes(entry.article)) {
        points += 5;
      }
      // A topic named in the guide's own title outranks a passing mention.
      for (const word of text.split(/[\s,?.!]+/)) {
        if ((word.length > 3 || (/[가-힣]/.test(word) && word.length > 1)) && entry.title.toLowerCase().includes(word)) {
          points += 3;
        }
      }
      return points;
    };
    const rank = (list) => list
      .map((entry) => ({ entry, points: score(entry) }))
      .filter((item) => item.points > 0)
      .sort((a, b) => b.points - a.points)
      .slice(0, limit)
      .map((item) => { const { keywords, ...rest } = item.entry; return rest; });
    const provisions = rank(LawDesk.PROVISIONS);
    const procedures = rank(LawDesk.PROCEDURES);
    if (!provisions.length && !procedures.length) {
      return {
        ok: true,
        provisions: [],
        procedures: [],
        note: "No guide matched. Topics: " + LawDesk.PROVISIONS.map((p) => `${p.article} ${p.title}`).join("; "),
      };
    }
    return { ok: true, act: LawDesk.ACT, provisions, procedures, note: "Plain-language summaries, not the statute's wording or legal advice. Follow 'official' for the text in force." };
  }
}
