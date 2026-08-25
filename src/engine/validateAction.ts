import type { TownAction } from '../domain/actions';
import { getBuildingDefinition } from '../domain/buildings';
import { isCoordinateInBounds } from '../domain/coordinates';
import { NATURAL_FEATURE_TYPES } from '../domain/naturalFeatures';
import { isTerrainType } from '../domain/terrain';
import { NORTH_DIRECTIONS, type TownState } from '../domain/townState';

export type ActionValidationResult =
  | { readonly valid: true }
  | { readonly valid: false; readonly errors: readonly string[] };

const isOptionalCount = (value: number | null): boolean =>
  value === null || (Number.isInteger(value) && value >= 0);

export const validateAction = (
  town: TownState,
  action: TownAction,
): ActionValidationResult => {
  const errors: string[] = [];
  const inBounds = (coordinate: { x: number; y: number }): boolean =>
    isCoordinateInBounds(coordinate, town.map.width, town.map.height);

  switch (action.type) {
    case 'set-terrain':
      if (!inBounds(action.coordinate)) errors.push('Coordinate is outside the town map.');
      if (!isTerrainType(action.terrain)) errors.push('Terrain type is not supported.');
      break;
    case 'place-building':
      if (!inBounds(action.coordinate)) errors.push('Coordinate is outside the town map.');
      if (!getBuildingDefinition(action.definitionId)) {
        errors.push('Building definition is not in the reconstruction catalog.');
      }
      if (town.placedBuildings.some((building) => building.id === action.buildingId)) {
        errors.push('Building ID already exists.');
      }
      if (
        town.placedBuildings.some(
          (building) =>
            building.coordinate.x === action.coordinate.x &&
            building.coordinate.y === action.coordinate.y,
        )
      ) {
        errors.push('Another building already occupies that tile.');
      }
      break;
    case 'remove-building':
      if (!town.placedBuildings.some((building) => building.id === action.buildingId)) {
        errors.push('Building does not exist.');
      }
      break;
    case 'move-building': {
      const moving = town.placedBuildings.find(
        (building) => building.id === action.buildingId,
      );
      if (!inBounds(action.to)) errors.push('Coordinate is outside the town map.');
      if (!moving) errors.push('Building does not exist.');
      if (
        town.placedBuildings.some(
          (building) =>
            building.id !== action.buildingId &&
            building.coordinate.x === action.to.x &&
            building.coordinate.y === action.to.y,
        )
      ) {
        errors.push('Another building already occupies that tile.');
      }
      if (
        moving &&
        moving.coordinate.x === action.to.x &&
        moving.coordinate.y === action.to.y
      ) {
        errors.push('Building is already on that tile.');
      }
      break;
    }
    case 'set-natural-feature':
      if (!inBounds(action.coordinate)) errors.push('Coordinate is outside the town map.');
      if (!NATURAL_FEATURE_TYPES.includes(action.featureType)) {
        errors.push('Natural-feature type is not supported.');
      }
      break;
    case 'remove-natural-feature':
      if (!town.naturalFeatures.some((feature) => feature.id === action.featureId)) {
        errors.push('Natural feature does not exist.');
      }
      break;
    case 'set-capture-metadata':
      if (!Number.isFinite(action.metadata.cash) || action.metadata.cash < 0) {
        errors.push('Cash must be a non-negative number.');
      }
      if (!isOptionalCount(action.metadata.fuel)) errors.push('Fuel must be a non-negative integer or blank.');
      if (!isOptionalCount(action.metadata.wood)) errors.push('Wood must be a non-negative integer or blank.');
      if (!isOptionalCount(action.metadata.wheat)) errors.push('Wheat must be a non-negative integer or blank.');
      break;
    case 'set-orientation':
      if (!NORTH_DIRECTIONS.includes(action.northDirection)) {
        errors.push('North orientation is not supported.');
      }
      break;
    case 'set-display-settings':
      if (
        typeof action.settings.showCoordinateOverlay !== 'boolean' ||
        typeof action.settings.showBuildingLabels !== 'boolean' ||
        typeof action.settings.showNaturalFeatureLabels !== 'boolean'
      ) {
        errors.push('Display settings must be boolean values.');
      }
      break;
    case 'reset-town':
      break;
  }

  return errors.length === 0 ? { valid: true } : { valid: false, errors };
};
