# **Overview**
This ticket expands what is possible with UserData. It includes:
- Add the hash to the UserData
- Download UserData. 
- Delete User Data.
- Import (Restore) User Data.

This ticket implements many of the features described in [PRD 4.0](/01_PRD-and-Guidelines/4.0_User-Data.md)


## **Step 1: Add the book hash**

### Goal
Every imported book gets a `content_hash` (SHA-256 of the whole `.epub` file) stored on its `books` row, separate from `book_id`. Import uses it to detect a book we already know. No UserData download/restore/delete yet (Steps 2+).

### Plan

**1. Schema + migration** (`03_App/mobile/src/db/`)
- Add `contentHash: text("content_hash")` to `books` in `schema.ts`. Nullable: existing rows and `bundled_fixture` rows have no hash.
- Generate migration `0006_*` with drizzle-kit (a plain `ADD COLUMN`, so no hand-written SQL should be needed). Register it in `drizzle/migrations.js` and the `meta` journal as the other migrations are.
- Add a non-unique index on `content_hash` for lookup. Not UNIQUE: nullable values, and we want flexibility for the "matching but not identical file" cases later.
- `UpsertBookInput` / `upsertBook` in `books.ts`: accept optional `contentHash`; write it on insert and update.
- Add `getBookByContentHash(hash)` to `books.ts`.

**2. Hashing service** (`services/library/`)
- New `hashEpubFile.ts`: reads the copied file with `new File(uri).bytes()` and returns lowercase hex SHA-256 using `expo-crypto` `digest(CryptoDigestAlgorithm.SHA256, bytes)`. Both packages are already installed. Check the Expo SDK 57 docs for the exact `digest` signature before writing (AGENTS.md rule).
- Pure function of a file URI; no DB access. Add a unit test with a small fixture (known hash) if the test setup can mock `expo-file-system`; otherwise test the hex conversion helper alone.

**3. Wire into import** (`importBookFromDocument.ts`)
- Hash the picker's cache copy (`asset.uri`, `copyToCacheDirectory: true`) *before* choosing the destination `bookId`, so we copy into the library only once.
- Look up `getBookByContentHash(hash)`:
  - **No match:** current behavior, new `bookId`, store the hash.
  - **Match with `file_on_device = 0`:** re-link. Reuse the existing `bookId`, copy the file to that book's `library_relative_path` (`{bookId}.epub`), set `file_on_device = 1`, keep progress/quotes untouched. Return success with the existing `bookId`.
  - **Match with `file_on_device = 1`:** duplicate import. **Silently return the existing book** (`status: "success"` with the existing `bookId`); no copy, no new row, no error (Question 1).
- Keep the failure cleanup (remove file + extracted dir) unchanged.
- `importBookFromDocument.ts` is already ~85 lines; put the re-link/duplicate decision in a new `resolveImportTarget.ts` so the import file does not grow.

**4. Backfill existing books** (decided: yes, Question 2)
- New `backfillBookHashes.ts` in `services/library/`: for each `imported` book where `content_hash IS NULL AND file_on_device = 1`, hash `{libraryRoot}{library_relative_path}` and save it. One book at a time, so memory stays bounded; a missing file or read error skips that book and logs a warning.
- Runs once at app start after the DB is ready (not blocking first render). Idempotent: books already hashed are skipped.
- `bundled_fixture` rows are never hashed (Question 3).
- Books with `file_on_device = 0` and no hash cannot be hashed and stay null.

**5. Show it** (`features/data/`)
- `DataScreen` already dumps `books` rows as JSON, so `content_hash` appears automatically. No UI change needed beyond verifying it.

**6. Docs**
- Update `4.1_Schema-and-Paths.md`: `books.content_hash` column, new migration row, import-flow step for hashing/re-link, and move "Import dedupe by hash" out of "Explicitly later".
- Fix the stale wording in PRD 4.0 ("match epubs to `book_id`", line ~13 of the matching section) to say `content_hash`.
- Add a `UserData` row to the Vocabulary table in `Kakuna.md`.

