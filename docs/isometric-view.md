# Isometric View

Isometric View is the primary manual-reconstruction workspace. It projects the same authoritative square coordinates used by Technical Grid into diamond-shaped SVG tiles. It is a view, not a second town model.

The standard board is 16×16: 256 authoritative coordinates from `(0,0)` through `(15,15)`. Custom dimensions use the same projection functions.

## Projection convention

For a presentation coordinate `(x, y)` and a tile half-size of 48×24:

```text
screenX = originX + (x - y) × 48
screenY = originY + (x + y) × 24
```

The screen point is the diamond center. Its vertices are one half-height above and below and one half-width left and right. Pointer coordinates are transformed back through the SVG camera, inverted into candidate grid coordinates, and accepted only when they lie inside an actual diamond polygon.

Authoritative coordinates retain the top-left origin, x-right, y-down convention. Camera rotation first maps them into presentation coordinates; it never writes those transformed coordinates into `TownState`.

## Camera and orientation

Camera rotation supports 0°, 90°, 180°, and 270°. Rotate left, rotate right, and reset controls affect only interface state. Configured north rotates visually with the camera, while the origin and x+/y+ markers show how authoritative axes currently project.

Isometric and Technical Grid cameras retain independent transient pan and zoom values. The preferred view and camera rotation are stored under `blaine-townstar-console:interface:v1` and excluded from town JSON and history.

## Automatic fit

The SVG view box is derived from deterministic visual extents rather than a hard-coded board size. It contains the complete tile diamond at all four camera rotations and reserves space for raised buildings, trees, mountains, labels, selection glow, origin markers, and placement-preview callouts. Browser aspect-ratio fitting centers the board without changing 2:1 tile proportions. Pan and zoom are applied afterward for closer inspection, and **Center** restores the fitted view.

## Interaction

- Hover resolves the underlying diamond and shows contextual coordinates.
- Enter or Space activates a keyboard-focused tile.
- Building, movement, natural-feature, and terrain tools use the existing `editTile` path.
- Placement previews are translucent and include a textual check or cross in addition to color.
- Occupancy and bounds remain enforced by the domain validator.
- Middle- or right-button drag pans; wheel and controls zoom.

Technical Grid remains available for exact square-coordinate debugging and editing.

## Graphics boundary

Terrain, buildings, roads, vegetation, water, rocks, cliffs, and fields use original geometric SVG primitives. They are generic visual reconstruction symbols. No Townstar art is copied, extracted, traced, embedded, or downloaded, and no gameplay mechanics are encoded.
