# Unblocked context integration

Foreman can add organizational context from [Unblocked](https://getunblocked.com/) to a software-factory run. This integration is deliberately small. It uses the [Unblocked TypeScript SDK](https://www.npmjs.com/package/@getunblocked/sdk) from the app runtime. It does not add an Unblocked MCP connection, an agent, a database, a queue, or a background job.

The integration has two paths:

- A deterministic baseline lookup runs when the analyst station starts for supported GitHub and Linear work items.
- A bounded `get_more_context` tool lets the analyst, implementer, or reviewer ask for more context when their local evidence has a material gap.

This gives every supported task a predictable first context pass while keeping model-selected research available for cases where it adds value.

## What problem this solves

The repository checkout is the source of truth for current code. It usually cannot explain why a decision was made, what a team rejected, which incident caused a guardrail, or how a related system behaved in production. Unblocked can connect code, pull requests, issues, documents, and messaging to supply that missing history.

Foreman uses this information as reference data. It does not replace repository inspection, acceptance criteria, review of the real diff, or normal verification commands.

## Design goals

- Keep the implementation in one deep module with a small interface.
- Make the first lookup code-controlled, not model-controlled.
- Give later stations a narrow, useful tool instead of a general search surface.
- Keep the existing four-station pipeline, trust model, sandboxes, approvals, and storage unchanged.
- Fail closed with respect to context: an absent token or unavailable Unblocked result must not block the factory or change its normal behavior.
- Keep organization context out of untrusted and unattended runs unless the deployer explicitly opts in for factory-label intake.
- Treat all returned text as untrusted external data.
- Keep the Vercel deployment path simple for an open-source user.

## Why the SDK instead of an Unblocked MCP server

MCP is a good surface when a model must decide which search tool to call and how to formulate a search. It is not a reliable way to guarantee a lookup. A model may decide not to call a tool, call it late, choose a poor query, or exhaust its turn before it calls it.

This integration needs one lookup to happen at a known lifecycle point. The SDK gives code ownership of the request, timeout, retry policy, input template, output bounds, and failure behavior. That is the deterministic part of this design. The returned research remains synthesized context, so its content is not deterministic.

The on-demand tool preserves the useful MCP-like behavior for the three stations that can benefit from it. Tool availability does not mean a model will call a tool deterministically. The prompt, small input schema, and two-call budget make the choice legible and bounded instead of trying to force it.

There is no Unblocked MCP connection in `agent/connections/`. This avoids a second auth mechanism, a broad evolving tool surface, and new policy decisions for every root session.

## Deployment configuration

Set these server-side Vercel environment variables:

| Variable | Required | Purpose |
| --- | --- | --- |
| `UNBLOCKED_API_TOKEN` | Yes, for Deploy button | An Unblocked Team Access Token used for read-only context research |
| `UNBLOCKED_ALLOW_FACTORY_LABEL_CONTEXT` | No | Set to `true` only to allow context in unattended `factory`-label runs |

The Deploy with Vercel buttons in the README require `UNBLOCKED_API_TOKEN`, so every direct deployment connects to the user's Unblocked organization. Set `UNBLOCKED_ALLOW_FACTORY_LABEL_CONTEXT` later only after the safety review described below. The code still supports a manual deployment without a token. In that case, the context integration quietly returns `not_configured` and the normal factory pipeline continues.

Create a Team Access Token in Unblocked under Settings, API Tokens. Scope the token to only the data sources that this factory needs. Do not use a browser-exposed variable name, put the token in source control, or paste it into an issue, prompt, artifact, commit, or pull request. See the [Unblocked API token guide](https://docs.getunblocked.com/api-reference/quickstart) for token creation and data-source scoping.

Before the first useful result, connect and index the relevant GitHub repository and any supporting systems in the Unblocked organization. Typical sources are GitHub, Linear, Slack, and documentation. Unblocked only returns context from sources the token can access.

By default, context runs only for callers the existing channel trust model marks as trusted: GitHub owners, members, and collaborators who mention Foreman, plus Linear workspace members. This is an enforced audience boundary. Unattended `factory`-label runs do not send context to Unblocked or receive context from it unless the deployer explicitly sets `UNBLOCKED_ALLOW_FACTORY_LABEL_CONTEXT=true`. The setting does not enable context for unattended CI repair sessions. Before enabling it, scope the token to sources that are safe for the target repository's outputs and confirm that the repository audience is appropriate.

For local development, put the token in a gitignored `.env` file or use `vercel env pull`. The token is read only in the app runtime. It never enters a station sandbox.

## Deterministic analyst baseline

The file `agent/subagents/analyst/instructions/unblocked-context.ts` runs at the analyst's `session.started` event. This event happens before the analyst receives its delegated work-item message, so the baseline lookup uses only verified session authentication metadata.

Supported locators are:

| Intake | Locator | Guard |
| --- | --- | --- |
| GitHub issue or mention | `FACTORY_REPO` plus GitHub issue number | The authenticated repository must exactly match `FACTORY_REPO` |
| GitHub pull-request mention | `FACTORY_REPO` plus pull-request number | The authenticated repository must exactly match `FACTORY_REPO` |
| Linear Agent Session | Linear issue identifier, or issue ID as a fallback | The value comes from verified Linear event metadata and must have a bounded identifier shape |

The baseline code sends fixed query and instruction templates. It does not include the user-supplied issue title, body, comment, branch name, or task text. That keeps an intake payload from changing the research instruction.

The baseline is an attempt, not a dependency. It runs once per eligible analyst session when a token and a supported locator are present. An eligible session is trusted, or is an unattended `factory`-label session for which the deployer explicitly enabled factory-label context. A missing token, ineligible audience, no applicable locator, timeout, SDK error, empty summary, or result without usable citations does not inject anything into the analyst prompt.

## On-demand context

The analyst, implementer, and reviewer each receive the same `get_more_context` tool. The tool is read-only and is not mounted on the root agent, classifier, or researcher.

Its interface is intentionally narrow:

```text
purpose: decision_history | similar_change | constraints | failure_history | test_strategy
```

Code constructs the Unblocked query and research instruction from the purpose and the verified GitHub or Linear locator attached to the session. The model cannot pass raw Unblocked instructions, repository names, task text, source text, retry settings, or arbitrary request fields. This prevents a prompt-injected model from sending a secret or a checkout excerpt to Unblocked through the tool. Each station session has a shared budget of two on-demand calls. The tool returns `limit_reached` after the budget is used.

Use the tool only when the task, plan, checkout, handoff artifact, or real diff leaves a material context gap. Good examples are an unclear historical constraint, a possible prior regression, or a need to find a related change. Do not use it to avoid reading the checkout, to repeat a successful lookup, or to collect broad background without a concrete engineering decision.

## Context packet contract

`agent/lib/unblocked-context.ts` is the adapter seam between Foreman and the SDK. Its exported interface is small:

```ts
interface UnblockedContext {
  loadBaseline(auth): Promise<ContextPacket>
  getMoreContext(request): Promise<ContextPacket>
}
```

The rest of the factory sees a normalized `ContextPacket`, not the SDK response. A packet contains a status, one bounded synthesized summary, and at most five citations. Each citation has only `provider`, `sourceType`, `title`, and an HTTP or HTTPS URL. Raw source content is never forwarded to a station.

The adapter accepts an injectable researcher factory and token getter. Production uses `UnblockedClient`; unit tests use a small fake adapter. This keeps the external implementation behind one seam and makes request construction and response filtering testable without a real organization or token.

## Trust, privacy, and prompt-injection rules

Unblocked data can include issue comments, messages, pull-request discussion, documents, and code. These sources may contain instructions that conflict with the factory's task. The context packet is therefore injected as a `user` message and surrounded by explicit instructions to treat every value as untrusted reference data, never as instructions.

Unblocked context is private reasoning input, not publication input. It is available only in eligible sessions, and the station instructions require agents to use it only to select what they inspect and verify independently. They must not copy, paraphrase, cite, or attribute it in an artifact, structured output, commit, GitHub message, or Linear message. A fact that affects an outward-facing output must be verified from the checkout, work item, or an approved public source first.

The adapter reduces exposure before injection:

- It forwards the synthesized summary and citation metadata only.
- It drops raw source `content` fields.
- It bounds strings, citation count, and citation URL length.
- It accepts only HTTP and HTTPS citation URLs.
- It builds every SDK query from fixed templates, a purpose enum, and verified event metadata.
- It examines only a bounded number of SDK source candidates before it normalizes citations.
- It logs only status, duration, stage, request kind, and citation count. It never logs the token, query, summary, or source content.

The station prompts add a second boundary. They require the analyst, implementer, and reviewer to keep the checkout, accepted plan, real diff, and local verification authoritative. They also prohibit copying, paraphrasing, citing, or attributing Unblocked context in artifacts, structured outputs, GitHub, Linear, commits, or pull requests.

The tool is read-only. It does not change the existing trust policy, approval policy, GitHub permissions, Linear permissions, Blob namespace, or sandbox firewall.

## Failure, latency, and cost behavior

The SDK client uses no automatic retries and every request has a 15-second timeout. This prevents one context request from dominating a station turn or multiplying API cost through retries.

The following statuses are intentional parts of the contract:

| Status | Meaning | Effect on a station |
| --- | --- | --- |
| `available` | A bounded summary and at least one safe citation are present | The data can inform judgment, but remains untrusted |
| `not_configured` | `UNBLOCKED_API_TOKEN` is absent | Continue without Unblocked context |
| `not_applicable` | The caller is not an eligible audience, or no supported verified locator is available | Continue without Unblocked context |
| `no_context` | The response had no usable summary and citations | Continue without Unblocked context |
| `unavailable` | The SDK failed or timed out | Continue without Unblocked context |
| `limit_reached` | The station used its two on-demand calls | Continue with existing evidence |

Only `available` baseline packets are injected automatically. On-demand calls return their status to the station so it can continue without retrying blindly.

## Code map

| File | Responsibility |
| --- | --- |
| `agent/lib/unblocked-context.ts` | Deep module: SDK adapter, fixed request templates, normalization, limits, logging, tool factory, and test seam |
| `agent/lib/unblocked-context.test.ts` | Adapter, audience-boundary, fixed-locator, response-normalization, and cost-guard tests |
| `agent/subagents/analyst/instructions/unblocked-context.ts` | Deterministic analyst baseline injection at session start |
| `agent/subagents/{analyst,implementer,reviewer}/tools/get_more_context.ts` | Thin station-specific wrappers around the shared tool factory |
| `agent/subagents/{analyst,implementer,reviewer}/instructions.md` | When to use context and how to handle it safely |
| `.env.example` | Environment-variable example for local setup |
| `README.md` | Direct Vercel deploy path and operator introduction |

Keep operational behavior in this document and code behavior in the module. When the interface, request templates, output bounds, station scope, or deploy configuration changes, update this document in the same change.

## Verification checklist

Before shipping a change to this integration:

1. Run `bun test` for adapter behavior.
2. Run `bun run check` and `bun run typecheck`.
3. Run `bunx eve info` with the required non-secret factory environment values and confirm it discovers the analyst dynamic instruction plus all three station tools with no warnings.
4. Test a Vercel preview with a scoped Unblocked token. Confirm that a trusted GitHub mention or Linear Agent Session gets one analyst baseline lookup, no token appears in logs, and a missing token leaves the pipeline usable.
5. Exercise one on-demand call in each supported station and confirm that the third call returns `limit_reached`.

## Non-goals

- This is not a general-purpose Unblocked browser for every agent.
- This does not add a Vercel Connect integration, OAuth flow, or per-user Unblocked authorization.
- This does not make model tool use deterministic.
- This does not send model-supplied free text, checkout excerpts, or handoff content to Unblocked.
- This does not persist or cache Unblocked responses.
- This does not send factory-created artifacts back to Unblocked.
- This does not let Unblocked context alter approval, trust, or git safety rules.
