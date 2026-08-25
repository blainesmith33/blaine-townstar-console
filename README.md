# Townstar Console

Townstar Console is a private, local-only workspace for manually reconstructing the current town as an authoritative interactive map. This phase records what is visible and user-entered; it does not calculate strategy or game mechanics.

The authoritative project home is:

`/run/media/deck/blAIne-476GB-SAM/blAIne_Townstar_Console/`

## Technology

React, TypeScript, Vite, Zustand, Zod, Vitest, and an SVG map renderer.

## Standard setup

Node.js 24 LTS or newer is required.

```bash
cd /run/media/deck/blAIne-476GB-SAM/blAIne_Townstar_Console/
npm install
npm run dev
```

Vite prints the local development URL. The application does not require an account or a network connection after packages are installed.

### Standard commands

```bash
npm run dev
npm test
npm run build
```

## Steam Deck project-local runtime

This checkout includes an ignored, project-local Node.js runtime in `.tooling/` so it can run on this Steam Deck without installing or modifying system packages. The launcher scripts resolve the project root from their own locations and do not depend on Node or npm being on the system `PATH`.

```bash
cd /run/media/deck/blAIne-476GB-SAM/blAIne_Townstar_Console/
./scripts/dev-local
./scripts/test-local
./scripts/build-local
```

Pass extra arguments after a launcher command when needed. For example, this binds Vite to the local machine on an explicit port:

```bash
./scripts/dev-local --host 127.0.0.1 --port 4173
```

The local runtime is Node.js 24.18.0 for Linux x64. Its official `SHASUMS256.txt` release manifest is preserved in `.tooling/`, and the archive was accepted only after this verification succeeded:

```bash
sha256sum --check --ignore-missing SHASUMS256.txt
```

Verified archive digest:

```text
55aa7153f9d88f28d765fcdad5ae6945b5c0f98a36881703817e4c450fa76742  node-v24.18.0-linux-x64.tar.xz
```

## Privacy principle

Town data, saves, screenshots, rules, calculations, scenarios, history, and recommendations stay on the local machine. There is no telemetry, analytics, authentication, hosted database, cloud AI, upload, or automatic synchronization. Data leaves the machine only when the user explicitly exports a file and then chooses what to do with it.

## Current capabilities

- A primary SVG **Isometric View** with diamond terrain, original geometric 2.5D buildings/features, deterministic depth ordering, placement previews, pan/zoom, and four camera rotations.
- A fully functional **Technical Grid View** for exact square-grid coordinate work; both views edit the same authoritative town state.
- A centralized standard Townstar board of **16×16** authoritative coordinates: 256 tiles spanning x 0–15 and y 0–15.
- An eight-step **Capture My Town** guide for references, dimensions, orientation, metadata, buildings, annotations, review, and saving.
- A non-blocking first-use welcome card, resumable guide progress, compact help, and direct links back to capture tools.
- Configurable custom map dimensions for exceptional or future captures.
- Stable coordinate-derived tile identifiers.
- Current Town Capture mode with cash, optional inventory counts, and descriptive notes.
- Eight visual-only building definitions with provisional 1×1 footprints.
- Building placement, selection, movement, removal, collision rejection, and inventory reconciliation.
- Seven natural-feature annotation types stored separately from buildings.
- Five neutral ground editor categories.
- Coordinate overlays, row/column labels, origin marker, configurable north direction, label toggles, wheel zoom, and panning.
- Session-only local reference screenshots with switching, zooming, hiding, removal, and object-URL cleanup.
- Sticky active-tool guidance and expected-versus-placed inventory totals for the 1280×800 Steam Deck desktop workspace.
- Undo and redo based on immutable town snapshots.
- Schema-version-2 localStorage save/load and strict validated JSON import/export.
- Domain contracts for buildings, actions, scenarios, and effect calculations.
- Disabled scenario placeholders that remain separate from authoritative capture.

See [Current Town Capture](docs/current-town-capture.md), the [guided capture walkthrough](docs/guided-capture-workflow.md), and the [visual building catalog](docs/building-catalog.md).

See also [Isometric View](docs/isometric-view.md) and [Rendering Architecture](docs/rendering-architecture.md).

## Map views

Isometric View is the default workspace. Technical Grid remains available from the prominent toolbar switch and uses the same `TownState`, selection, placement tools, validation, inspector, and history. Switching views never creates an action or changes a coordinate.

Fresh and standard-reset captures use the 16×16 Townstar board. Isometric View automatically fits the complete diamond, raised generic objects, labels, and placement overlays. Technical Grid renders all 16 rows and 16 columns. Detected 12×12 scaffold and 18×18 miscounted captures are never changed silently: the console offers export, explicit custom-map acknowledgment, or a confirmed reset to the 256-tile standard board. Other custom dimensions remain valid after dimension-specific acknowledgment. Standard reset clears captured layout records while preserving descriptive metadata and expected inventory, and it remains undoable through snapshot history.

Isometric camera rotation is visual-only and supports 0°, 90°, 180°, and 270°. The preferred view and camera rotation are stored separately under `blaine-townstar-console:interface:v1`; they are absent from authoritative saves and exports.

All graphics are original SVG geometry created for this console. The repository contains no copied, extracted, traced, downloaded, or embedded Townstar artwork.

## Guided capture and persistence

The first visit offers **Capture My Town** without blocking the editor. Guide progress is UI state stored separately under `blaine-townstar-console:capture-guide:v1`; it never enters town JSON or undo/redo history. Restarting or dismissing the guide does not reset or edit the authoritative town.

Reference screenshots remain session-only even when the guide is used. Manual user review and placement are still required; there is no screenshot recognition or computer vision.

## Current limitations

- No verified Townstar mechanics, costs, timings, dependencies, coverage, production values, hydration, pollution, shade, worker behavior, or operating costs are included.
- Building definitions identify visual records only; their 1×1 footprints are provisional.
- Scenario creation and comparison are placeholders.
- Effects functions return typed `not-implemented` results.
- Reference screenshots are shown manually; there is no computer vision or automatic recognition.
- No authoritative current-town layout has been entered yet.
- No planning, optimization, or recommendation engine is active.

## Planned phases

1. Manually capture and review the authoritative current-town layout.
2. Add provenance-tracked definitions only when evidence is supplied and reviewed.
3. Implement isolated scenario snapshots and step-through scenario actions in a later phase.
4. Implement effects only from verified, provenance-tracked mechanics.
