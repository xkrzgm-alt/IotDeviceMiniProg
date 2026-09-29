# miniprogram-1 device-search latency optimization plan

## Current flow

`pages/index/index.ts` already launches two independent paths in parallel when the user enters a device ID:

1. **Direct vendera.ai path** — list lookup, then run-detail lookup.
2. **IoTdeviceInfo backend path** — router, signal, SIM, POS, and temperature aggregation.

For router-SN-only searches, the flow is necessarily staged:

1. Backend resolves router SN → device ID and fetches router-related data.
2. The Mini Program then calls vendera.ai directly with the resolved device ID.

The main page waits for both paths and then hides the loading state. Backend result cards are already populated progressively through `setData`, but the loading overlay remains until all required work finishes.

## Baseline measurement

Before changing behavior, add timing instrumentation in `miniprogram/pages/index/index.ts` and `miniprogram/utils/api.ts`:

- Generate a local search ID and record total `searchDevice()` duration.
- Measure direct path total, device-list request, and run-detail request.
- Measure backend request duration from `queryBackend()`.
- Record input mode: device ID or router SN.
- Log only stage names, durations, HTTP status, and success/failure; never log tokens, passwords, or full response data.
- Add a development-only switch so production users do not see verbose timing logs.

Benchmark `HB100156US` and its resolved router SN at least three times for each input mode in WeChat DevTools and on a real device. Correlate Mini Program backend timing with the IoTdeviceInfo server stage logs.

## Optimization priorities

### 1. Keep and verify existing parallelism

For device-ID searches, retain concurrent direct/backend requests and confirm there is no accidental serialization caused by UI state updates.

- Start both promises before awaiting either.
- Do not make backend completion wait for direct vendera data.
- Avoid unnecessary `setData` calls during the critical network path; combine related result updates where possible.
- Record the critical path as `max(direct path, backend path)`, not the sum.

Expected benefit: no major code change if current parallelism is confirmed; this establishes a reliable baseline.

### 2. Improve router-SN-only searches

Router-SN input currently waits for backend ID resolution before the direct vendera query can start. Options, in order of safety:

- Return a fast ID-resolution result from the backend separately from the slower router/SIM/POS enrichment, then start the direct vendera query as soon as the device ID is known.
- Or add a lightweight backend resolve endpoint that performs only router SN → device ID, while the existing full query continues independently.
- Keep the current full response contract and partial-result behavior.
- Do not duplicate expensive router/SIM calls from the Mini Program.

This can reduce router-SN search perceived latency by allowing the device card to load while backend enrichment continues.

### 3. Progressive loading instead of one blocking overlay

Preserve the current cards as they arrive:

- Show direct device information as soon as the vendera path completes.
- Show router/SIM/POS/temperature cards as soon as the backend completes.
- Replace the single blocking loading state with a localized “device info” and “network info” progress state, or hide the overlay once the first useful card is available.
- Keep a final completion state and clear error/empty handling.
- Add English and Chinese strings for all new progress labels and messages.

This improves perceived latency without changing backend response times.

### 4. Cache safe, short-lived results

Add a bounded in-memory or storage-backed cache for recent queries:

- Cache stable device identity/basic metadata and router association briefly.
- Keep operating status, signal, SIM usage, POS status, and temperature on shorter TTLs or refresh them in the background.
- Key entries by normalized device ID/router SN and locale-independent identifiers.
- Bound cache size and invalidate on explicit refresh/new search.
- Never cache credentials, Octopus tokens in new structures, or sensitive logs.
- Show cached data immediately only if the UI clearly labels/refreshes it to avoid misleading stale status.

### 5. Avoid duplicate and stale searches

- Disable or debounce repeated search submissions while a search is active, or cancel/ignore stale results using a request generation ID.
- Ensure a slower previous search cannot overwrite a newer search's cards.
- Avoid re-running direct vendera lookup when the entered device ID and backend-resolved ID are the same.
- Preserve token-expiry redirect behavior.

### 6. Request and payload tuning

- Confirm backend and vendera requests use appropriate timeout values and HTTPS keep-alive behavior.
- Avoid requesting temperature history if the page only displays current/target temperature; coordinate any backend option with IoTdeviceInfo before changing the contract.
- Defer Hologram calendar usage and other slow optional enrichment if the backend supports a fast summary mode.
- Do not add Mini Program-side parallel requests for data that the backend already aggregates.

## Tests and verification

Add deterministic tests or testable helpers where practical:

- Timing helper does not expose tokens or payloads.
- Device-ID mode launches direct and backend paths before awaiting either.
- Router-SN mode starts direct lookup after ID resolution and preserves backend results.
- A failed direct path does not discard backend cards; a failed backend path does not discard device cards.
- Stale search results cannot overwrite a newer search.
- Cache hit, expiry, invalidation, and bounded size behavior are correct.
- Both English and Chinese loading/progress/error states are present.

Run:

```bash
cd miniprogram-1
npx tsc --noEmit
```

Then compile in WeChat DevTools and test loading, empty, successful, partial-failure, expired-token, device-ID, and router-SN flows.

## Recommended implementation order

1. Add timing instrumentation and collect a cold/warm baseline.
2. Verify/fix device-ID parallelism and stale-search protection.
3. Improve router-SN progressive resolution/loading.
4. Add progressive UI states with bilingual strings.
5. Add carefully scoped TTL caching.
6. Tune optional backend payloads only after measured evidence.
7. Compare p50/p95 total and per-stage latency against the baseline.

## Expected outcomes

- Device-ID search wall-clock time should remain near the slower of the two existing paths rather than their sum.
- Router-SN searches should begin direct device rendering immediately after lightweight ID resolution.
- Users should see useful cards earlier even when SIM/POS/temperature enrichment is slow.
- No change to router interfaces, backend schemas, authentication semantics, or bilingual requirements without a separate coordinated backend change.
