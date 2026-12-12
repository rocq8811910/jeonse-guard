// The Registry Reader's rules: a glossary of registry (등기사항전부증명서) entries and a
// parser for pasted registry text. Pure functions, run in the visitor's browser.
// The parser keeps no names: it returns entry types, dates, amounts and ranks only.

/**
 * What each kind of entry means for a tenant.
 */
export class Registry {
  static GLOSSARY = [
    { id: "ownership_preservation", match: ["소유권보존"], section: "갑구", term: "소유권보존", english: "First registration of ownership", risk: "info", meaning: "The first owner of a newly built home. A very recent date means a new build, which often has no market price yet; check the value carefully." },
    { id: "ownership_transfer", match: ["소유권이전"], section: "갑구", term: "소유권이전", english: "Transfer of ownership", risk: "info", meaning: "The home changed owner, usually by sale (매매). An owner change shortly before or after a lease is a pattern seen in deposit-fraud cases: ask why." },
    { id: "trust", match: ["신탁"], section: "갑구", term: "신탁", english: "Trust", risk: "severe", meaning: "Ownership passed to a trust company. The person renting to you may have no right to do so without the trust company's written consent. Read the trust register (신탁원부)." },
    { id: "provisional_registration", match: ["가등기"], section: "갑구", term: "가등기 (소유권이전청구권가등기)", english: "Provisional registration", risk: "severe", meaning: "Someone has reserved the right to take ownership. If they complete it, a lease that started later may not bind them." },
    { id: "seizure", match: ["압류"], section: "갑구", term: "압류", english: "Seizure", risk: "high", meaning: "A creditor, often a tax office, has seized the home. Taxes can be paid out of an auction ahead of a tenant." },
    { id: "provisional_seizure", match: ["가압류"], section: "갑구", term: "가압류", english: "Provisional seizure", risk: "high", meaning: "A creditor has frozen the home while it sues the owner; it ranks ahead of a tenant who moves in later." },
    { id: "injunction", match: ["가처분"], section: "갑구", term: "가처분", english: "Injunction against disposal", risk: "high", meaning: "Someone disputes the ownership or a right in the home; the outcome may undo later rights, including leases." },
    { id: "auction", match: ["경매개시결정", "임의경매", "강제경매"], section: "갑구", term: "경매개시결정", english: "Auction started", risk: "severe", meaning: "An auction of the home has begun. A tenant who moves in now gets no small-tenant priority and no opposability against the buyer." },
    { id: "mortgage", match: ["근저당권설정"], section: "을구", term: "근저당권설정", english: "Mortgage (maximum-amount)", risk: "caution", meaning: "A lender's mortgage. The 채권최고액 (maximum secured amount), usually 120-130% of the loan, ranks ahead of a later tenant. Add up every one that is not cancelled." },
    { id: "mortgage_transfer", match: ["근저당권이전"], section: "을구", term: "근저당권이전", english: "Transfer of a mortgage", risk: "caution", meaning: "The mortgage moved to another creditor; its rank and amount stay." },
    { id: "jeonse_right", match: ["전세권설정"], section: "을구", term: "전세권설정", english: "Registered jeonse right", risk: "caution", meaning: "A tenant registered a jeonse right. An earlier one ranks ahead of you; check whether it is still active." },
    { id: "lease_registration", match: ["주택임차권", "임차권설정", "임차권등기"], section: "을구", term: "주택임차권 (임차권등기)", english: "A past tenant's lease registration", risk: "high", meaning: "Usually from a court's lease registration order: an earlier tenant did not get their deposit back. A tenant who moves in after it gets no small-tenant priority." },
    { id: "superficies", match: ["지상권설정"], section: "을구", term: "지상권설정", english: "Superficies", risk: "caution", meaning: "Someone has a right to use the land, often set up alongside a bank loan." },
    { id: "cancellation", match: ["말소"], section: "갑구/을구", term: "말소", english: "Cancellation", risk: "info", meaning: "An earlier entry was cancelled; the entry it names no longer counts." },
  ];

  /**
   * Find the glossary entry for a purpose text. The longest match wins, so 가압류 is not
   * read as 압류 and 근저당권이전 not as 소유권이전.
   *
   * :param purpose: The entry's 등기목적 or a term.
   * :return: The glossary entry, or null.
   */
  static lookup(purpose) {
    const text = String(purpose || "").replace(/\s+/g, "");
    // "1번근저당권설정등기말소" cancels an entry; it is not a new mortgage.
    if (text.endsWith("말소") || /말소$/.test(text.replace(/등기$/, ""))) {
      return Registry.GLOSSARY.find((entry) => entry.id === "cancellation");
    }
    let best = null;
    let bestLength = 0;
    for (const entry of Registry.GLOSSARY) {
      for (const word of entry.match) {
        if (text.includes(word) && word.length > bestLength) {
          best = entry;
          bestLength = word.length;
        }
      }
    }
    return best;
  }

