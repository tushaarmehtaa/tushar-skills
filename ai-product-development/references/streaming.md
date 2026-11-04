# Vercel AI SDK: version traps for billing, validation and aborts

Read this when the project uses the Vercel AI SDK (`ai`). It holds only rules that change behavior and that the SDK's own docs do not flag as billing or security risks. It is not an API reference.

Facts below were checked on 2026-11-04 against AI SDK 7 (`ai` 7.0.162 on npm). Before acting on one, re-check the source if that date is more than about 90 days old or the installed major is not 5, 6 or 7.

## Contents

- [Route API shapes](#route-api-shapes)
- [Usage semantics by major](#usage-semantics-by-major)
- [Other v7 renames that touch this skill](#other-v7-renames-that-touch-this-skill)
- [Validate client messages](#validate-client-messages)
- [Abort and disconnect](#abort-and-disconnect)
- [Caps](#caps)
- [Identity in tool handlers](#identity-in-tool-handlers)
- [Verification](#verification)
- [Sources checked 2026-11-04](#sources-checked-2026-11-04)

## Route API shapes

1. Read the installed major from the lockfile or `npm ls ai @ai-sdk/react`. Do not infer it from `package.json` ranges alone.
2. For route handlers, `useChat`, transports, message parts and tool definitions, use Vercel's official `ai-sdk` agent skill when installed (`npx skills add vercel/ai`). Otherwise read the docs for the installed major. Do not copy examples from a different major.
3. For a v6 to v7 upgrade, use the `migrate-ai-sdk-v6-to-v7` skill from the same repository or the v7 migration guide and its codemods (`npx @ai-sdk/codemod v7`). Finish the migration. An import-only change leaves deprecated behavior in place.

v7 is ESM-only and requires Node.js 22 or later. A CommonJS project or an older Node runtime cannot take the upgrade without those changes first.

## Usage semantics by major

The billing trap: the meaning of `usage` flipped in v7.

| What you need | v5 and v6 | v7 |
| --- | --- | --- |
| Tokens across all steps (bill on this) | `totalUsage` | `usage` (`totalUsage` is a deprecated alias) |
| Tokens for the last step only | `usage` | `finalStep.usage` |
| Cache-read and reasoning tokens | top-level `cachedInputTokens`, `reasoningTokens` (deprecated in v6) | `inputTokenDetails.cacheReadTokens`, `outputTokenDetails.reasoningTokens` (top-level fields removed) |
| Tool calls, sources, files across steps | per-step arrays; top-level holds the last step | top-level accumulates all steps; `finalStep.*` holds the last |

Rules:

- On v5 or v6, settling credits on `usage` under-bills every multi-step tool run. Settle on `totalUsage`.
- After a v6 to v7 upgrade, code that charged per tool call by iterating the top-level `toolCalls` now sees every step, not one. Re-check any count-based charge.
- Price cache reads and reasoning tokens from the detail fields of the installed major. Missing fields read as `undefined`, which silently becomes zero in arithmetic.

## Other v7 renames that touch this skill

| v5 and v6 | v7 | Note |
| --- | --- | --- |
| `onFinish` | `onEnd` | `onFinish` is a deprecated alias. If both are set, `onEnd` takes precedence. |
| `onStepFinish` | `onStepEnd` | Deprecated alias kept. |
| `system` | `instructions` | Codemod: `v7/rename-system-to-instructions`. |
| `stepCountIs(n)` | `isStepCount(n)` | Used in `stopWhen`. |
| `result.toUIMessageStreamResponse()` | `createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) })` | Result methods (`toUIMessageStreamResponse`, `pipeUIMessageStreamToResponse`, `toTextStreamResponse`, `pipeTextStreamToResponse`, `toUIMessageStream`) still work in v7 with warnings and are removed in the next major. |
| `result.fullStream` | `result.stream` | Codemod: `rename-full-stream-to-stream`. |

During a half-finished migration, do not split settlement across `onFinish` and `onEnd`. Keep it in one callback.

## Validate client messages

- `z.array(z.custom<UIMessage>())` validates nothing. `z.custom` with no predicate accepts any value.
- Use `validateUIMessages` (throws) or `safeValidateUIMessages` (returns a result) from `ai`. Pass the same `tools`, `dataSchemas` and `metadataSchema` the route uses, so tool parts and custom parts are checked against real schemas. Confirm the installed major exports them.
- Shape validation does not make client history trustworthy. A client can send forged assistant messages, tool outputs or approval parts. When chats are persisted, load history from the server store by chat ID and accept only the new user message from the client.
- Cap message count and total size before validation work.

## Abort and disconnect

On v7 `streamText` (checked 2026-11-04):

- When `abortSignal` fires during streaming, pending result promises such as `text` and `steps` reject with the abort reason. They do not wait for `onAbort`.
- `onAbort` receives `steps`: the steps that finished before the abort. Usage for the step in flight is not in it.
- Settle aborted runs inside `onAbort` from the completed steps, plus your stated policy for the in-flight step (charge the reserved estimate, charge nothing, or reconcile later from provider usage reports). Do not assume `onEnd` runs for an aborted run. The docs route aborts to `onAbort`.
- `finishReason` includes `interrupted` and `error`. Map each to a settlement rule.
- Whether a browser disconnect reaches `req.signal` depends on the runtime and host. Observe it in server logs on the deployed target. If the product keeps generating after disconnect (to persist the answer), settlement must still run.

## Caps

- `streamText` stops after one step unless `stopWhen` allows more (v7 default `isStepCount(1)`). Every multi-step loop needs an explicit step cap.
- Set `maxOutputTokens`. The v7 `timeout` option accepts `totalMs`, `stepMs`, `firstChunkMs`, `chunkMs`, `toolMs` and per-tool limits. Confirm the installed major supports it before relying on it.
- The reservation equals the cost of these caps at worst case. Raising a cap without raising the reservation reopens overspend.

## Identity in tool handlers

v7 adds `runtimeContext` (shared server-side state through the loop) and `toolsContext` (per-tool typed context declared with `contextSchema`). Pass actor, tenant and scoped permissions there, not in tool input. On earlier majors, close over server-derived identity when constructing the tools for each request. Either way, the handler still re-checks resource state and policy at execution time.

## Verification

- A two-step tool run settles on the all-steps total, checked against provider usage logs.
- An aborted run settles from completed steps, and the in-flight step follows the stated policy.
- A forged assistant or tool part in the request body is rejected or ignored.
- `onFinish` and `onEnd` are not both registered for settlement.
- No deprecated helper remains in new code on v7. Run the repository's lint, type, test and build commands.

## Sources checked 2026-11-04

- https://ai-sdk.dev/docs/migration-guides/migration-guide-7-0 (Node 22, ESM-only, `onEnd`, `instructions`, `isStepCount`, stream helpers, multi-step result shape, usage fields, codemods, migration skill)
- https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-text (`abortSignal`, `onAbort`, `onEnd`, `finishReason`, `stopWhen` default, `timeout`, `toolsContext`)
- https://ai-sdk.dev/docs/reference/ai-sdk-core/validate-ui-messages (`validateUIMessages`, `safeValidateUIMessages`)
- https://ai-sdk.dev/docs/agents/overview (`runtimeContext`, `toolsContext`)
- https://skills.sh/vercel/ai (`ai-sdk` and `migrate-ai-sdk-v6-to-v7` skills)
- npm registry, `npm view ai version` (7.0.162)
