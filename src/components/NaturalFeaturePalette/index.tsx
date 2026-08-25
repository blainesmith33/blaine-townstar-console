import {
  NATURAL_FEATURE_DEFINITIONS,
  type NaturalFeatureDefinition,
} from '../../domain/naturalFeatures';
import { useTownStore } from '../../state/townStore';

function FeatureIcon({ definition }: { definition: NaturalFeatureDefinition }) {
  return (
    <svg aria-hidden="true" className="feature-palette-svg" viewBox="0 0 28 28">
      {definition.id === 'tree' && (
        <><circle cx="14" cy="10" fill={definition.color} r="7" /><path d="M12 15h4v9h-4z" fill="#74533c" /></>
      )}
      {definition.id === 'rock' && <path d="M5 21 8 9l8-5 8 8-3 10Z" fill={definition.color} />}
      {definition.id === 'pond' && <ellipse cx="14" cy="15" fill={definition.color} rx="11" ry="7" />}
      {definition.id === 'mountain-cliff' && <path d="m3 23 10-19 5 9 3-4 5 14Z" fill={definition.color} />}
      {definition.id === 'shoreline-map-edge' && <path d="M3 7c6 6 8-4 13 2s6-2 9 2v12H3Z" fill={definition.color} />}
      {definition.id === 'empty-ground' && <circle cx="14" cy="14" fill="none" r="9" stroke={definition.color} strokeDasharray="2 3" />}
      {definition.id === 'road' && <path d="M3 19 25 8" stroke={definition.color} strokeLinecap="round" strokeWidth="7" />}
    </svg>
  );
}

export function NaturalFeaturePalette() {
  const selected = useTownStore((state) => state.selectedNaturalFeatureType);
  const mode = useTownStore((state) => state.editorMode);
  const select = useTownStore((state) => state.selectNaturalFeature);
  const cancel = useTownStore((state) => state.cancelActiveTool);

  return (
    <section className="panel-section" id="natural-feature-palette" tabIndex={-1}>
      <div className="section-heading">
        <h2>Natural features</h2>
        <span className="badge muted">Annotations</span>
      </div>
      <div className="feature-palette">
        {NATURAL_FEATURE_DEFINITIONS.map((definition) => (
          <button
            aria-pressed={
              mode === 'place-natural-feature' && selected === definition.id
            }
            className={
              'feature-button' +
              (mode === 'place-natural-feature' && selected === definition.id
                ? ' active'
                : '')
            }
            key={definition.id}
            onClick={() => select(definition.id)}
            title={`Place ${definition.name} as a visual annotation with no mechanics`}
            type="button"
          >
            <FeatureIcon definition={definition} />
            <span>{definition.name}</span>
          </button>
        ))}
      </div>
      {mode === 'place-natural-feature' && (
        <button className="cancel-tool" onClick={cancel} type="button">
          Cancel feature tool
        </button>
      )}
      <p className="helper-text">Spatial annotations only; no gameplay effects.</p>
    </section>
  );
}
