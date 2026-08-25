import { describe, expect, it } from 'vitest';
import type {
  MoveBuildingAction,
  PlaceBuildingAction,
  RemoveBuildingAction,
} from '../domain/actions';
import { createTown } from '../domain/townState';
import { applyAction } from '../engine/applyAction';
import { createTownStore } from '../state/townStore';

const town = () =>
  createTown({
    width: 4,
    height: 4,
    terrain: 'grass',
    timestamp: '2026-07-16T00:00:00.000Z',
  });

const placeAction = (
  buildingId = 'placed-trade-depot-test',
  coordinate = { x: 1, y: 1 },
): PlaceBuildingAction => ({
  id: 'place-test',
  type: 'place-building',
  buildingId,
  definitionId: 'trade-depot',
  coordinate,
});

describe('building reconstruction actions', () => {
  it('places a catalog building on an in-bounds tile', () => {
    const result = applyAction(town(), placeAction());
    expect(result.placedBuildings).toEqual([
      {
        id: 'placed-trade-depot-test',
        definitionId: 'trade-depot',
        coordinate: { x: 1, y: 1 },
      },
    ]);
  });

  it('rejects placement on an occupied tile', () => {
    const first = applyAction(town(), placeAction());
    const second: PlaceBuildingAction = {
      ...placeAction('placed-fuel-storage-test'),
      id: 'place-second',
      definitionId: 'fuel-storage',
    };
    expect(() => applyAction(first, second)).toThrow(
      'Another building already occupies that tile',
    );
  });

  it('rejects out-of-bounds placement', () => {
    expect(() => applyAction(town(), placeAction('outside', { x: 4, y: 0 }))).toThrow(
      'Coordinate is outside the town map',
    );
  });

  it('moves a building while preserving its stable record ID', () => {
    const placed = applyAction(town(), placeAction());
    const move: MoveBuildingAction = {
      id: 'move-test',
      type: 'move-building',
      buildingId: 'placed-trade-depot-test',
      to: { x: 2, y: 3 },
    };
    const moved = applyAction(placed, move);
    expect(moved.placedBuildings[0]).toEqual({
      id: 'placed-trade-depot-test',
      definitionId: 'trade-depot',
      coordinate: { x: 2, y: 3 },
    });
  });

  it('rejects a move onto another building', () => {
    const first = applyAction(town(), placeAction());
    const second = applyAction(first, {
      ...placeAction('placed-fuel-storage-test', { x: 2, y: 2 }),
      id: 'place-fuel',
      definitionId: 'fuel-storage',
    });
    expect(() => applyAction(second, {
      id: 'move-occupied',
      type: 'move-building',
      buildingId: 'placed-trade-depot-test',
      to: { x: 2, y: 2 },
    })).toThrow('Another building already occupies that tile');
  });

  it('removes a placed building', () => {
    const placed = applyAction(town(), placeAction());
    const remove: RemoveBuildingAction = {
      id: 'remove-test',
      type: 'remove-building',
      buildingId: 'placed-trade-depot-test',
    };
    expect(applyAction(placed, remove).placedBuildings).toEqual([]);
  });

  it('undoes and redoes building placement', () => {
    const store = createTownStore();
    store.getState().selectBuildingDefinition('trade-depot');
    store.getState().editTile({ x: 1, y: 1 });
    const id = store.getState().town.placedBuildings[0].id;
    expect(id).toBe('placed-trade-depot-1');

    store.getState().undo();
    expect(store.getState().town.placedBuildings).toHaveLength(0);
    store.getState().redo();
    expect(store.getState().town.placedBuildings[0].id).toBe(id);
  });

  it('undoes and redoes building movement with a readable history entry', () => {
    const store = createTownStore();
    store.getState().selectBuildingDefinition('builder-house');
    store.getState().editTile({ x: 1, y: 1 });
    const id = store.getState().town.placedBuildings[0].id;
    store.getState().beginMoveBuilding(id);
    store.getState().editTile({ x: 3, y: 2 });
    expect(store.getState().undoHistory.at(-1)?.description).toBe(
      'Move Builder House from 1,1 to 3,2',
    );

    store.getState().undo();
    expect(store.getState().town.placedBuildings[0].coordinate).toEqual({ x: 1, y: 1 });
    store.getState().redo();
    expect(store.getState().town.placedBuildings[0].coordinate).toEqual({ x: 3, y: 2 });
  });

  it('undoes and redoes building removal', () => {
    const store = createTownStore();
    store.getState().selectBuildingDefinition('silo');
    store.getState().editTile({ x: 0, y: 0 });
    const id = store.getState().town.placedBuildings[0].id;
    store.getState().removeBuilding(id);
    expect(store.getState().town.placedBuildings).toHaveLength(0);
    expect(store.getState().undoHistory.at(-1)?.description).toBe('Remove Silo from 0,0');

    store.getState().undo();
    expect(store.getState().town.placedBuildings[0].id).toBe(id);
    store.getState().redo();
    expect(store.getState().town.placedBuildings).toHaveLength(0);
  });
});
