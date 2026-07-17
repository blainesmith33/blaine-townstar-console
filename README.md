# Townstar Console

Townstar Console is a private, local-only planning workspace for reconstructing a town as an interactive map and, in later phases, exploring build orders and hypothetical scenarios without changing the authoritative current-town state.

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

- Configurable rectangular maps made of square SVG tiles.
- Stable coordinate-derived tile identifiers.
- Five neutral terrain editor categories.
- Tile selection, inspection, terrain painting, wheel zoom, and panning.
- Undo and redo based on immutable town snapshots.
- Versioned localStorage save/load and validated JSON import/export.
- Domain contracts for buildings, actions, scenarios, and effect calculations.
- Placeholder scenario and building interfaces.

## Current limitations

- No verified Townstar mechanics, costs, timings, dependencies, coverage, or production values are included.
- Building UI is intentionally disabled even though deterministic building action contracts exist.
- Scenario creation and comparison are placeholders.
- Effects functions return typed `not-implemented` results.
- No screenshot ingestion, planning, optimization, or recommendation engine exists yet.

## Planned phases

1. Add user-supplied, provenance-tracked rule data and verified building definitions.
2. Add authoritative town capture and richer local file management.
3. Implement isolated scenario snapshots and step-through scenario actions.
4. Implement verified spatial and economic effect calculations.
5. Add comparison tools and a planning engine that generates explainable build-order alternatives.
6. Add exact, user-reviewable ordered instructions while preserving the authoritative town.
