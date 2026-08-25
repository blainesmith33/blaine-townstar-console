# Visual building catalog

The initial catalog exists only to identify and place observed current-town structures. Every default footprint is provisional 1×1. Shapes, colors, and short labels are generic local SVG placeholders, not game artwork. No catalog record contains verified mechanics.

| Stable ID | Display name | Generic category | Expected | Shape | Label | Verification |
|---|---|---:|---:|---|---|---|
| `trade-depot` | Trade Depot | commerce | 1 | diamond | TD | reconstruction-only |
| `fuel-storage` | Fuel Storage | storage | 1 | circle | FS | reconstruction-only |
| `builder-house` | Builder House | workforce | 1 | house | BH | reconstruction-only |
| `wood-shed` | Wood Shed | storage | 1 | square | WS | reconstruction-only |
| `silo` | Silo | storage | 1 | circle | SI | reconstruction-only |
| `farm-house` | Farm House | agriculture | 1 | house | FH | reconstruction-only |
| `storehouse` | Storehouse | storage | 1 | square | ST | reconstruction-only |
| `wheat-field` | Wheat Field | agriculture | 2 | field grid | WF | reconstruction-only |

Each source definition contains its stable ID, display name, generic category, provisional footprint, generic appearance, `reconstruction-only` verification status, and optional notes. Expected quantity is persisted per town so the inventory panel can compare it with placed records.

The catalog deliberately omits costs, production values, hydration, pollution, shade, worker behavior, timing, dependencies, operating costs, construction costs, and all other Townstar mechanics.
