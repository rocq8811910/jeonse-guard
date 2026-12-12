// The page's two languages: English (in the HTML) and Korean (below). An element with
// data-i18n="key" gets KO[key] as its HTML in the Korean view; data-i18n-placeholder and
// data-i18n-label do the same for the placeholder and aria-label. The English stays in the
// HTML, so the page reads the same with scripts off, and the assistant's tools stay English.

/**
 * Korean for the page's own text. Links keep their href and data-fact-link.
 */
export const KO = {
  nav_checker: "보증금 진단",
  nav_assistant: "도우미에게 묻기",
  nav_network: "에이전트 네트워크",
  eyebrow: "한국의 세입자를 위해 · 어떤 언어로든",
  h1: "계약 전에 보증금부터 확인하세요.",
  lede: "한국에서는 세입자가 집값의 대부분에 해당하는 보증금을 맡기기도 합니다. 집에 걸린 빚이 집값보다 많으면 그 보증금을 잃을 수 있습니다. 2023년 이후 <a href=\"https://www.newsis.com/view/NISX20260806_0003739102\" target=\"_blank\" rel=\"noopener\">4만 명이 넘는 세입자</a>가 전세사기 피해자로 공식 인정되었습니다. 보증금 지킴이는 공개된 법령 기준으로 계약 조건을 따져 보고, 등기부의 위험 신호를 함께 읽고, 계약서에 넣을 특약을 알려 드립니다.",
  point1: "AI 키 없이도 됩니다: 진단은 브라우저에서 바로 계산되고, <a href=\"?demo#assistant\">시연 데모</a>로 도우미가 일하는 모습을 볼 수 있습니다.",
  point2: "도우미는 원하는 언어로 설명하고, 법령과 등기부는 두 협력 사이트에 물어봅니다.",
  point3: "매물 사이트 같은 다른 에이전트 웹사이트도 이 사이트를 호출할 수 있습니다.",
  money_title: "얼마를 잃을 수 있는지 금액으로 보여 드립니다",
  card1: "보증금 대 집값",
  card2: "경매 때 돌려받을 금액",
  card3: "소액임차인 최우선변제",
  card4: "HUG 전세보증보험",
  card5: "등기부 위험 신호",
  card6: "보증금을 지키는 특약",
  checker_heading: "보증금 진단",
  examples_label: "예시로 해 보기:",
  ex_safe: "빚 적은 아파트",
  ex_villa: "깡통전세 빌라",
  ex_trust: "신탁 함정",
  legend_home: "주택",
  zone_label: "지역 (소액임차인 기준)",
  choose: "선택…",
  zone_seoul: "서울특별시",
  zone_overcrowded: "과밀억제권역, 세종, 용인, 화성, 김포",
  zone_metro: "광역시, 안산, 광주(경기), 파주, 이천, 평택",
  zone_other: "그 밖의 지역",
  capital_area: "수도권 (서울, 인천, 경기): HUG 한도 기준",
  home_type: "주택 유형",
  type_apartment: "아파트",
  type_villa: "빌라·연립·다세대",
  type_officetel: "오피스텔",
  type_multi: "다가구주택",
  type_other: "단독·근린생활시설 등",
  legend_money: "금액 <small>만원 단위. 3억 = 30000</small>",
  deposit: "보증금",
  rent: "월세 <small>(선택)</small>",
  market: "시세",
  official: "또는 공시가격",
  legend_ahead: "나보다 앞서는 권리",
  mortgages: "근저당 채권최고액 (을구 합계)",
  earlier_deposits: "먼저 들어온 임차인 보증금 <small>(다가구)</small>",
  first_mortgage: "등기부에 남아 있는 첫 근저당 설정일",
  first_mortgage_hint: "어느 시기의 소액임차인 기준을 적용할지 정합니다.",
  legend_flags: "위험 신호 <small>등기부, 건축물대장, 임대인</small>",
  flag_trust: "갑구에 신탁",
  flag_auction: "경매개시결정",
  flag_seizure: "압류·가압류",
  flag_provisional: "가등기",
  flag_lease: "이전 임차인의 임차권등기",
  flag_owner: "계약자가 소유자가 아님",
  flag_tax: "임대인 세금 체납",
  flag_refuses: "임대인이 납세·확정일자 자료를 안 보여줌",
  flag_illegal: "건축물대장에 위반건축물",
  flag_nonres: "근린생활시설로 등록",
  flags_hint: "등기부 내용이 헷갈리나요? <a data-fact-link=\"registry_reader\" href=\"https://registry-reader.pages.dev/\">등기부 해설기</a>에 붙여 넣으면 숫자를 이곳으로 보내 줍니다.",
  submit: "이 계약 진단하기",
  report_heading: "진단 결과",
  report_empty: "진단표를 채우거나 예시를 눌러 보세요.",
  m_ratio: "(보증금 + 빚) / 집값",
  m_loss: "경매 시 잃을 수 있는 금액",
  m_small: "최우선변제",
  m_hug: "HUG 보증보험",
  found: "발견한 위험",
  steps: "보증금을 지키는 단계",
  terms: "계약서에 넣을 특약",
  copy: "결과 복사",
  print: "인쇄",
  disclaimer: "보증금 지킴이는 교육용 추정치이며 법률 자문이 아닙니다. 기준: 주택임대차보호법과 시행령(2018·2021·2023년 소액임차인 기준), HUG 공개 보증 한도. 경매 낙찰가율은 가정입니다. 잔금일에 등기부를 다시 확인하고, 계약 전에 공인중개사나 변호사와 상의하세요.",
  assistant_heading: "보증금 지킴이에게 묻기",
  assistant_intro: "어떤 언어로든 계약 내용을 말해 주세요. 도우미가 진단표를 채우고, 위험을 하나씩 설명하고, 한영 특약 초안을 쓰며, 매번 동의를 받은 뒤 <a data-fact-link=\"lease_law_desk\" href=\"https://lease-law-desk.pages.dev/\">임대차법 안내 데스크</a>에 법령을, <a data-fact-link=\"registry_reader_page\" href=\"https://registry-reader.pages.dev/\">등기부 해설기</a>에 등기 내용을 물어봅니다.",
  assistant_note: "메시지와 이 페이지의 데이터는 아래 설정에서 고른 AI 제공자에게만 전달됩니다. 협력 사이트는 동의 카드에 보이는 짧은 요청만 받고, 이름이나 대화 내용은 받지 않습니다.",
  demo_link: "▶ 시연 데모 보기 (AI 키 불필요)",
  demo_exit: "데모 끝내고 내 키로 사용하기",
  network_heading: "질문 하나, 에이전트 웹사이트 세 곳",
  network_intro: "각 사이트는 자기 에이전트 네트워크를 JSON 파일로 공개합니다. 모두 여러분의 브라우저에서, 여러분이 고른 AI 키로 실행되며 어떤 사이트도 키를 보거나 비용을 내지 않습니다.",
  this_site: "이 사이트",
  site_jg: "위험 규칙을 계산하고, 진단표를 채우고, 특약 초안을 씁니다. 에이전트 둘: 도우미와 특약 작성 담당.",
  site_law: "주택임대차보호법 조문을 쉬운 말로 풀고 공식 원문으로 연결하며, 시기별 소액임차인 기준표를 제공합니다.",
  site_reg: "붙여 넣은 등기사항전부증명서를 브라우저에서 읽고 갑구·을구 항목을 하나씩 설명합니다. 다른 사이트는 이름 없이 항목 종류만 보냅니다.",
  callable: "매물·이주 안내 사이트를 만들고 있나요? 이 네트워크를 호출하면 공유된 <code>assess_lease</code> 읽기 도구로 방문자의 계약을 진단할 수 있습니다.",
  footer: "보증금 지킴이는 Open Agentic Web Challenge 출품작입니다. 예시는 가상입니다. 고른 AI 제공자 외에는 어떤 데이터도 브라우저 밖으로 나가지 않습니다. Apache-2.0 오픈소스.",
  lang_toggle: "English",
  // Text the scripts write.
  none: "없음",
  no: "해당 없음",
  likely: "가능",
  unlikely: "어려움",
  of_value: "집값 {v} 기준",
  at_auction: "낙찰가율 {p}% 가정",
  protected_first: "먼저 보호",
  ceiling: "기준 {v}",
  older_rules: "이전 기준",
  max_deposit: "최대 보증금 {v}",
  copied: "결과를 복사했습니다.",
  fill_first: "먼저 진단표를 채우세요.",
  copy_failed: "복사하지 못했습니다. 결과를 선택해 복사하세요.",
  refusal_zone: "주택이 있는 지역을 고르세요.",
  refusal_homeType: "주택 유형을 고르세요.",
  refusal_depositWon: "보증금을 입력하세요.",
  refusal_marketValueWon: "집값과 비교할 수 있도록 시세나 공시가격을 입력하세요.",
  refusal_firstMortgageDate: "첫 근저당 설정일을 YYYY-MM-DD로 입력하거나 비워 두세요.",
  refusal_amount: "금액은 0 이상의 숫자로 입력하세요.",
};

