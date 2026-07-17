import { describe, expect, it } from 'vitest';
import type { SetTerrainAction } from '../domain/actions';
import { getTile } from '../domain/townState';
import { createTownStore } from '../state/townStore';

const firstAction: SetTerrainAction = {
  id: 'first-action',
  type: 'set-terrain',
  coordinate: { x: 1, y: 1 },
  terrain: 'water',
};

const secondAction: SetTerrainAction = {
  id: 'second-action',
  type: 'set-terrain',
  coordinate: { x: 2, y: 1 },
  terrain: 'dirt',
};

describe('history', () => {
  it('undoes and redoes town changes', () => {
    const store = createTownStore();
    store
      .getState()
      .performAction(firstAction, '2026-01-01T00:00:01.000Z');
    expect(getTile(store.getState().town, firstAction.coordinate)?.terrain).toBe(
      'water',
    );

    store.getState().undo();
    expect(getTile(store.getState().town, firstAction.coordinate)?.terrain).toBe(
      'grass',
    );
    expect(store.getState().redoHistory).toHaveLength(1);

    store.getState().redo();
    expect(getTile(store.getState().town, firstAction.coordinate)?.terrain).toBe(
      'water',
    );
    expect(store.getState().undoHistory).toHaveLength(1);
  });

  it('clears redo history after a new action', () => {
    const store = createTownStore();
    store.getState().performAction(firstAction);
    store.getState().undo();
    expect(store.getState().redoHistory).toHaveLength(1);

    store.getState().performAction(secondAction);
    expect(store.getState().redoHistory).toHaveLength(0);
    expect(store.getState().undoHistory).toHaveLength(1);
  });
});
