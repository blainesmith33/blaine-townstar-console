import { describe, expect, it } from 'vitest';
import { gridToIsometric } from '../rendering/isometricProjection';
import {
  activateIsometricScreenPoint,
  activateIsometricTileFromKeyboard,
  getIsometricPlacementPreview,
  resolveIsometricPointerCoordinate,
} from '../rendering/isometricInteraction';
import { createTownStore } from '../state/townStore';
import { STANDARD_TOWNSTAR_HEIGHT, STANDARD_TOWNSTAR_WIDTH } from '../domain/townDefaults';

describe('isometric interaction integration', () => {
  it('resolves hover and click candidates to the correct authoritative tile', () => {
    const store = createTownStore();
    const point = gridToIsometric({ x: 4, y: 3 }, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT);
    expect(resolveIsometricPointerCoordinate(point, store.getState().town, 0)).toEqual({ x: 4, y: 3 });
    const activated: Array<{ x: number; y: number }> = [];
    expect(activateIsometricScreenPoint(point, store.getState().town, 0, (coordinate) => activated.push(coordinate))).toEqual({ x: 4, y: 3 });
    expect(activated).toEqual([{ x: 4, y: 3 }]);
  });

  it('places a selected building through an isometric screen coordinate', () => {
    const store = createTownStore();
    store.getState().selectBuildingDefinition('trade-depot');
    activateIsometricScreenPoint(gridToIsometric({ x: 2, y: 3 }, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT), store.getState().town, 0, store.getState().editTile);
    expect(store.getState().town.placedBuildings[0]).toMatchObject({ definitionId: 'trade-depot', coordinate: { x: 2, y: 3 } });
  });

  it('keeps occupied-tile rejection enforced through isometric activation', () => {
    const store = createTownStore();
    const point = gridToIsometric({ x: 2, y: 3 }, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT);
    store.getState().selectBuildingDefinition('trade-depot');
    activateIsometricScreenPoint(point, store.getState().town, 0, store.getState().editTile);
    store.getState().selectBuildingDefinition('fuel-storage');
    activateIsometricScreenPoint(point, store.getState().town, 0, store.getState().editTile);
    expect(store.getState().town.placedBuildings).toHaveLength(1);
    expect(store.getState().editorNotice).toContain('occupies');
  });

  it('moves a building through a rotated isometric screen coordinate', () => {
    const store = createTownStore();
    store.getState().selectBuildingDefinition('builder-house');
    store.getState().editTile({ x: 1, y: 1 });
    const id = store.getState().town.placedBuildings[0].id;
    store.getState().beginMoveBuilding(id);
    const destination = { x: 6, y: 4 };
    activateIsometricScreenPoint(gridToIsometric(destination, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT, undefined, 90), store.getState().town, 90, store.getState().editTile);
    expect(store.getState().town.placedBuildings[0]).toMatchObject({ id, coordinate: destination });
  });

  it('places a natural feature through isometric activation', () => {
    const store = createTownStore();
    store.getState().selectNaturalFeature('tree');
    activateIsometricScreenPoint(gridToIsometric({ x: 7, y: 2 }, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT), store.getState().town, 0, store.getState().editTile);
    expect(store.getState().town.naturalFeatures[0]).toMatchObject({ type: 'tree', coordinate: { x: 7, y: 2 } });
  });

  it('maps and activates the far standard-board corner at 15,15', () => {
    const store = createTownStore();
    const coordinate = { x: 15, y: 15 };
    const point = gridToIsometric(coordinate, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT);
    store.getState().selectBuildingDefinition('silo');
    expect(activateIsometricScreenPoint(point, store.getState().town, 0, store.getState().editTile)).toEqual(coordinate);
    expect(store.getState().town.placedBuildings[0]).toMatchObject({ coordinate });
    expect(store.getState().selectedTileId).toBe('tile-15-15');
  });

  it('reports valid and invalid placement previews without mutating town state', () => {
    const store = createTownStore();
    const before = store.getState().town;
    const tool = { editorMode: 'place-building' as const, selectedBuildingDefinitionId: 'trade-depot' as const, selectedNaturalFeatureType: null, movingBuildingId: null };
    expect(getIsometricPlacementPreview(before, { x: 2, y: 2 }, tool)).toMatchObject({ active: true, valid: true, kind: 'building', label: 'Trade Depot' });
    store.getState().selectBuildingDefinition('fuel-storage');
    store.getState().editTile({ x: 2, y: 2 });
    expect(getIsometricPlacementPreview(store.getState().town, { x: 2, y: 2 }, tool)).toMatchObject({ active: true, valid: false, reason: 'Tile occupied by another building.' });
    expect(before.placedBuildings).toHaveLength(0);
  });

  it('supports keyboard activation with Enter and Space only', () => {
    const activated: string[] = [];
    const callback = (coordinate: { x: number; y: number }) => activated.push(`${coordinate.x},${coordinate.y}`);
    expect(activateIsometricTileFromKeyboard('Enter', { x: 1, y: 2 }, callback)).toBe(true);
    expect(activateIsometricTileFromKeyboard(' ', { x: 3, y: 4 }, callback)).toBe(true);
    expect(activateIsometricTileFromKeyboard('Escape', { x: 5, y: 6 }, callback)).toBe(false);
    expect(activated).toEqual(['1,2', '3,4']);
  });
});