  /**
   * Explain entry types, such as the ones a caller read from a registry. Takes no names.
   *
   * :param terms: Entry types in Korean or English, such as ["근저당권설정", "신탁"].
   * :return: {ok, explained, unknown}.
   */
  static explain(terms) {
    const list = Array.isArray(terms) ? terms : [];
    if (!list.length) {
      return { ok: false, reason: "Give at least one entry type, such as 근저당권설정, 신탁 or 가압류.", field: "terms" };
    }
    const explained = [];
    const unknown = [];
    for (const term of list) {
      let entry = Registry.lookup(term);
      if (!entry) {
        const lower = String(term).toLowerCase();
        entry = Registry.GLOSSARY.find((item) => item.english.toLowerCase() === lower || lower.includes(item.english.toLowerCase())) || null;
      }
      if (entry) {
        if (!explained.some((item) => item.id === entry.id)) {
          const { match, ...rest } = entry;
          explained.push(rest);
        }
      } else {
        unknown.push(String(term));
      }
    }
    return { ok: true, explained, unknown, note: "Educational explanations, not legal advice. Pull a fresh registry from iros.go.kr on the day you pay." };
  }

  /**
   * Read pasted registry text. Keeps types, ranks, dates and amounts; drops names and addresses.
   *
   * :param text: The pasted text of a 등기사항전부증명서.
   * :return: {ok, entries, summary} or {ok: false, reason}.
   */
  static parse(text) {
    const source = String(text || "");
    if (source.trim().length < 10) {
      return { ok: false, reason: "Paste the registry text, from 【 갑 구 】 through 【 을 구 】.", field: "text" };
    }
    if (!/갑\s*구/.test(source) && !/을\s*구/.test(source)) {
      return { ok: false, reason: "No 갑구 or 을구 section found. Paste the full text of the 등기사항전부증명서.", field: "text" };
    }
    const entries = [];
    let section = null;
    let current = null;
    for (const rawLine of source.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line) {
        continue;
      }
      if (/【\s*갑\s*구\s*】|^\s*갑\s*구\b/.test(line)) {
        section = "갑구";
        current = null;
        continue;
      }
      if (/【\s*을\s*구\s*】|^\s*을\s*구\b/.test(line)) {
        section = "을구";
        current = null;
        continue;
      }
      if (/【\s*표\s*제\s*부\s*】/.test(line)) {
        section = null;
        current = null;
        continue;
      }
      if (!section) {
        continue;
      }
      const start = /^(\d+(?:-\d+)?)\s*[|│\s]\s*(.+)$/.exec(line);
      if (start) {
        const purposeText = start[2].split(/[|│]/)[0];
        const glossary = Registry.lookup(purposeText);
        if (glossary) {
          current = { section, rank: start[1], text: start[2] };
          entries.push(current);
          continue;
        }
      }
      if (current) {
        current.text += ` ${line}`;
      }
    }
    if (!entries.length) {
      return { ok: false, reason: "No entries found. Each entry should start with its rank number (순위번호) and purpose, such as \"1 | 근저당권설정 | 2022년11월14일 ...\".", field: "text" };
    }
    const read = entries.map((entry) => Registry.readEntry(entry));
    Registry.applyCancellations(read);
    return { ok: true, entries: read, summary: Registry.summarize(read) };
  }

  /**
   * Turn one entry's text into data, without names.
   *
   * :param entry: {section, rank, text}.
   * :return: The entry's type, date, amount and glossary.
   */
  static readEntry(entry) {
    const purpose = entry.text.split(/[|│]/)[0].trim();
    const glossary = Registry.lookup(purpose);
    const dateMatch = /(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/.exec(entry.text);
    const date = dateMatch ? `${dateMatch[1]}-${dateMatch[2].padStart(2, "0")}-${dateMatch[3].padStart(2, "0")}` : "";
    const amountMatch = /(채권최고액|전세금|임차보증금|청구금액|보증금)\s*금?\s*([\d,]+)\s*원/.exec(entry.text);
    const cancelsMatch = /(\d+(?:-\d+)?)\s*번\s*[^|│\s]*?말소/.exec(entry.text);
    return {
      section: entry.section,
      rank: entry.rank,
      type: glossary.id,
      term: glossary.term,
      english: glossary.english,
      risk: glossary.risk,
      date,
      amountLabel: amountMatch ? amountMatch[1] : "",
      amountWon: amountMatch ? Number(amountMatch[2].replaceAll(",", "")) : 0,
      cancelsRank: glossary.id === "cancellation" && cancelsMatch ? cancelsMatch[1] : "",
      cancelled: false,
      viaTrust: glossary.id === "ownership_transfer" && /신탁/.test(entry.text),
    };
  }

  /**
   * Mark entries that a later 말소 entry in the same section cancels.
   *
   * :param entries: The read entries; changed in place.
   */
  static applyCancellations(entries) {
    for (const entry of entries) {
      if (entry.type !== "cancellation" || !entry.cancelsRank) {
        continue;
      }
      for (const target of entries) {
        if (target.section === entry.section && target.rank === entry.cancelsRank) {
          target.cancelled = true;
        }
      }
    }
  }

  /**
   * Sum up what a tenant needs from the active entries.
   *
   * :param entries: The read entries.
   * :return: The summary, with the facts Jeonse Guard's checker takes.
   */
  static summarize(entries) {
    const active = entries.filter((entry) => !entry.cancelled && entry.type !== "cancellation");
    const mortgages = active.filter((entry) => entry.type === "mortgage");
    const seniorDebtWon = mortgages.reduce((sum, entry) => sum + entry.amountWon, 0);
    const mortgageDates = mortgages.map((entry) => entry.date).filter(Boolean).sort();
    const transfers = active.filter((entry) => entry.type === "ownership_transfer").map((entry) => entry.date).filter(Boolean).sort();
    const flags = new Set();
    for (const entry of active) {
      if (entry.type === "trust" || entry.viaTrust) flags.add("trust");
      if (entry.type === "seizure" || entry.type === "provisional_seizure") flags.add("seizure");
      if (entry.type === "auction") flags.add("auction");
      if (entry.type === "provisional_registration") flags.add("provisionalRegistration");
      if (entry.type === "lease_registration") flags.add("leaseRegistration");
    }
    const warnings = [];
    for (const entry of active) {
      if (entry.risk === "severe" || entry.risk === "high") {
        warnings.push(`${entry.section} ${entry.rank}: ${entry.term} (${entry.english})${entry.date ? `, ${entry.date}` : ""}`);
      }
    }
    const lastTransfer = transfers.length ? transfers[transfers.length - 1] : "";
    return {
      activeEntries: active.length,
      cancelledEntries: entries.filter((entry) => entry.cancelled).length,
      mortgages: mortgages.length,
      seniorDebtWon,
      firstMortgageDate: mortgageDates[0] || "",
      lastOwnershipTransfer: lastTransfer,
      flags: [...flags],
      warnings,
      forChecker: {
        seniorDebtWon,
        firstMortgageDate: mortgageDates[0] || "",
        flags: [...flags],
      },
      note: "Names, addresses and ID numbers in the text are not read or kept. Check the result against the paper registry.",
    };
  }
}

