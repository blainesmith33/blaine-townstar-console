import type { Coordinate } from './coordinates';

export const NATURAL_FEATURE_TYPES = [
  'tree',
  'rock',
  'pond',
  'mountain-cliff',
  'shoreline-map-edge',
  'empty-ground',
  'road',
] as const;

export type NaturalFeatureType = (typeof NATURAL_FEATURE_TYPES)[number];

export interface NaturalFeatureDefinition {
  readonly id: NaturalFeatureType;
  readonly name: string;
  readonly color: string;
  readonly shortLabel: string;
  readonly notes: string;
}

export interface NaturalFeature {
  readonly id: string;
  readonly type: NaturalFeatureType;
  readonly coordinate: Coordinate;
}

export const NATURAL_FEATURE_DEFINITIONS: readonly NaturalFeatureDefinition[] = [
  { id: 'tree', name: 'Tree', color: '#4f8b5c', shortLabel: 'T', notes: 'Spatial annotation only.' },
  { id: 'rock', name: 'Rock', color: '#8b929b', shortLabel: 'R', notes: 'Spatial annotation only.' },
  { id: 'pond', name: 'Pond', color: '#3b91ba', shortLabel: 'P', notes: 'Spatial annotation only.' },
  { id: 'mountain-cliff', name: 'Mountain / cliff', color: '#81766d', shortLabel: 'M', notes: 'Spatial annotation only.' },
  { id: 'shoreline-map-edge', name: 'Shoreline / map edge', color: '#58a8c8', shortLabel: 'S', notes: 'Spatial annotation only.' },
  { id: 'empty-ground', name: 'Empty ground', color: '#69747f', shortLabel: 'E', notes: 'Spatial annotation only.' },
  { id: 'road', name: 'Road', color: '#a88b68', shortLabel: 'Rd', notes: 'Spatial annotation only.' },
];

export const naturalFeatureIdFor = ({ x, y }: Coordinate): string =>
  'feature-' + x + '-' + y;

export const getNaturalFeatureDefinition = (
  type: NaturalFeatureType,
): NaturalFeatureDefinition =>
  NATURAL_FEATURE_DEFINITIONS.find((definition) => definition.id === type)!;
