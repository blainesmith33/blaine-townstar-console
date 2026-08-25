import {
  INITIAL_EXPECTED_BUILDING_INVENTORY,
  type ExpectedBuildingInventoryItem,
  type PlacedBuilding,
} from './buildings';
import type { Coordinate } from './coordinates';
import { tileIdFor } from './coordinates';
import type { NaturalFeature } from './naturalFeatures';
import type { Scenario } from './scenarios';
import type { TerrainType } from './terrain';
import {
  STANDARD_TOWNSTAR_HEIGHT,
  STANDARD_TOWNSTAR_WIDTH,
} from './townDefaults';

export const TOWN_SCHEMA_VERSION = 2 as const;
export const DEFAULT_TOWN_TIMESTAMP = '2000-01-01T00:00:00.000Z';

export const NORTH_DIRECTIONS = [
  'unassigned',
  'top',
  'right',
  'bottom',
  'left',
] as const;
export type NorthDirection = (typeof NORTH_DIRECTIONS)[number];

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

export interface CurrentTownMetadata {
  readonly cash: number;
  readonly fuel: number | null;
  readonly wood: number | null;
  readonly wheat: number | null;
  readonly otherInventoryNotes: string;
}

export interface CoordinateSettings {
  readonly origin: 'top-left';
  readonly xAxis: 'left-to-right';
  readonly yAxis: 'top-to-bottom';
  readonly northDirection: NorthDirection;
}

export interface DisplaySettings {
  readonly showCoordinateOverlay: boolean;
  readonly showBuildingLabels: boolean;
  readonly showNaturalFeatureLabels: boolean;
}

export interface TownState {
  readonly schemaVersion: typeof TOWN_SCHEMA_VERSION;
  readonly id: string;
  readonly name: string;
  readonly captureMode: 'current-town';
  readonly map: TownMap;
  readonly placedBuildings: readonly PlacedBuilding[];
  readonly naturalFeatures: readonly NaturalFeature[];
  readonly metadata: CurrentTownMetadata;
  readonly coordinateSettings: CoordinateSettings;
  readonly displaySettings: DisplaySettings;
  readonly expectedBuildingInventory: readonly ExpectedBuildingInventoryItem[];
  readonly currentScenarioId: string | null;
  readonly scenarios: readonly Scenario[];
  readonly revision: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateTownOptions {
  readonly id?: string;
  readonly name?: string;
  readonly width?: number;
  readonly height?: number;
  readonly terrain?: TerrainType;
  readonly timestamp?: string;
}

export const createTown = ({
  id = 'current-town',
  name = 'Current town',
  width = STANDARD_TOWNSTAR_WIDTH,
  height = STANDARD_TOWNSTAR_HEIGHT,
  terrain = 'empty',
  timestamp = DEFAULT_TOWN_TIMESTAMP,
}: CreateTownOptions = {}): TownState => {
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
    captureMode: 'current-town',
    map: { width, height, tiles },
    placedBuildings: [],
    naturalFeatures: [],
    metadata: {
      cash: 27576,
      fuel: null,
      wood: null,
      wheat: null,
      otherInventoryNotes: '',
    },
    coordinateSettings: {
      origin: 'top-left',
      xAxis: 'left-to-right',
      yAxis: 'top-to-bottom',
      northDirection: 'unassigned',
    },
    displaySettings: {
      showCoordinateOverlay: true,
      showBuildingLabels: true,
      showNaturalFeatureLabels: true,
    },
    expectedBuildingInventory: INITIAL_EXPECTED_BUILDING_INVENTORY.map((item) => ({ ...item })),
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

export const getBuildingAt = (
  town: TownState,
  coordinate: Coordinate,
): PlacedBuilding | undefined =>
  town.placedBuildings.find(
    (building) =>
      building.coordinate.x === coordinate.x &&
      building.coordinate.y === coordinate.y,
  );

export const getNaturalFeatureAt = (
  town: TownState,
  coordinate: Coordinate,
): NaturalFeature | undefined =>
  town.naturalFeatures.find(
    (feature) =>
      feature.coordinate.x === coordinate.x &&
      feature.coordinate.y === coordinate.y,
  );
