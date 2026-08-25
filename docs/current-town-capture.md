# Current Town Capture

Current Town Capture is the authoritative manual-reconstruction mode. Its purpose is to record the present town layout from user-reviewed evidence without changing that evidence into strategy or inferred mechanics.

The default Isometric View and the Technical Grid View are two presentations of this same capture. A placement, move, annotation, selection, or terrain edit performed in either view immediately appears in the other. Switching or rotating views never changes authoritative coordinates.

## Capture workflow

The prominent **Capture My Town** button opens a non-blocking eight-step walkthrough:

1. Add session-only reference screenshots or skip them for now.
2. Confirm the standard 16×16 board or explicitly choose custom dimensions; applying a different board requires reset confirmation.
3. Assign orientation only when it is known.
4. Enter cash and directly observed optional inventory metadata.
5. Place the expected visual-only building records.
6. Add roads and natural-feature annotations.
7. Review dimensions, orientation, reference count, inventory, annotations, save status, and warnings.
8. Save locally, export JSON, or finish guided setup.

Finishing guided setup does not claim that reconstruction is complete. The guide can be dismissed, resumed at the same step, or restarted without changing the town. The editor remains available while the guide is open.

For exact coordinates, switch to Technical Grid. For spatial reconstruction, use the primary Isometric View. Isometric hover and selection show contextual coordinates, and the optional expanded overlay labels every diamond.

## Standard board and reset safeguard

A fresh Townstar capture contains 256 tiles in a 16×16 square, with x and y each spanning 0–15. Custom dimensions remain supported for exceptional captures and are not treated as invalid.

Earlier temporary states may use the 12×12 scaffold size or the subsequently miscounted 18×18 size. When either—or another unacknowledged custom dimension—is loaded, the console displays a correction notice instead of silently replacing it. The user may export it, acknowledge that exact dimension signature as a custom map, or confirm a reset to the 16×16 standard board. Standard reset clears terrain edits, placed buildings, and natural-feature annotations; it preserves expected inventory, cash and optional descriptive metadata, orientation, and display toggles. The reset uses the existing immutable snapshot history and can be undone as one complete operation.

## Building editing

Selecting a building definition activates placement mode. Clicking an unoccupied, in-bounds tile creates a stable placed-building record. Select a placed building in Inspect mode to move or remove it. Move mode accepts only another unoccupied, in-bounds tile. Placement, movement, and removal enter the action history and support undo/redo. Cancel active placement or movement from the Current Town Capture tool card.

## Coordinates and orientation

The coordinate origin is top-left. x increases right and y increases down. These directions are editor conventions, not claims about geography. North is independent and defaults to unassigned. The coordinate overlay, building labels, and natural-feature labels may be toggled without deleting captured data.

## References and privacy

One or more images can be selected, switched, zoomed, hidden, and removed. They remain in the local browser session. Image bytes and object URLs are never part of local town state or exported JSON. There is no computer vision or automatic recognition.

## Interface state boundary

Guide progress uses the separate versioned localStorage key `blaine-townstar-console:capture-guide:v1`. It records only whether the guide has opened, its current step, status, and optional step-completion markers. Guide and help changes do not enter the authoritative town, exported JSON, or undo/redo history.

The sticky active-tool card explains whether clicking a tile will inspect, paint, place, or move. The sticky inventory strip reports total placed, expected, missing, and excess buildings. Selecting a building never removes it; removal requires the explicit inspector button.

Isometric placement adds a translucent object preview, diamond target highlight, and textual valid/invalid status before a click. Final placement still goes through the same domain validator used by Technical Grid.

## Scope boundary

This phase contains no verified Townstar mechanics. It does not calculate hydration, production, costs, timing, dependencies, pollution, shade, workers, road effects, strategy, optimization, or recommendations. Scenario tools remain disabled.
