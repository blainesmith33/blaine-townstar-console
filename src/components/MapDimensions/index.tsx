import { useEffect, useState } from 'react';
import {
  STANDARD_TOWNSTAR_BOARD_LABEL,
  STANDARD_TOWNSTAR_HEIGHT,
  STANDARD_TOWNSTAR_TILE_COUNT,
  STANDARD_TOWNSTAR_WIDTH,
  isStandardTownstarBoard,
} from '../../domain/townDefaults';
import { useTownStore } from '../../state/townStore';
import { useInterfaceStore } from '../../state/interfaceStore';

export const requiresDimensionConfirmation = (
  currentWidth: number,
  currentHeight: number,
  nextWidth: number,
  nextHeight: number,
): boolean => currentWidth !== nextWidth || currentHeight !== nextHeight;

export function MapDimensionEditor({
  onApplied,
  preferStandard = false,
}: {
  readonly onApplied?: () => void;
  readonly preferStandard?: boolean;
}) {
  const town = useTownStore((state) => state.town);
  const newTown = useTownStore((state) => state.newTown);
  const resetToStandardTown = useTownStore((state) => state.resetToStandardTown);
  const clearCustomMapAcknowledgment = useInterfaceStore((state) => state.clearCustomMapAcknowledgment);
  const [mode, setMode] = useState<'standard' | 'custom'>(preferStandard ? 'standard' : isStandardTownstarBoard(town.map.width, town.map.height) ? 'standard' : 'custom');
  const [width, setWidth] = useState(preferStandard ? STANDARD_TOWNSTAR_WIDTH : town.map.width);
  const [height, setHeight] = useState(preferStandard ? STANDARD_TOWNSTAR_HEIGHT : town.map.height);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const standard = preferStandard || isStandardTownstarBoard(town.map.width, town.map.height);
    setMode(standard ? 'standard' : 'custom');
    setWidth(standard ? STANDARD_TOWNSTAR_WIDTH : town.map.width);
    setHeight(standard ? STANDARD_TOWNSTAR_HEIGHT : town.map.height);
    setConfirming(false);
  }, [preferStandard, town.map.height, town.map.width]);

  const valid = Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0;
  const changed = valid && requiresDimensionConfirmation(town.map.width, town.map.height, width, height);

  const confirmApply = () => {
    if (!valid || !changed) return;
    clearCustomMapAcknowledgment();
    if (mode === 'standard') resetToStandardTown();
    else newTown(width, height);
    setConfirming(false);
    onApplied?.();
  };

  const chooseStandard = () => {
    setMode('standard');
    setWidth(STANDARD_TOWNSTAR_WIDTH);
    setHeight(STANDARD_TOWNSTAR_HEIGHT);
    setConfirming(false);
  };

  const chooseCustom = () => {
    setMode('custom');
    setConfirming(false);
  };

  return (
    <div className="dimension-editor">
      <div className="dimension-choice" aria-label="Board dimension type">
        <button aria-pressed={mode === 'standard'} className={mode === 'standard' ? 'active' : ''} onClick={chooseStandard} type="button">Standard Townstar board: {STANDARD_TOWNSTAR_BOARD_LABEL}</button>
        <button aria-pressed={mode === 'custom'} className={mode === 'custom' ? 'active' : ''} onClick={chooseCustom} type="button">Custom dimensions</button>
      </div>
      <div className="dimension-fields">
        <label><span>Width</span><input aria-label="Map width" disabled={mode === 'standard'} min="1" onChange={(event) => setWidth(event.target.valueAsNumber)} type="number" value={width} /></label>
        <label><span>Height</span><input aria-label="Map height" disabled={mode === 'standard'} min="1" onChange={(event) => setHeight(event.target.valueAsNumber)} type="number" value={height} /></label>
      </div>
      <button disabled={!changed} onClick={() => setConfirming(true)} type="button">{mode === 'standard' ? `Reset to standard ${STANDARD_TOWNSTAR_BOARD_LABEL}` : 'Apply custom dimensions'}</button>
      {!valid && <p className="inline-warning" role="alert">Width and height must be positive whole numbers.</p>}
      {!changed && valid && <p className="helper-text">Current board: {town.map.width}×{town.map.height} ({town.map.tiles.length} tiles).</p>}
      {confirming && (
        <div className="confirmation-box" role="alertdialog" aria-label="Confirm map dimension reset">
          <strong>Reset the captured layout to {width}×{height}?</strong>
          {mode === 'standard' ? (
            <p>The captured tile layout, temporary buildings, and natural-feature annotations will be cleared. The new board contains {STANDARD_TOWNSTAR_TILE_COUNT} tiles. Expected inventory and descriptive metadata are preserved. This reset can be undone.</p>
          ) : (
            <p>Creating this custom board removes placed buildings, annotations, terrain edits, and entered metadata from the current map. This reset can be undone.</p>
          )}
          <div className="button-row">
            <button onClick={() => setConfirming(false)} type="button">Keep current map</button>
            <button className="danger-button" onClick={confirmApply} type="button">Confirm {mode === 'standard' ? STANDARD_TOWNSTAR_BOARD_LABEL : 'custom'} reset</button>
          </div>
        </div>
      )}
    </div>
  );
}
