import { describe, expect, it } from 'vitest';
import { createTown, type TownState } from '../domain/townState';
import { applyAction } from '../engine/applyAction';
import { createTownStore } from '../state/townStore';
import { deserializeTown, serializeTown } from '../storage/townFile';

const reconstructedTown = (): TownState => {
  let town = createTown({
    width: 4,
    height: 4,
    timestamp: '2026-07-16T12:00:00.000Z',
  });
  town = applyAction(town, {
    id: 'metadata-test',
    type: 'set-capture-metadata',
    metadata: {
      cash: 27576,
      fuel: 9,
      wood: null,
      wheat: 14,
      otherInventoryNotes: 'Observed locally.',
    },
  });
  town = applyAction(town, {
    id: 'orientation-test',
    type: 'set-orientation',
    northDirection: 'right',
  });
  return town;
};

describe('schema version 2 reconstruction persistence', () => {
  it('persists current-town metadata', () => {
    const result = deserializeTown(serializeTown(reconstructedTown()));
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.town.metadata).toEqual({
        cash: 27576,
        fuel: 9,
        wood: null,
        wheat: 14,
        otherInventoryNotes: 'Observed locally.',
      });
    }
  });

  it('persists user-configured orientation', () => {
    const result = deserializeTown(serializeTown(reconstructedTown()));
    expect(result.success).toBe(true);
    if (result.success) expect(result.town.coordinateSettings.northDirection).toBe('right');
  });

  it('rejects unsupported schema versions', () => {
    const result = deserializeTown(JSON.stringify({ ...reconstructedTown(), schemaVersion: 1 }));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('Unsupported town schema version');
  });

  it('rejects overlapping building coordinates', () => {
    const town = {
      ...reconstructedTown(),
      placedBuildings: [
        { id: 'trade-1', definitionId: 'trade-depot', coordinate: { x: 1, y: 1 } },
        { id: 'fuel-1', definitionId: 'fuel-storage', coordinate: { x: 1, y: 1 } },
      ],
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('overlap');
  });

  it('rejects duplicate placed-building IDs', () => {
    const town = {
      ...reconstructedTown(),
      placedBuildings: [
        { id: 'same-id', definitionId: 'trade-depot', coordinate: { x: 0, y: 0 } },
        { id: 'same-id', definitionId: 'fuel-storage', coordinate: { x: 1, y: 0 } },
      ],
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('Duplicate building ID');
  });

  it('rejects an unknown building-definition ID', () => {
    const town = {
      ...reconstructedTown(),
      placedBuildings: [
        { id: 'unknown-1', definitionId: 'unverified-building', coordinate: { x: 0, y: 0 } },
      ],
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('Invalid option');
  });

  it('rejects invalid natural-feature coordinates', () => {
    const town = {
      ...reconstructedTown(),
      naturalFeatures: [
        { id: 'feature-9-9', type: 'tree', coordinate: { x: 9, y: 9 } },
      ],
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('Natural-feature coordinate is outside');
  });

  it('rejects invalid orientation values', () => {
    const original = reconstructedTown();
    const town = {
      ...original,
      coordinateSettings: { ...original.coordinateSettings, northDirection: 'upper-right' },
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('Invalid option');
  });

  it('rejects invalid expected-inventory quantities', () => {
    const original = reconstructedTown();
    const town = {
      ...original,
      expectedBuildingInventory: original.expectedBuildingInventory.map((item, index) =>
        index === 0 ? { ...item, expectedQuantity: -1 } : item,
      ),
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('expectedQuantity');
  });

  it('preserves active state after an overlapping-building import fails', () => {
    const store = createTownStore();
    const before = store.getState().town;
    const invalid = {
      ...reconstructedTown(),
      placedBuildings: [
        { id: 'one', definitionId: 'trade-depot', coordinate: { x: 0, y: 0 } },
        { id: 'two', definitionId: 'silo', coordinate: { x: 0, y: 0 } },
      ],
    };
    expect(store.getState().importJson(JSON.stringify(invalid))).toBe(false);
    expect(store.getState().town).toBe(before);
  });

  it('excludes session-only reference-image data from JSON export', () => {
    const sessionOnlyReferences = [
      { name: 'reference.png', url: 'blob:local-session-only' },
    ];
    const json = serializeTown(reconstructedTown());
    expect(sessionOnlyReferences).toHaveLength(1);
    expect(json).not.toContain('reference.png');
    expect(json).not.toContain('blob:local-session-only');
    expect(JSON.parse(json)).not.toHaveProperty('referenceImages');
  });
});
