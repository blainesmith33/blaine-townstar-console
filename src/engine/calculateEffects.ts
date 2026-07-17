import type { TownAction } from '../domain/actions';
import type { Coordinate } from '../domain/coordinates';
import type { TownState } from '../domain/townState';

export const EFFECT_CATEGORIES = [
  'spatial',
  'water-coverage',
  'road-access',
  'shade',
  'pollution',
  'worker-travel',
  'production-dependencies',
  'operating-costs',
  'construction-costs',
  'inventory',
] as const;

export type EffectCategory = (typeof EFFECT_CATEGORIES)[number];

export interface TownEffect {
  readonly category: EffectCategory;
  readonly coordinate?: Coordinate;
  readonly description: string;
}

export interface EffectsResult {
  readonly status: 'not-implemented';
  readonly effects: readonly TownEffect[];
}

export interface EffectsContext {
  readonly town: TownState;
  readonly action?: TownAction;
}

const notImplemented = (): EffectsResult => ({
  status: 'not-implemented',
  effects: [],
});

export const calculateSpatialEffects = (_context: EffectsContext): EffectsResult =>
  notImplemented();
export const calculateWaterCoverage = (_context: EffectsContext): EffectsResult =>
  notImplemented();
export const calculateRoadAccess = (_context: EffectsContext): EffectsResult =>
  notImplemented();
export const calculateShade = (_context: EffectsContext): EffectsResult =>
  notImplemented();
export const calculatePollution = (_context: EffectsContext): EffectsResult =>
  notImplemented();
export const calculateWorkerTravel = (_context: EffectsContext): EffectsResult =>
  notImplemented();
export const calculateProductionDependencies = (
  _context: EffectsContext,
): EffectsResult => notImplemented();
export const calculateOperatingCosts = (_context: EffectsContext): EffectsResult =>
  notImplemented();
export const calculateConstructionCosts = (
  _context: EffectsContext,
): EffectsResult => notImplemented();
export const calculateInventoryEffects = (
  _context: EffectsContext,
): EffectsResult => notImplemented();
