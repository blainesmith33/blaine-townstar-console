import {
  BUILDING_DEFINITIONS,
  type BuildingDefinition,
} from '../../domain/buildings';
import { useTownStore } from '../../state/townStore';

function BuildingPaletteIcon({ definition }: { definition: BuildingDefinition }) {
  const color = definition.appearance.color;
  return (
    <svg aria-hidden="true" className="palette-svg" viewBox="0 0 32 32">
      {definition.appearance.shape === 'circle' && (
        <circle cx="16" cy="16" fill={color} r="11" />
      )}
      {definition.appearance.shape === 'diamond' && (
        <path d="M16 4 28 16 16 28 4 16Z" fill={color} />
      )}
      {definition.appearance.shape === 'house' && (
        <path d="M5 15 16 5l11 10v12H5Z" fill={color} />
      )}
      {definition.appearance.shape === 'field' && (
        <>
          <rect fill={color} height="22" rx="3" width="22" x="5" y="5" />
          <path d="M10 8v16M16 8v16M22 8v16" opacity=".45" stroke="#fff" />
        </>
      )}
      {definition.appearance.shape === 'square' && (
        <rect fill={color} height="22" rx="3" width="22" x="5" y="5" />
      )}
      <text className="palette-svg-label" textAnchor="middle" x="16" y="19">
        {definition.appearance.shortLabel}
      </text>
    </svg>
  );
}

export function BuildingPalette() {
  const town = useTownStore((state) => state.town);
  const selected = useTownStore((state) => state.selectedBuildingDefinitionId);
  const mode = useTownStore((state) => state.editorMode);
  const select = useTownStore((state) => state.selectBuildingDefinition);
  const cancel = useTownStore((state) => state.cancelActiveTool);

  return (
    <section className="panel-section" id="building-palette" tabIndex={-1}>
      <div className="section-heading">
        <h2>Buildings</h2>
        <span className="badge capture">Visual only</span>
      </div>
      <div className="building-palette">
        {BUILDING_DEFINITIONS.map((definition) => {
          const placed = town.placedBuildings.filter(
            (building) => building.definitionId === definition.id,
          ).length;
          const expected = town.expectedBuildingInventory.find(
            (item) => item.definitionId === definition.id,
          )?.expectedQuantity;
          return (
            <button
              aria-pressed={mode === 'place-building' && selected === definition.id}
              className={
                'building-button' +
                (mode === 'place-building' && selected === definition.id ? ' active' : '')
              }
              key={definition.id}
              onClick={() => select(definition.id)}
              title={definition.notes}
              type="button"
            >
              <BuildingPaletteIcon definition={definition} />
              <span className="palette-copy">
                <strong>{definition.name}</strong>
                <small>
                  {definition.category} · provisional 1×1 · {placed}/{expected ?? '—'} placed
                </small>
              </span>
            </button>
          );
        })}
      </div>
      {mode === 'place-building' && (
        <button className="cancel-tool" onClick={cancel} type="button">
          Cancel building placement
        </button>
      )}
      <p className="helper-text">
        Select a definition, then click an unoccupied tile. No mechanics are attached.
      </p>
    </section>
  );
}