### Files touched (expected)
`db/schema.ts`, `db/books.ts`, `db/index.ts`, `db/drizzle/0006_*.sql` + `meta` + `migrations.js`, `services/library/hashEpubFile.ts` (new), `services/library/resolveImportTarget.ts` (new), `services/library/backfillBookHashes.ts` (new), `services/library/importBookFromDocument.ts`, `services/library/index.ts`, plus docs above.

### Testing
- `cd 03_App/mobile && npm run typecheck && npm test`
- Manual: import book A, note hash on Stored data screen. Remove file from device (if UI exists; otherwise set `file_on_device = 0` in dev), re-import the identical file: same `bookId`, progress and highlights intact. Import a different epub: new `bookId`.
- Manual: confirm the migration applies cleanly on an existing install with data.

### Design philosophy check
**Consistent**
- Small single-purpose files (`hashEpubFile.ts`, `resolveImportTarget.ts`) rather than growing the import file.
- Logic in services/db modules; no business logic in UI.
- Uses existing libraries (`expo-crypto`, `expo-file-system`) rather than hand-rolled hashing.
- Docs point to code (schema doc updated, not duplicated).
- camelCase functions, PascalCase components, matching the naming rules.

**Inconsistent / watch**
- Adding the hash to `UpsertBookInput` touches a shared function used by other callers; keep it optional so they do not change.
- Re-link logic could creep into the import file; extract it as noted above.

### Decisions
*Question 1:*
If the user imports an epub whose hash matches a book that is already on the device (`file_on_device = 1`), what should happen? Block with a message, silently open/return the existing book, or ask?
*Answer:* Silently return the existing book.

*Question 2:*
Backfill hashes for books already in the library, or leave them null until re-imported?
*Answer:* Backfill.

*Question 3:*
Should `bundled_fixture` rows (the smoke fixture) ever get a hash, or stay null?
*Answer:* No; they stay null.

--------------------------------------------------
## **Step 2: Enable Download UserData**

### Goal
Users can export a **backup JSON file** of everything in `bookmites.db` that belongs to `UserData` (four tables), wrapped in file metadata per [PRD 4.0](/01_PRD-and-Guidelines/4.0_User-Data.md). Epubs and extracted cache are **not** included. No delete or import yet (Steps 3–4).

### Plan

**1. Wire format + constants** (`services/userData/`)
- New module owns the **export contract** (shared with Step 4 import later):
  - `USER_DATA_TYPE = "bookmites-UserData"` (exact string).
  - `USER_DATA_FORMAT_VERSION = 1` (integer; bump only when row shape or semantics change).
- Export TypeScript type `UserDataFile` documenting the top-level object: `type`, `format_version`, `exported_at`, `app_version`, plus the four table arrays.
- **Row keys use SQLite column names (snake_case)** in JSON — e.g. `book_id`, `content_hash`, `file_on_device` — so the file matches PRD import checks and is readable outside Drizzle’s camelCase TS rows. Small pure mappers per table (`bookRowToExport`, …) in `serializeUserDataRows.ts`.
- `app_version`: `expo-constants` `Application.nativeApplicationVersion` or `expoConfig.version` from `app.json` (whichever is available on device; fallback `"unknown"`).
- `exported_at`: `new Date().toISOString()` at build time.
- Filename helper: `bookmites-UserData_YYYYMMDD-HHMMSS.JSON` using **local** device time and **uppercase `.JSON`** as in the PRD (`formatUserDataFilename.ts`).

**2. Load tables once** (`services/userData/loadUserDataTables.ts`)
- Extract the four `db.select().from(...)` calls from `features/data/useStoredData.ts` into a service function `loadUserDataTables()` returning typed row arrays (still Drizzle/camelCase internally).
- `useStoredData` calls `loadUserDataTables()` so view and export do not diverge.

