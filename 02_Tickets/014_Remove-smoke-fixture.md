# **Overview**
Remove all **smoke / bundled_fixture** infrastructure from The Reader. Every library book is an **imported** copy-on-import row; fresh install and hard-delete UserData yield an **empty** `books` table. No bundled epub in app assets, no migration-seeded `fixture.smoke`, no `kind` / `fixture_key` columns.

Relates to [013](./013_UserData.md) (delete/import/export currently special-case smoke) and [4.1 Schema and paths](../01_PRD-and-Guidelines/4.1_Schema-and-Paths.md) (“Dev / smoke data”). **Do not implement until product is ready** — plan only.

## **Goal**
- Delete runtime and schema support for `bundled_fixture` and `fixture.smoke`.
- Simplify open path, library list, UserData delete/export/import, and Home empty-state logic.
- Keep **Jest filesystem epubs** under `03_App/mobile/test/fixtures/epub/` (unit tests only; not shipped).

### **Out of scope**
- Changing copy-on-import, `content_hash`, or missing-epub Home UX (013 Step 5).
- Play Store / asset-size optimizations beyond removing `assets/fixtures/epubs/`.

---

## **Plan**

### **1. Schema + migration** (`03_App/mobile/src/db/`)

**Do not edit** `0001_happy_nitro.sql` (historical smoke `INSERT`). Add **`0007_*`** via drizzle-kit from updated `schema.ts`:

1. **Data cleanup** (before dropping columns), in FK-safe order:
   - `reader_global_settings`: set `last_opened_book_id = NULL` where it references `fixture.smoke` or any `bundled_fixture` row.
   - `DELETE` from `book_quotes` / `reading_progress` for those `book_id`s.
   - `DELETE` from `books` where `kind = 'bundled_fixture'` (today: only `fixture.smoke`).
2. **Drop columns** on `books`: `kind`, `fixture_key`.
3. Register migration in `drizzle/migrations.js` + `meta` journal like prior tags.

**`schema.ts`:** Remove `BOOK_KINDS`, `BookKind`, `kind`, `fixtureKey` from the `books` table definition and exported row types.

**`books.ts`:** Narrow `UpsertBookInput` (no `kind` / `fixtureKey`). Remove `isBookKind`. Rename `listImportedBooksMissingContentHash` → e.g. `listBooksMissingContentHash` (query no longer filters on `kind`).

### **2. Remove bundled open path** (`services/reader/`)

Delete:

- `resolveBundledEpub.ts`
- `fixtures.ts`
- `bookIds.ts` (`BOOK_IDS.fixtureSmoke`, `isBookId`) unless another caller appears during implementation
- `assets/fixtures/epubs/` (`smoke.epub`, README)

**`resolveBookSource.ts`:** Single strategy — `library_relative_path` + `getLibraryEpubRoot()` when `file_on_device = 1`; explicit errors when file absent. No asset resolver branch.

Update `services/reader/index.ts` and `services/index.ts` exports.

### **3. Library + import** (`services/library/`)

- **`importBookFromDocument.ts`:** `upsertBook` without `kind` / `fixtureKey`.
- **`listLibraryBooks.ts`:** Drop `bundled_fixture`-first sort; title sort only (may collapse to `listBooks()` if identical).
- **`backfillBookHashes.ts`:** Use renamed list helper (no `kind` filter).

### **4. UserData wire format + services** (`services/userData/`)

**Bump `USER_DATA_FORMAT_VERSION` to `2`.**

| `format_version` | `books` row shape |
|------------------|-------------------|
| **1** (legacy)   | Includes `kind`, `fixture_key`; may include smoke-only rows in DB, never in export |
| **2** (new)      | No `kind`, no `fixture_key`; all rows are user library books |

**Export (`serializeUserDataRows`, `types`, `buildUserDataExport`):**

- Emit v2 rows: drop `kind` / `fixture_key` from JSON.
- Remove `bundled_fixture` filter (table has no such rows after migration).

**Import:**

- **`migrateUserDataImport.ts`:** v1 → normalized v2 shape (strip `kind` / `fixture_key`; reject rows with `kind !== 'imported'` if any appear in file).
- **`validateUserDataImport.ts`:** v2 parsers; v1 still accepted via migrate path.
- **`deserializeUserDataRows.ts`:** Insert books without kind/fixture columns.

**Delete / “has data” helpers:**

