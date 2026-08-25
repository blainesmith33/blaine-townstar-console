import { useTownStore } from '../../state/townStore';

export function ScenarioPanel() {
  const town = useTownStore((state) => state.town);

  return (
    <section className="panel-section scenario-panel">
      <div className="section-heading">
        <h2>Scenarios</h2>
        <span className="badge muted">Disabled</span>
      </div>
      <dl className="property-grid compact">
        <dt>Active state</dt>
        <dd>{town.name}</dd>
        <dt>Mode</dt>
        <dd>Current Town Capture</dd>
        <dt>Status</dt>
        <dd>authoritative</dd>
      </dl>
      <div className="button-row">
        <button disabled type="button">Create scenario</button>
        <button disabled type="button">Compare</button>
      </div>
      <p className="helper-text">
        Scenario tools remain unavailable while this phase records the current town.
      </p>
    </section>
  );
}
