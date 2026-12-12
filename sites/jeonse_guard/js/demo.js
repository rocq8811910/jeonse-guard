// Scripted demo: lets a visitor without an AI key watch the assistant work.
//
// Open the page with ?demo. The runtime then talks to a pretend model at
// ScriptedDemo.ROUTER, which this module answers inside the page: no request leaves the
// browser for it and no AI model is called. Everything else is real: the site actions
// fill the checker, the consent cards ask before each partner call, the Lease Law Desk
// and Registry Reader networks are fetched from their own origins and run their own
// actions through their bridges, and the drafter agent reads the special terms.
// The model's words are written below and say they are scripted.

/**
 * The pretend model for the scripted demo, and the page changes that go with it.
 */
export class ScriptedDemo {
  /**
   * The router address the runtime is given in demo mode. ".invalid" names can never
   * resolve, so if the fetch hook were missing, the call would fail instead of leaving.
   */
  static ROUTER = "https://scripted-demo.invalid/v1";

  /**
   * The model name shown in the trace.
   */
  static MODEL = "scripted-demo";

  /**
   * What the visitor sends in the demo.
   */
  static MESSAGE = "I'm about to sign a villa jeonse in Suwon: deposit 2억4500, 공시가격 1억8000, one 근저당 of 3600만 from 2022-11-14. The registry shows 가압류 and 주택임차권. Is this safe?";

  /**
   * One script per agent, found by a line of the agent's own instructions. Each step is
   * the tool the agent calls after that many tool results; when the steps run out, the
   * agent answers with final(toolResults).
   */
  static SCRIPTS = [
    {
      marker: "You are the assistant on the Jeonse Guard website",
      steps: [
        { tool: "website_fill_checker", args: { zone: "overcrowded", homeType: "villa", depositWon: 245000000, officialPriceWon: 180000000, seniorDebtWon: 36000000, firstMortgageDate: "2022-11-14", flags: ["seizure", "leaseRegistration"], replaceAll: true } },
        { tool: "registry_reader", args: { request: "Explain these registry entry types for a tenant: 가압류, 주택임차권" } },
        { tool: "korean_lease_law", args: { request: "What does a past tenant's lease registration (임차권등기) mean for a new tenant, and which article covers it?" } },
        { tool: "special_terms_drafter", args: { request: "Draft special terms keep_registry, tax_arrears and guarantee_condition for this villa." } },
      ],
      final: (results) => ScriptedDemo.assistantAnswer(results),
    },
    {
      marker: "You draft protective special terms",
      steps: [{ tool: "website_get_special_terms", args: { ids: ["keep_registry", "tax_arrears", "guarantee_condition"] } }],
      final: (results) => ScriptedDemo.termsAnswer(results[0]),
    },
    {
      marker: "You are the assistant of the Registry Reader",
      steps: [{ tool: "website_explain_registry_entries", args: { terms: ["가압류", "주택임차권"] } }],
      final: () => "가압류 (provisional seizure): a creditor of the owner has frozen the home over a debt. Before you pay, it must be cancelled (말소), or your deposit stands behind that creditor.\n주택임차권 (lease registration): an earlier tenant did not get their deposit back and registered their lease through the court. It shows the landlord has already failed to return a deposit.",
    },
    {
      marker: "You are the assistant of the Lease Law Desk",
      steps: [{ tool: "website_find_lease_law", args: { query: "임차권등기명령 lease registration order" } }],
      final: () => "Article 3-3 of the Housing Lease Protection Act (임차권등기명령) lets a tenant whose lease has ended without the deposit coming back register the lease through the court, keeping their priority after they move out. Article 8 also says a tenant who moves into a home after such a registration gets no small-tenant priority for that home.",
    },
  ];

  /**
   * Tell whether the page was opened in demo mode.
   *
   * :return: True when the address has ?demo.
   */
  static active() {
    return new URLSearchParams(location.search).has("demo");
  }

  /**
   * The runtime settings for demo mode. The key is a placeholder that only the pretend
   * model ever sees, so the runtime does not ask for a real one.
   *
   * :return: The options for the runtime's boot().
   */
  static bootOptions() {
    return { byokKey: "scripted-demo-no-model", router: ScriptedDemo.ROUTER, model: ScriptedDemo.MODEL };
  }

