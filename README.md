# Jeonse Guard · 보증금 지킴이

**Check a Korean rental deposit before you sign — three linked open agentic websites.**

In Korea a tenant often hands the landlord a deposit (jeonse, 전세) worth most of the
home's value. When the home is worth less than what is owed on it, the deposit can be
lost. Since 2023 more than 40,000 tenants have been officially recognised as deposit-fraud
(전세사기) victims ([Ministry of Land figures, Aug 2026](https://www.newsis.com/view/NISX20260806_0003739102)),
many of them young people and foreigners who cannot read a registry or the law.

Jeonse Guard is built to the [Open Agentic Web MVP spec](https://github.com/cognizant-ai-labs/agentic-web)
as three independent sites on three origins. Each publishes its own agent network as JSON,
runs it in the visitor's browser on the visitor's own LLM key, and can be called by other
agentic websites.

| Site | Network | What it does | Shared with every site |
| --- | --- | --- | --- |
| **Jeonse Guard** (`sites/jeonse_guard`) | `jeonse_guard` — `jeonse_guard_assistant` + `special_terms_drafter` | Deterministic risk checker: deposit-to-value ratio, auction estimate, small-tenant priority (2018/2021/2023 tiers by first-mortgage date), HUG guarantee estimate, registry warning signs, protective steps, special terms (특약) in Korean + English. | `assess_lease`, `get_rule_tables` |
| **Lease Law Desk** (`sites/lease_law_desk`) | `korean_lease_law` — `lease_law_guide` | Plain-language guides to the Housing Lease Protection Act, each linked to the official text; small-tenant table; procedures. | `find_lease_law`, `get_small_tenant_table` |
| **Registry Reader** (`sites/registry_reader`) | `registry_reader` — `registry_explainer` | Parses a pasted 등기사항전부증명서 in the browser (names are skipped), flags trust, seizures, auctions, provisional registrations, past tenants' lease registrations; sends the numbers to the checker by link. | `explain_registry_entries` |

## How it fits the spec

- **JSON agent networks** — each site's `.hocon` source builds a `<network>.network.json`
  and `agent-manifest.json` (`tools/scripts/build_network.mjs`).
- **Browser execution** — the unmodified runtime from the challenge's `agentify-website`
  skill (`runtime/`, Apache-2.0) runs every network in the page.
- **Pluggable inference** — visitors choose provider, model and key in ⚙ AI model
  settings (hosted Otari by default). No site pays for or receives the key.
- **Site actions** — the checker's own functions are `website_*` tools; arguments are
  schema-checked; facts come only from tool results.
- **Cross-site composition** — Jeonse Guard's assistant calls the two partner networks by
  URL after a consent card naming each origin and the exact request. Partners run in the
  visitor's browser and use only the reads their bridges share. Requests carry entry types
  and topics, never names.
- **Works without a key** — the checker, the law guides and the registry reader all work
  with no AI at all.
- **WebMCP** — where the browser offers `navigator.modelContext`, Jeonse Guard also
  registers `assess_lease` and `get_rule_tables` for the browser's own agent.

## Run locally

Node.js 22+. Each site on its own origin:

```shell
node tools/scripts/serve_site.mjs sites/lease_law_desk  --port 8080 --open-as 127.0.0.1
node tools/scripts/serve_site.mjs sites/registry_reader --port 8082 --open-as localhost
node tools/scripts/serve_site.mjs sites/jeonse_guard    --port 8083 --open-as localhost
```

Open http://localhost:8083/.

## Tests

```shell
node --test "tests/unit/*.test.mjs"          # rules, parser, law search
node tests/e2e/run.mjs                        # headless Chrome, scripted model, 3 origins
node tests/e2e/demo.mjs                       # the keyless scripted demo (?demo) at the production URLs
node tests/e2e/run.mjs --mirror --main https://jeonse-guard.pages.dev/   # same check at the production URLs, files served from this checkout
for s in jeonse_guard/jeonse_guard lease_law_desk/korean_lease_law registry_reader/registry_reader; do
  node tools/scripts/build_network.mjs sites/$s.hocon --manifest sites/${s%/*}/agent-manifest.json --check
done
```

The end-to-end check sends one visitor message and verifies: the checker is filled by the
assistant, two consent cards name both partners, both partner networks run through their
bridges, the internal drafter agent runs, and no partner request carries the key.

## Deploy

`sites.config.json` holds the origins. `node scripts/configure.mjs production` rewrites the
partner URLs, writes each site's `_headers` (CORS on the public agent files, CSP on the
sandbox worker) and rebuilds. Each `sites/<name>` folder is a static site (Cloudflare
Pages, Netlify, any HTTPS host).

## Sources and limits

Small-tenant ceilings: 주택임대차보호법 시행령 제10조·제11조 (in force 2023-02-21) and the
2021-05-11 and 2018-09-18 versions. HUG limits: 수도권 7억 / 지방 5억, deposit + senior
debt ≤ 90% of value, 공시가격 × 140%. Auction rates are stated assumptions. Everything is
an educational estimate, not legal advice. Example data is fictional.

Licensed under Apache-2.0. `tools/` and each `runtime/` are from
[cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) (Apache-2.0).