**3. Build export payload** (`services/userData/buildUserDataExport.ts`)
- `buildUserDataExport(rows)` → `UserDataFile`: applies mappers, sets metadata fields, does **not** touch the filesystem.
- `JSON.stringify(export, null, 2)` in the share/save layer for human-readable backups (PRD “interoperably readable”).
- Unit tests: filename format, mapper field names/types (e.g. `file_on_device` is `0`/`1`, not boolean), and that `buildUserDataExport` always sets `type` / `format_version`.

**4. Write file + present to user** (`services/userData/shareUserDataFile.ts`)
- On tap: `loadUserDataTables()` → `buildUserDataExport` → write string to a temp file under cache (e.g. `Paths.cache` + `File` from `expo-file-system`, SDK 57 API per AGENTS.md).
- Open the system **share sheet** so the user can save to Files, iCloud Drive, email, etc. Add **`expo-sharing`** via `npx expo install expo-sharing`; `Sharing.shareAsync(fileUri, { mimeType: "application/json", ... })`. Check Expo 57 docs for iOS `UTI` if needed.
- Delete the temp file after share completes (or on failure after best-effort cleanup). If sharing is unavailable, surface a clear error string to the UI.
- This is the normal mobile pattern for “download backup”; we do not need a custom file picker in Step 2.

**5. UI** (`features/data/DataScreen.tsx`)
- Add a **Download** (or **Download backup**) button beside **Refresh** on **Stored data** (user already reaches data via Settings → Your Reading Data; matches PRD view + download story).
- Hook `useDownloadUserData.ts`: `idle` | `exporting` | `error`; disable button while exporting; show short error `AppText` if share fails.
- No change to Settings list copy unless we want a single word tweak later; Step 2 only needs one obvious export affordance on the data screen.

**6. Docs**
- Short subsection under PRD alignment in `4.1_Schema-and-Paths.md`: export lives in `services/userData/`, `format_version` 1, filename pattern (link PRD 4.0, avoid duplicating full schema).
- Optional one-line in `3_Architecture-and-Dependencies.md` under `services/` if that file lists feature folders (only if already listing `features/data`).

### Files touched (expected)
`services/userData/` (`constants.ts`, `types.ts`, `serializeUserDataRows.ts`, `loadUserDataTables.ts`, `buildUserDataExport.ts`, `formatUserDataFilename.ts`, `shareUserDataFile.ts`, `index.ts`, tests), `features/data/useStoredData.ts`, `features/data/useDownloadUserData.ts` (new), `features/data/DataScreen.tsx`, `package.json` / lock (`expo-sharing`), docs above.

### Testing
- `cd 03_App/mobile && npm run typecheck && npm test`
- Manual: Settings → Your Reading Data → Download; share sheet appears; save to Files; open JSON — verify header fields, snake_case keys, `content_hash` on imported books, no epub bytes.
- Manual: empty/minimal DB (smoke fixture only) still produces valid file with `books` array including `fixture.smoke`.
- Manual: after adding `expo-sharing`, confirm dev client rebuild if native module is missing in an old build.

### Design philosophy check
**Consistent**
- New `services/userData/` module for export (and later import/delete) instead of bloating `DataScreen` or `db/`.
- Reuse `loadUserDataTables` for the existing viewer; business logic and share I/O outside UI.
- Pure builders/mappers are unit-testable in Jest without RN.
- Constants for `type` / `format_version` so Step 4 import validates the same contract.

**Inconsistent / watch**
- View screen still shows **camelCase** Drizzle dumps; exported file uses **snake_case** — intentional, but worth one sentence in UI helper text if users compare side-by-side (optional micro-copy on Data screen).
- Adding `expo-sharing` is a native dependency; may require a new dev build.
- PRD says “download”; implementation is share-to-save — correct for iOS/Android, not a desktop browser download.

### Decisions
*Question 1:*
Primary export entry point: only **Stored data** screen, or also a line item on **Settings**?
*Answer:*
Only on the *Stored Data* screen. There is a sticky button at the bottom that is a "Secondary" style button that fills and it says "Download My Data".

