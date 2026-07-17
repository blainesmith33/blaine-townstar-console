import type { Coordinate } from './coordinates';
import type { TerrainType } from './terrain';
import type { TownState } from './townState';

export const TOWN_ACTION_TYPES = [
  'set-terrain',
  'place-building',
  'remove-building',
  'move-building',
  'reset-town',
] as const;

export type TownActionType = (typeof TOWN_ACTION_TYPES)[number];

interface ActionBase {
  readonly id: string;
  readonly type: TownActionType;
}

export interface SetTerrainAction extends ActionBase {
  readonly type: 'set-terrain';
  readonly coordinate: Coordinate;
  readonly terrain: TerrainType;
}

export interface PlaceBuildingAction extends ActionBase {
  readonly type: 'place-building';
  readonly buildingId: string;
  readonly definitionId: string;
  readonly coordinate: Coordinate;
}

export interface RemoveBuildingAction extends ActionBase {
  readonly type: 'remove-building';
  readonly buildingId: string;
}

export interface MoveBuildingAction extends ActionBase {
  readonly type: 'move-building';
  readonly buildingId: string;
  readonly to: Coordinate;
}

export interface ResetTownAction extends ActionBase {
  readonly type: 'reset-town';
  readonly nextTown: TownState;
}

export type TownAction =
  | SetTerrainAction
  | PlaceBuildingAction
  | RemoveBuildingAction
  | MoveBuildingAction
  | ResetTownAction;

export const describeAction = (action: TownAction): string => {
  switch (action.type) {
    case 'set-terrain':
      return (
        'Set ' +
        action.coordinate.x +
        ',' +
        action.coordinate.y +
        ' to ' +
        action.terrain
      );
    case 'place-building':
      return (
        'Place ' +
        action.definitionId +
        ' at ' +
        action.coordinate.x +
        ',' +
        action.coordinate.y
      );
    case 'remove-building':
      return 'Remove building ' + action.buildingId;
    case 'move-building':
      return (
        'Move ' +
        action.buildingId +
        ' to ' +
        action.to.x +
        ',' +
        action.to.y
      );
    case 'reset-town':
      return 'Reset town to ' + action.nextTown.name;
  }
};
