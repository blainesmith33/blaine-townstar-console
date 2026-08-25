import { useEffect, useState } from 'react';
import type { CurrentTownMetadata } from '../../domain/townState';
import { NORTH_DIRECTIONS } from '../../domain/townState';
import { useTownStore } from '../../state/townStore';

const optionalCount = (value: string): number | null =>
  value === '' ? null : Number(value);

export function CurrentTownCapture() {
  const town = useTownStore((state) => state.town);
  const updateMetadata = useTownStore((state) => state.updateMetadata);
  const setNorthDirection = useTownStore((state) => state.setNorthDirection);
  const setDisplaySettings = useTownStore((state) => state.setDisplaySettings);
  const [draft, setDraft] = useState<CurrentTownMetadata>(town.metadata);

  useEffect(() => setDraft(town.metadata), [town.metadata]);

  const commitMetadata = () => updateMetadata(draft);
  const toggle = (key: keyof typeof town.displaySettings) =>
    setDisplaySettings({
      ...town.displaySettings,
      [key]: !town.displaySettings[key],
    });

  return (
    <section className="panel-section capture-panel">
      <div className="section-heading">
        <h2>Current Town Capture</h2>
        <span className="badge authoritative">Authoritative</span>
      </div>
      <div className="metadata-grid">
        <label>
          <span>Cash</span>
          <input
            min="0"
            onBlur={commitMetadata}
            onChange={(event) => setDraft({ ...draft, cash: Number(event.target.value) })}
            type="number"
            value={draft.cash}
          />
        </label>
        {(['fuel', 'wood', 'wheat'] as const).map((key) => (
          <label key={key}>
            <span>{key[0].toUpperCase() + key.slice(1)} <em>optional</em></span>
            <input
              min="0"
              onBlur={commitMetadata}
              onChange={(event) => setDraft({ ...draft, [key]: optionalCount(event.target.value) })}
              placeholder="Unknown"
              step="1"
              type="number"
              value={draft[key] ?? ''}
            />
          </label>
        ))}
        <label className="notes-field">
          <span>Other inventory notes</span>
          <textarea
            onBlur={commitMetadata}
            onChange={(event) => setDraft({ ...draft, otherInventoryNotes: event.target.value })}
            placeholder="Only enter values you have observed."
            rows={3}
            value={draft.otherInventoryNotes}
          />
        </label>
      </div>
      <div className="orientation-row">
        <label>
          North direction
          <select
            onChange={(event) => setNorthDirection(event.target.value as typeof town.coordinateSettings.northDirection)}
            value={town.coordinateSettings.northDirection}
          >
            {NORTH_DIRECTIONS.map((direction) => (
              <option key={direction} value={direction}>
                {direction === 'unassigned' ? 'Not assigned' : direction}
              </option>
            ))}
          </select>
        </label>
        <span className={'north-indicator north-' + town.coordinateSettings.northDirection} aria-label={'North direction: ' + town.coordinateSettings.northDirection}>
          <b>N</b><i>↑</i>
        </span>
      </div>
      <div className="toggle-list">
        <label><input checked={town.displaySettings.showCoordinateOverlay} onChange={() => toggle('showCoordinateOverlay')} type="checkbox" /> Coordinates</label>
        <label><input checked={town.displaySettings.showBuildingLabels} onChange={() => toggle('showBuildingLabels')} type="checkbox" /> Building labels</label>
        <label><input checked={town.displaySettings.showNaturalFeatureLabels} onChange={() => toggle('showNaturalFeatureLabels')} type="checkbox" /> Feature labels</label>
      </div>
      <p className="helper-text">
        Origin is top-left (0,0). x increases right; y increases down. North is not assumed.
      </p>
    </section>
  );
}
