# Rendering architecture

## Shared authoritative state

`TownState` remains the only authoritative map. `IsometricTownView` and `TownGrid` subscribe to it and invoke the same store actions. Selection, placement, movement, removal, validation, undo/redo, local save, import, and export therefore have identical meaning in both views.

## Projection module

`src/rendering/isometricProjection.ts` is framework-independent. It provides:

- authoritative-grid to isometric-screen conversion;
- inverse screen conversion with polygon-aware candidate resolution;
- diamond vertices and screen bounds;
- map extents;
- padded visual extents and finite auto-fit scale calculation;
- 0°/90°/180°/270° presentation transforms and inverse transforms;
- stable back-to-front depth keys;
- camera-aware north angles.

Exact boundary ties choose the candidate with the shortest normalized center distance, then smaller presentation depth and stable x/y values.

The standard 16×16 map yields 256 projected diamonds. Visual extents add explicit top, bottom, and side allowance for the tallest generic objects, labels, selection effects, and placement previews. The same dimension-driven calculation runs after every camera rotation and for custom maps, so no board size or rotation depends on a separately tuned bounding box. Technical Grid uses the same 256 authoritative records and its SVG view box shows all 16 rows and columns while retaining square tiles.

## Interaction module

`src/rendering/isometricInteraction.ts` resolves pointer coordinates, keyboard activation, and placement-preview validity without React. React converts browser client coordinates through the SVG matrix and transient pan/zoom transform before invoking it.

## Visual catalogs

`src/rendering/isometricCatalog.ts` maps the existing stable building and natural-feature IDs to visual-only shape names, dimensions, visual height, colors, abbreviations, categories, and depth offsets. Terrain has matching top and side colors plus generic patterns.

These dimensions describe drawing, not gameplay footprints or collision mechanics. All authoritative footprints remain provisional 1×1.

## Depth layers

Rendering occurs in this order:

1. terrain diamonds, sorted back-to-front;
2. low annotations such as roads, ponds, shorelines, and empty-ground marks;
3. raised vegetation and cliff objects;
4. buildings;
5. object labels and coordinate guides;
6. selection, hover, and placement overlays.

Within an object layer, presentation depth `(rotatedX + rotatedY)` sorts first. Rotated coordinates, layer, and stable record ID provide deterministic tie-breakers.

## Original graphics and scope

Every isometric object is built from SVG polygons, paths, ellipses, circles, and rectangles authored for this project. There are no external asset packs or Townstar image assets. The rendering layer contains no costs, production, hydration, workers, pollution, shade, strategy, optimization, or recommendations.
