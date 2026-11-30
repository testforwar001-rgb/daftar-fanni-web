# Unified open items — daftar-fanni-web (index.html + sw.js)

Branch: `work/unified-open-items`. Base: `main` @ `e11f7eae`
(2026-11-30 06:51 UTC, sw cache `df-final94`). Never merged to `main`.

See `../daftar-fanni/docs/architecture/UNIFIED-OPEN-ITEMS.md` (in the
`daftar-fanni` repo, same branch name) for the full record.

## What changed here

- **Startup hardening** — port of web PR #1, rebased onto latest `main`
  (a whole-file take would have regressed the 2026-11-29 readyState boot
  fix): the 3-second forced startup timer is gone, the app starts only
  after IndexedDB hydration, `flush()` is a promise that keeps pending keys
  until the transaction completes, `kvFlush()` awaits completion, and the
  localStorage fallback sets `__kvInfo.err=1`.
- **Empty indexes fixed** — root cause: only one `createIndex` existed in
  the whole file (inside `idbRestore()`); no index was ever created in
  normal operation, and `v14Open()` aborted upgrades so fresh `surat-yar-*`
  databases had no stores at all.
  - `df_kv` v1→v2: no index — by design, it is a key→string store and the
    keys are the lookup.
  - `df-files` v1→v2: indexes `by_name`, `by_type`.
  - `df_autobackups` v1→v2: indexes `by_at`, `by_build`.
  - `surat-yar-<cid>` →v2: creates `projects` (`by_updated`) and `docs`
    (`by_type`, `by_status`) when missing; existing data and stores kept.
  - No data wiped, no store recreated, no forced migration.
- **`window.dfStorageInfo()`** — read-only console diagnostic: databases,
  stores, record counts, indexes.
- **`sw.js`:** cache `df-final94` → `df-final95`.

## Verify in the browser (before merging)

1. Open the app, then DevTools → Application → IndexedDB, or run
   `await dfStorageInfo()` in the console.
2. Expect: `df_kv/kv` has records and no indexes (correct); `df-files/f`
   has `by_name`, `by_type`; `df_autobackups/b` has `by_at`, `by_build`;
   `surat-yar-<id>` has `projects`/`docs` with their indexes.
3. Cold start with data, slow/blocked IndexedDB, multi-tab writes,
   close/reopen — confirm no data loss.

## Tests run locally

- Boot + upgrade behaviour (fake-indexeddb, handlers extracted verbatim
  from the patched file): 6/6 pass.
- `node --check` on the patched boot and main scripts: OK.
- Real-browser, Android and desktop testing are still required.
