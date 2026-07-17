import { TERRAIN_TYPES, type TerrainType } from '../../domain/terrain';
import { useTownStore } from '../../state/townStore';

const labels: Record<TerrainType, string> = {
  empty: 'Empty',
  grass: 'Grass',
  dirt: 'Dirt',
  water: 'Water',
  blocked: 'Blocked',
};

export function TerrainPalette() {
  const selected = useTownStore((state) => state.selectedTerrain);
  const mode = useTownStore((state) => state.editorMode);
  const select = useTownStore((state) => state.setSelectedTerrain);

  return (
    <section className="panel-section">
      <div className="section-heading">
        <h2>Terrain</h2>
        <span className="eyebrow">Editor categories</span>
      </div>
      <div className="terrain-palette">
        {TERRAIN_TYPES.map((terrain) => (
          <button
            className={
              'terrain-button terrain-' +
              terrain +
              (mode === 'paint-terrain' && selected === terrain ? ' active' : '')
            }
            key={terrain}
            onClick={() => select(terrain)}
            type="button"
          >
            <span className="terrain-swatch" aria-hidden="true" />
            {labels[terrain]}
          </button>
        ))}
      </div>
      <p className="helper-text">Choose a category, then click tiles to paint.</p>
    </section>
  );
}
