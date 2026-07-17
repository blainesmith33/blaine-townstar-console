import { useTownStore } from '../../state/townStore';

export function ScenarioPanel() {
  const town = useTownStore((state) => state.town);
  const scenario = town.scenarios.find(
    (candidate) => candidate.id === town.currentScenarioId,
  );

  return (
    <section className="panel-section">
      <div className="section-heading">
        <h2>Scenario</h2>
        <span className="badge authoritative">Authoritative</span>
      </div>
      <dl className="property-grid compact">
        <dt>Current town</dt>
        <dd>{town.name}</dd>
        <dt>Scenario</dt>
        <dd>{scenario?.name ?? 'Current town'}</dd>
        <dt>Status</dt>
        <dd>{scenario?.status ?? 'authoritative'}</dd>
      </dl>
      <div className="button-row">
        <button disabled type="button">Create scenario</button>
        <button disabled type="button">Compare</button>
      </div>
      <p className="helper-text">
        Branching will copy an authoritative snapshot and keep edits independent.
      </p>
    </section>
  );
}
