// A scripted OpenAI-compatible router for the end-to-end check. No model is called.
// Each agent is recognised by its instructions and follows a fixed script, so the
// check exercises the real runtime, the site actions, the consent cards and the
// cross-site partner calls.
import http from "node:http";
import { once } from "node:events";

const SCRIPTS = [
  {
    agent: "jeonse_guard_assistant",
    marker: "You are the assistant on the Jeonse Guard website",
    steps: [
      { tool: "website_fill_checker", args: { zone: "overcrowded", homeType: "villa", depositWon: 245000000, officialPriceWon: 180000000, seniorDebtWon: 36000000, firstMortgageDate: "2022-11-14", flags: ["seizure", "leaseRegistration"], replaceAll: true } },
      { tool: "registry_reader", args: { request: "Explain these registry entry types for a tenant: 가압류, 주택임차권" } },
      { tool: "korean_lease_law", args: { request: "What is a lease registration order (임차권등기명령)?" } },
      { tool: "special_terms_drafter", args: { request: "Draft terms keep_registry and tax_arrears for a villa with one 근저당." } },
    ],
    final: "CALLER_FINAL",
  },
  {
    agent: "special_terms_drafter",
    marker: "You draft protective special terms",
    steps: [{ tool: "website_get_special_terms", args: { ids: ["keep_registry", "tax_arrears"] } }],
    final: "DRAFTER_ANSWER",
  },
  {
    agent: "registry_explainer",
    marker: "You are the assistant of the Registry Reader",
    steps: [{ tool: "website_explain_registry_entries", args: { terms: ["가압류", "주택임차권"] } }],
    final: "REGISTRY_ANSWER",
  },
  {
    agent: "lease_law_guide",
    marker: "You are the assistant of the Lease Law Desk",
    steps: [{ tool: "website_find_lease_law", args: { query: "임차권등기명령 lease registration order" } }],
    final: "LAW_ANSWER",
  },
];

export class MockRouter {
  constructor() {
    this.log = [];
    this.server = null;
  }

  /**
   * Pick the reply for one chat request.
   *
   * :param body: The parsed request body.
   * :return: {tool, args} or {text}.
   */
  reply(body) {
    const system = (body.messages || []).filter((m) => m.role === "system").map((m) => String(m.content)).join("\n");
    const script = SCRIPTS.find((s) => system.includes(s.marker));
    const toolResults = (body.messages || []).filter((m) => m.role === "tool");
    const offered = (body.tools || []).map((t) => t.function?.name);
    const entry = { agent: script ? script.agent : "unknown", step: toolResults.length, offered };
    this.log.push(entry);
    if (!script) {
      return { text: "UNKNOWN_AGENT" };
    }
    const step = script.steps[toolResults.length];
    if (step && offered.includes(step.tool)) {
      return step;
    }
    const last = toolResults.length ? String(toolResults[toolResults.length - 1].content) : "";
    return { text: `${script.final}: ${last.slice(0, 600)}` };
  }

  /**
   * Write a reply as a chat-completions event stream.
   */
  static stream(model, reply, id) {
    const delta = reply.tool
      ? { role: "assistant", tool_calls: [{ index: 0, id: `call_${id}`, type: "function", function: { name: reply.tool, arguments: JSON.stringify(reply.args) } }] }
      : { role: "assistant", content: reply.text };
    const chunk = { id: "mock", object: "chat.completion.chunk", model, choices: [{ index: 0, delta, finish_reason: reply.tool ? "tool_calls" : "stop" }] };
    const usage = { id: "mock", object: "chat.completion.chunk", model, choices: [], usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 } };
    return `data: ${JSON.stringify(chunk)}\n\ndata: ${JSON.stringify(usage)}\n\ndata: [DONE]\n\n`;
  }

  async listen(port) {
    let calls = 0;
    this.server = http.createServer(async (request, response) => {
      const chunks = [];
      for await (const chunk of request) chunks.push(chunk);
      const headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, content-type",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Cache-Control": "no-store",
      };
      const path = new URL(request.url, "http://x").pathname;
      if (request.method === "OPTIONS") {
        response.writeHead(204, headers).end();
      } else if (path.endsWith("/models")) {
        response.writeHead(200, { ...headers, "Content-Type": "application/json" }).end(JSON.stringify({ object: "list", data: [{ id: "gpt-4.1-mini", object: "model" }] }));
      } else if (path.endsWith("/chat/completions")) {
        const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        calls += 1;
        response.writeHead(200, { ...headers, "Content-Type": "text/event-stream" }).end(MockRouter.stream(body.model, this.reply(body), calls));
      } else {
        response.writeHead(404, headers).end("not found");
      }
    });
    this.server.listen(port, "127.0.0.1");
    await once(this.server, "listening");
  }

  close() {
    this.server?.close();
    this.server?.closeAllConnections();
  }
}
