# Guided capture workflow

**Capture My Town** is a short, optional walkthrough for manually recording the current town. It does not block the editor, recognize screenshots, infer facts, or mark the town complete for you.

The guide works in both map modes. Isometric View is the default game-like presentation; Technical Grid is available when exact coordinate inspection is easier. Both always edit the same authoritative town.

## Starting, resuming, and leaving

On first use, the welcome card offers **Capture My Town** or **Explore manually**. The top toolbar keeps the guide easy to find afterward. Dismissing the guide preserves the current step and every town edit. **Resume Capture Guide** returns to that step. **Restart Guide** returns only the guide to Step 1; it does not reset the map.

## Step 1 — Reference screenshots

Select one or more current-town screenshots, see the loaded count, and open the reference panel. You can also skip this step. Images remain in the browser session and are not included in saves or exports.

## Step 2 — Map size

Standard Townstar towns use a 16×16 square board containing 256 tiles. Choose **Standard Townstar board: 16×16**, or choose **Custom dimensions** only for an exceptional capture. If the requested dimensions differ from the active map, a separate confirmation explains what will be cleared before any reset occurs.

## Step 3 — Orientation

The editor origin is the top-left tile. x increases right and y increases down. Choose not assigned, north up, north right, north down, or north left. Do not treat the screenshot's top edge as north unless it has been confirmed.

## Step 4 — Town information

Enter cash and any directly observed fuel, wood, wheat, and inventory notes. Cash begins at 27576. Leave optional values unknown when they have not been observed.

## Step 5 — Buildings

The checklist compares expected and placed quantities. Open the building palette, select a definition, and click its isometric diamond or technical grid tile. The guide offers a direct view switch. A warning remains visible while expected buildings are missing, but **Next** remains available so work can continue later.

## Step 6 — Roads and natural features

Open the annotation palette and place roads, trees, rocks, ponds, mountains or cliffs, shoreline or map-edge markers, and empty-ground annotations. These are spatial reconstruction marks only and carry no mechanics.

## Step 7 — Review

Review map size and tile count—normally **16×16 · 256 tiles**—along with orientation, reference count, building completion, placed-building and feature counts, cash, known inventory, save status, and setup warnings. Each major section has an Edit button that returns to its earlier step.

## Step 8 — Save

**Save locally** stores validated authoritative town state in this browser. **Export JSON** downloads a user-controlled backup file. Neither action includes reference screenshots or guide progress. **Finish guided setup** closes the walkthrough but does not state that reconstruction is complete.

## Editor reminders

- Inspect mode selects without editing.
- The Isometric/Technical Grid switch changes presentation only and does not enter history.
- Isometric camera rotation changes presentation only; configured coordinates and north remain authoritative.
- A selected placement tool changes what a map click does; the sticky tool card always describes the active action.
- Moving requires selecting a building, pressing **Move building**, and choosing a free tile.
- Removing requires the explicit **Remove** button in the inspector.
- Undo and redo affect authoritative town edits, not guide or help visibility.
- A standard-board reset clears the captured layout as one undoable snapshot while preserving descriptive metadata and expected inventory.

This workflow remains manual. No Townstar strategy, production, costs, hydration, workers, optimization, recommendations, or other unverified mechanics are encoded.
