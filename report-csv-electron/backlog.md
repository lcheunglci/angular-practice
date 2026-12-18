# Backlog — Reports Insight

Living list of improvements to come back to. Not a roadmap commitment — just a prioritized parking lot with enough context to act later.

**Legend:** `P0` = do soon / high impact · `P1` = worthwhile · `P2` = nice to have
Status: `[ ]` open · `[x]` done

---

## Completed

- [x] `P0` Consistent destructive confirmation — all deletes (Clear all, list-row delete, detail-page delete) use the shared `confirm-action.component.*` modal with an "irreversible" acknowledgment checkbox. No `window.confirm` remains.
- [x] `P1` Trimmed the Electron top menu (`menu.js`) and added an About dialog.
- [x] `P1` Edit mode for report rows with per-row Save/Cancel + validation (`report:update-row` IPC).
- [x] `P1` Sortable columns and copy-row-as-CSV on the detail table.

---

## Quick wins (small, low risk)

- [ ] `P0` **Avoid re-sorting every change detection** — `report-detail.html` calls `getDisplayedRows()` in both `@for` and `@if`; `report-detail.component.ts` builds/sorts a new array each call. Cache `displayedRows` and recompute only when `report.rows`, `sortColumn`, or `sortDirection` changes (or switch to signals/computed).
- [ ] `P1` **Harden CSV import** — `db.js` `parseCsv()` coerces with `Number()` and silently yields `NaN` for bad `orderId`/`cost`, and does not strip a UTF-8 BOM or normalize header casing/whitespace. Validate rows, skip/collect invalid ones, and return "N imported, M skipped".
- [ ] `P1` **Better export default filename** — `main.js` uses `${id}-report.${ext}`. Use the report name (sanitized for filesystem-illegal chars) so exports are recognizable.
- [ ] `P1` **Client-side filter** on the detail table (match date / orderId / description) and a "Copy all" action for the currently displayed rows.
- [ ] `P1` **Per-row delete in edit mode** — `report:update-row` exists; add a guarded per-row delete IPC/UI to round out edit mode.
- [ ] `P2` **Show import result** — toast/alert after import with row count and skipped-row warnings.
- [ ] `P2` **Currency/locale config** — `currency` pipe currently uses the default locale; expose a currency code setting.

## Maintainability

- [ ] `P0` **Add real tests** — only the 2 default `app.spec.ts` tests exist. Add:
  - `db.js` unit tests using a temp DB (import, list, get, rename, update, delete, clear, export) under Node/Electron ABI.
  - IPC handler tests and component tests with a mocked `window.reportApi`.
- [ ] `P0` **Single source of truth for the IPC contract** — channel names are duplicated as string literals across `main.js`, `preload.js`, and `electron-api.ts`. Extract a shared constants/type module to prevent drift.
- [ ] `P1` **Centralize error handling** — IPC handlers should catch and return structured `{ ok, error }` results; add an Angular global error handler + a toast/alert service instead of ad-hoc `error = String(err)`.
- [ ] `P1` **Lint + format + hooks** — add ESLint (Angular + TypeScript) and Prettier, plus husky + lint-staged and commitlint to enforce Conventional Commits.
- [ ] `P1` **CI pipeline** — GitHub Actions: `npm ci`, `ng build`, `ng test --browsers=ChromeHeadless`, lint; cache `node_modules`. Note `better-sqlite3` rebuild and Chrome availability.
- [ ] `P1` **Split `db.js` if it grows** — separate modules for reports, rows, CSV parsing, and export once it exceeds a few hundred lines.
- [ ] `P2` **OnPush / signals** — consider `ChangeDetectionStrategy.OnPush` and signals for the report detail table as data size grows.
- [ ] `P2` **Route/404 handling** — add a catch-all route and a friendly "not found" page.

## Resilience & robustness

- [ ] `P0` **Validate all input in the main process** — never trust the renderer. Validate `updateRow`/`import` payloads (types, ranges, string lengths) before touching SQLite.
- [ ] `P0` **DB migrations/versioning** — use `PRAGMA user_version` and a migration runner so schema changes don't corrupt existing installs.
- [ ] `P1` **Graceful DB failure handling** — wrap `openDb` in try/catch at startup; show a dialog instead of crashing if the DB is locked/corrupt. Close the DB on `before-quit`.
- [ ] `P1` **Robust CSV edge cases** — empty file, header-only, missing/extra columns, huge files (stream or cap size), duplicate imports. Surface clear errors.
- [ ] `P1` **Single-instance lock** — `app.requestSingleInstanceLock()` to avoid two windows writing the same DB.
- [ ] `P1` **Crash/renderer recovery** — handle `render-process-gone` and `unresponsive` with a reload prompt.
- [ ] `P2` **Persist window size/position** and restore on launch.
- [ ] `P2` **Large-report performance** — pagination or virtual scrolling; avoid rendering thousands of rows at once.
- [ ] `P2` **Undo for edits** — keep last value per row to allow reverting a save.

