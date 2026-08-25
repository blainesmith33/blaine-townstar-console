import {
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from 'react';
import {
  getBuildingDefinition,
  type BuildingDefinition,
} from '../../domain/buildings';
import type { NaturalFeature } from '../../domain/naturalFeatures';
import { getNaturalFeatureDefinition } from '../../domain/naturalFeatures';
import type { TerrainType } from '../../domain/terrain';
import type { PlacedBuilding } from '../../domain/buildings';
import { useTownStore } from '../../state/townStore';
import { ReferenceImagePanel } from '../ReferenceImagePanel';

const TILE_SIZE = 48;
const LABEL_MARGIN = 30;
const terrainColors: Record<TerrainType, string> = {
  empty: '#27313d',
  grass: '#426c52',
  dirt: '#705744',
  water: '#286b8e',
  blocked: '#3b3b46',
};

interface DragState {
  readonly pointerId: number;
  readonly clientX: number;
  readonly clientY: number;
  readonly panX: number;
  readonly panY: number;
}

function BuildingMark({
  building,
  definition,
  x,
  y,
  selected,
  showLabel,
}: {
  building: PlacedBuilding;
  definition: BuildingDefinition;
  x: number;
  y: number;
  selected: boolean;
  showLabel: boolean;
}) {
  const color = definition.appearance.color;
  const shape = definition.appearance.shape;
  return (
    <g className="building-mark" data-building-id={building.id} pointerEvents="none">
      {shape === 'circle' && <circle cx={x + 24} cy={y + 24} fill={color} r="15" />}
      {shape === 'diamond' && <path d={`M${x + 24} ${y + 7} ${x + 41} ${y + 24} ${x + 24} ${y + 41} ${x + 7} ${y + 24}Z`} fill={color} />}
      {shape === 'house' && <path d={`M${x + 8} ${y + 23} ${x + 24} ${y + 8} ${x + 40} ${y + 23}V${y + 40}H${x + 8}Z`} fill={color} />}
      {shape === 'field' && (
        <g>
          <rect fill={color} height="34" rx="4" width="34" x={x + 7} y={y + 7} />
          <path d={`M${x + 15} ${y + 10}V${y + 38}M${x + 24} ${y + 10}V${y + 38}M${x + 33} ${y + 10}V${y + 38}`} opacity=".4" stroke="#fff" />
        </g>
      )}
      {shape === 'square' && <rect fill={color} height="34" rx="4" width="34" x={x + 7} y={y + 7} />}
      {selected && <rect className="selected-building-outline" height="38" rx="5" width="38" x={x + 5} y={y + 5} />}
      {showLabel && (
        <text className="building-label" textAnchor="middle" x={x + 24} y={y + 28}>
          {definition.appearance.shortLabel}
        </text>
      )}
    </g>
  );
}

function NaturalFeatureMark({
  feature,
  x,
  y,
  showLabel,
}: {
  feature: NaturalFeature;
  x: number;
  y: number;
  showLabel: boolean;
}) {
  const definition = getNaturalFeatureDefinition(feature.type);
  return (
    <g className="natural-feature-mark" data-feature-type={feature.type} pointerEvents="none">
      {feature.type === 'tree' && (
        <><rect fill="#6e4d36" height="15" width="5" x={x + 21.5} y={y + 23} /><circle cx={x + 24} cy={y + 19} fill={definition.color} r="12" /></>
      )}
      {feature.type === 'rock' && <path d={`M${x + 9} ${y + 35} ${x + 14} ${y + 14} ${x + 28} ${y + 8} ${x + 39} ${y + 24} ${x + 34} ${y + 38}Z`} fill={definition.color} />}
      {feature.type === 'pond' && <ellipse cx={x + 24} cy={y + 25} fill={definition.color} rx="18" ry="12" />}
      {feature.type === 'mountain-cliff' && <path d={`M${x + 5} ${y + 40} ${x + 22} ${y + 7} ${x + 30} ${y + 21} ${x + 35} ${y + 14} ${x + 43} ${y + 40}Z`} fill={definition.color} />}
      {feature.type === 'shoreline-map-edge' && <path d={`M${x + 3} ${y + 15}C${x + 12} ${y + 7} ${x + 16} ${y + 25} ${x + 26} ${y + 16}S${x + 38} ${y + 18} ${x + 45} ${y + 11}V${y + 44}H${x + 3}Z`} fill={definition.color} opacity=".72" />}
      {feature.type === 'empty-ground' && <circle cx={x + 24} cy={y + 24} fill="none" r="15" stroke={definition.color} strokeDasharray="3 4" strokeWidth="2" />}
      {feature.type === 'road' && <path d={`M${x + 4} ${y + 37} ${x + 44} ${y + 11}`} stroke={definition.color} strokeLinecap="round" strokeWidth="11" />}
      {showLabel && <text className="feature-label" textAnchor="end" x={x + 44} y={y + 43}>{definition.shortLabel}</text>}
    </g>
  );
}

const modeHint = {
  select: 'Click to inspect · middle/right drag to pan',
  'paint-terrain': 'Click tiles to paint neutral ground',
  'place-building': 'Click an unoccupied tile to place',
  'move-building': 'Click an unoccupied destination tile',
  'place-natural-feature': 'Click tiles to mark natural features',
} as const;

export function TownGrid() {
  const town = useTownStore((state) => state.town);
  const selectedTileId = useTownStore((state) => state.selectedTileId);
  const selectedBuildingId = useTownStore((state) => state.selectedBuildingId);
  const editorMode = useTownStore((state) => state.editorMode);
  const editTile = useTownStore((state) => state.editTile);
  const view = useTownStore((state) => state.view);
  const setView = useTownStore((state) => state.setView);
  const resetView = useTownStore((state) => state.resetView);
  const drag = useRef<DragState | null>(null);

  const handleWheel = (event: WheelEvent<SVGSVGElement>) => {
    const factor = event.deltaY < 0 ? 1.12 : 0.89;
    setView({ zoom: Math.min(4, Math.max(0.45, view.zoom * factor)) });
  };

  const activateTile = (
    event: ReactKeyboardEvent<SVGGElement>,
    coordinate: { readonly x: number; readonly y: number },
  ) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    editTile(coordinate);
  };

  const startPan = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (event.button !== 1 && event.button !== 2) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointerId: event.pointerId,
      clientX: event.clientX,
      clientY: event.clientY,
      panX: view.panX,
      panY: view.panY,
    };
  };

  const movePan = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!drag.current || drag.current.pointerId !== event.pointerId) return;
    setView({
      panX: drag.current.panX + (event.clientX - drag.current.clientX) / view.zoom,
      panY: drag.current.panY + (event.clientY - drag.current.clientY) / view.zoom,
    });
  };

  const stopPan = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  };

  const mapWidth = town.map.width * TILE_SIZE;
  const mapHeight = town.map.height * TILE_SIZE;

  return (
    <section className="map-panel technical-grid-panel" aria-label="Authoritative current town technical grid view">
      <div className="map-header">
        <div>
          <span className="eyebrow">Current Town Capture · technical grid · authoritative</span>
          <h1>{town.name}</h1>
        </div>
        <div className="map-meta">
          <span>{town.map.width}×{town.map.height}</span>
          <span>{town.map.tiles.length} tiles</span>
          <span>Revision {town.revision}</span>
          <span>{Math.round(view.zoom * 100)}%</span>
        </div>
      </div>
      <div className="map-viewport">
        <svg
          aria-label={'Editable ' + town.map.width + ' by ' + town.map.height + ' current-town grid'}
          data-tile-count={town.map.tiles.length}
          onContextMenu={(event) => event.preventDefault()}
          onPointerCancel={stopPan}
          onPointerDown={startPan}
          onPointerMove={movePan}
          onPointerUp={stopPan}
          onWheel={handleWheel}
          role="img"
          viewBox={`${-LABEL_MARGIN} ${-LABEL_MARGIN} ${mapWidth + LABEL_MARGIN} ${mapHeight + LABEL_MARGIN}`}
        >
          <g transform={`translate(${view.panX} ${view.panY}) scale(${view.zoom})`}>
            {town.displaySettings.showCoordinateOverlay && (
              <g className="axis-labels" pointerEvents="none">
                {Array.from({ length: town.map.width }, (_, x) => (
                  <text key={'column-' + x} textAnchor="middle" x={x * TILE_SIZE + TILE_SIZE / 2} y={-10}>{x}</text>
                ))}
                {Array.from({ length: town.map.height }, (_, y) => (
                  <text key={'row-' + y} textAnchor="middle" x={-13} y={y * TILE_SIZE + TILE_SIZE / 2 + 3}>{y}</text>
                ))}
              </g>
            )}
            <g className="origin-marker" pointerEvents="none">
              <circle cx="-13" cy="-13" r="5" />
              <path d="M-23 -13H-3M-13 -23V-3" />
              <text x="-27" y="-20">origin 0,0</text>
            </g>
            {town.map.tiles.map((tile) => {
              const building = town.placedBuildings.find(
                (candidate) =>
                  candidate.coordinate.x === tile.coordinate.x &&
                  candidate.coordinate.y === tile.coordinate.y,
              );
              const definition = building
                ? getBuildingDefinition(building.definitionId)
                : undefined;
              const feature = town.naturalFeatures.find(
                (candidate) =>
                  candidate.coordinate.x === tile.coordinate.x &&
                  candidate.coordinate.y === tile.coordinate.y,
              );
              const selected = tile.id === selectedTileId;
              const x = tile.coordinate.x * TILE_SIZE;
              const y = tile.coordinate.y * TILE_SIZE;
              const accessibleParts = [
                'Tile ' + tile.coordinate.x + ', ' + tile.coordinate.y,
                'ground ' + tile.terrain,
                feature ? getNaturalFeatureDefinition(feature.type).name : null,
                definition ? definition.name : null,
              ].filter(Boolean);
              return (
                <g
                  aria-label={accessibleParts.join('; ')}
                  className={'town-tile' + (selected ? ' selected' : '')}
                  data-coordinate={tile.coordinate.x + ',' + tile.coordinate.y}
                  key={tile.id}
                  onClick={() => editTile(tile.coordinate)}
                  onKeyDown={(event) => activateTile(event, tile.coordinate)}
                  role="button"
                  tabIndex={0}
                >
                  <rect
                    fill={terrainColors[tile.terrain]}
                    height={TILE_SIZE}
                    stroke={selected ? '#f7c35f' : '#101722'}
                    strokeWidth={selected ? 4 : 1}
                    vectorEffect="non-scaling-stroke"
                    width={TILE_SIZE}
                    x={x}
                    y={y}
                  />
                  {tile.terrain === 'blocked' && (
                    <path d={`M${x + 9} ${y + 9}L${x + 39} ${y + 39}M${x + 39} ${y + 9}L${x + 9} ${y + 39}`} stroke="#858593" strokeWidth="3" />
                  )}
                  {feature && (
                    <NaturalFeatureMark
                      feature={feature}
                      showLabel={town.displaySettings.showNaturalFeatureLabels}
                      x={x}
                      y={y}
                    />
                  )}
                  {building && definition && (
                    <BuildingMark
                      building={building}
                      definition={definition}
                      selected={building.id === selectedBuildingId}
                      showLabel={town.displaySettings.showBuildingLabels}
                      x={x}
                      y={y}
                    />
                  )}
                  {town.displaySettings.showCoordinateOverlay && (
                    <text className="coordinate-label" textAnchor="start" x={x + 3} y={y + 10}>
                      {tile.coordinate.x},{tile.coordinate.y}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        </svg>
        <div className="map-controls">
          <button aria-label="Zoom out" onClick={() => setView({ zoom: Math.max(0.45, view.zoom * 0.8) })} title="Zoom out" type="button">−</button>
          <button onClick={resetView} title="Center the grid and restore default zoom" type="button">Center</button>
          <button aria-label="Zoom in" onClick={() => setView({ zoom: Math.min(4, view.zoom * 1.2) })} title="Zoom in" type="button">+</button>
        </div>
        <div className={'map-north map-north-' + town.coordinateSettings.northDirection} title="Origin is top-left; x increases right; y increases down. Screenshot top is not assumed north.">
          <b>N</b><span>↑</span><small>{town.coordinateSettings.northDirection}</small>
        </div>
        <ReferenceImagePanel />
        <div className="map-hint">{modeHint[editorMode]}</div>
      </div>
    </section>
  );
}
