export interface Coordinate {
  readonly x: number;
  readonly y: number;
}

export const tileIdFor = ({ x, y }: Coordinate): string =>
  'tile-' + x + '-' + y;

export const coordinateKey = ({ x, y }: Coordinate): string => x + ',' + y;

export const isIntegerCoordinate = (coordinate: Coordinate): boolean =>
  Number.isInteger(coordinate.x) && Number.isInteger(coordinate.y);

export const isCoordinateInBounds = (
  coordinate: Coordinate,
  width: number,
  height: number,
): boolean =>
  isIntegerCoordinate(coordinate) &&
  coordinate.x >= 0 &&
  coordinate.y >= 0 &&
  coordinate.x < width &&
  coordinate.y < height;