*Question 2:*
Should the exported `books` list **omit** `bundled_fixture` / `fixture.smoke` (dev-only), or export the full DB like PRD (“all data from bookmites.db”)?
*Answer:*
Omit the `bundled_fixture` / `fixture.smoke` (dev-only)

*Question 3:*
Button label: **Download**, **Download backup**, or **Export JSON**?
*Answer:*
"Download My Data"


--------------------------------------------------
## **Delete Data**
Specifically:
- On the Stored Data Page:
  - Move the Back button to the far left and make it an arrow
  - On the far right in the top bar, create an ellipses button that opens a modal from the bottom with options. There are two options: Refresh (which does what we have today), Download My Data, and Delete Data. 

WHEN the user selects "Delete Data", THEN a modal displays that says 
- Title: "Are you sure you want to delete your data?"
- Text: "This action deletes your highlights, reading progress, epub book files, and preferences. It cannot be undone. Make sure to download your data as a backup before deleting!"
- Button: Danger CTA button: "Permanantly Delete Data"

When the user clicks that button, then all of the data is deleted/cleared. Epubs are wiped (other than the smoke book). 

### Goal
Hard-delete user `UserData` from the app (SQLite + on-device epub copies + extracted cache), with UX on **Stored data**: toolbar back arrow, **⋯** action sheet, and a confirm dialog. **Keep** the dev **`fixture.smoke`** `books` row only; wipe everything else the ticket lists. Reuse Step 2 download in the menu; **remove** the sticky footer **Download My Data** button (actions live in the sheet).

### Plan

**1. Delete orchestration** (`services/userData/deleteAllUserData.ts`)
- Single entry `deleteAllUserData()` used by the UI (no SQL in features).
- **Before DB writes:** `listBooks()` (or query) for rows with `kind = imported`; for each `bookId`:
  - Delete library epub if present (`resolveImportedEpubPath` + `expo-file-system` `File` / legacy `deleteAsync`, same patterns as import cleanup).
  - `deleteExtractedEpub(bookId)` for extracted cache under `epub-extracted/`.
- Optional safety sweep: delete all `*.epub` under `getLibraryEpubRoot()` (smoke has no file there).
- **Database order (FK RESTRICT):** inside one Drizzle **transaction** on `getDb()`:
  1. `DELETE FROM book_quotes` (all rows, including any tied to smoke).
  2. `DELETE FROM reading_progress` (all rows).
  3. `DELETE FROM books` where `kind != bundled_fixture` (or `book_id != 'fixture.smoke'` — same effect today).
  4. Reset `reader_global_settings`: upsert `id = global` with `font_size_tier = medium`, `last_opened_book_id = null`, fresh `updated_at` (reuse constant from `readerSettings.ts` or shared default).
- Idempotent-ish: second run leaves only smoke + empty artifacts + default settings.
- Log and continue on individual file delete failures where reasonable; if the transaction fails, throw so UI shows an error and user can retry.

**2. Wire export** (`services/userData/index.ts`)
- Export `deleteAllUserData` alongside `shareUserDataFile`.

**3. Shared UI primitives** (`components/ui/`)
- **`IconButton`** (or reuse pattern from `ReaderToolbar`): `Ionicons`, `accessibilityLabel`, `pressed` opacity — so data screen and reader do not duplicate pressable icon markup. Reader toolbar can switch to it in a follow-up or same PR if diff stays small.
- **`Button` `variant="danger"`**: destructive CTA for confirm (new token color, e.g. `colors.destructive` in `design/tokens.ts` — single hex in Palette section equivalent). Label text from ticket: **`Permanantly Delete Data`** (intentional ticket spelling unless product fixes copy).

**4. Stored data chrome** (`features/data/`)
- **`DataScreenHeader`**: row with **back** `chevron-back` far left → `router.back()`; **title** `Stored data` centered or flex-start between icons; **ellipsis** `ellipsis-horizontal` far right → open actions sheet. Remove header **Refresh** / **Back** text buttons.
- **`DataActionsSheet.tsx`**: `CardModal` (already bottom sheet + backdrop). Three tappable rows:
  - **Refresh** → existing `reload()`
  - **Download My Data** → existing `useDownloadUserData().download()`; close sheet first
  - **Delete Data** → close sheet, open confirm modal
