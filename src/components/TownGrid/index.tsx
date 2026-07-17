import {
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent,
} from 'react';
import type { TerrainType } from '../../domain/terrain';
import { useTownStore } from '../../state/townStore';

const TILE_SIZE = 48;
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

export function TownGrid() {
  const town = useTownStore((state) => state.town);
  const selectedTileId = useTownStore((state) => state.selectedTileId);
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

  return (
    <section className="map-panel" aria-label="Town map editor">
      <div className="map-header">
        <div>
          <span className="eyebrow">Authoritative current town</span>
          <h1>{town.name}</h1>
        </div>
        <div className="map-meta">
          <span>{town.map.width} × {town.map.height}</span>
          <span>Revision {town.revision}</span>
          <span>{Math.round(view.zoom * 100)}%</span>
        </div>
      </div>
      <div className="map-viewport">
        <svg
          aria-label={'Editable ' + town.map.width + ' by ' + town.map.height + ' town grid'}
          onContextMenu={(event) => event.preventDefault()}
          onPointerDown={startPan}
          onPointerMove={movePan}
          onPointerUp={stopPan}
          onPointerCancel={stopPan}
          onWheel={handleWheel}
          role="img"
          viewBox={
            '0 0 ' +
            town.map.width * TILE_SIZE +
            ' ' +
            town.map.height * TILE_SIZE
          }
        >
          <g
            transform={
              'translate(' +
              view.panX +
              ' ' +
              view.panY +
              ') scale(' +
              view.zoom +
              ')'
            }
          >
            {town.map.tiles.map((tile) => {
              const selected = tile.id === selectedTileId;
              const x = tile.coordinate.x * TILE_SIZE;
              const y = tile.coordinate.y * TILE_SIZE;
              return (
                <g
                  aria-label={
                    'Tile ' +
                    tile.coordinate.x +
                    ', ' +
                    tile.coordinate.y +
                    ': ' +
                    tile.terrain
                  }
                  className="town-tile"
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
                    <path
                      d={
                        'M ' +
                        (x + 9) +
                        ' ' +
                        (y + 9) +
                        ' L ' +
                        (x + TILE_SIZE - 9) +
                        ' ' +
                        (y + TILE_SIZE - 9) +
                        ' M ' +
                        (x + TILE_SIZE - 9) +
                        ' ' +
                        (y + 9) +
                        ' L ' +
                        (x + 9) +
                        ' ' +
                        (y + TILE_SIZE - 9)
                      }
                      stroke="#858593"
                      strokeWidth="3"
                    />
                  )}
                  <text
                    className="coordinate-label"
                    textAnchor="middle"
                    x={x + TILE_SIZE / 2}
                    y={y + TILE_SIZE / 2 + 4}
                  >
                    {tile.coordinate.x},{tile.coordinate.y}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        <div className="map-controls">
          <button
            aria-label="Zoom out"
            onClick={() => setView({ zoom: Math.max(0.45, view.zoom * 0.8) })}
            type="button"
          >
            −
          </button>
          <button onClick={resetView} type="button">Center</button>
          <button
            aria-label="Zoom in"
            onClick={() => setView({ zoom: Math.min(4, view.zoom * 1.2) })}
            type="button"
          >
            +
          </button>
        </div>
        <div className="map-hint">Wheel to zoom · middle/right drag to pan</div>
      </div>
    </section>
  );
}
