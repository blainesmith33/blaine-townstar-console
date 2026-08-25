import {
  calculateBuildingInventoryTotals,
  summarizeBuildingInventory,
} from '../../domain/buildings';
import { useTownStore } from '../../state/townStore';

export function BuildingInventory() {
  const town = useTownStore((state) => state.town);
  const summary = summarizeBuildingInventory(
    town.expectedBuildingInventory,
    town.placedBuildings,
  );

  return (
    <section className="panel-section inventory-panel">
      <div className="section-heading">
        <h2>Building inventory</h2>
        <span className="eyebrow">
          {town.placedBuildings.length}/{summary.reduce((total, item) => total + item.expectedQuantity, 0)} placed
        </span>
      </div>
      <div className="inventory-table" role="table" aria-label="Expected and placed building inventory">
        <div className="inventory-row inventory-head" role="row">
          <span role="columnheader">Building</span>
          <span role="columnheader">Exp.</span>
          <span role="columnheader">Map</span>
          <span role="columnheader">Δ</span>
        </div>
        {summary.map((item) => (
          <div className={'inventory-row status-' + item.status} key={item.definitionId} role="row">
            <span role="cell">{item.name}</span>
            <span role="cell">{item.expectedQuantity}</span>
            <span role="cell">{item.placedQuantity}</span>
            <span role="cell" title={item.status}>
              {item.difference > 0 ? '+' : ''}{item.difference}
            </span>
          </div>
        ))}
      </div>
      <p className="helper-text">Green is complete, amber is missing, red is excess.</p>
    </section>
  );
}

export function CompactInventorySummary() {
  const town = useTownStore((state) => state.town);
  const totals = calculateBuildingInventoryTotals(
    summarizeBuildingInventory(town.expectedBuildingInventory, town.placedBuildings),
  );
  return (
    <section className="compact-inventory" aria-label="Compact building inventory summary">
      <div><strong>{totals.placed}/{totals.expected}</strong><span>Placed</span></div>
      <div className={totals.missing ? 'attention' : ''}><strong>{totals.missing}</strong><span>Missing</span></div>
      <div className={totals.excess ? 'error' : ''}><strong>{totals.excess}</strong><span>Excess</span></div>
    </section>
  );
}