- **`DeleteUserDataConfirmModal.tsx`**: second `CardModal` with ticket **title**, **body** copy verbatim, cancel (backdrop / secondary) + danger confirm → `deleteAllUserData()` then `reload()`, close modals. Disable confirm while in flight; show error `AppText` on failure.
- **`useDeleteUserData.ts`**: thin hook wrapping delete + `deleting` / `error` state.
- **`DataScreen.tsx`**: compose header, scroll JSON, modals; **remove footer** download strip.

**5. Docs**
- `4.1_Schema-and-Paths.md`: add row or short **“Hard delete UserData (013 Step 3)”** under integrity / UserData export — artifacts wiped, imported `books` deleted, smoke row kept, epubs dir cleared, settings reset. Link PRD 4.0 hard-delete bullet.

### Files touched (expected)
`services/userData/deleteAllUserData.ts` (new), `index.ts`, `design/tokens.ts`, `components/ui/Button.tsx`, `components/ui/IconButton.tsx` (new), `features/data/DataScreen.tsx`, `DataScreenHeader.tsx`, `DataActionsSheet.tsx`, `DeleteUserDataConfirmModal.tsx`, `useDeleteUserData.ts` (new), optional `ReaderToolbar.tsx` (IconButton adopt), `4.1_Schema-and-Paths.md`.

### Testing
- `cd 03_App/mobile && npm run typecheck && npm test`
- Unit: optional test for “delete SQL order” via mocked db if heavy; at minimum test a small pure helper e.g. `isDeletableBookRow(book)` (`imported` only).
- Manual: library with imports + highlights + settings → ⋯ → Delete → confirm → only smoke in `books`, empty progress/quotes, default settings, library UI empty of imports, `epubs/` has no `.epub` files.
- Manual: Download and Refresh still work from sheet after UI move.

### Design philosophy check
**Consistent**
- Delete logic in `services/userData/` next to export/import contract.
- Modals reuse `CardModal`; new danger variant on existing `Button`.
- FK-safe delete order matches schema doc RESTRICT semantics.

**Inconsistent / watch**
- Three actions in sheet vs ticket typo (“two options”) — implement **three** as specified.
- No `danger` button existed; adding a token is the right extension vs one-off red styles.
- File deletes outside SQLite transaction: partial failure could leave orphan files or rows — document behavior; prefer deleting files first then DB so user does not see books without files.

### Decisions
*Question 1:*
After hard delete, should **`reading_progress` / quotes for `fixture.smoke`** be cleared too, or preserve dev smoke position?
*Answer:*
Clear them. 

*Question 2:*
Confirm button copy: keep ticket spelling **“Permanantly”** or fix to **“Permanently”**?
*Answer:*
Spell it correctly, don't adopt my mispelling. 


--------------------------------------------------
## **Import Data**
Users can restore their data from two places. 

1. IF the user has NO data (at all), THEN there is a "Restore my data" button on the home screen. 
2. Always, users can navigate into settings. On the settings page is a (new) list item that says "Restore Data". Description: "Import a bookmites data file to restor your reading data. 

Both of these entrypoints open a file-picker. WHEN the user selects the file and clicks imoprt, THEN it imports. 


