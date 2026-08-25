import { useInterfaceStore } from '../../state/interfaceStore';

export function HelpPanel() {
  const open = useInterfaceStore((state) => state.helpOpen);
  const close = useInterfaceStore((state) => state.closeHelp);
  if (!open) return null;
  return (
    <aside className="help-panel" aria-label="Town capture help">
      <div className="overlay-heading">
        <div><span className="eyebrow">Quick help</span><h2>Manual town capture</h2></div>
        <button aria-label="Close help" onClick={close} type="button">×</button>
      </div>
      <div className="help-content">
        <p><strong>Board size:</strong> a standard Townstar capture uses a 16×16 square board with 256 tiles. Custom dimensions remain available for exceptional maps.</p>
        <p><strong>Two views:</strong> Isometric is the primary game-like workspace. Technical Grid is the precise coordinate view. Both edit the same authoritative town.</p>
        <p><strong>Basic usage:</strong> use Inspect to select without editing. Ground mode changes only the visual tile category.</p>
        <p><strong>Place:</strong> choose a building or annotation in the left palette, then click its map tile.</p>
        <p><strong>Move:</strong> inspect a placed building, press Move building, then choose an unoccupied destination.</p>
        <p><strong>Remove:</strong> inspect a building and explicitly press Remove. Selecting it alone never deletes it.</p>
        <p><strong>Undo and redo:</strong> reverse or restore authoritative map changes. Opening this help or the guide is not history.</p>
        <p><strong>Camera:</strong> isometric rotation changes only presentation. Coordinates, buildings, history, saves, and north configuration do not move.</p>
        <p><strong>References:</strong> selected screenshots stay only in this browser session and are never put in town saves or exports.</p>
        <p><strong>Save locally:</strong> stores the authoritative town state in this browser.</p>
        <p><strong>Export JSON:</strong> downloads a user-controlled backup file without reference screenshots or guide progress.</p>
        <p className="privacy-note"><strong>Privacy:</strong> there is no upload, synchronization, screenshot recognition, or remote storage.</p>
      </div>
    </aside>
  );
}
