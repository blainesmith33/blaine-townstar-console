import { getBuildingDefinition } from './buildings';
import type { BuildingDefinitionId } from './buildings';
import type { Coordinate } from './coordinates';
import type { NaturalFeatureType } from './naturalFeatures';
import { getNaturalFeatureDefinition } from './naturalFeatures';
import type { TerrainType } from './terrain';
import type {
  CurrentTownMetadata,
  DisplaySettings,
  NorthDirection,
  TownState,
} from './townState';

export const TOWN_ACTION_TYPES = [
  'set-terrain',
  'place-building',
  'remove-building',
  'move-building',
  'set-natural-feature',
  'remove-natural-feature',
  'set-capture-metadata',
  'set-orientation',
  'set-display-settings',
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
  readonly definitionId: BuildingDefinitionId;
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

export interface SetNaturalFeatureAction extends ActionBase {
  readonly type: 'set-natural-feature';
  readonly featureId: string;
  readonly featureType: NaturalFeatureType;
  readonly coordinate: Coordinate;
}

export interface RemoveNaturalFeatureAction extends ActionBase {
  readonly type: 'remove-natural-feature';
  readonly featureId: string;
}

export interface SetCaptureMetadataAction extends ActionBase {
  readonly type: 'set-capture-metadata';
  readonly metadata: CurrentTownMetadata;
}

export interface SetOrientationAction extends ActionBase {
  readonly type: 'set-orientation';
  readonly northDirection: NorthDirection;
}

export interface SetDisplaySettingsAction extends ActionBase {
  readonly type: 'set-display-settings';
  readonly settings: DisplaySettings;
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
  | SetNaturalFeatureAction
  | RemoveNaturalFeatureAction
  | SetCaptureMetadataAction
  | SetOrientationAction
  | SetDisplaySettingsAction
  | ResetTownAction;

const coordinateText = (coordinate: Coordinate): string =>
  coordinate.x + ',' + coordinate.y;

export const describeAction = (action: TownAction, before?: TownState): string => {
  switch (action.type) {
    case 'set-terrain':
      return 'Set ' + coordinateText(action.coordinate) + ' to ' + action.terrain;
    case 'place-building':
      return (
        'Place ' +
        (getBuildingDefinition(action.definitionId)?.name ?? action.definitionId) +
        ' at ' +
        coordinateText(action.coordinate)
      );
    case 'remove-building': {
      const building = before?.placedBuildings.find(
        (candidate) => candidate.id === action.buildingId,
      );
      return building
        ? 'Remove ' +
            (getBuildingDefinition(building.definitionId)?.name ?? building.definitionId) +
            ' from ' +
            coordinateText(building.coordinate)
        : 'Remove building ' + action.buildingId;
    }
    case 'move-building': {
      const building = before?.placedBuildings.find(
        (candidate) => candidate.id === action.buildingId,
      );
      return building
        ? 'Move ' +
            (getBuildingDefinition(building.definitionId)?.name ?? building.definitionId) +
            ' from ' +
            coordinateText(building.coordinate) +
            ' to ' +
            coordinateText(action.to)
        : 'Move ' + action.buildingId + ' to ' + coordinateText(action.to);
    }
    case 'set-natural-feature':
      return (
        'Mark ' +
        coordinateText(action.coordinate) +
        ' as ' +
        getNaturalFeatureDefinition(action.featureType).name
      );
    case 'remove-natural-feature': {
      const feature = before?.naturalFeatures.find(
        (candidate) => candidate.id === action.featureId,
      );
      return feature
        ? 'Remove ' +
            getNaturalFeatureDefinition(feature.type).name +
            ' marker from ' +
            coordinateText(feature.coordinate)
        : 'Remove natural-feature marker ' + action.featureId;
    }
    case 'set-capture-metadata':
      return 'Update current-town metadata';
    case 'set-orientation':
      return action.northDirection === 'unassigned'
        ? 'Clear north orientation'
        : 'Set north toward ' + action.northDirection;
    case 'set-display-settings':
      return 'Update capture display settings';
    case 'reset-town':
      return 'Reset town to ' + action.nextTown.name;
  }
};