  /**
   * Answer requests to ScriptedDemo.ROUTER inside the page. Every other request goes out
   * as usual.
   */
  static install() {
    if (ScriptedDemo.installed) return;
    ScriptedDemo.installed = true;
    const realFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      // The whole pretend origin is answered here, including the runtime's look for
      // an agent-manifest.json next to the router.
      if (!url.startsWith(new URL(ScriptedDemo.ROUTER).origin + "/")) return realFetch(input, init);
      return ScriptedDemo.respond(url, init);
    };
  }

  /**
   * Answer one request to the pretend model.
   *
   * :param url: The request URL.
   * :param init: The fetch options.
   * :return: A Response.
   */
  static async respond(url, init) {
    const headers = { "X-Nsdeploy-LLM-Route": "mock" };
    if (url.endsWith("/models")) {
      return Response.json({ object: "list", data: [{ id: ScriptedDemo.MODEL, object: "model" }] }, { headers });
    }
    if (!url.endsWith("/chat/completions")) return new Response("not found", { status: 404, headers });
    const body = JSON.parse(init?.body || "{}");
    // A short pause, so the visitor can follow the steps.
    await new Promise((resolve) => setTimeout(resolve, 700));
    return new Response(ScriptedDemo.stream(ScriptedDemo.reply(body)), {
      headers: { ...headers, "Content-Type": "text/event-stream" },
    });
  }

  /**
   * Pick the reply for one chat request.
   *
   * :param body: The request body.
   * :return: {tool, args} or {text}.
   */
  static reply(body) {
    const messages = body.messages || [];
    const system = messages.filter((m) => m.role === "system").map((m) => String(m.content)).join("\n");
    const script = ScriptedDemo.SCRIPTS.find((s) => system.includes(s.marker));
    if (!script) return { text: "(Scripted demo) This step has no script. Add a key in AI model settings to use a real model." };
    const results = messages.filter((m) => m.role === "tool").map((m) => String(m.content || ""));
    const offered = (body.tools || []).map((t) => t.function?.name);
    const step = script.steps[results.length];
    if (step && offered.includes(step.tool)) return step;
    return { text: script.final(results) };
  }

  /**
   * Write a reply as a chat-completions event stream, the way a real router sends it.
   *
   * :param reply: {tool, args} or {text}.
   * :return: The stream text.
   */
  static stream(reply) {
    ScriptedDemo.calls = (ScriptedDemo.calls || 0) + 1;
    const delta = reply.tool
      ? { role: "assistant", tool_calls: [{ index: 0, id: `call_demo_${ScriptedDemo.calls}`, type: "function", function: { name: reply.tool, arguments: JSON.stringify(reply.args) } }] }
      : { role: "assistant", content: reply.text };
    const chunk = { id: "demo", object: "chat.completion.chunk", model: ScriptedDemo.MODEL, choices: [{ index: 0, delta, finish_reason: reply.tool ? "tool_calls" : "stop" }] };
    return `data: ${JSON.stringify(chunk)}\n\ndata: [DONE]\n\n`;
  }

  /**
   * Find the first object with the given key in a tool result.
   *
   * :param text: The tool result as text.
   * :param key: The key to look for.
   * :return: Its value, or null.
   */
  static find(text, key) {
    let data;
    try { data = JSON.parse(text); } catch { return null; }
    const queue = [data];
    while (queue.length) {
      const item = queue.shift();
      if (item && typeof item === "object") {
        if (key in item) return item[key];
        queue.push(...Object.values(item));
      } else if (typeof item === "string" && item.trim().startsWith("{")) {
        try { queue.push(JSON.parse(item)); } catch { /* not JSON */ }
      }
    }
    return null;
  }

  /**
   * The drafter's answer: the terms it read, in Korean as they go in the contract.
   *
   * :param result: The get_special_terms result.
   * :return: The answer text.
   */
  static termsAnswer(result) {
    const terms = ScriptedDemo.find(result || "", "terms");
    const lines = Array.isArray(terms)
      ? terms.map((t, i) => `**Term ${i + 1}.** ${t.ko}\n(${t.en})`)
      : ["Ask the landlord to add the three terms shown on the page under Special terms."];
    return `Special terms (특약) to add, in Korean as they go in the contract:\n\n${lines.join("\n\n")}`;
  }

  /**
   * The assistant's final answer, built from the checker's real result and the partners'
   * answers.
   *
   * :param results: The tool results, in call order.
   * :return: The answer text.
   */
  static assistantAnswer(results) {
    const assessment = ScriptedDemo.find(results[0] || "", "assessment") || {};
    const auction = assessment.auctionEstimate || {};
    const lines = [
      `(Scripted demo: these words are pre-written; the numbers come from the checker.)`,
      ``,
      `${assessment.levelText || "Severe risk"}. Your deposit is ${assessment.depositRatioPercent ?? "?"}% of the home's estimated value, and with the 근저당 the home carries ${assessment.burdenRatioPercent ?? "?"}% of its value. If it went to auction, you could lose about ${auction.shortfallText || "a large part of the deposit"}.`,
      ``,
      `Registry Reader: ${results[1] ? "the 가압류 means a creditor has frozen the home, and the 주택임차권 means an earlier tenant never got their deposit back." : "no answer."}`,
      `Lease Law Desk: ${results[2] ? "because of that lease registration, you would get no small-tenant priority (Article 8 of the Housing Lease Protection Act)." : "no answer."}`,
      ``,
      `My advice: do not sign or pay anything until both entries are cancelled and the deposit is lowered. If you go ahead, add the special terms below.`,
      ``,
      results[3] ? ScriptedDemo.find(results[3], "text") || String(results[3]).slice(0, 1200) : "",
      ``,
      `To ask about your own lease, leave the demo and add a key in ⚙ AI model settings.`,
    ];
    return lines.join("\n");
  }
}
