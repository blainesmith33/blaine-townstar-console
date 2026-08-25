import { describe, expect, it } from 'vitest';
import { naturalFeatureIdFor } from '../domain/naturalFeatures';
import { createTown } from '../domain/townState';
import { applyAction } from '../engine/applyAction';
import { createTownStore } from '../state/townStore';

describe('natural-feature reconstruction annotations', () => {
  it('places a natural feature separately from terrain and buildings', () => {
    const original = createTown({ width: 3, height: 3, terrain: 'grass' });
    const coordinate = { x: 2, y: 1 };
    const result = applyAction(original, {
      id: 'feature-tree-test',
      type: 'set-natural-feature',
      featureId: naturalFeatureIdFor(coordinate),
      featureType: 'tree',
      coordinate,
    });
    expect(result.naturalFeatures).toEqual([
      { id: 'feature-2-1', type: 'tree', coordinate },
    ]);
    expect(result.map.tiles.find((tile) => tile.id === 'tile-2-1')?.terrain).toBe('grass');
    expect(result.placedBuildings).toEqual([]);
  });

  it('supports undo and redo for feature placement', () => {
    const store = createTownStore();
    store.getState().selectNaturalFeature('road');
    store.getState().editTile({ x: 4, y: 3 });
    expect(store.getState().town.naturalFeatures[0].type).toBe('road');
    store.getState().undo();
    expect(store.getState().town.naturalFeatures).toHaveLength(0);
    store.getState().redo();
    expect(store.getState().town.naturalFeatures[0].id).toBe('feature-4-3');
  });
});