## Reliability

- [ ] `P0` **Import/export error paths** — wrap file reads/writes in try/catch, report partial failures, and avoid leaving a report half-inserted (import already uses a transaction — keep it that way).
- [ ] `P1` **Backup before destructive ops** — optionally auto-export or copy the DB before "Clear all".
- [ ] `P1` **Idempotent/atomic updates** — confirm `updateRow`/delete return meaningful results and the UI reflects failures.
- [ ] `P2` **Data integrity checks** — add a "verify database" action (integrity_check) and a way to open the data folder.
- [ ] `P2` **Timeouts/retries** — not critical for local IPC, but guard long exports with progress/disable states.

## Security

- [ ] `P0` **Add a Content-Security-Policy** — the dev console shows the "no CSP / unsafe-eval" Electron warning. Add a CSP `<meta>` (or response header) appropriate to the Angular build; verify no `unsafe-eval` in production.
- [ ] `P0` **Harden navigation** — block unexpected navigation with `webContents.on('will-navigate')` and `setWindowOpenHandler`, opening external links via `shell.openExternal` only.
- [ ] `P1` **Explicit `sandbox: true`** in `webPreferences` (keep `contextIsolation: true`, `nodeIntegration: false`).
- [ ] `P1` **Restrict file access** — validate/limit CSV size and extension in the main process; never accept arbitrary paths from the renderer beyond what the dialog returned.
- [ ] `P1` **Gate DevTools** — only allow `toggleDevTools` in development; remove from the production menu.
- [ ] `P1` **Dependency hygiene** — `npm audit`, pin/upgrade deps, and review `xlsx`/`better-sqlite3` advisories.
- [ ] `P2` **Electron fuses** (`@electron/fuses`) — disable `runAsNode`, `nodeOptions`, etc. for production.
- [ ] `P2` **Code signing** — sign Windows/macOS builds before distribution.

## Packaging & distribution

- [ ] `P1` **App icons** — add platform icons (`.ico`, `.icns`, `.png`) and wire into `electron-builder`.
- [ ] `P1` **Node engine mismatch** — `electron-builder`/`@electron/rebuild` warn they want Node >= 22 while the project runs on Node 20. Decide: upgrade dev Node or pin compatible tooling; document in README.
- [ ] `P2` **Auto-update** — `electron-updater` + a release channel.
- [ ] `P2` **Installer polish** — NSIS options (per-user vs per-machine), publisher name, license.
- [ ] `P2` **Reproducible/verified builds** — asar integrity and signed artifacts.

## UX / product

- [ ] `P1` **Success/error toasts** — replace inline `error = String(err)` strings with consistent notifications.
- [ ] `P1` **Keyboard shortcuts** — e.g. `Ctrl/Cmd+F` filter, `Esc` cancel edit, `Ctrl/Cmd+S` save row.
- [ ] `P2` **Accessibility pass** — labels on inputs, `aria-sort` (done), focus management in modals, contrast.
- [ ] `P2` **Persist sort/filter** per report.
- [ ] `P2` **Report metadata** — tags/notes and a "last edited" timestamp.
- [ ] `P2` **CSV column mapping** when headers differ from `date/orderId/description/cost`.

## Testing & CI

- [ ] `P0` **DB layer tests** (see Maintainability) with a temporary database file.
- [ ] `P1` **Component tests** for reports list, detail edit mode, and the confirm modal (mock `NgbModal`/service).
- [ ] `P1` **E2E smoke test** — Playwright/Spectron-style launch of the packaged app to catch `file://`/`baseHref` regressions (these already bit us twice).
- [ ] `P2` **Coverage reporting** and a minimum threshold.

---

## Notes / references

- Architecture, commands, and hard-earned gotchas are documented in `project-plans.md`.
- Manual test data: `sample-data/sample-report.csv`.
- Known `file://` pitfalls already fixed: relative `baseHref` (`angular.json`) and hash routing (`app.config.ts`) — keep tests around these.
- Keep `better-sqlite3` rebuilt for Electron via the `postinstall` script.
