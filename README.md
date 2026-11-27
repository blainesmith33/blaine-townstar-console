# Townstar Console

Townstar Console is a private, local-first planning workspace for reconstructing, inspecting, and eventually optimizing a Townstar town. It is intended to become a state-aware tactical advisor for the user's own town, not a generic Townstar guide.

The project is designed to understand the exact state and geometry of a specific town—not provide generic strategy advice. Its long-term purpose is to turn a verified town state into clear, explainable, ordered guidance such as:

- Build a specific structure on a specific tile.
- Sell a particular resource immediately.
- Wait until a defined condition is met.
- Build the next structure after that condition.
- Compare alternative layouts or build sequences before changing the real town.
- Recalculate the plan when the town state changes.

The interactive spatial foundation is implemented and tested. The longer-term objective is to analyze the actual town state and produce explainable, ordered instructions—for example, what to sell immediately, where to place a building, what to build after a condition is met, and when not to act. Verified Townstar mechanics, scenario simulation, optimization, and exact operational recommendations remain future work.

## Project Status

**Current maturity:** tested spatial interface and guided manual-reconstruction foundation

**Not yet complete:** Townstar mechanics engine, scenario comparison, build-order optimization, and operational advisor

The initial practical development target is reconstruction and planning for a fresh Casual-mode town. The first concrete planning problem is to identify the best available freshwater influence area and reserve a contiguous 2×3 crop block if the current map's verified rules and geometry support it. Water placement, crop hydration, and early build order are the first mechanics to investigate while the console evolves from a verified spatial editor into a state-aware planning system. The remembered 2×3 arrangement is a hypothesis to test, not an encoded game rule.

## Core Design Principle

The authoritative current town and hypothetical plans must remain separate.

- The **authoritative town** represents what actually exists in the game.
- A **scenario** represents a proposed sequence of changes.
- Exploring, comparing, or discarding a scenario must never silently alter the authoritative town.
- A proposed action becomes part of the authoritative town only after explicit user review and confirmation.

This boundary is central to every future planning and recommendation capability.

## Standard Town Model

Townstar Console uses the standard Townstar board definition:

- **16 rows × 16 columns**
- **256 total tiles**
- Coordinates from **`(0,0)` through `(15,15)`**

Dimension-handling code exists to support safe state transitions and validation, but 16×16 is the authoritative Townstar standard—not an arbitrary default.

## Current Capabilities

### Interactive town workspace

- Complete 16×16 board rendering
- Isometric town view
- Technical coordinate-grid view
- Stable coordinate-derived tile identifiers
- Tile selection and inspection
- Terrain painting with neutral editor categories
- Building-placement previews and populated-board rendering
- Board rotation
- Panning and wheel zoom
- Centering and reset controls
- Edge-tile interaction and boundary-safe placement previews
- Undo and redo using immutable town snapshots

### Guided town reconstruction

- Manual, tile-by-tile town capture
- Orientation and board-corner verification
- Capture progress tracking
- Dimension and reset acknowledgments
- Local reference-image loading
- Reference-panel integration alongside the board

Reference images are loaded through browser-local object URLs. They are not uploaded or transmitted, and they are intentionally discarded when the page is reloaded. The intended workflow is manual reconstruction from user-provided screenshots, with the user retaining control over all changes to the live game.

### Local state handling

- Versioned browser-local save and load
- Validated JSON import and export
- Runtime validation of imported data
- Domain contracts for buildings, actions, scenarios, and effect calculations

Browser-local persistence is implemented. Richer governed save files, planning history, branch history, and long-term state provenance remain future work.

### Interface validation

The latest recorded baseline includes:

- 97 passing automated tests
- Successful TypeScript validation
- Successful production build
- Visual audit at 1920×1080
- Secondary compatibility audit at 1280×800

The primary interface target is a **1920×1080 external monitor**. The **1280×800 Steam Deck display** is a secondary compatibility target.

## Intended Tactical-Advisor Capability

The target experience is a private, state-aware advisor grounded in the current town—not a generic strategy chatbot. Once the required state capture, verified rules, and deterministic calculations exist, it should be able to produce instructions such as:

- Sell a specified quantity of a resource now to protect cash flow.
- Place a named building at an exact coordinate.
- Move or avoid a structure because of a verified environmental effect.
- Build the next structure only after a stated cash, inventory, or production condition is met.
- Identify the current bottleneck and explain why it constrains the plan.
- Compare alternative layouts and provide a safe, ordered transition plan.

Recommendations must be tied to the captured town state, explicit rule data, and explainable calculations. They must distinguish urgent actions, conditional actions, and actions that should be deferred. The user performs all in-game actions manually; automated game control is outside the current scope.

## Privacy and Local-Only Operation

Privacy is a foundational requirement, not an optional deployment preference.

Town data, saves, screenshots, rule definitions, calculations, scenarios, history, and recommendations must remain on the local machine. The project does not require or intend to introduce:

- Cloud AI services
- Hosted databases
- User accounts or authentication
- Telemetry or analytics
- Remote screenshot processing
- Automatic synchronization
- External storage of town state

During application use, town data remains on the local machine. Data leaves the machine only when the user explicitly exports a file and decides what to do with it. The private Git repository is a code/version-control location; it is not an application backend or a destination for live town state.