For this step, it is just a hard-import (it erases what was there before, and replaces it with what was imported. Later, we'll mess with merges,etc...)

### Goal
Let users **restore** a `bookmites-UserData` JSON from disk via a file picker. **Step 4 = replace only:** validate the file, wipe current user data (same outcome as Delete + smoke kept), write imported rows in one transaction. Restored `books` get **`file_on_device = 0`** until epubs are re-imported (PRD). No merge UX yet. Entry: **Home** when empty, **Settings** always.

### Plan

**1. “Has user data?” helper** (`services/userData/hasUserLibraryData.ts`)
- Pure async check for UI gating: `true` when there is any **imported** `books` row, or any `reading_progress`, or any `book_quotes` (ignores `fixture.smoke` alone).
- Home shows **Restore my data** only when `hasUserLibraryData()` is `false` (post-delete / fresh install with only smoke counts as empty).
- Settings **Restore Data** always visible; if `hasUserLibraryData()` is `true`, show a **replace confirm** modal first (PRD: encourage backup — short copy + **Replace my data** danger CTA). Home empty path skips confirm (nothing to lose).

**2. Pick + read file** (`services/userData/pickUserDataImportFile.ts`)
- `expo-document-picker` `getDocumentAsync({ type: ['application/json', 'text/json', 'text/plain', 'application/octet-stream', '*/*'], copyToCacheDirectory: true, multiple: false })` — verify SDK 57 MIME list in AGENTS.md.
- Cancel → silent return (`UserDataExportCanceledError` or shared `UserDataImportCanceledError`).
- Read text with `expo-file-system` `File(uri).text()`; enforce max bytes (e.g. **8 MB**) before parse.

**3. Validate** (`services/userData/validateUserDataImport.ts` + tests)
- Implement PRD checks in order; first failure throws **`UserDataImportError`** with the **exact user-facing string** (no partial writes):
  1. JSON parse → *"This is not a valid JSON file."*
  2. `type` + `format_version` — unknown/**newer** than `USER_DATA_FORMAT_VERSION` → *"This file was made by a newer version of Bookmites."*; **older** → `migrateUserDataImport.ts` (v1-only stub returning normalized `UserDataFile`).
  3. Shape/types on four arrays (snake_case rows); ignore unknown top-level keys; reject missing/wrong types. Books: `kind` must be `imported` (reject `bundled_fixture` in file). `file_on_device` 0|1, etc.
  4. Referential integrity: progress/quotes `book_id` ∈ books; `last_opened_book_id` ∈ books or null.
  5. Sanity: no duplicate `book_id` / `quote_id`; safe `library_relative_path` (no `..`, no leading `/`, no `://`); `content_hash` null or 64-char hex; row counts per table under cap (e.g. 10k).
- Export `validateUserDataImport(parsed: unknown): UserDataFile` for Jest (fixture JSON from `99_Misc/...`).

**4. Deserialize → Drizzle rows** (`deserializeUserDataRows.ts`)
- Map export rows to insert payloads (`bookId`, camelCase). On apply, **force** `fileOnDevice: 0` for every imported book (ignore file’s `file_on_device` for restore semantics per PRD).
- Default settings: if `reader_global_settings` empty/missing global row, use `medium` / null last opened.

**5. Apply replace** (`replaceUserDataFromImport.ts`)
- Public `importUserDataFromFile(): Promise<void>` orchestrates: pick → read → validate → **`deleteAllUserData()`** (reuse Step 3: epubs + SQLite wipe, keep smoke) → **transaction** insert: `books` → `reading_progress` + `book_quotes` → `reader_global_settings` (upsert global).
- All-or-nothing inside the insert transaction; if insert fails after delete, user is left empty except smoke — acceptable for v1; log loudly.
- Do **not** import `bundled_fixture` rows from file; smoke stays migration-seeded.

**6. UI**
- **`useRestoreUserData.ts`** — `restoring`, `error`, `restore()` (settings: confirm if needed), `restoreFromPicker()` shared core.
- **`HomeScreen`:** when `!hasUserLibraryData`, show secondary **Restore my data** above/below **Add book** (footer stack); calls pick + import directly.
- **`SettingsScreen`:** new `SettingsLineItem` — title **Restore Data**, description *"Import a bookmites data file to restore your reading data."* (fix ticket typo).
- **`ReplaceUserDataConfirmModal.tsx`** (settings only when data exists) — brief backup warning + danger **Replace my data**.
- Success: no new screen; Home/notebook refresh via existing **`useFocusEffect`** on Home (already added); optional toast later — v1 silent success + list updates on navigate back.

**7. Wire + docs**
- Export from `services/userData/index.ts`.
- `4.1_Schema-and-Paths.md`: import replace flow, `file_on_device = 0` after restore, validation ownership.
- Note in ticket/PRD alignment: merge/replace choice deferred; hard replace satisfies “replace” path only.

### Files touched (expected)
`services/userData/` (`hasUserLibraryData.ts`, `pickUserDataImportFile.ts`, `validateUserDataImport.ts`, `migrateUserDataImport.ts`, `deserializeUserDataRows.ts`, `replaceUserDataFromImport.ts`, `userDataImportErrors.ts`, tests + fixtures), `features/home/HomeScreen.tsx`, `features/home/useHomeBooks.ts` or small `useHasUserLibraryData.ts`, `features/settings/SettingsScreen.tsx`, `ReplaceUserDataConfirmModal.tsx`, `useRestoreUserData.ts`, docs.

### Testing
- `cd 03_App/mobile && npm run typecheck && npm test`
- Unit: validation accepts exported sample JSON; rejects bad JSON, wrong `type`, newer `format_version`, dangling `book_id`, `../` path, bad hash, duplicates.
- Manual: delete all → Home **Restore my data** → pick `bookmites-UserData_….JSON` → Home shows book **titles**, opens fail until epub re-import; `file_on_device` 0 in Stored data.
- Manual: with library present → Settings → Restore → confirm replace → same outcome; Home list updates on return.
- Manual: invalid file shows message, DB unchanged (validate before delete when possible — **validate first**, then delete+insert in one user action).

### Design philosophy check
**Consistent**
- Import lives beside export/delete in `services/userData/`; shares `USER_DATA_TYPE`, `USER_DATA_FORMAT_VERSION`, row types.
- Reuses `deleteAllUserData` for wipe; FK-ordered inserts match schema doc.
- Validators are pure and Jest-tested; UI only calls `importUserDataFromFile`.

**Inconsistent / watch**
- PRD merge/replace dialog not implemented — settings uses simple replace confirm only.
- Validate-then-delete-then-insert: brief window if app crashes mid-flight; acceptable v1.
- Export omits smoke; import must not recreate smoke from file.

### Decisions
*Question 1:*
**“No data” on Home:** only imported books = 0, or also require zero progress/quotes (smoke-only after delete)?
*Answer:*
also requires zero progress / quotes.
(later it will be possible for people to delet their epubs but not their data, so this keeps it clean. Only when there is NO data, after a fresh delete or a brand new app download will this display. )

*Question 2:*
After successful restore, show an in-app success message (e.g. “Data restored — re-import your epub files”) or stay silent?
*Answer:*
Yes, show a little snackbar toast. Make it a component so we can reuse it and style it later. 

*Question 3:*
Settings restore with existing data: one confirm modal only, or also offer **Download backup** link/button in that modal?
*Answer:*
DO a confirmation modal that says:
Title: Replace current data?
Description: Importing a new data file will overwrite your existing data. Make sure you've saved a copy before proceeding.
CTA: Replace reading data.
(CTA is a warning style)

--------------------------------------------------
## **Step 5: Home list — missing epub (`file_on_device = 0`)**

After UserData restore, imported `books` rows appear on Home but the epub is not on disk until re-import. Home must not open the reader for those rows.

### UX (implemented)
- List row uses `BookPlaceholder` at **80% opacity** with a light inner vignette (`MissingFileBookCover`).
- Title, author, and italic **Add epub file** use `textTertiary`.
- Tap opens `EpubMissingModal` (reuse `CardModal`): title **Epub missing.**, body per PRD alignment, primary **Import Book** → same `pickAndImportBook` path as **Add book** (no binding to the tapped row’s `book_id`; hash re-link handles the right book when the user picks a matching file).

### Files
`components/BookLists/MissingFileBookCover.tsx`, `BookLI.tsx`, `features/home/EpubMissingModal.tsx`, `HomeScreen.tsx`, `useHomeBooks.ts` (return import result for modal dismiss on success only).
