import type { Coordinate } from './coordinates';

export interface BuildingDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly placeholder: boolean;
}

export interface PlacedBuilding {
  readonly id: string;
  readonly definitionId: string;
  readonly coordinate: Coordinate;
}

export const PLACEHOLDER_BUILDINGS: readonly BuildingDefinition[] = [
  {
    id: 'placeholder-structure',
    name: 'Generic structure',
    description: 'No Townstar mechanics are attached.',
    placeholder: true,
  },
];
