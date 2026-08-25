import { getBuildingDefinition, type BuildingDefinitionId } from '../domain/buildings';
import type { Coordinate } from '../domain/coordinates';
import { getNaturalFeatureDefinition, type NaturalFeatureType } from '../domain/naturalFeatures';
import { getBuildingAt, getNaturalFeatureAt, getTile, type TownState } from '../domain/townState';
import {
  DEFAULT_ISOMETRIC_PROJECTION,
  isometricToGridCoordinate,
  type CameraRotation,
  type IsometricProjectionConfig,
  type ScreenPoint,
} from './isometricProjection';

export type IsometricEditorMode =
  | 'select'
  | 'paint-terrain'
  | 'place-building'
  | 'move-building'
  | 'place-natural-feature';

export interface IsometricToolSelection {
  readonly editorMode: IsometricEditorMode;
  readonly selectedBuildingDefinitionId: BuildingDefinitionId | null;
  readonly selectedNaturalFeatureType: NaturalFeatureType | null;
  readonly movingBuildingId: string | null;
}

export interface IsometricPlacementPreview {
  readonly active: boolean;
  readonly valid: boolean;
  readonly coordinate: Coordinate;
  readonly kind: 'inspect' | 'terrain' | 'building' | 'move-building' | 'natural-feature';
  readonly label: string;
  readonly reason: string | null;
}

export const getIsometricPlacementPreview = (
  town: TownState,
  coordinate: Coordinate,
  tool: IsometricToolSelection,
): IsometricPlacementPreview => {
  if (!getTile(town, coordinate)) {
    return { active: true, valid: false, coordinate, kind: 'inspect', label: 'Outside map', reason: 'Coordinate is outside the town map.' };
  }

  if (tool.editorMode === 'place-building' && tool.selectedBuildingDefinitionId) {
    const definition = getBuildingDefinition(tool.selectedBuildingDefinitionId);
    const occupied = getBuildingAt(town, coordinate);
    return {
      active: true,
      valid: !occupied,
      coordinate,
      kind: 'building',
      label: definition?.name ?? tool.selectedBuildingDefinitionId,
      reason: occupied ? 'Tile occupied by another building.' : null,
    };
  }

  if (tool.editorMode === 'move-building' && tool.movingBuildingId) {
    const moving = town.placedBuildings.find((building) => building.id === tool.movingBuildingId);
    const occupied = getBuildingAt(town, coordinate);
    const sameTile = moving?.coordinate.x === coordinate.x && moving.coordinate.y === coordinate.y;
    return {
      active: true,
      valid: Boolean(moving) && !sameTile && (!occupied || occupied.id === tool.movingBuildingId),
      coordinate,
      kind: 'move-building',
      label: moving ? `Move ${getBuildingDefinition(moving.definitionId)?.name ?? 'building'}` : 'Move building',
      reason: !moving
        ? 'Moving building was not found.'
        : sameTile
          ? 'Choose a different tile.'
          : occupied && occupied.id !== tool.movingBuildingId
            ? 'Tile occupied by another building.'
            : null,
    };
  }

  if (tool.editorMode === 'place-natural-feature' && tool.selectedNaturalFeatureType) {
    const existing = getNaturalFeatureAt(town, coordinate);
    const duplicate = existing?.type === tool.selectedNaturalFeatureType;
    return {
      active: true,
      valid: !duplicate,
      coordinate,
      kind: 'natural-feature',
      label: getNaturalFeatureDefinition(tool.selectedNaturalFeatureType).name,
      reason: duplicate ? 'That annotation is already on this tile.' : null,
    };
  }

  if (tool.editorMode === 'paint-terrain') {
    return { active: true, valid: true, coordinate, kind: 'terrain', label: 'Ground', reason: null };
  }

  return { active: false, valid: true, coordinate, kind: 'inspect', label: 'Inspect tile', reason: null };
};

export const resolveIsometricPointerCoordinate = (
  point: ScreenPoint,
  town: Pick<TownState, 'map'>,
  rotation: CameraRotation,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
): Coordinate | null =>
  isometricToGridCoordinate(
    point,
    town.map.width,
    town.map.height,
    config,
    rotation,
  );

export const activateIsometricScreenPoint = (
  point: ScreenPoint,
  town: Pick<TownState, 'map'>,
  rotation: CameraRotation,
  activate: (coordinate: Coordinate) => void,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
): Coordinate | null => {
  const coordinate = resolveIsometricPointerCoordinate(point, town, rotation, config);
  if (coordinate) activate(coordinate);
  return coordinate;
};

export const activateIsometricTileFromKeyboard = (
  key: string,
  coordinate: Coordinate,
  activate: (coordinate: Coordinate) => void,
): boolean => {
  if (key !== 'Enter' && key !== ' ') return false;
  activate(coordinate);
  return true;
};
