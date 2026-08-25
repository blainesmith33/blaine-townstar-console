import { describe, expect, it } from 'vitest';
import { createTown, type TownState } from '../domain/townState';
import { createTownStore } from '../state/townStore';
import { deserializeTown, serializeTown } from '../storage/townFile';

const validTown = (): TownState =>
  createTown({
    id: 'serial-town',
    name: 'Serialization town',
    width: 3,
    height: 2,
    timestamp: '2026-04-05T06:07:08.000Z',
  });

describe('town JSON serialization', () => {
  it('serializes and deserializes valid town JSON', () => {
    const town = validTown();
    const json = serializeTown(town);
    expect(JSON.parse(json)).toEqual(town);

    const result = deserializeTown(json);
    expect(result.success).toBe(true);
    if (result.success) expect(result.town).toEqual(town);
  });

  it('rejects malformed JSON', () => {
    const result = deserializeTown('{ invalid');
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('Malformed JSON');
  });

  it('rejects duplicate coordinates', () => {
    const original = validTown();
    const town = {
      ...original,
      map: {
        ...original.map,
        tiles: original.map.tiles.map((tile, index) =>
          index === 1
            ? { ...tile, id: 'tile-0-0', coordinate: { x: 0, y: 0 } }
            : tile,
        ),
      },
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('Duplicate tile coordinate');
  });

  it('rejects mismatched tile IDs', () => {
    const original = validTown();
    const town = {
      ...original,
      map: {
        ...original.map,
        tiles: original.map.tiles.map((tile, index) =>
          index === 0 ? { ...tile, id: 'tile-9-9' } : tile,
        ),
      },
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain(
      'Tile ID does not match its coordinate',
    );
  });

  it('rejects out-of-bounds coordinates', () => {
    const original = validTown();
    const town = {
      ...original,
      map: {
        ...original.map,
        tiles: original.map.tiles.map((tile, index) =>
          index === 0
            ? { ...tile, id: 'tile-3-0', coordinate: { x: 3, y: 0 } }
            : tile,
        ),
      },
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain(
      'outside the declared map bounds',
    );
  });

  it('rejects unknown terrain values', () => {
    const original = validTown();
    const town = {
      ...original,
      map: {
        ...original.map,
        tiles: original.map.tiles.map((tile, index) =>
          index === 0 ? { ...tile, terrain: 'lava' } : tile,
        ),
      },
    };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain('Invalid option');
  });

  it('rejects unsupported schema versions', () => {
    const town = { ...validTown(), schemaVersion: 1 };
    const result = deserializeTown(JSON.stringify(town));
    expect(result.success).toBe(false);
    if (!result.success) expect(result.error).toContain(
      'Unsupported town schema version',
    );
  });

  it('preserves current state after failed import validation', () => {
    const store = createTownStore();
    const before = store.getState().town;
    const imported = store.getState().importJson('{"schemaVersion":1}');

    expect(imported).toBe(false);
    expect(store.getState().town).toBe(before);
    expect(store.getState().importError).not.toBeNull();
  });
});
