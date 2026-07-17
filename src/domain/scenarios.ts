import type { ResetTownAction, TownAction } from './actions';

export type ScenarioAction = Exclude<TownAction, ResetTownAction>;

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