After dependencies have been installed, the application does not require a network connection to operate. The intended advisor must not depend on cloud model APIs, remote screenshot processing, telemetry, account linking, or external storage of town state.

## What the Console Does Not Yet Do

The current application should not be represented as a completed Townstar advisor.

It does **not yet** include:

- Automatic screenshot recognition or computer-vision town import
- A verified Townstar building, terrain, resource, or production catalogue
- Verified construction costs, production times, or dependency rules
- Water-radius and crop-hydration calculations
- Worker movement or travel-time modeling
- Road and pathing analysis
- Storage and inventory simulation
- Cash-flow forecasting
- Functional scenario creation and comparison
- Spatial or economic effect calculations
- Build-order optimization
- Exact next-action recommendations
- Continuous state-aware replanning

Building, action, scenario, and effect interfaces exist at the domain-contract level. Unverified mechanics are deliberately represented as placeholders or typed `not-implemented` results rather than invented game facts.

## First Mechanics Milestone: Water and Hydration

The first planned analytical milestone is farm hydration for the fresh Casual-mode town. The earlier gameplay discussion identified a possible 2×3 crop arrangement supplied by overlapping freshwater influence as a candidate to investigate; that recollection must be checked against the current map and verified rules before implementation.

The console should determine where an available large water source can be placed to hydrate multiple crops efficiently, with a possible 2×3 crop arrangement treated as a hypothesis to test—not an assumed rule.

This milestone will require:

- Verified water-coverage rules
- Verified crop hydration requirements
- Exact tile-distance and adjacency calculations
- Candidate placement generation
- Reserved-space awareness
- Side-by-side layout comparison
- Explainable results tied to source data

This is the first step toward converting the board editor into a genuinely layout-aware planning tool.

## Planned Development Phases

1. **Preserve the corrected 16×16 baseline**  
   Finalize the validated board implementation and retain the complete test and visual-audit baseline.

2. **Establish governed Townstar rule data**  
   Add user-supplied, provenance-tracked definitions for terrain, buildings, resources, costs, timings, dependencies, coverage, and production behavior.

3. **Implement water and hydration analysis**  
   Model the fresh town's terrain and water options, then compare candidate farm layouts.

4. **Expand authoritative town capture**  
   Improve local file management and state verification while keeping automatic screenshot interpretation deferred until it can be implemented reliably and privately.

5. **Implement isolated scenarios**  
   Create independent scenario snapshots with deterministic, step-through actions that cannot mutate the authoritative town.

6. **Implement verified effect calculations**  
   Add spatial, production, storage, logistics, and economic calculations backed by governed rule data.

7. **Add plan comparison and optimization**  
   Compare alternative layouts and build orders using explicit objectives, constraints, and explainable scoring.

8. **Generate operational instructions**  
   Produce exact, user-reviewable instructions describing what to build, where to build it, what to sell, when to wait, and what should happen next.

9. **Add state-aware replanning**  
   Recalculate the remaining plan when the user confirms an action, reports an unexpected result, or changes the town independently.

## Technology

- React
- TypeScript
- Vite
- Zustand
- Zod
- Vitest
- SVG map rendering

## Requirements

Node.js 24 LTS or newer is required for the standard development setup.

## Standard Development Setup

```bash
git clone ssh://git@ssh.github.com:443/blainesmith33/blaine-townstar-console.git
cd blaine-townstar-console
npm install
npm run dev
```

Vite prints the local development URL.

### Standard commands

```bash
npm run dev
npm test
npm run build
```

## Steam Deck Project-Local Runtime

The authoritative local project checkout is:

```text
/run/media/deck/blAIne-476GB-SAM/blAIne/repositories/blaine-townstar-console/
```

This checkout includes an ignored, project-local Node.js runtime in `.tooling/`. It allows the application to run on the Steam Deck without installing or modifying system packages. The launcher scripts resolve the project root from their own locations and do not require Node.js or npm to be available on the system `PATH`.

```bash
cd /run/media/deck/blAIne-476GB-SAM/blAIne/repositories/blaine-townstar-console/
./scripts/dev-local
./scripts/test-local
./scripts/build-local
```

Additional arguments can be passed to the launchers. For example:

```bash
./scripts/dev-local --host 127.0.0.1 --port 4173
```

The project-local runtime is Node.js 24.18.0 for Linux x64. Its official `SHASUMS256.txt` release manifest is preserved in `.tooling/`, and the downloaded archive was accepted only after checksum verification succeeded.

Verified archive digest:

```text
55aa7153f9d88f28d765fcdad5ae6945b5c0f98a36881703817e4c450fa76742  node-v24.18.0-linux-x64.tar.xz
```

## Repository Scope

This repository contains the Townstar Console application, its local data contracts, interface behavior, validation, and tests.

It does not claim that currently unimplemented Townstar mechanics are correct, and it does not treat speculative values as authoritative. New mechanics should be added only with provenance, validation, and a clear distinction between verified rules and assumptions under evaluation.

## Relationship to Townstar

Townstar Console is a private, independent planning project. It is not an official Townstar product and is not affiliated with or endorsed by the game's developers or publishers.

## License

No public-use license is granted at this stage. The repository is private unless and until an explicit licensing decision is documented.
