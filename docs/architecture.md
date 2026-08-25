# Architecture

## UI layer

React components render the capture toolbar, eight-step guide, quick-help panel, active palettes, primary SVG isometric town, technical SVG grid, metadata/settings panel, building inventory, inspector, disabled scenario summary, action history, and session-only reference-image drawer. They contain no game mechanics.

The SVG renderer draws geometric placeholders from catalog appearance metadata. Buildings and natural features are separate visual layers. Coordinate labels, row/column headings, the origin marker, north indicator, and label visibility are controlled by persisted display settings.

`IsometricTownView` and `TownGrid` are peer renderers over the same authoritative store. The former is the primary 2.5D workspace; the latter remains the precise technical coordinate renderer. Neither owns a copy of town data.

`ReferenceImageProvider` owns selected `File` object URLs in React session state and shares only controls and counts with the guide, toolbar, and panel. It revokes URLs on removal and unmount. Consequently reference image data cannot enter localStorage or exported town JSON.

## Domain layer

`src/domain` owns framework-independent types for coordinates, tiles, maps, towns, visual building definitions, placed-building records, natural-feature annotations, actions, and scenarios. Tile and natural-feature IDs are deterministic functions of coordinates. Placed-building record IDs remain stable when a building moves.

`src/domain/townDefaults.ts` is the single code-level source for the standard Townstar board: 16×16, 256 tiles. `createTown()` uses those dimensions when none are supplied, while explicit custom dimensions remain valid.

The building catalog records only identity, generic category, provisional footprint, generic appearance, verification status, and notes. It does not encode costs, production, hydration, pollution, shade, workers, timing, dependencies, or operating behavior.

## State layer

`src/state/townStore.ts` owns the authoritative version-2 town, selected tile/building/tool, undo/redo snapshots, view transform, save status, and validation notices. Building placement, movement, removal, natural-feature edits, metadata changes, orientation changes, display changes, terrain changes, and resets create immutable before/after snapshots.

The store rejects occupied destinations and out-of-bounds actions through the domain validation engine. Rejected UI operations produce a readable local notice and do not mutate town state.

`src/state/captureGuideStore.ts` is a separate UI-progress store. Its schema-version-1 data records the current guide step and guide status under `blaine-townstar-console:capture-guide:v1`. It has no reference to `TownState`, cannot create town history entries, and is not serialized by the town persistence layer. Restarting it resets only guide progress.

`src/state/interfaceStore.ts` holds transient help-panel visibility. Opening and closing help likewise cannot change authoritative town data or history.

The interface store also persists preferred view, camera rotation, and any explicit custom-map acknowledgment under `blaine-townstar-console:interface:v1`. Isometric pan/zoom and expanded-coordinate visibility are transient. Technical Grid retains its own transient camera. View switching preserves town selection and does not enter undo/redo. Custom-map acknowledgment is UI state and is excluded from authoritative town JSON.

## Rendering layer

`src/rendering/isometricProjection.ts` owns deterministic grid projection, inverse projection, polygon generation, raw and visual map extents, auto-fit scale calculation, rotation transforms, bounding boxes, north-angle transforms, and stable depth comparison. Its dimension-driven visual extents include the complete 16×16 standard board—or any custom board—plus generic raised-object height, labels, selection glow, and preview callouts. `src/rendering/isometricInteraction.ts` owns view-independent hover/click resolution, keyboard activation, and preview validity. `src/rendering/isometricCatalog.ts` maps stable domain IDs to original visual-only geometry metadata.

Projection and render catalogs contain no costs, production, hydration, pollution, shade, worker behavior, or other mechanics. See [Rendering Architecture](rendering-architecture.md).

## Validation layer

Zod schemas validate every persisted version-2 structure. Town-level refinement validates bounds, exact tile count, coordinate-derived IDs, uniqueness, building catalog references, non-overlapping building coordinates, natural-feature coordinates, orientation values, expected-inventory quantities, scenario identifiers, and the schema version. Validation completes before imported data can replace the active town.

Version 1 is not silently reinterpreted as version 2. An unsupported version is rejected with a readable error.

## Persistence layer

The town persistence layer serializes schema-version-2 JSON, uses the browser's localStorage under the `blaine-townstar-console:town-state:v2` key, and supports explicit file import/export. It has no server or hosted database. Failed imports leave the active town untouched. Guide persistence is deliberately separate and is never merged into town JSON.

Persisted capture data includes placed buildings, natural features, current-town metadata, coordinate/orientation settings, display toggles, and expected building inventory. Reference-image file contents and object URLs are excluded by architecture, not filtered after serialization.

## Authoritative and scenario layers

Current Town Capture is explicitly authoritative. Scenario creation and comparison remain disabled. No scenario action mutates the captured current town, and no hypothetical state is presented as current-town evidence.

## Rules and effects layer

The effects layer retains typed, `not-implemented` entry points. No verified Townstar mechanics are encoded. Manual reconstruction does not call an optimizer, recommendation system, hydration calculator, production model, or strategy engine.
