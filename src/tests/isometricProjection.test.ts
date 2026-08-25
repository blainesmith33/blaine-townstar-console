import { describe, expect, it } from 'vitest';
import {
  compareIsometricDepth,
  calculateIsometricAutoFitScale,
  DEFAULT_ISOMETRIC_PROJECTION,
  gridToIsometric,
  isometricToGridCoordinate,
  isPointInIsometricTile,
  mapIsometricExtents,
  mapIsometricVisualExtents,
  rotateGridCoordinate,
  tilePolygonForCoordinate,
  tileScreenBounds,
  unrotateGridCoordinate,
  visualNorthAngle,
  type CameraRotation,
} from '../rendering/isometricProjection';
import {
  STANDARD_TOWNSTAR_HEIGHT,
  STANDARD_TOWNSTAR_WIDTH,
} from '../domain/townDefaults';

describe('isometric projection', () => {
  it('projects authoritative grid coordinates deterministically', () => {
    expect(gridToIsometric({ x: 3, y: 1 }, 12, 12)).toEqual({ x: 96, y: 96 });
    expect(gridToIsometric({ x: 3, y: 1 }, 12, 12)).toEqual(
      gridToIsometric({ x: 3, y: 1 }, 12, 12),
    );
  });

  it('inverts projected tile centers for every map coordinate', () => {
    for (let y = 0; y < 5; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const coordinate = { x, y };
        expect(isometricToGridCoordinate(gridToIsometric(coordinate, 7, 5), 7, 5)).toEqual(coordinate);
      }
    }
  });

  it('generates the four deterministic diamond vertices', () => {
    expect(tilePolygonForCoordinate({ x: 0, y: 0 }, 2, 2)).toEqual([
      { x: 0, y: -24 },
      { x: 48, y: 0 },
      { x: 0, y: 24 },
      { x: -48, y: 0 },
    ]);
  });

  it('calculates exact map extents and screen-space bounds', () => {
    expect(mapIsometricExtents(2, 2)).toEqual({
      minX: -96,
      minY: -24,
      maxX: 96,
      maxY: 72,
      width: 192,
      height: 96,
    });
    expect(tileScreenBounds({ x: 1, y: 0 }, 2, 2, 50)).toEqual({
      minX: 0,
      minY: -50,
      maxX: 96,
      maxY: 48,
      width: 96,
      height: 98,
    });
  });

  it('rotates and unrotates coordinates for all four camera rotations', () => {
    const coordinate = { x: 1, y: 2 };
    const expected = new Map<CameraRotation, { x: number; y: number }>([
      [0, { x: 1, y: 2 }],
      [90, { x: 0, y: 1 }],
      [180, { x: 2, y: 0 }],
      [270, { x: 2, y: 2 }],
    ]);
    for (const [rotation, rotated] of expected) {
      expect(rotateGridCoordinate(coordinate, 4, 3, rotation)).toEqual(rotated);
      expect(unrotateGridCoordinate(rotated, 4, 3, rotation)).toEqual(coordinate);
      expect(isometricToGridCoordinate(gridToIsometric(coordinate, 4, 3, DEFAULT_ISOMETRIC_PROJECTION, rotation), 4, 3, DEFAULT_ISOMETRIC_PROJECTION, rotation)).toEqual(coordinate);
    }
  });

  it('does not mutate coordinates during rotation', () => {
    const coordinate = Object.freeze({ x: 2, y: 1 });
    rotateGridCoordinate(coordinate, 5, 4, 270);
    expect(coordinate).toEqual({ x: 2, y: 1 });
  });

  it('uses stable back-to-front depth ordering with ID tie-breakers', () => {
    const entries = [
      { coordinate: { x: 1, y: 1 }, layer: 3, id: 'b' },
      { coordinate: { x: 0, y: 0 }, layer: 3, id: 'z' },
      { coordinate: { x: 1, y: 1 }, layer: 2, id: 'c' },
      { coordinate: { x: 1, y: 1 }, layer: 3, id: 'a' },
    ];
    expect([...entries].sort((a, b) => compareIsometricDepth(a, b, 4, 4)).map((entry) => entry.id)).toEqual(['z', 'c', 'a', 'b']);
  });

  it('resolves points near a shared diamond boundary deterministically', () => {
    const sharedEdge = { x: 24, y: 12 };
    expect(isPointInIsometricTile(sharedEdge, gridToIsometric({ x: 0, y: 0 }, 3, 3))).toBe(true);
    expect(isPointInIsometricTile(sharedEdge, gridToIsometric({ x: 1, y: 0 }, 3, 3))).toBe(true);
    expect(isometricToGridCoordinate(sharedEdge, 3, 3)).toEqual({ x: 0, y: 0 });
    expect(isometricToGridCoordinate({ x: 25, y: 13 }, 3, 3)).toEqual({ x: 1, y: 0 });
    expect(isometricToGridCoordinate({ x: 23, y: 11 }, 3, 3)).toEqual({ x: 0, y: 0 });
  });

  it('rejects screen points outside every map diamond', () => {
    expect(isometricToGridCoordinate({ x: 900, y: -500 }, 3, 3)).toBeNull();
  });

  it('keeps configured north coherent with camera rotation', () => {
    expect(visualNorthAngle('top', 0)).toBe(0);
    expect(visualNorthAngle('top', 90)).toBe(90);
    expect(visualNorthAngle('left', 270)).toBe(180);
    expect(visualNorthAngle('unassigned', 180)).toBeNull();
  });

  it('includes every standard-board tile in visual extents at all camera rotations', () => {
    const rotations: CameraRotation[] = [0, 90, 180, 270];
    for (const rotation of rotations) {
      const bounds = mapIsometricVisualExtents(STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT, undefined, rotation);
      for (let y = 0; y < STANDARD_TOWNSTAR_HEIGHT; y += 1) {
        for (let x = 0; x < STANDARD_TOWNSTAR_WIDTH; x += 1) {
          const point = gridToIsometric({ x, y }, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT, undefined, rotation);
          expect(point.x).toBeGreaterThan(bounds.minX);
          expect(point.x).toBeLessThan(bounds.maxX);
          expect(point.y).toBeGreaterThan(bounds.minY);
          expect(point.y).toBeLessThan(bounds.maxY);
        }
      }
      const scale = calculateIsometricAutoFitScale(bounds, 1288, 942);
      expect(Number.isFinite(scale)).toBe(true);
      expect(scale).toBeGreaterThan(0);
    }
  });

  it('inverse-projects all four standard-board corners including tile 15,15', () => {
    const corners = [{ x: 0, y: 0 }, { x: 15, y: 0 }, { x: 0, y: 15 }, { x: 15, y: 15 }];
    for (const rotation of [0, 90, 180, 270] as const) {
      for (const coordinate of corners) {
        const point = gridToIsometric(coordinate, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT, undefined, rotation);
        expect(isometricToGridCoordinate(point, STANDARD_TOWNSTAR_WIDTH, STANDARD_TOWNSTAR_HEIGHT, undefined, rotation)).toEqual(coordinate);
      }
    }
  });
});
