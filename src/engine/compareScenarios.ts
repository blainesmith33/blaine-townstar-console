import type { Scenario } from '../domain/scenarios';

export interface ScenarioComparison {
  readonly status: 'not-implemented';
  readonly scenarioIds: readonly string[];
  readonly differences: readonly string[];
}

export const compareScenarios = (
  scenarios: readonly Scenario[],
): ScenarioComparison => ({
  status: 'not-implemented',
  scenarioIds: scenarios.map((scenario) => scenario.id),
  differences: [],
});
