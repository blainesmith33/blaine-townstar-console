export const TERRAIN_TYPES = [
  'empty',
  'grass',
  'dirt',
  'water',
  'blocked',
] as const;

export type TerrainType = (typeof TERRAIN_TYPES)[number];

export const isTerrainType = (value: unknown): value is TerrainType =>
  typeof value === 'string' &&
  TERRAIN_TYPES.includes(value as TerrainType);