/**
 * English for the text the scripts write. The HTML holds the rest.
 */
const EN = {
  none: "None", no: "No", likely: "Likely", unlikely: "Unlikely",
  of_value: "of {v}", at_auction: "at a {p}% auction price", protected_first: "protected first",
  ceiling: "ceiling {v}", older_rules: "older rules", max_deposit: "max deposit {v}",
  copied: "Report copied.", fill_first: "Fill in the checker first.", copy_failed: "Copy failed; select the report and copy it.",
};

/**
 * The page's language: "en" or "ko".
 */
export class I18n {
  static STORAGE = "jeonse-guard-lang";
  static lang = "en";
  static listeners = [];

  /**
   * Pick the language: the visitor's earlier choice, else ?lang=ko, else the browser's.
   *
   * :param win: The window.
   * :return: "en" or "ko".
   */
  static detect(win) {
    try {
      const param = new URLSearchParams(win.location.search).get("lang");
      if (param === "ko" || param === "en") return param;
      const saved = win.localStorage.getItem(I18n.STORAGE);
      if (saved === "ko" || saved === "en") return saved;
    } catch { /* storage may be blocked */ }
    return /^ko\b/i.test(win.navigator.language || "") ? "ko" : "en";
  }

  /**
   * Words for the scripts, with {name} filled in.
   *
   * :param key: The key in KO and EN.
   * :param values: Values for the placeholders.
   * :return: The text in the page's language.
   */
  static t(key, values = {}) {
    const table = I18n.lang === "ko" ? KO : EN;
    return String(table[key] ?? EN[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
  }

  /**
   * Show the page in a language and remember it.
   *
   * :param doc: The document.
   * :param lang: "en" or "ko".
   */
  static apply(doc, lang) {
    I18n.lang = lang;
    doc.documentElement.lang = lang;
    for (const el of doc.querySelectorAll("[data-i18n]")) {
      if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
      const key = el.dataset.i18n;
      el.innerHTML = lang === "ko" && KO[key] !== undefined ? KO[key] : el.dataset.en;
    }
    for (const [attr, data] of [["placeholder", "i18nPlaceholder"], ["aria-label", "i18nLabel"]]) {
      for (const el of doc.querySelectorAll(`[data-i18n-${attr === "placeholder" ? "placeholder" : "label"}]`)) {
        const store = `en${attr === "placeholder" ? "Placeholder" : "Label"}`;
        if (el.dataset[store] === undefined) el.dataset[store] = el.getAttribute(attr) || "";
        el.setAttribute(attr, lang === "ko" ? KO[el.dataset[data]] ?? el.dataset[store] : el.dataset[store]);
      }
    }
    try { doc.defaultView.localStorage.setItem(I18n.STORAGE, lang); } catch { /* storage may be blocked */ }
    for (const listener of I18n.listeners) listener(lang);
  }

  /**
   * Connect the language button and show the page in the detected language.
   *
   * :param doc: The document.
   */
  static start(doc) {
    const button = doc.querySelector("#lang-toggle");
    button?.addEventListener("click", () => I18n.apply(doc, I18n.lang === "ko" ? "en" : "ko"));
    I18n.apply(doc, I18n.detect(doc.defaultView));
  }
}
