import type { PlacedBuilding } from './buildings';
import type { Coordinate } from './coordinates';
import { tileIdFor } from './coordinates';
import type { Scenario } from './scenarios';
import type { TerrainType } from './terrain';

export const TOWN_SCHEMA_VERSION = 1 as const;
export const DEFAULT_TOWN_TIMESTAMP = '2000-01-01T00:00:00.000Z';

export interface TownTile {
  readonly id: string;
  readonly coordinate: Coordinate;
  readonly terrain: TerrainType;
}

export interface TownMap {
  readonly width: number;
  readonly height: number;
  readonly tiles: readonly TownTile[];
}

export interface TownState {
  readonly schemaVersion: typeof TOWN_SCHEMA_VERSION;
  readonly id: string;
  readonly name: string;
  readonly map: TownMap;
  readonly placedBuildings: readonly PlacedBuilding[];
  readonly currentScenarioId: string | null;
  readonly scenarios: readonly Scenario[];
  readonly revision: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateTownOptions {
  readonly id?: string;
  readonly name?: string;
  readonly width: number;
  readonly height: number;
  readonly terrain?: TerrainType;
  readonly timestamp?: string;
}

export const createTown = ({
  id = 'current-town',
  name = 'Current town',
  width,
  height,
  terrain = 'empty',
  timestamp = DEFAULT_TOWN_TIMESTAMP,
}: CreateTownOptions): TownState => {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1) {
    throw new Error('Town width and height must be positive integers.');
  }

  const tiles: TownTile[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const coordinate = { x, y };
      tiles.push({ id: tileIdFor(coordinate), coordinate, terrain });
    }
  }

  return {
    schemaVersion: TOWN_SCHEMA_VERSION,
    id,
    name,
    map: { width, height, tiles },
    placedBuildings: [],
    currentScenarioId: null,
    scenarios: [],
    revision: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
};

export const getTile = (
  town: TownState,
  coordinate: Coordinate,
): TownTile | undefined =>
  town.map.tiles.find(
    (tile) =>
      tile.coordinate.x === coordinate.x &&
      tile.coordinate.y === coordinate.y,
  );
