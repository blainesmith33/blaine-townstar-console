import { describe, expect, it } from 'vitest';
import type { SetTerrainAction, TownAction } from '../domain/actions';
import { createTown, getTile } from '../domain/townState';
import { applyAction } from '../engine/applyAction';
import { validateAction } from '../engine/validateAction';

const baseTown = () =>
  createTown({
    width: 4,
    height: 3,
    terrain: 'grass',
    timestamp: '2026-01-01T00:00:00.000Z',
  });

describe('applyAction', () => {
  it('changes terrain immutably', () => {
    const town = baseTown();
    const action: SetTerrainAction = {
      id: 'terrain-test',
      type: 'set-terrain',
      coordinate: { x: 2, y: 1 },
      terrain: 'water',
    };
    const result = applyAction(town, action, '2026-01-02T00:00:00.000Z');

    expect(getTile(result, action.coordinate)?.terrain).toBe('water');
    expect(getTile(town, action.coordinate)?.terrain).toBe('grass');
    expect(result.revision).toBe(1);
  });

  it('rejects an unsupported terrain action at runtime', () => {
    const invalid = {
      id: 'bad-terrain',
      type: 'set-terrain',
      coordinate: { x: 1, y: 1 },
      terrain: 'lava',
    } as unknown as TownAction;

    expect(validateAction(baseTown(), invalid)).toEqual({
      valid: false,
      errors: ['Terrain type is not supported.'],
    });
    expect(() => applyAction(baseTown(), invalid)).toThrow(
      'Terrain type is not supported',
    );
  });

  it('rejects invalid action coordinates', () => {
    const action: SetTerrainAction = {
      id: 'out-of-bounds',
      type: 'set-terrain',
      coordinate: { x: 4, y: 0 },
      terrain: 'dirt',
    };
    expect(() => applyAction(baseTown(), action)).toThrow(
      'Coordinate is outside the town map',
    );
  });

  it('applies the same action deterministically to equivalent states', () => {
    const action: SetTerrainAction = {
      id: 'deterministic',
      type: 'set-terrain',
      coordinate: { x: 0, y: 2 },
      terrain: 'blocked',
    };
    const first = applyAction(baseTown(), action, '2026-02-03T04:05:06.000Z');
    const second = applyAction(baseTown(), action, '2026-02-03T04:05:06.000Z');
    expect(first).toEqual(second);
  });
});
