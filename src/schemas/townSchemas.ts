import { z } from 'zod';
import {
  BUILDING_DEFINITION_IDS,
  INITIAL_EXPECTED_BUILDING_INVENTORY,
} from '../domain/buildings';
import { coordinateKey, tileIdFor } from '../domain/coordinates';
import {
  NATURAL_FEATURE_TYPES,
  naturalFeatureIdFor,
} from '../domain/naturalFeatures';
import { SCENARIO_STATUSES } from '../domain/scenarios';
import { TERRAIN_TYPES } from '../domain/terrain';
import {
  NORTH_DIRECTIONS,
  TOWN_SCHEMA_VERSION,
  type TownState,
} from '../domain/townState';

export const CoordinateSchema = z.object({
  x: z.number().int().nonnegative(),
  y: z.number().int().nonnegative(),
});

export const TerrainTypeSchema = z.enum(TERRAIN_TYPES);

export const TownTileSchema = z.object({
  id: z.string().regex(/^tile-\d+-\d+$/, 'Tile ID must use tile-x-y format.'),
  coordinate: CoordinateSchema,
  terrain: TerrainTypeSchema,
});

export const TownMapSchema = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  tiles: z.array(TownTileSchema),
});

const identifierSchema = z
  .string()
  .min(1)
  .regex(
    /^[A-Za-z0-9][A-Za-z0-9._:-]*$/,
    'Identifier contains unsupported characters.',
  );

export const BuildingDefinitionIdSchema = z.enum(BUILDING_DEFINITION_IDS);

export const PlacedBuildingSchema = z.object({
  id: identifierSchema,
  definitionId: BuildingDefinitionIdSchema,
  coordinate: CoordinateSchema,
});

export const NaturalFeatureSchema = z.object({
  id: identifierSchema,
  type: z.enum(NATURAL_FEATURE_TYPES),
  coordinate: CoordinateSchema,
});

export const CurrentTownMetadataSchema = z.object({
  cash: z.number().finite().nonnegative(),
  fuel: z.number().int().nonnegative().nullable(),
  wood: z.number().int().nonnegative().nullable(),
  wheat: z.number().int().nonnegative().nullable(),
  otherInventoryNotes: z.string(),
});

export const CoordinateSettingsSchema = z.object({
  origin: z.literal('top-left'),
  xAxis: z.literal('left-to-right'),
  yAxis: z.literal('top-to-bottom'),
  northDirection: z.enum(NORTH_DIRECTIONS),
});

export const DisplaySettingsSchema = z.object({
  showCoordinateOverlay: z.boolean(),
  showBuildingLabels: z.boolean(),
  showNaturalFeatureLabels: z.boolean(),
});

export const ExpectedBuildingInventoryItemSchema = z.object({
  definitionId: BuildingDefinitionIdSchema,
  expectedQuantity: z.number().int().nonnegative(),
});

const SetTerrainActionSchema = z.object({
  id: identifierSchema,
  type: z.literal('set-terrain'),
  coordinate: CoordinateSchema,
  terrain: TerrainTypeSchema,
});

const PlaceBuildingActionSchema = z.object({
  id: identifierSchema,
  type: z.literal('place-building'),
  buildingId: identifierSchema,
  definitionId: BuildingDefinitionIdSchema,
  coordinate: CoordinateSchema,
});

const RemoveBuildingActionSchema = z.object({
  id: identifierSchema,
  type: z.literal('remove-building'),
  buildingId: identifierSchema,
});

const MoveBuildingActionSchema = z.object({
  id: identifierSchema,
  type: z.literal('move-building'),
  buildingId: identifierSchema,
  to: CoordinateSchema,
});

const SetNaturalFeatureActionSchema = z.object({
  id: identifierSchema,
  type: z.literal('set-natural-feature'),
  featureId: identifierSchema,
  featureType: z.enum(NATURAL_FEATURE_TYPES),
  coordinate: CoordinateSchema,
});