- **`deleteAllUserData.ts`:** `DELETE` **all** rows from `books` (no `kind` filter). Still wipe quotes, progress, settings, epubs, extracted cache.
- **Remove `isDeletableBookRow.ts`** and its test (no non-deletable rows).
- **`hasUserLibraryData.ts`:** `true` when any `books` row **or** any progress/quotes (smoke-only edge case gone). Align with 013 Home **Restore my data** gating.

### **5. UI**

- **`BookLI.tsx` / `HomeScreen.tsx`:** Missing-epub detection = `fileOnDevice !== 1` only (remove `BOOK_KINDS.bundledFixture` guards).
- Verify Home empty state: no stray “Smoke fixture” row after upgrade.
- GlobalNav **Last book:** migration nulls invalid `last_opened_book_id`; no code paths assume `fixture.smoke`.

### **6. Tests**

- Update UserData export/import/deserialize tests for v2 row shape.
- Remove or rewrite tests that reference `fixture.smoke` / `bundled_fixture` (`buildUserDataExport.test.ts`, `isDeletableBookRow.test.ts`).
- **`archivePaths.test.ts`:** Keep `fixture.smoke` as a generic `bookId` string example, or rename to a UUID — either is fine; not product smoke.
- **Keep** `test/fixtures/epub/guy/**` and all epub engine Jest tests unchanged.

### **7. Docs**

- **`4.1_Schema-and-Paths.md`:** Remove “Dev / smoke data”, bundled open path, `kind` / `fixture_key` columns; add migration `0007` row; update UserData export/delete/import bullets (full wipe, v2 format).
- **`4.0_User-Data.md`:** Validation bullet — drop `kind` / `bundled_fixture` language; document `format_version` **2** book row fields (link schema doc).
- **`3_Architecture-and-Dependencies.md`:** Only if it still mentions bundled fixtures (light touch).
- **`00_AI-Infra/Kakuna.md`:** Vocabulary and any smoke references, if present.
- **`013_UserData.md`:** Optional one-line cross-link at top (“smoke removal: 014”) — do not rewrite 013 history.

---

## **Files touched (expected)**

`db/schema.ts`, `db/books.ts`, `db/index.ts`, `db/drizzle/0007_*` + meta + `migrations.js`, `services/reader/resolveBookSource.ts` (+ deleted bundled files), `services/library/importBookFromDocument.ts`, `listLibraryBooks.ts`, `services/userData/*` (constants, types, serialize, validate, migrate, deserialize, delete, hasUserLibraryData; delete `isDeletableBookRow*`), `features/home/HomeScreen.tsx`, `components/BookLists/BookLI.tsx`, tests listed above, docs listed above, delete `assets/fixtures/epubs/`.

---

## **Testing**

- `cd 03_App/mobile && npm run typecheck && npm test`
- **Upgrade:** Install with existing DB that has `fixture.smoke` → run app → migration removes row and columns → Home has no smoke title.
- **Fresh DB:** New install → `books` empty → **Restore my data** / **Add book** only paths.
- **UserData:** Export produces `format_version: 2` without `kind`; import v2 file; import existing v1 backup JSON from 013 QA still works via migrate.
- **Delete all data:** Stored data → Delete → `books` count 0 in Stored data viewer.
- **Reader:** Import epub → open → progress → back; Last book tab updates.

---

## **Design philosophy check**

**Consistent**

- One book model (imported copy-on-import); open logic in `services/reader/`, not branched by dev `kind`.
- UserData contract versioned (`format_version` 2) instead of silent JSON drift.
- Delete orchestration stays in `services/userData/`; DB stays dumb storage.
- Historical migration SQL left intact; forward fix in `0007` only.

**Inconsistent / watch**

- **`format_version` bump** is a deliberate break in exported JSON shape; older apps cannot read v2 files — acceptable while Reader is pre-release; document in PRD.
- Dropping columns requires SQLite rebuild/recreate path — verify drizzle-kit output on device.
- Brief window: if someone exports on old app (v1) and imports on new (v2), migrate path must stay tested.

---

## **Decisions**

*Question 1:*
After this change, should **`hasUserLibraryData()`** treat “any row in `books`” as having data (simplest), or keep requiring progress/quotes for **Restore my data** on Home as in 013 Q1?
*Answer:*


*Question 2:*
For **UserData v1 files** created before 014: keep accepting them indefinitely via `migrateUserDataImport`, or reject with “export again from a current app”?
*Answer:*


*Question 3:*
Remove **`sortLibraryBooks` / `listLibraryBooks`** and use `listBooks()` everywhere, or keep a thin wrapper for future sort rules?
*Answer:*


---

## **Metadata**

| | |
|--|--|
| **Status** | Planned (not implemented) |
| **Commit** | — |