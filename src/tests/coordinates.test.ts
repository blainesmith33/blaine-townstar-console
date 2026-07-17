import { describe, expect, it } from 'vitest';
import {
  isCoordinateInBounds,
  isIntegerCoordinate,
  tileIdFor,
} from '../domain/coordinates';

describe('coordinates', () => {
  it('derives stable tile IDs', () => {
    expect(tileIdFor({ x: 12, y: 7 })).toBe('tile-12-7');
    expect(tileIdFor({ x: 12, y: 7 })).toBe(tileIdFor({ x: 12, y: 7 }));
  });

  it('requires integer coordinates', () => {
    expect(isIntegerCoordinate({ x: 1, y: 2 })).toBe(true);
    expect(isIntegerCoordinate({ x: 1.2, y: 2 })).toBe(false);
  });

  it('validates coordinate bounds', () => {
    expect(isCoordinateInBounds({ x: 0, y: 0 }, 4, 3)).toBe(true);
    expect(isCoordinateInBounds({ x: 3, y: 2 }, 4, 3)).toBe(true);
    expect(isCoordinateInBounds({ x: 4, y: 2 }, 4, 3)).toBe(false);
    expect(isCoordinateInBounds({ x: -1, y: 0 }, 4, 3)).toBe(false);
  });
});
