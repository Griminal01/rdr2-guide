# Saved state: current schema and legacy shapes

Everything the app knows about a playthrough is one JSON value in
`localStorage['rdr2_companion_state']`. This file records every shape that
value has had, so old backups can always be read. The code that reads them is
`src/engine/migrations.ts`; the fixtures that pin each shape are in
`src/engine/__fixtures__/legacy-backups.ts`.

## How confident we are in each shape

| Schema | Source | Status |
| --- | --- | --- |
| v1 | The single-page "RDR2 chronological guide" (stored under `rdr2-route-v1`) | **Real.** Taken from the page's own code and its default state. |
| v2 | Reconstruction | **Assumed.** No v2 backup was available when the importer was written. |
| v3 | Reconstruction | **Assumed.** As above. |
| v4 | This app, first release | **Real.** Superseded by v5; read losslessly. |
| v5 | This app | **Current.** Defined by `CompanionState` in `src/engine/types.ts`. |

If you have a real v2 or v3 backup, add it (with personal data removed) to
`src/engine/__fixtures__/` and a fidelity test in `migrations.test.ts`. If its
shape differs from the one below, add tolerant reading for it; never change
what an existing step does with the shapes already supported.

The importer is deliberately tolerant whatever the version: it recognises a
backup by its marker (`v`, `version` or `schema`) or, failing that, by shape;
it unwraps export wrappers (`{ state }`, `{ data }`,
`{ rdr2_companion_state }`) and JSON that was stringified once or twice; and
it accepts timestamps as epoch milliseconds or ISO strings.

## v1

```json
{
  "v": 1,
  "ts": 1765540800000,
  "done": { "c1-0": 1, "c1-1": 1, "c2-13": 1 },
  "names": false,
  "n": { "cards": 12, "bones": 3 }
}
```

- `done` keys are **positional**: `<chapter>-<index>`, where the index counts
  every line on that chapter's list in the v1 page, including the "wait"
  hints between steps. They are mapped to stable node ids through the frozen
  `v1` aliases in `src/data/route.ts`. Keys that match nothing are reported
  as unmapped and kept in the archive.
- `names` was the "show mission names" toggle.
- `n` held collectible counters under short keys (below).

## v2 (assumed)

```json
{
  "version": 2,
  "savedAt": 1765540800000,
  "completed": ["c1-0", "c1-1", "c2-13"],
  "settings": { "showNames": true },
  "collectibles": { "cards": 12, "bones": 3 }
}
```

Same positional ids as v1, held as a list; settings and collectibles given
longer names.

## v3 (assumed)

```json
{
  "version": 3,
  "savedAt": "2025-12-12T12:00:00.000Z",
  "progress": { "c1.outlaws-from-the-west": { "done": true, "at": 1765540800000 } },
  "choices": { "some-decision": "option-a" },
  "settings": { "showNames": true },
  "collectibles": { "cards": 12 }
}
```

- Stable node ids instead of positions, each with a completion time.
- `choices` maps a decision id to an option, either as a bare string or as
  `{ "option": "…", "at": 1765540800000 }`.

## v4

```json
{
  "schema": 4,
  "updatedAt": 1765540800000,
  "completed": { "c1.outlaws-from-the-west": 1765540800000 },
  "decisions": { "some-decision": { "option": "option-a", "at": 1765540800000 } },
  "counters": { "cigarette-cards": 12 },
  "prefs": { "revealMissionNames": false },
  "legacy": [
    {
      "fromSchema": 1,
      "importedAt": 1765627200000,
      "sourceSavedAt": 1765540800000,
      "raw": { "v": 1, "…": "the original payload, verbatim" },
      "unmapped": []
    }
  ]
}
```

- `completed` maps node id → completion time (0 when unknown).
- `legacy` keeps every imported legacy payload verbatim, with what could not
  be mapped, so a later release with better mappings can re-run it.
- Ids not on the current route are kept, with a warning, never deleted.

## v5 (current)

v4 plus two maps, both id → time:

```json
{
  "schema": 5,
  "…": "every v4 field, unchanged",
  "checks": { "legendary-animals.beaver": 1765540800000, "hunting.satchel.kit-satchel": 1765540800000 },
  "unlocked": { "c3": 1765540800000 }
}
```

- `checks` holds ticked reference items: checklist entries (`<section>.<slug>`),
  crafted satchels and trinkets (`hunting.satchel.<id>`, `hunting.trinket.<id>`)
  and guide extras (`guide.<chapter>.<interlude|companion|request>.<id>`).
- `unlocked` holds the spoiler gates the player has opened, by guide chapter.
  Chapter II is open without an entry. A gate counts only if every gate before
  it is open too.
- Pelts set aside for a satchel are counters named `pelt:<satchel>:<animal>`.
- Choices logged from a chapter guide live in `decisions` next to the route's
  own decisions, under the guide's choice id.

`migrateV4toV5` adds both maps empty; nothing else changes. Imports union both
maps (earliest time wins), like `completed`.

## Collectible keys

| v1–v3 key | v4/v5 counter |
| --- | --- |
| `cards` | `cigarette-cards` |
| `bones` | `dinosaur-bones` |
| `carvings` | `rock-carvings` |
| `dream` | `dreamcatchers` |
| `legend` | `legendary-animals` |
| `fish` | `legendary-fish` |
| `chal` | `challenges` |

Unknown keys pass through unchanged.

## Storage keys

| Key | Written when | Contents |
| --- | --- | --- |
| `rdr2_companion_state` | Every change | Current state (v5) |
| `rdr2_companion_state.legacy-v<N>` | A legacy value is upgraded on load | The legacy value, verbatim; written once, never overwritten |
| `rdr2_companion_state.unreadable-<time>` | The stored value cannot be read | The unreadable value, verbatim, before starting fresh |
| `rdr2_companion_state.previous` | Before every import | The state as it was, for "Undo import" |
| `rdr2-route-v1` | Never (read only) | Where the v1 page kept progress; read on first load if present on the same origin |

If storage is full, the upgrade happens in memory for that visit only and the
stored value is left untouched; the backup and restore sheet (the header’s download button) says so. Export a backup if
that happens.

## Backup files

"Export backup" writes `rdr2-companion-backup-YYYY-MM-DD.json`:

```json
{ "app": "rdr2-guide", "key": "rdr2_companion_state", "exportedAt": "…", "state": { "schema": 5, "…": "…" } }
```

Importing merges rather than replaces: completions, ticks and opened gates are
combined, the newer choice wins (conflicts are listed), and counters take the
higher value.
