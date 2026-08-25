import {
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from 'react';
import { getBuildingDefinition, type PlacedBuilding } from '../../domain/buildings';
import type { Coordinate } from '../../domain/coordinates';
import { getNaturalFeatureDefinition, type NaturalFeature } from '../../domain/naturalFeatures';
import type { TownTile } from '../../domain/townState';
import {
  getIsometricBuildingVisual,
  getIsometricFeatureVisual,
  ISOMETRIC_TERRAIN_CATALOG,
  type IsometricBuildingVisual,
} from '../../rendering/isometricCatalog';
import {
  activateIsometricTileFromKeyboard,
  getIsometricPlacementPreview,
  resolveIsometricPointerCoordinate,
} from '../../rendering/isometricInteraction';
import {
  compareIsometricDepth,
  DEFAULT_ISOMETRIC_PROJECTION,
  gridToIsometric,
  mapIsometricVisualExtents,
  polygonPointsAttribute,
  rotateLeft,
  rotateRight,
  tilePolygonForCoordinate,
  visualNorthAngle,
  type IsometricDepthEntry,
  type ScreenPoint,
} from '../../rendering/isometricProjection';
import { useInterfaceStore } from '../../state/interfaceStore';
import { useTownStore } from '../../state/townStore';
import { ReferenceImagePanel } from '../ReferenceImagePanel';

const TILE_EDGE_HEIGHT = 6;

interface DragState {
  readonly pointerId: number;
  readonly clientX: number;
  readonly clientY: number;
  readonly panX: number;
  readonly panY: number;
}

const point = (x: number, y: number): string => `${x},${y}`;

function TerrainDiamond({ tile, center, selected }: {
  readonly tile: TownTile;
  readonly center: ScreenPoint;
  readonly selected: boolean;
}) {
  const visual = ISOMETRIC_TERRAIN_CATALOG[tile.terrain];
  const points = tilePolygonForCoordinate(
    { x: 0, y: 0 }, 1, 1,
    { ...DEFAULT_ISOMETRIC_PROJECTION, originX: center.x, originY: center.y },
  );
  const [top, right, bottom, left] = points;
  return (
    <g className="iso-terrain" data-terrain={tile.terrain}>
      <polygon fill={visual.leftColor} points={[left, bottom, { x: bottom.x, y: bottom.y + TILE_EDGE_HEIGHT }, { x: left.x, y: left.y + TILE_EDGE_HEIGHT }].map((item) => point(item.x, item.y)).join(' ')} />
      <polygon fill={visual.rightColor} points={[right, bottom, { x: bottom.x, y: bottom.y + TILE_EDGE_HEIGHT }, { x: right.x, y: right.y + TILE_EDGE_HEIGHT }].map((item) => point(item.x, item.y)).join(' ')} />
      <polygon
        className="iso-tile-diamond"
        fill={visual.patternId ? `url(#${visual.patternId})` : visual.topColor}
        points={polygonPointsAttribute(points)}
        stroke={selected ? '#ffe39b' : '#263b35'}
        strokeWidth={selected ? 3 : 1}
        vectorEffect="non-scaling-stroke"
      />
    </g>
  );
}

function IsoBlock({ visual }: { readonly visual: IsometricBuildingVisual }) {
  const halfWidth = visual.width / 2;
  const halfDepth = visual.depth / 2;
  const height = visual.visualHeight;
  return (
    <g>
      <polygon fill={visual.wallColor} points={`${-halfWidth},${-height} 0,${-height + halfDepth} 0,${halfDepth} ${-halfWidth},0`} />
      <polygon fill={visual.accentColor} opacity=".72" points={`${halfWidth},${-height} 0,${-height + halfDepth} 0,${halfDepth} ${halfWidth},0`} />
      <polygon fill={visual.roofColor} points={`0,${-height - halfDepth} ${halfWidth},${-height} 0,${-height + halfDepth} ${-halfWidth},${-height}`} />
      <path d={`M${-halfWidth + 8} ${-height + 4}V-4M${halfWidth - 8} ${-height + 4}V-4`} opacity=".35" stroke="#081018" strokeWidth="3" />
    </g>
  );
}

export function IsometricBuildingGraphic({
  building,
  preview = false,
}: {
  readonly building: Pick<PlacedBuilding, 'definitionId' | 'id'>;
  readonly preview?: boolean;
}) {
  const visual = getIsometricBuildingVisual(building.definitionId);
  if (visual.shape === 'field') {
    return (
      <g className="iso-building-graphic" data-building-id={building.id} opacity={preview ? .58 : 1}>
        <polygon fill="#7c6931" points="0,-18 36,0 0,18 -36,0" />
        {[-22, -11, 0, 11, 22].map((offset) => (
          <path d={`M${offset - 8} ${offset / 2 - 3}L${offset + 8} ${offset / 2 + 5}`} key={offset} stroke={visual.accentColor} strokeLinecap="round" strokeWidth="4" />
        ))}
      </g>
    );
  }

  if (visual.shape === 'tank' || visual.shape === 'silo') {
    const width = visual.width;
    const height = visual.visualHeight;
    return (
      <g className="iso-building-graphic" data-building-id={building.id} opacity={preview ? .58 : 1}>
        <ellipse cx="0" cy="0" fill={visual.wallColor} rx={width / 2} ry={width / 5} />
        <rect fill={visual.wallColor} height={height} width={width} x={-width / 2} y={-height} />
        <path d={`M${width / 2} ${-height}V0H0V${-height}`} fill={visual.accentColor} opacity=".32" />
        <ellipse cx="0" cy={-height} fill={visual.roofColor} rx={width / 2} ry={width / 5} />
        {visual.shape === 'silo' && <path d={`M${-width / 2} ${-height}L0 ${-height - 15}L${width / 2} ${-height}`} fill={visual.roofColor} />}
        <path d={`M${width / 2 - 6} ${-height + 8}V-5`} stroke={visual.accentColor} strokeWidth="2" />
      </g>
    );
  }

  if (visual.shape === 'house' || visual.shape === 'farm-house') {
    const halfWidth = visual.width / 2;
    const height = visual.visualHeight - 12;
    return (
      <g className="iso-building-graphic" data-building-id={building.id} opacity={preview ? .58 : 1}>
        <polygon fill={visual.wallColor} points={`${-halfWidth},${-height} 0,${-height + 14} 0,14 ${-halfWidth},0`} />
        <polygon fill={visual.accentColor} opacity=".75" points={`${halfWidth},${-height} 0,${-height + 14} 0,14 ${halfWidth},0`} />
        <polygon fill={visual.roofColor} points={`0,${-height - 24} ${halfWidth + 5},${-height - 1} 0,${-height + 18} ${-halfWidth - 5},${-height - 1}`} />
        <rect fill="#1b2b37" height="17" width="10" x="6" y="-9" />
        <rect fill="#b9e3ee" height="8" width="9" x={-halfWidth + 8} y={-height + 10} />
      </g>
    );
  }

  return (
    <g className="iso-building-graphic" data-building-id={building.id} opacity={preview ? .58 : 1}>
      <IsoBlock visual={visual} />
      {visual.shape === 'depot' && <path d="M-27 -8 0 6 27 -8" fill="none" stroke={visual.accentColor} strokeWidth="5" />}
      {visual.shape === 'warehouse' && <path d="M5 -25 25 -35V-12L5 -2Z" fill="#1d3440" />}
      {visual.shape === 'shed' && <path d="M-22 -3 0 8 22 -3" stroke="#4e3425" strokeWidth="4" />}
    </g>
  );
}

export function IsometricFeatureGraphic({ feature, preview = false }: {
  readonly feature: Pick<NaturalFeature, 'type' | 'id'>;
  readonly preview?: boolean;
}) {
  const visual = getIsometricFeatureVisual(feature.type);
  const opacity = preview ? .58 : 1;
  if (feature.type === 'road') return <g className="iso-feature-graphic" data-feature-type={feature.type} opacity={opacity}><polygon fill={visual.primaryColor} points="-39,-2 -27,-10 39,2 27,10" /><path d="M-27 -6 27 6" stroke={visual.secondaryColor} strokeDasharray="5 5" /></g>;
  if (feature.type === 'pond') return <g className="iso-feature-graphic" data-feature-type={feature.type} opacity={opacity}><ellipse fill={visual.primaryColor} rx="31" ry="13" /><path d="M-22 -2Q0 -10 22 -2" fill="none" stroke={visual.secondaryColor} /></g>;
  if (feature.type === 'shoreline-map-edge') return <g className="iso-feature-graphic" data-feature-type={feature.type} opacity={opacity}><polygon fill={visual.secondaryColor} points="-38,-2 0,-18 38,0 0,18" /><path d="M-35 -1Q-15 -12 0 -3T35 -1" fill="none" stroke={visual.primaryColor} strokeWidth="9" /></g>;
  if (feature.type === 'empty-ground') return <g className="iso-feature-graphic" data-feature-type={feature.type} opacity={opacity}><polygon fill="none" points="0,-17 34,0 0,17 -34,0" stroke={visual.primaryColor} strokeDasharray="5 4" strokeWidth="2" /></g>;
  if (feature.type === 'tree') return <g className="iso-feature-graphic" data-feature-type={feature.type} opacity={opacity}><polygon fill={visual.secondaryColor} points="-5,-5 5,-2 5,-37 -5,-40" /><circle cy="-48" fill={visual.primaryColor} r="19" /><circle cx="-13" cy="-42" fill="#4c9463" r="12" /><circle cx="13" cy="-41" fill="#35734c" r="13" /></g>;
  if (feature.type === 'rock') return <g className="iso-feature-graphic" data-feature-type={feature.type} opacity={opacity}><path d="M-29 1-20-22-3-30 13-20 26-4 11 9-12 11Z" fill={visual.primaryColor} /><path d="m-20-22 17-8 5 20-14 21Z" fill={visual.secondaryColor} opacity=".6" /></g>;
  return <g className="iso-feature-graphic" data-feature-type={feature.type} opacity={opacity}><path d="M-37 7-20-33-7-18 7-58 20-24 37 8Z" fill={visual.primaryColor} /><path d="m7-58 13 34-13-6-14 12Z" fill={visual.secondaryColor} /><path d="M-37 7 0 18 37 8" fill="none" stroke="#4e4b48" strokeWidth="7" /></g>;
}

const screenPointFromEvent = (
  svg: SVGSVGElement,
  clientX: number,
  clientY: number,
  panX: number,
  panY: number,
  zoom: number,
): ScreenPoint | null => {
  const matrix = svg.getScreenCTM();
  if (!matrix) return null;
  const svgPoint = svg.createSVGPoint();
  svgPoint.x = clientX;
  svgPoint.y = clientY;
  const projected = svgPoint.matrixTransform(matrix.inverse());
  return { x: (projected.x - panX) / zoom, y: (projected.y - panY) / zoom };
};

export function IsometricTownView() {
  const town = useTownStore((state) => state.town);
  const selectedTileId = useTownStore((state) => state.selectedTileId);
  const selectedBuildingId = useTownStore((state) => state.selectedBuildingId);
  const editorMode = useTownStore((state) => state.editorMode);
  const selectedBuildingDefinitionId = useTownStore((state) => state.selectedBuildingDefinitionId);
  const selectedNaturalFeatureType = useTownStore((state) => state.selectedNaturalFeatureType);
  const movingBuildingId = useTownStore((state) => state.movingBuildingId);
  const editTile = useTownStore((state) => state.editTile);
  const rotation = useInterfaceStore((state) => state.cameraRotation);
  const setRotation = useInterfaceStore((state) => state.setCameraRotation);
  const view = useInterfaceStore((state) => state.isometricView);
  const setView = useInterfaceStore((state) => state.setIsometricView);
  const resetView = useInterfaceStore((state) => state.resetIsometricView);
  const expandedCoordinates = useInterfaceStore((state) => state.isometricExpandedCoordinates);
  const toggleExpandedCoordinates = useInterfaceStore((state) => state.toggleIsometricExpandedCoordinates);
  const [hoveredCoordinate, setHoveredCoordinate] = useState<Coordinate | null>(null);
  const drag = useRef<DragState | null>(null);

  const sortedTiles = useMemo(
    () => [...town.map.tiles].sort((left, right) => compareIsometricDepth(
      { coordinate: left.coordinate, layer: 0, id: left.id },
      { coordinate: right.coordinate, layer: 0, id: right.id },
      town.map.width, town.map.height, rotation,
    )),
    [rotation, town.map.height, town.map.tiles, town.map.width],
  );
  const lowFeatures = useMemo(
    () => town.naturalFeatures.filter((feature) => getIsometricFeatureVisual(feature.type).lowProfile).sort((left, right) => compareIsometricDepth(
      { coordinate: left.coordinate, layer: 1, id: left.id },
      { coordinate: right.coordinate, layer: 1, id: right.id },
      town.map.width, town.map.height, rotation,
    )),
    [rotation, town.map.height, town.map.width, town.naturalFeatures],
  );
  const raisedObjects = useMemo(() => {
    const entries: Array<IsometricDepthEntry & { readonly kind: 'building' | 'feature'; readonly value: PlacedBuilding | NaturalFeature }> = [
      ...town.placedBuildings.map((building) => ({ coordinate: building.coordinate, layer: 3, id: building.id, kind: 'building' as const, value: building })),
      ...town.naturalFeatures.filter((feature) => !getIsometricFeatureVisual(feature.type).lowProfile).map((feature) => ({ coordinate: feature.coordinate, layer: 2, id: feature.id, kind: 'feature' as const, value: feature })),
    ];
    return entries.sort((left, right) => compareIsometricDepth(left, right, town.map.width, town.map.height, rotation));
  }, [rotation, town.map.height, town.map.width, town.naturalFeatures, town.placedBuildings]);

  const extents = useMemo(
    () => mapIsometricVisualExtents(town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation),
    [rotation, town.map.height, town.map.width],
  );
  const viewBox = `${extents.minX} ${extents.minY} ${extents.width} ${extents.height}`;
  const selectedTile = town.map.tiles.find((tile) => tile.id === selectedTileId);
  const preview = hoveredCoordinate
    ? getIsometricPlacementPreview(town, hoveredCoordinate, {
        editorMode,
        selectedBuildingDefinitionId,
        selectedNaturalFeatureType,
        movingBuildingId,
      })
    : null;

  const resolvePointer = (svg: SVGSVGElement, clientX: number, clientY: number) => {
    const pointInMap = screenPointFromEvent(svg, clientX, clientY, view.panX, view.panY, view.zoom);
    return pointInMap
      ? resolveIsometricPointerCoordinate(pointInMap, town, rotation)
      : null;
  };

  const handlePointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (drag.current?.pointerId === event.pointerId) {
      setView({
        panX: drag.current.panX + (event.clientX - drag.current.clientX) / view.zoom,
        panY: drag.current.panY + (event.clientY - drag.current.clientY) / view.zoom,
      });
      return;
    }
    setHoveredCoordinate(resolvePointer(event.currentTarget, event.clientX, event.clientY));
  };

  const startPan = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.button !== 1 && event.button !== 2) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, clientX: event.clientX, clientY: event.clientY, panX: view.panX, panY: view.panY };
  };

  const stopPan = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  };

  const handleClick = (event: ReactMouseEvent<SVGSVGElement>) => {
    if (event.button !== 0) return;
    const coordinate = resolvePointer(event.currentTarget, event.clientX, event.clientY);
    if (coordinate) editTile(coordinate);
  };

  const handleKeyboard = (event: ReactKeyboardEvent<SVGGElement>, coordinate: Coordinate) => {
    if (activateIsometricTileFromKeyboard(event.key, coordinate, editTile)) event.preventDefault();
  };

  const northAngle = visualNorthAngle(town.coordinateSettings.northDirection, rotation);
  const origin = gridToIsometric({ x: 0, y: 0 }, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
  const xAxis = town.map.width > 1 ? gridToIsometric({ x: 1, y: 0 }, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation) : origin;
  const yAxis = town.map.height > 1 ? gridToIsometric({ x: 0, y: 1 }, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation) : origin;

  return (
    <section className="map-panel isometric-map-panel" aria-label="Authoritative current town isometric view">
      <div className="map-header">
        <div><span className="eyebrow">Current Town Capture · isometric · authoritative</span><h1>{town.name}</h1></div>
        <div className="map-meta"><span>{town.map.width}×{town.map.height}</span><span>{town.map.tiles.length} tiles</span><span>Rotation {rotation}°</span><span>{Math.round(view.zoom * 100)}%</span></div>
      </div>
      <div className="map-viewport isometric-viewport">
        <svg
          aria-label={`Editable isometric ${town.map.width} by ${town.map.height} current-town map`}
          className="isometric-town-svg"
          data-camera-rotation={rotation}
          data-tile-count={town.map.tiles.length}
          onClick={handleClick}
          onContextMenu={(event) => event.preventDefault()}
          onPointerCancel={stopPan}
          onPointerDown={startPan}
          onPointerLeave={() => setHoveredCoordinate(null)}
          onPointerMove={handlePointerMove}
          onPointerUp={stopPan}
          onWheel={(event: WheelEvent<SVGSVGElement>) => setView({ zoom: Math.min(3, Math.max(.45, view.zoom * (event.deltaY < 0 ? 1.12 : .89))) })}
          role="img"
          viewBox={viewBox}
        >
          <defs>
            <pattern height="16" id="iso-grass-pattern" patternUnits="userSpaceOnUse" width="16"><rect fill="#5f8f61" height="16" width="16" /><path d="m2 13 2-4m5 5 2-3m3-7 1-2" opacity=".25" stroke="#c0dda8" /></pattern>
            <pattern height="18" id="iso-dirt-pattern" patternUnits="userSpaceOnUse" width="18"><rect fill="#8b674c" height="18" width="18" /><circle cx="5" cy="6" fill="#5f4433" opacity=".25" r="1.4" /><circle cx="14" cy="13" fill="#c09870" opacity=".22" r="1.2" /></pattern>
            <pattern height="16" id="iso-water-pattern" patternUnits="userSpaceOnUse" width="24"><rect fill="#3b88a9" height="16" width="24" /><path d="M1 5q5-4 10 0t10 0M5 13q5-4 10 0" fill="none" opacity=".35" stroke="#a5e4ef" /></pattern>
            <pattern height="14" id="iso-empty-pattern" patternUnits="userSpaceOnUse" width="14"><rect fill="#52606a" height="14" width="14" /><path d="M2 3h2m5 7h3" opacity=".25" stroke="#b6c1c9" /></pattern>
            <pattern height="12" id="iso-blocked-pattern" patternUnits="userSpaceOnUse" width="12"><rect fill="#565763" height="12" width="12" /><path d="m-3 3 6-6m0 12 6-6m0 12 6-6" opacity=".28" stroke="#d2a7aa" strokeWidth="3" /></pattern>
            <filter id="iso-shadow" x="-30%" y="-40%" width="170%" height="190%"><feDropShadow dx="0" dy="5" floodColor="#02070b" floodOpacity=".65" stdDeviation="4" /></filter>
          </defs>
          <g transform={`translate(${view.panX} ${view.panY}) scale(${view.zoom})`}>
            <g className="iso-terrain-layer">
              {sortedTiles.map((tile) => {
                const center = gridToIsometric(tile.coordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                return (
                  <g
                    aria-label={`Tile ${tile.coordinate.x}, ${tile.coordinate.y}; ${ISOMETRIC_TERRAIN_CATALOG[tile.terrain].label}${town.placedBuildings.some((building) => building.coordinate.x === tile.coordinate.x && building.coordinate.y === tile.coordinate.y) ? '; building present' : ''}`}
                    className="iso-tile-focus-target"
                    data-coordinate={`${tile.coordinate.x},${tile.coordinate.y}`}
                    key={tile.id}
                    onFocus={() => setHoveredCoordinate(tile.coordinate)}
                    onKeyDown={(event) => handleKeyboard(event, tile.coordinate)}
                    role="button"
                    tabIndex={0}
                  >
                    <TerrainDiamond center={center} selected={tile.id === selectedTileId} tile={tile} />
                  </g>
                );
              })}
            </g>
            <g className="iso-low-feature-layer" pointerEvents="none">
              {lowFeatures.map((feature) => {
                const center = gridToIsometric(feature.coordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                return <g key={feature.id} transform={`translate(${center.x} ${center.y})`}><IsometricFeatureGraphic feature={feature} /></g>;
              })}
            </g>
            <g className="iso-raised-object-layer" filter="url(#iso-shadow)" pointerEvents="none">
              {raisedObjects.map((entry) => {
                const center = gridToIsometric(entry.coordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                if (entry.kind === 'building') {
                  const building = entry.value as PlacedBuilding;
                  return <g className={building.id === selectedBuildingId ? 'iso-object-selected' : ''} key={building.id} transform={`translate(${center.x} ${center.y + 8})`}><IsometricBuildingGraphic building={building} /></g>;
                }
                const feature = entry.value as NaturalFeature;
                return <g key={feature.id} transform={`translate(${center.x} ${center.y + 5})`}><IsometricFeatureGraphic feature={feature} /></g>;
              })}
            </g>
            <g className="iso-label-layer" pointerEvents="none">
              {town.displaySettings.showBuildingLabels && town.placedBuildings.map((building) => {
                const center = gridToIsometric(building.coordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                const visual = getIsometricBuildingVisual(building.definitionId);
                return <g key={`label-${building.id}`}><rect className="iso-object-label-bg" height="14" rx="5" width="25" x={center.x - 12.5} y={center.y - visual.visualHeight - 17} /><text className="iso-object-label" textAnchor="middle" x={center.x} y={center.y - visual.visualHeight - 7}>{visual.label}</text></g>;
              })}
              {town.displaySettings.showNaturalFeatureLabels && town.naturalFeatures.filter((feature) => !getIsometricFeatureVisual(feature.type).lowProfile).map((feature) => {
                const center = gridToIsometric(feature.coordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                const visual = getIsometricFeatureVisual(feature.type);
                return <text className="iso-feature-object-label" key={`label-${feature.id}`} textAnchor="middle" x={center.x} y={center.y - visual.visualHeight - 5}>{visual.label}</text>;
              })}
            </g>
            {town.displaySettings.showCoordinateOverlay && (
              <g className="iso-coordinate-layer" pointerEvents="none">
                {expandedCoordinates && sortedTiles.map((tile) => {
                  const center = gridToIsometric(tile.coordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                  return <text key={`coordinate-${tile.id}`} textAnchor="middle" x={center.x} y={center.y + 5}>{tile.coordinate.x},{tile.coordinate.y}</text>;
                })}
                <circle cx={origin.x} cy={origin.y} r="6" />
                <text className="iso-origin-label" x={origin.x + 9} y={origin.y - 9}>origin 0,0</text>
                <path d={`M${origin.x} ${origin.y}L${xAxis.x} ${xAxis.y}`} />
                <path d={`M${origin.x} ${origin.y}L${yAxis.x} ${yAxis.y}`} />
                <text x={(origin.x + xAxis.x) / 2 + 5} y={(origin.y + xAxis.y) / 2 - 4}>x+</text>
                <text x={(origin.x + yAxis.x) / 2 - 12} y={(origin.y + yAxis.y) / 2 - 3}>y+</text>
              </g>
            )}
            {(hoveredCoordinate || selectedTile) && town.displaySettings.showCoordinateOverlay && (() => {
              const coordinate = hoveredCoordinate ?? selectedTile?.coordinate;
              if (!coordinate) return null;
              const center = gridToIsometric(coordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
              return <g className="iso-context-coordinate" pointerEvents="none"><rect height="18" rx="6" width="43" x={center.x - 21.5} y={center.y + 20} /><text textAnchor="middle" x={center.x} y={center.y + 33}>x{coordinate.x} · y{coordinate.y}</text></g>;
            })()}
            {hoveredCoordinate && preview && (
              <g className={`iso-placement-preview ${preview.valid ? 'valid' : 'invalid'}`} pointerEvents="none">
                <polygon points={polygonPointsAttribute(tilePolygonForCoordinate(hoveredCoordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation))} />
                {preview.active && preview.kind === 'building' && selectedBuildingDefinitionId && (() => {
                  const center = gridToIsometric(hoveredCoordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                  return <g transform={`translate(${center.x} ${center.y + 8})`}><IsometricBuildingGraphic building={{ id: 'preview-building', definitionId: selectedBuildingDefinitionId }} preview /></g>;
                })()}
                {preview.active && preview.kind === 'natural-feature' && selectedNaturalFeatureType && (() => {
                  const center = gridToIsometric(hoveredCoordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                  return <g transform={`translate(${center.x} ${center.y + 5})`}><IsometricFeatureGraphic feature={{ id: 'preview-feature', type: selectedNaturalFeatureType }} preview /></g>;
                })()}
                {preview.active && (() => {
                  const center = gridToIsometric(hoveredCoordinate, town.map.width, town.map.height, DEFAULT_ISOMETRIC_PROJECTION, rotation);
                  const text = `${preview.valid ? '✓' : '×'} ${preview.reason ?? preview.label}`;
                  const width = Math.max(68, text.length * 5.3);
                  return <g className="iso-preview-label"><rect height="20" rx="6" width={width} x={center.x - width / 2} y={center.y + 27} /><text textAnchor="middle" x={center.x} y={center.y + 41}>{text}</text></g>;
                })()}
              </g>
            )}
          </g>
        </svg>
        <div className="map-controls iso-map-controls">
          <button aria-label="Zoom isometric view out" onClick={() => setView({ zoom: Math.max(.45, view.zoom * .8) })} type="button">−</button>
          <button onClick={resetView} title="Center and reset isometric zoom" type="button">Center</button>
          <button aria-label="Zoom isometric view in" onClick={() => setView({ zoom: Math.min(3, view.zoom * 1.2) })} type="button">+</button>
          <span className="control-divider" />
          <button aria-label="Rotate isometric camera left" onClick={() => setRotation(rotateLeft(rotation))} title="Rotate camera left 90 degrees" type="button">↶</button>
          <button onClick={() => setRotation(0)} title="Reset camera rotation" type="button">0°</button>
          <button aria-label="Rotate isometric camera right" onClick={() => setRotation(rotateRight(rotation))} title="Rotate camera right 90 degrees" type="button">↷</button>
          <button aria-pressed={expandedCoordinates} onClick={toggleExpandedCoordinates} title="Toggle coordinates on every isometric tile" type="button">All coords</button>
        </div>
        <div className="iso-orientation" title="Configured north rotated with the visual camera; authoritative coordinates do not change.">
          <span className="iso-north-arrow" style={{ transform: `rotate(${northAngle ?? 0}deg)`, visibility: northAngle === null ? 'hidden' : 'visible' }}>↑</span>
          <b>N</b><small>{northAngle === null ? 'unassigned' : `${town.coordinateSettings.northDirection} · camera ${rotation}°`}</small>
        </div>
        <ReferenceImagePanel />
        <div className="map-hint">Diamond hit testing · middle/right drag to pan · wheel to zoom</div>
      </div>
    </section>
  );
}
