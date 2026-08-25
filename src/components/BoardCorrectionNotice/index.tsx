import { useState } from 'react';
import {
  STANDARD_TOWNSTAR_BOARD_LABEL,
  STANDARD_TOWNSTAR_TILE_COUNT,
  isStandardTownstarBoard,
} from '../../domain/townDefaults';
import { useInterfaceStore } from '../../state/interfaceStore';
import { useTownStore } from '../../state/townStore';
import { downloadTownFile } from '../../storage/townFile';

export const boardSignature = (width: number, height: number): string =>
  `${width}×${height}`;

export const shouldShowBoardCorrection = (
  width: number,
  height: number,
  acknowledgedSignature: string | null,
): boolean =>
  !isStandardTownstarBoard(width, height) &&
  acknowledgedSignature !== boardSignature(width, height);

export function BoardCorrectionNotice() {
  const town = useTownStore((state) => state.town);
  const resetToStandardTown = useTownStore((state) => state.resetToStandardTown);
  const acknowledged = useInterfaceStore((state) => state.acknowledgedCustomMapSignature);
  const acknowledgeCustomMap = useInterfaceStore((state) => state.acknowledgeCustomMap);
  const clearCustomMapAcknowledgment = useInterfaceStore((state) => state.clearCustomMapAcknowledgment);
  const [confirming, setConfirming] = useState(false);

  if (!shouldShowBoardCorrection(town.map.width, town.map.height, acknowledged)) return null;

  return (
    <section className="board-correction-notice" aria-label="Townstar board-size correction" role="alert">
      <div>
        <span className="eyebrow">Board-size correction</span>
        <strong>Townstar uses a {STANDARD_TOWNSTAR_BOARD_LABEL} board. This capture is currently {town.map.width}×{town.map.height}.</strong>
        <p>Choose the standard board before beginning the real reconstruction, or explicitly keep this as a custom map.</p>
      </div>
      <div className="board-correction-actions">
        <button className="primary-button" onClick={() => setConfirming(true)} type="button">Reset to Townstar {STANDARD_TOWNSTAR_BOARD_LABEL}</button>
        <button onClick={() => acknowledgeCustomMap(town.map.width, town.map.height)} type="button">Keep current custom map</button>
        <button onClick={() => downloadTownFile(town)} type="button">Export current map first</button>
      </div>
      {confirming && (
        <div className="board-correction-confirmation" aria-label="Confirm standard Townstar board reset" role="alertdialog">
          <strong>Clear this captured layout and create {STANDARD_TOWNSTAR_TILE_COUNT} tiles?</strong>
          <p>All terrain edits, temporary building placements, and natural-feature annotations will be removed. Expected building inventory remains available, and descriptive metadata is preserved. This reset can be undone from ordinary history.</p>
          <div className="button-row">
            <button onClick={() => setConfirming(false)} type="button">Cancel</button>
            <button className="danger-button" onClick={() => { resetToStandardTown(); clearCustomMapAcknowledgment(); setConfirming(false); }} type="button">Confirm {STANDARD_TOWNSTAR_BOARD_LABEL} reset</button>
          </div>
        </div>
      )}
    </section>
  );
}
