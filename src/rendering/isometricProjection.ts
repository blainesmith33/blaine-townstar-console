import type { Coordinate } from '../domain/coordinates';

export type CameraRotation = 0 | 90 | 180 | 270;

export interface ScreenPoint {
  readonly x: number;
  readonly y: number;
}

export interface ScreenBounds {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
  readonly width: number;
  readonly height: number;
}

export interface IsometricProjectionConfig {
  readonly tileHalfWidth: number;
  readonly tileHalfHeight: number;
  readonly originX: number;
  readonly originY: number;
}

export interface IsometricVisualPadding {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export const CAMERA_ROTATIONS: readonly CameraRotation[] = [0, 90, 180, 270];

export const DEFAULT_ISOMETRIC_PROJECTION: IsometricProjectionConfig = {
  tileHalfWidth: 48,
  tileHalfHeight: 24,
  originX: 0,
  originY: 0,
};

export const DEFAULT_ISOMETRIC_VISUAL_PADDING: IsometricVisualPadding = {
  left: 72,
  right: 72,
  top: 132,
  bottom: 70,
};

export const rotatedMapDimensions = (
  width: number,
  height: number,
  rotation: CameraRotation,
): { readonly width: number; readonly height: number } =>
  rotation === 90 || rotation === 270
    ? { width: height, height: width }
    : { width, height };

/** Rotate an authoritative grid coordinate for presentation only. */
export const rotateGridCoordinate = (
  coordinate: Coordinate,
  width: number,
  height: number,
  rotation: CameraRotation,
): Coordinate => {
  switch (rotation) {
    case 90:
      return { x: height - 1 - coordinate.y, y: coordinate.x };
    case 180:
      return { x: width - 1 - coordinate.x, y: height - 1 - coordinate.y };
    case 270:
      return { x: coordinate.y, y: width - 1 - coordinate.x };
    default:
      return { ...coordinate };
  }
};

/** Convert a presentation coordinate back to its unchanged authoritative coordinate. */
export const unrotateGridCoordinate = (
  coordinate: Coordinate,
  width: number,
  height: number,
  rotation: CameraRotation,
): Coordinate => {
  switch (rotation) {
    case 90:
      return { x: coordinate.y, y: height - 1 - coordinate.x };
    case 180:
      return { x: width - 1 - coordinate.x, y: height - 1 - coordinate.y };
    case 270:
      return { x: width - 1 - coordinate.y, y: coordinate.x };
    default:
      return { ...coordinate };
  }
};

const rotatedGridToIsometric = (
  coordinate: Coordinate,
  config: IsometricProjectionConfig,
): ScreenPoint => ({
  x:
    config.originX +
    (coordinate.x - coordinate.y) * config.tileHalfWidth,
  y:
    config.originY +
    (coordinate.x + coordinate.y) * config.tileHalfHeight,
});

export const gridToIsometric = (
  coordinate: Coordinate,
  width: number,
  height: number,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
  rotation: CameraRotation = 0,
): ScreenPoint =>
  rotatedGridToIsometric(
    rotateGridCoordinate(coordinate, width, height, rotation),
    config,
  );

export const isometricToRotatedGridFraction = (
  point: ScreenPoint,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
): ScreenPoint => {
  const horizontal = (point.x - config.originX) / config.tileHalfWidth;
  const vertical = (point.y - config.originY) / config.tileHalfHeight;
  return {
    x: (horizontal + vertical) / 2,
    y: (vertical - horizontal) / 2,
  };
};

export const tilePolygonPoints = (
  center: ScreenPoint,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
): readonly [ScreenPoint, ScreenPoint, ScreenPoint, ScreenPoint] => [
  { x: center.x, y: center.y - config.tileHalfHeight },
  { x: center.x + config.tileHalfWidth, y: center.y },
  { x: center.x, y: center.y + config.tileHalfHeight },
  { x: center.x - config.tileHalfWidth, y: center.y },
];

export const tilePolygonForCoordinate = (
  coordinate: Coordinate,
  width: number,
  height: number,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
  rotation: CameraRotation = 0,
): readonly [ScreenPoint, ScreenPoint, ScreenPoint, ScreenPoint] =>
  tilePolygonPoints(
    gridToIsometric(coordinate, width, height, config, rotation),
    config,
  );

export const polygonPointsAttribute = (
  points: readonly ScreenPoint[],
): string => points.map((point) => `${point.x},${point.y}`).join(' ');

export const isPointInIsometricTile = (
  point: ScreenPoint,
  center: ScreenPoint,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
  epsilon = 1e-9,
): boolean =>
  Math.abs(point.x - center.x) / config.tileHalfWidth +
    Math.abs(point.y - center.y) / config.tileHalfHeight <=
  1 + epsilon;

const coordinateInBounds = (
  coordinate: Coordinate,
  width: number,
  height: number,
): boolean =>
  coordinate.x >= 0 &&
  coordinate.y >= 0 &&
  coordinate.x < width &&
  coordinate.y < height;

/**
 * Resolve a screen point by testing actual tile diamonds. Exact shared edges use
 * the smaller rotated depth, then x/y, as a deterministic tie-breaker.
 */
export const isometricToGridCoordinate = (
  point: ScreenPoint,
  width: number,
  height: number,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
  rotation: CameraRotation = 0,
): Coordinate | null => {
  const fraction = isometricToRotatedGridFraction(point, config);
  const dimensions = rotatedMapDimensions(width, height, rotation);
  const baseX = Math.floor(fraction.x);
  const baseY = Math.floor(fraction.y);
  const candidates: Array<{
    coordinate: Coordinate;
    distance: number;
    depth: number;
  }> = [];

  for (let y = baseY - 1; y <= baseY + 2; y += 1) {
    for (let x = baseX - 1; x <= baseX + 2; x += 1) {
      const rotated = { x, y };
      if (!coordinateInBounds(rotated, dimensions.width, dimensions.height)) continue;
      const center = rotatedGridToIsometric(rotated, config);
      if (!isPointInIsometricTile(point, center, config)) continue;
      candidates.push({
        coordinate: rotated,
        distance:
          Math.abs(point.x - center.x) / config.tileHalfWidth +
          Math.abs(point.y - center.y) / config.tileHalfHeight,
        depth: rotated.x + rotated.y,
      });
    }
  }

  candidates.sort(
    (left, right) =>
      left.distance - right.distance ||
      left.depth - right.depth ||
      left.coordinate.x - right.coordinate.x ||
      left.coordinate.y - right.coordinate.y,
  );
  const selected = candidates[0]?.coordinate;
  return selected
    ? unrotateGridCoordinate(selected, width, height, rotation)
    : null;
};

export const mapIsometricExtents = (
  width: number,
  height: number,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
  rotation: CameraRotation = 0,
): ScreenBounds => {
  const dimensions = rotatedMapDimensions(width, height, rotation);
  const first = rotatedGridToIsometric({ x: 0, y: 0 }, config);
  const right = rotatedGridToIsometric(
    { x: Math.max(0, dimensions.width - 1), y: 0 },
    config,
  );
  const left = rotatedGridToIsometric(
    { x: 0, y: Math.max(0, dimensions.height - 1) },
    config,
  );
  const last = rotatedGridToIsometric(
    {
      x: Math.max(0, dimensions.width - 1),
      y: Math.max(0, dimensions.height - 1),
    },
    config,
  );
  const centers = [first, right, left, last];
  const minX = Math.min(...centers.map((point) => point.x)) - config.tileHalfWidth;
  const maxX = Math.max(...centers.map((point) => point.x)) + config.tileHalfWidth;
  const minY = Math.min(...centers.map((point) => point.y)) - config.tileHalfHeight;
  const maxY = Math.max(...centers.map((point) => point.y)) + config.tileHalfHeight;
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
};

/**
 * View bounds for the complete board plus worst-case generic object height,
 * labels, selection glow, and placement-preview callouts.
 */
export const mapIsometricVisualExtents = (
  width: number,
  height: number,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
  rotation: CameraRotation = 0,
  padding: IsometricVisualPadding = DEFAULT_ISOMETRIC_VISUAL_PADDING,
): ScreenBounds => {
  const map = mapIsometricExtents(width, height, config, rotation);
  const minX = map.minX - padding.left;
  const maxX = map.maxX + padding.right;
  const minY = map.minY - padding.top;
  const maxY = map.maxY + padding.bottom;
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
};

export const calculateIsometricAutoFitScale = (
  bounds: ScreenBounds,
  viewportWidth: number,
  viewportHeight: number,
): number => {
  if (
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(viewportHeight) ||
    viewportWidth <= 0 ||
    viewportHeight <= 0 ||
    bounds.width <= 0 ||
    bounds.height <= 0
  ) return 0;
  return Math.min(viewportWidth / bounds.width, viewportHeight / bounds.height);
};

export const tileScreenBounds = (
  coordinate: Coordinate,
  width: number,
  height: number,
  visualHeight = 0,
  config: IsometricProjectionConfig = DEFAULT_ISOMETRIC_PROJECTION,
  rotation: CameraRotation = 0,
): ScreenBounds => {
  const center = gridToIsometric(coordinate, width, height, config, rotation);
  const minX = center.x - config.tileHalfWidth;
  const maxX = center.x + config.tileHalfWidth;
  const minY = center.y - config.tileHalfHeight - visualHeight;
  const maxY = center.y + config.tileHalfHeight;
  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
};

export interface IsometricDepthEntry {
  readonly coordinate: Coordinate;
  readonly layer: number;
  readonly id: string;
}

export interface IsometricDepthKey {
  readonly depth: number;
  readonly rotatedX: number;
  readonly rotatedY: number;
  readonly layer: number;
  readonly id: string;
}

export const isometricDepthSortKey = (
  entry: IsometricDepthEntry,
  width: number,
  height: number,
  rotation: CameraRotation = 0,
): IsometricDepthKey => {
  const rotated = rotateGridCoordinate(entry.coordinate, width, height, rotation);
  return {
    depth: rotated.x + rotated.y,
    rotatedX: rotated.x,
    rotatedY: rotated.y,
    layer: entry.layer,
    id: entry.id,
  };
};

export const compareIsometricDepth = (
  left: IsometricDepthEntry,
  right: IsometricDepthEntry,
  width: number,
  height: number,
  rotation: CameraRotation = 0,
): number => {
  const a = isometricDepthSortKey(left, width, height, rotation);
  const b = isometricDepthSortKey(right, width, height, rotation);
  return (
    a.depth - b.depth ||
    a.rotatedX - b.rotatedX ||
    a.rotatedY - b.rotatedY ||
    a.layer - b.layer ||
    a.id.localeCompare(b.id)
  );
};

const directionAngle: Record<'top' | 'right' | 'bottom' | 'left', number> = {
  top: 0,
  right: 90,
  bottom: 180,
  left: 270,
};

export const visualNorthAngle = (
  direction: 'unassigned' | 'top' | 'right' | 'bottom' | 'left',
  rotation: CameraRotation,
): number | null =>
  direction === 'unassigned' ? null : (directionAngle[direction] + rotation) % 360;

export const rotateLeft = (rotation: CameraRotation): CameraRotation =>
  ((rotation + 270) % 360) as CameraRotation;

export const rotateRight = (rotation: CameraRotation): CameraRotation =>
  ((rotation + 90) % 360) as CameraRotation;
