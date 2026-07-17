import type { TownAction } from '../domain/actions';
import { isCoordinateInBounds } from '../domain/coordinates';
import { isTerrainType } from '../domain/terrain';
import type { TownState } from '../domain/townState';

export type ActionValidationResult =
  | { readonly valid: true }
  | { readonly valid: false; readonly errors: readonly string[] };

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
      if (town.placedBuildings.some((building) => building.id === action.buildingId)) {
        errors.push('Building ID already exists.');
      }
      break;
    case 'remove-building':
      if (!town.placedBuildings.some((building) => building.id === action.buildingId)) {
        errors.push('Building does not exist.');
      }
      break;
    case 'move-building':
      if (!inBounds(action.to)) errors.push('Coordinate is outside the town map.');
      if (!town.placedBuildings.some((building) => building.id === action.buildingId)) {
        errors.push('Building does not exist.');
      }
      break;
    case 'reset-town':
      break;
  }

  return errors.length === 0 ? { valid: true } : { valid: false, errors };
};
