import { describe, expect, it } from 'vitest';
import { coordinateKey } from '../domain/coordinates';
import { createTown } from '../domain/townState';
import { TownStateSchema } from '../schemas';

describe('town creation', () => {
  it('creates configurable dimensions and one stable tile per coordinate', () => {
    const town = createTown({
      id: 'test-town',
      name: 'Test town',
      width: 7,
      height: 3,
      terrain: 'dirt',
      timestamp: '2026-01-01T00:00:00.000Z',
    });

    expect(town.map.width).toBe(7);
    expect(town.map.height).toBe(3);
    expect(town.map.tiles).toHaveLength(21);
    expect(town.map.tiles[20]).toEqual({
      id: 'tile-6-2',
      coordinate: { x: 6, y: 2 },
      terrain: 'dirt',
    });
    expect(TownStateSchema.safeParse(town).success).toBe(true);
  });

  it('creates unique coordinates', () => {
    const town = createTown({ width: 8, height: 5 });
    const keys = town.map.tiles.map((tile) => coordinateKey(tile.coordinate));
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('rejects invalid dimensions', () => {
    expect(() => createTown({ width: 0, height: 5 })).toThrow(
      'positive integers',
    );
    expect(() => createTown({ width: 4.5, height: 5 })).toThrow(
      'positive integers',
    );
  });
});
