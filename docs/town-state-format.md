# Town-state format

## Versioning

Current exports are JSON documents with `schemaVersion: 2`. Version 2 is an incompatible extension of the initial scaffold format because it adds authoritative capture metadata, natural features, orientation/display settings, and expected building inventory. Imports with version 1, an unknown version, or no version are rejected; there is no silent migration.

The localStorage key is `blaine-townstar-console:town-state:v2`, so an old version-1 save cannot be mistaken for a version-2 capture.

## Coordinate convention

Coordinates are zero-based integer pairs with a fixed top-left origin. `x` increases from left to right and `y` increases from top to bottom. Both values must remain within the declared width and height. The SVG shows row/column labels and a visible `origin 0,0` marker.

This coordinate convention describes the editor grid only. Geographic north is stored separately as `unassigned`, `top`, `right`, `bottom`, or `left`. The default is `unassigned`; the apparent top of a screenshot is never assumed to be north.

The standard Townstar capture declares `width: 16`, `height: 16`, and exactly 256 tiles covering x 0–15 and y 0–15. Explicit custom dimensions remain schema-valid. Legacy 12×12 scaffold and 18×18 miscounted towns are preserved until the user exports them, acknowledges their exact dimension signature as custom interface state, or confirms the standard reset. Other custom dimensions use the same acknowledgment workflow. That acknowledgment is not part of this JSON format.

## Stable identifiers

- Tile IDs use `tile-x-y`.
- Natural-feature IDs use `feature-x-y`.
- Placed buildings use stable record IDs generated at placement. Moving a building changes its coordinate without changing the record ID.

Duplicate IDs, mismatched coordinate-derived IDs, or duplicate coordinates where prohibited are rejected.

## Ground and natural features

Neutral ground values remain `empty`, `grass`, `dirt`, `water`, and `blocked`.

Natural-feature annotations are stored separately and accept only:

- `tree`
- `rock`
- `pond`
- `mountain-cliff`
- `shoreline-map-edge`
- `empty-ground`
- `road`

They are spatial annotations with no gameplay effects. One natural-feature annotation may exist per coordinate. A natural feature and building may coexist in the data because evidence review, rather than inferred mechanics, decides what the screenshot represents.

## Building records and catalog references

A placed building contains a stable record ID, a catalog `definitionId`, and one in-bounds coordinate. Version 2 accepts only the eight local visual catalog IDs documented in `docs/building-catalog.md`. Two buildings cannot occupy the same coordinate. All footprints are provisional 1×1 for this capture phase.

Catalog definitions remain source-controlled application data. Town JSON preserves and validates references by stable ID; it does not duplicate catalog descriptions or add mechanics.

## Current-town metadata

`metadata` contains required non-negative `cash`, nullable non-negative integer counts for `fuel`, `wood`, and `wheat`, and free-text `otherInventoryNotes`. A null optional count means unknown or not entered; the application does not infer it.

## Capture settings and inventory

`coordinateSettings` preserves the fixed coordinate convention and configurable north direction. `displaySettings` preserves coordinate-overlay, building-label, and natural-feature-label toggles.

`expectedBuildingInventory` contains exactly one non-negative integer quantity for every catalog definition. Version 2 initializes the known observed quantities: one of each catalog definition except two Wheat Fields.

## Validation rules

Import rejects malformed JSON, unsupported schema versions, unexpected top-level keys, invalid dimensions, missing/duplicate/mismatched tiles, out-of-bounds coordinates, unknown terrain or feature types, invalid feature IDs, unknown building IDs, duplicate placed-building IDs, overlapping buildings, invalid orientation, invalid metadata counts, invalid expected inventory, duplicate scenarios, and invalid current-scenario references.

Validation failure preserves the active town.

A confirmed standard reset creates a clean 16×16 grass board, clears captured buildings and natural-feature annotations, and preserves descriptive metadata, expected inventory, coordinate orientation, and display toggles. It is stored as one complete reset action in local undo history; no partial dimension migration is attempted.

## Export boundary

Export includes only the version-2 `TownState`. Reference-image files, browser `File` objects, image bytes, and object URLs live only in the mounted React component and are never serialized.
