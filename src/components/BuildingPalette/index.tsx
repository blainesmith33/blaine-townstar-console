import { PLACEHOLDER_BUILDINGS } from '../../domain/buildings';

export function BuildingPalette() {
  return (
    <section className="panel-section">
      <div className="section-heading">
        <h2>Buildings</h2>
        <span className="badge muted">Placeholder</span>
      </div>
      {PLACEHOLDER_BUILDINGS.map((building) => (
        <button
          className="building-placeholder"
          disabled
          key={building.id}
          title="Building placement is deferred until verified definitions exist."
          type="button"
        >
          <span className="placeholder-shape" aria-hidden="true" />
          <span>
            <strong>{building.name}</strong>
            <small>{building.description}</small>
          </span>
        </button>
      ))}
    </section>
  );
}
