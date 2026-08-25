import type { Coordinate } from './coordinates';

export const BUILDING_DEFINITION_IDS = [
  'trade-depot',
  'fuel-storage',
  'builder-house',
  'wood-shed',
  'silo',
  'farm-house',
  'storehouse',
  'wheat-field',
] as const;

export type BuildingDefinitionId = (typeof BUILDING_DEFINITION_IDS)[number];
export type BuildingCategory =
  | 'commerce'
  | 'storage'
  | 'workforce'
  | 'agriculture';
export type BuildingShape = 'square' | 'circle' | 'diamond' | 'house' | 'field';
export type BuildingVerificationStatus = 'reconstruction-only';

export interface BuildingFootprint {
  readonly width: 1;
  readonly height: 1;
  readonly provisional: true;
}

export interface BuildingAppearance {
  readonly shape: BuildingShape;
  readonly color: string;
  readonly shortLabel: string;
}

export interface BuildingDefinition {
  readonly id: BuildingDefinitionId;
  readonly name: string;
  readonly category: BuildingCategory;
  readonly footprint: BuildingFootprint;
  readonly appearance: BuildingAppearance;
  readonly verificationStatus: BuildingVerificationStatus;
  readonly notes?: string;
}

export interface PlacedBuilding {
  readonly id: string;
  readonly definitionId: BuildingDefinitionId;
  readonly coordinate: Coordinate;
}

const provisionalFootprint: BuildingFootprint = {
  width: 1,
  height: 1,
  provisional: true,
};

export const BUILDING_DEFINITIONS: readonly BuildingDefinition[] = [
  {
    id: 'trade-depot',
    name: 'Trade Depot',
    category: 'commerce',
    footprint: provisionalFootprint,
    appearance: { shape: 'diamond', color: '#4f8fc8', shortLabel: 'TD' },
    verificationStatus: 'reconstruction-only',
    notes: 'Observed inventory identity and quantity only; no mechanics attached.',
  },
  {
    id: 'fuel-storage',
    name: 'Fuel Storage',
    category: 'storage',
    footprint: provisionalFootprint,
    appearance: { shape: 'circle', color: '#b47b43', shortLabel: 'FS' },
    verificationStatus: 'reconstruction-only',
    notes: 'Observed inventory identity and quantity only; no mechanics attached.',
  },
  {
    id: 'builder-house',
    name: 'Builder House',
    category: 'workforce',
    footprint: provisionalFootprint,
    appearance: { shape: 'house', color: '#8f78bf', shortLabel: 'BH' },
    verificationStatus: 'reconstruction-only',
    notes: 'Observed inventory identity and quantity only; no mechanics attached.',
  },
  {
    id: 'wood-shed',
    name: 'Wood Shed',
    category: 'storage',
    footprint: provisionalFootprint,
    appearance: { shape: 'square', color: '#8e6848', shortLabel: 'WS' },
    verificationStatus: 'reconstruction-only',
    notes: 'Observed inventory identity and quantity only; no mechanics attached.',
  },
  {
    id: 'silo',
    name: 'Silo',
    category: 'storage',
    footprint: provisionalFootprint,
    appearance: { shape: 'circle', color: '#8996a8', shortLabel: 'SI' },
    verificationStatus: 'reconstruction-only',
    notes: 'Observed inventory identity and quantity only; no mechanics attached.',
  },
  {
    id: 'farm-house',
    name: 'Farm House',
    category: 'agriculture',
    footprint: provisionalFootprint,
    appearance: { shape: 'house', color: '#b56565', shortLabel: 'FH' },
    verificationStatus: 'reconstruction-only',
    notes: 'Observed inventory identity and quantity only; no mechanics attached.',
  },
  {
    id: 'storehouse',
    name: 'Storehouse',
    category: 'storage',
    footprint: provisionalFootprint,
    appearance: { shape: 'square', color: '#5d8292', shortLabel: 'ST' },
    verificationStatus: 'reconstruction-only',
    notes: 'Observed inventory identity and quantity only; no mechanics attached.',
  },
  {
    id: 'wheat-field',
    name: 'Wheat Field',
    category: 'agriculture',
    footprint: provisionalFootprint,
    appearance: { shape: 'field', color: '#b99a42', shortLabel: 'WF' },
    verificationStatus: 'reconstruction-only',
    notes: 'Observed inventory identity and quantity only; no mechanics attached.',
  },
];

export interface ExpectedBuildingInventoryItem {
  readonly definitionId: BuildingDefinitionId;
  readonly expectedQuantity: number;
}

export const INITIAL_EXPECTED_BUILDING_INVENTORY: readonly ExpectedBuildingInventoryItem[] = [
  { definitionId: 'trade-depot', expectedQuantity: 1 },
  { definitionId: 'fuel-storage', expectedQuantity: 1 },
  { definitionId: 'builder-house', expectedQuantity: 1 },
  { definitionId: 'wood-shed', expectedQuantity: 1 },
  { definitionId: 'silo', expectedQuantity: 1 },
  { definitionId: 'farm-house', expectedQuantity: 1 },
  { definitionId: 'storehouse', expectedQuantity: 1 },
  { definitionId: 'wheat-field', expectedQuantity: 2 },
];

export const getBuildingDefinition = (
  definitionId: string,
): BuildingDefinition | undefined =>
  BUILDING_DEFINITIONS.find((definition) => definition.id === definitionId);

export type InventoryStatus = 'complete' | 'missing' | 'excess';

export interface BuildingInventorySummaryItem extends ExpectedBuildingInventoryItem {
  readonly name: string;
  readonly placedQuantity: number;
  readonly difference: number;
  readonly status: InventoryStatus;
}

export interface BuildingInventoryTotals {
  readonly placed: number;
  readonly expected: number;
  readonly missing: number;
  readonly excess: number;
}

export const summarizeBuildingInventory = (
  expected: readonly ExpectedBuildingInventoryItem[],
  placed: readonly PlacedBuilding[],
): readonly BuildingInventorySummaryItem[] =>
  expected.map((item) => {
    const placedQuantity = placed.filter(
      (building) => building.definitionId === item.definitionId,
    ).length;
    const difference = placedQuantity - item.expectedQuantity;
    return {
      ...item,
      name: getBuildingDefinition(item.definitionId)?.name ?? item.definitionId,
      placedQuantity,
      difference,
      status: difference === 0 ? 'complete' : difference < 0 ? 'missing' : 'excess',
    };
  });

export const calculateBuildingInventoryTotals = (
  summary: readonly BuildingInventorySummaryItem[],
): BuildingInventoryTotals =>
  summary.reduce<BuildingInventoryTotals>(
    (totals, item) => ({
      placed: totals.placed + item.placedQuantity,
      expected: totals.expected + item.expectedQuantity,
      missing: totals.missing + Math.max(0, -item.difference),
      excess: totals.excess + Math.max(0, item.difference),
    }),
    { placed: 0, expected: 0, missing: 0, excess: 0 },
  );
