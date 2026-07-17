# Town-state format

## Versioning

Exports are JSON documents with `schemaVersion: 1`. Imports with an unsupported or missing version are rejected. Future format changes must use a new version and an explicit migration.

## Coordinate system

Coordinates are zero-based integer pairs. `x` increases from left to right and `y` increases from top to bottom. Both values must be within the map's declared width and height. The map size is configurable and is not assumed to match a particular game map.

## Tile identifiers

Each coordinate has exactly one stable ID in the form `tile-x-y`. For example, coordinate `{ "x": 12, "y": 7 }` must have ID `tile-12-7`. Random IDs are never used for tiles.

## Terrain values

Version 1 accepts only `empty`, `grass`, `dirt`, `water`, and `blocked`. These values are neutral editor categories. They do not imply production, hydration, traversal, or other game behavior.

## Building records

A placed building contains a stable building record ID, a definition ID, and an in-bounds coordinate. Definition IDs refer to a future locally maintained catalog. The current scaffold includes no verified definitions or Townstar values.

## Town document

A town includes the schema version, town ID and name, map dimensions and tiles, placed buildings, current scenario ID, scenario records, revision, and created/updated ISO timestamps.

## Validation rules

An import is rejected when it contains malformed JSON, an unsupported schema version, non-positive or non-integer dimensions, coordinates outside bounds, duplicate tile IDs, duplicate coordinates, unknown terrain values, mismatched tile IDs, missing tiles, duplicate building IDs, invalid building coordinates, duplicate scenario IDs, or an invalid current scenario reference.

## Import and export

Export creates a user-controlled JSON download. Import reads a file selected by the user, parses it, validates the full document, and replaces state only after validation succeeds. A rejected import displays its validation errors and preserves the active town.
