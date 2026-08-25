import type { TownAction } from '../domain/actions';
import type { TownState } from '../domain/townState';
import { validateAction } from './validateAction';

export const applyAction = (
  town: TownState,
  action: TownAction,
  timestamp: string = town.updatedAt,
): TownState => {
  const validation = validateAction(town, action);
  if (!validation.valid) {
    throw new Error(validation.errors.join(' '));
  }

  if (action.type === 'reset-town') {
    return action.nextTown;
  }

  const common = {
    revision: town.revision + 1,
    updatedAt: timestamp,
  };

  switch (action.type) {
    case 'set-terrain':
      return {
        ...town,
        ...common,
        map: {
          ...town.map,
          tiles: town.map.tiles.map((tile) =>
            tile.coordinate.x === action.coordinate.x &&
            tile.coordinate.y === action.coordinate.y
              ? { ...tile, terrain: action.terrain }
              : tile,
          ),
        },
      };
    case 'place-building':
      return {
        ...town,
        ...common,
        placedBuildings: [
          ...town.placedBuildings,
          {
            id: action.buildingId,
            definitionId: action.definitionId,
            coordinate: action.coordinate,
          },
        ],
      };
    case 'remove-building':
      return {
        ...town,
        ...common,
        placedBuildings: town.placedBuildings.filter(
          (building) => building.id !== action.buildingId,
        ),
      };
    case 'move-building':
      return {
        ...town,
        ...common,
        placedBuildings: town.placedBuildings.map((building) =>
          building.id === action.buildingId
            ? { ...building, coordinate: action.to }
            : building,
        ),
      };
    case 'set-natural-feature':
      return {
        ...town,
        ...common,
        naturalFeatures: [
          ...town.naturalFeatures.filter(
            (feature) =>
              feature.coordinate.x !== action.coordinate.x ||
              feature.coordinate.y !== action.coordinate.y,
          ),
          {
            id: action.featureId,
            type: action.featureType,
            coordinate: action.coordinate,
          },
        ],
      };
    case 'remove-natural-feature':
      return {
        ...town,
        ...common,
        naturalFeatures: town.naturalFeatures.filter(
          (feature) => feature.id !== action.featureId,
        ),
      };
    case 'set-capture-metadata':
      return { ...town, ...common, metadata: action.metadata };
    case 'set-orientation':
      return {
        ...town,
        ...common,
        coordinateSettings: {
          ...town.coordinateSettings,
          northDirection: action.northDirection,
        },
      };
    case 'set-display-settings':
      return { ...town, ...common, displaySettings: action.settings };
  }
};
