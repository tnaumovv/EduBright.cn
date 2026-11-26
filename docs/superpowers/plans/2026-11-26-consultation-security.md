# Consultation spam protection implementation plan

**Goal:** Stop automated Telegram form spam without interrupting real applicants.

**Architecture:** Vercel WAF limits POST requests under `/api/consultation` to 3 per IP per 600 seconds. Free BotID Basic verifies the browser on both client and server. Strict input validation and a bounded per-instance duplicate cache supplement these platform protections.

**Tech stack:** Existing React/Vite, Vercel Node functions, BotID Basic, Node tests.

**Authorization:** User requested autonomous investigation, fixes and publication using the signed-in Vercel Safari session. No new paid services.

## Constraints and decisions

- Preserve the existing four visible fields and Telegram notification format.
- Do not deploy unrelated uncommitted page changes from the original checkout.
- Fail closed if bot verification is unavailable; never expose tokens or raw provider errors.
- Duplicate suppression is best effort within a warm instance, not a distributed guarantee. WAF and BotID are the primary defenses.
- Keep successful duplicate entries for 10 minutes, maximum 1,000 entries. Coalesce concurrent equal requests. A definite Telegram failure permits a retry.
- Reject cross-origin browser requests, non-JSON payloads, non-string/oversized fields. Add an invisible honeypot.
- Explain 429 and blocked-browser recovery in Russian without internal provider details.

## Review focus

Bots must never send Telegram messages; a verification outage must not fail open; concurrent retries must not generate duplicate messages; genuine failed deliveries must remain retryable; a normal production browser must still submit successfully.

## Tasks

- [x] Add server behavior tests for bot rejection, verification failure, input validation, origin, honeypot, concurrent duplicates, failed delivery retries and expiry; run and observe failures.
- [x] Implement a dependency-injected consultation handler with BotID Basic, bounded duplicate suppression, safe errors and strict payload validation; run server tests.
- [x] Initialize BotID before React mounts; add honeypot; map rate-limit and verification errors on the client; add focused error mapping tests and run the full suite.
- [x] Run build and typecheck. Review the complete diff and security boundaries.
- [ ] Commit only this task, publish via the existing repository/Vercel integration, and verify production page, legitimate submission and blocked automation.

## Investigation and progress

- Local baseline: 5 tests passing.
- Vercel: 47 consultation API requests visible in the preceding day; detailed runtime history beyond one hour is unavailable on Hobby. The traffic aggregate does not establish the sender's identity.
- WAF rule `Consultation submission rate limit` published: normalized path starts with `/api/consultation`, method POST, fixed window 600 seconds, limit 3, IP key, action 429.
- Vercel Bot Protection published in Challenge mode; verified bots retain access. No paid feature enabled.
- Independent security review: addressed explicit challenge/proxy routes before the SPA fallback and forced real server verification even if NODE_ENV is unset. The latter has a failing-then-passing test using the real SDK with only its network mocked. Client phone validation now matches the server.
- 21 tests pass, including sequential and concurrent duplicates and retry after synchronous transport failure. Production build and typecheck pass.
- External non-browser GET to production is challenged by Vercel (HTTP 429, x-vercel-mitigated: challenge).
- Safari access interrupted by the Mac lock screen. Awaiting unlock for production browser QA.
