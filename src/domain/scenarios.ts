import type {
  MoveBuildingAction,
  PlaceBuildingAction,
  RemoveBuildingAction,
  RemoveNaturalFeatureAction,
  SetNaturalFeatureAction,
  SetTerrainAction,
} from './actions';

export type ScenarioAction =
  | SetTerrainAction
  | PlaceBuildingAction
  | RemoveBuildingAction
  | MoveBuildingAction
  | SetNaturalFeatureAction
  | RemoveNaturalFeatureAction;

export const SCENARIO_STATUSES = [
  'authoritative',
  'draft',
  'ready',
  'archived',
] as const;

export type ScenarioStatus = (typeof SCENARIO_STATUSES)[number];

export interface Scenario {
  readonly id: string;
  readonly name: string;
  readonly status: ScenarioStatus;
  readonly baseTownRevision: number;
  readonly actions: readonly ScenarioAction[];
  readonly createdAt: string;
  readonly updatedAt: string;
}
