# Architecture

## UI layer

React components render the toolbar, palettes, SVG town grid, inspector, scenario summary, and action history. Components read and invoke state through the Zustand store. They do not contain game mechanics.

## Domain layer

`src/domain` owns framework-independent types for coordinates, tiles, maps, towns, buildings, actions, and scenarios. Tile IDs are deterministic functions of coordinates. Domain helpers can be tested without React or a browser.

## State layer

`src/state/townStore.ts` owns the authoritative editor state, selection, editor mode, undo/redo snapshots, view transform, save status, and validation messages. Selection and view changes do not enter domain history. Domain actions create immutable before/after snapshots so undo and redo restore exact town states.

## Validation layer

Zod schemas validate all persisted structures. Town-level refinement validates bounds, expected tile count, coordinate-derived IDs, uniqueness, building coordinates, scenario identifiers, and the schema version. Validation happens before imported data can replace the current town.

## Persistence layer

The persistence layer serializes versioned JSON, uses the browser's localStorage under a versioned key, and supports explicit file import/export. It has no server or hosted database. Failed imports return readable errors and leave the active town untouched.

## Scenario layer

The current town is authoritative. A future scenario will begin as a copy of an explicit authoritative snapshot and own its actions and resulting state independently. The scaffold stores scenario metadata and action contracts but does not yet create or execute branches.

## Rules and effects layer

The effects layer defines typed entry points for spatial effects, water coverage, road access, shade, pollution, worker travel, production dependencies, operating costs, construction costs, and inventory effects. Every entry point currently reports `not-implemented` with no invented values. Future rules must meet the provenance requirements.

## Future planning engine

A future planner may compare independently evolved scenario snapshots, generate multiple build orders, calculate verified effects, and explain each recommendation. It must consume domain and rule interfaces rather than coupling calculations to React.

## Authoritative versus hypothetical state

Only the current town is authoritative. Hypothetical actions belong to scenario copies. Promoting a scenario or any scenario action back to the authoritative town will require an explicit user operation; no background process may mutate the current town.