const RemoveNaturalFeatureActionSchema = z.object({
  id: identifierSchema,
  type: z.literal('remove-natural-feature'),
  featureId: identifierSchema,
});

export const ScenarioActionSchema = z.discriminatedUnion('type', [
  SetTerrainActionSchema,
  PlaceBuildingActionSchema,
  RemoveBuildingActionSchema,
  MoveBuildingActionSchema,
  SetNaturalFeatureActionSchema,
  RemoveNaturalFeatureActionSchema,
]);

export const ScenarioSchema = z.object({
  id: identifierSchema,
  name: z.string().min(1),
  status: z.enum(SCENARIO_STATUSES),
  baseTownRevision: z.number().int().nonnegative(),
  actions: z.array(ScenarioActionSchema),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
});

const baseTownStateSchema = z
  .object({
    schemaVersion: z.literal(TOWN_SCHEMA_VERSION, {
      error: 'Unsupported town schema version. Expected version 2.',
    }),
    id: identifierSchema,
    name: z.string().min(1),
    captureMode: z.literal('current-town'),
    map: TownMapSchema,
    placedBuildings: z.array(PlacedBuildingSchema),
    naturalFeatures: z.array(NaturalFeatureSchema),
    metadata: CurrentTownMetadataSchema,
    coordinateSettings: CoordinateSettingsSchema,
    displaySettings: DisplaySettingsSchema,
    expectedBuildingInventory: z.array(ExpectedBuildingInventoryItemSchema),
    currentScenarioId: identifierSchema.nullable(),
    scenarios: z.array(ScenarioSchema),
    revision: z.number().int().nonnegative(),
    createdAt: z.string().datetime({ offset: true }),
    updatedAt: z.string().datetime({ offset: true }),
  })
  .strict();