/**
 * A fictional registry for trying the reader.
 */
export const SAMPLE_REGISTRY = `【 표 제 부 】 ( 1동의 건물의 표시 )
경기도 수원시 팔달구 (예시) 다세대주택 4층

【 갑 구 】 ( 소유권에 관한 사항 )
순위번호 | 등기목적 | 접수 | 등기원인 | 권리자 및 기타사항
1 | 소유권보존 | 2019년3월4일 제12345호 | | 소유자 홍길동
2 | 소유권이전 | 2022년11월10일 제56789호 | 2022년10월1일 매매 | 소유자 김예시
3 | 가압류 | 2024년8월21일 제33211호 | 2024년8월20일 수원지방법원의 가압류결정 | 청구금액 금35,000,000원 채권자 (예시)캐피탈

【 을 구 】 ( 소유권 이외의 권리에 관한 사항 )
순위번호 | 등기목적 | 접수 | 등기원인 | 권리자 및 기타사항
1 | 근저당권설정 | 2019년3월4일 제12346호 | 2019년3월4일 설정계약 | 채권최고액 금60,000,000원 근저당권자 (예시)은행
2 | 근저당권설정 | 2022년11월14일 제57001호 | 2022년11월14일 설정계약 | 채권최고액 금36,000,000원 근저당권자 (예시)저축은행
3 | 1번근저당권설정등기말소 | 2022년11월10일 제56790호 | 2022년11월10일 해지 |
4 | 주택임차권 | 2025년2월3일 제4410호 | 2025년1월20일 수원지방법원의 임차권등기명령 | 임차보증금 금180,000,000원 임차권자 (예시)`;