export const TownStateSchema = baseTownStateSchema.superRefine((town, context) => {
  const tileIds = new Set<string>();
  const coordinates = new Set<string>();

  for (const [index, tile] of town.map.tiles.entries()) {
    if (tile.coordinate.x >= town.map.width || tile.coordinate.y >= town.map.height) {
      context.addIssue({
        code: 'custom',
        path: ['map', 'tiles', index, 'coordinate'],
        message: 'Tile coordinate is outside the declared map bounds.',
      });
    }

    const expectedId = tileIdFor(tile.coordinate);
    if (tile.id !== expectedId) {
      context.addIssue({
        code: 'custom',
        path: ['map', 'tiles', index, 'id'],
        message: 'Tile ID does not match its coordinate; expected ' + expectedId + '.',
      });
    }

    if (tileIds.has(tile.id)) {
      context.addIssue({
        code: 'custom',
        path: ['map', 'tiles', index, 'id'],
        message: 'Duplicate tile ID: ' + tile.id + '.',
      });
    }
    tileIds.add(tile.id);

    const key = coordinateKey(tile.coordinate);
    if (coordinates.has(key)) {
      context.addIssue({
        code: 'custom',
        path: ['map', 'tiles', index, 'coordinate'],
        message: 'Duplicate tile coordinate: ' + key + '.',
      });
    }
    coordinates.add(key);
  }

  const expectedCount = town.map.width * town.map.height;
  if (town.map.tiles.length !== expectedCount) {
    context.addIssue({
      code: 'custom',
      path: ['map', 'tiles'],
      message:
        'Tile collection must contain exactly one tile per coordinate; expected ' +
        expectedCount +
        '.',
    });
  }

  const buildingIds = new Set<string>();
  const buildingCoordinates = new Set<string>();
  for (const [index, building] of town.placedBuildings.entries()) {
    if (buildingIds.has(building.id)) {
      context.addIssue({
        code: 'custom',
        path: ['placedBuildings', index, 'id'],
        message: 'Duplicate building ID: ' + building.id + '.',
      });
    }
    buildingIds.add(building.id);

    if (
      building.coordinate.x >= town.map.width ||
      building.coordinate.y >= town.map.height
    ) {
      context.addIssue({
        code: 'custom',
        path: ['placedBuildings', index, 'coordinate'],
        message: 'Building coordinate is outside the declared map bounds.',
      });
    }

    const key = coordinateKey(building.coordinate);
    if (buildingCoordinates.has(key)) {
      context.addIssue({
        code: 'custom',
        path: ['placedBuildings', index, 'coordinate'],
        message: 'Placed buildings overlap at coordinate ' + key + '.',
      });
    }
    buildingCoordinates.add(key);
  }

  const featureIds = new Set<string>();
  const featureCoordinates = new Set<string>();
  for (const [index, feature] of town.naturalFeatures.entries()) {
    if (feature.coordinate.x >= town.map.width || feature.coordinate.y >= town.map.height) {
      context.addIssue({
        code: 'custom',
        path: ['naturalFeatures', index, 'coordinate'],
        message: 'Natural-feature coordinate is outside the declared map bounds.',
      });
    }
    const expectedId = naturalFeatureIdFor(feature.coordinate);
    if (feature.id !== expectedId) {
      context.addIssue({
        code: 'custom',
        path: ['naturalFeatures', index, 'id'],
        message: 'Natural-feature ID must match its coordinate; expected ' + expectedId + '.',
      });
    }
    if (featureIds.has(feature.id)) {
      context.addIssue({
        code: 'custom',
        path: ['naturalFeatures', index, 'id'],
        message: 'Duplicate natural-feature ID: ' + feature.id + '.',
      });
    }
    featureIds.add(feature.id);
    const key = coordinateKey(feature.coordinate);
    if (featureCoordinates.has(key)) {
      context.addIssue({
        code: 'custom',
        path: ['naturalFeatures', index, 'coordinate'],
        message: 'Duplicate natural-feature coordinate: ' + key + '.',
      });
    }
    featureCoordinates.add(key);
  }

  const inventoryIds = new Set<string>();
  for (const [index, item] of town.expectedBuildingInventory.entries()) {
    if (inventoryIds.has(item.definitionId)) {
      context.addIssue({
        code: 'custom',
        path: ['expectedBuildingInventory', index, 'definitionId'],
        message: 'Duplicate expected-inventory definition: ' + item.definitionId + '.',
      });
    }
    inventoryIds.add(item.definitionId);
  }
  if (
    town.expectedBuildingInventory.length !==
      INITIAL_EXPECTED_BUILDING_INVENTORY.length ||
    BUILDING_DEFINITION_IDS.some((id) => !inventoryIds.has(id))
  ) {
    context.addIssue({
      code: 'custom',
      path: ['expectedBuildingInventory'],
      message: 'Expected inventory must contain exactly one entry for every catalog definition.',
    });
  }

  const scenarioIds = new Set<string>();
  for (const [index, scenario] of town.scenarios.entries()) {
    if (scenarioIds.has(scenario.id)) {
      context.addIssue({
        code: 'custom',
        path: ['scenarios', index, 'id'],
        message: 'Duplicate scenario ID: ' + scenario.id + '.',
      });
    }
    scenarioIds.add(scenario.id);
  }

  if (
    town.currentScenarioId !== null &&
    !scenarioIds.has(town.currentScenarioId)
  ) {
    context.addIssue({
      code: 'custom',
      path: ['currentScenarioId'],
      message: 'Current scenario ID does not identify a stored scenario.',
    });
  }
});

export const parseTownState = (value: unknown): TownState =>
  TownStateSchema.parse(value) as TownState;

export const formatValidationError = (error: z.ZodError): string =>
  error.issues
    .map((issue) => {
      const location = issue.path.length > 0 ? issue.path.join('.') + ': ' : '';
      return location + issue.message;
    })
    .join('\n');
