import { ActionHistory } from '../components/ActionHistory';
import { ActiveToolSummary } from '../components/ActiveToolSummary';
import { BuildingInventory, CompactInventorySummary } from '../components/BuildingInventory';
import { BuildingPalette } from '../components/BuildingPalette';
import { BoardCorrectionNotice } from '../components/BoardCorrectionNotice';
import { CaptureGuide } from '../components/CaptureGuide';
import { CurrentTownCapture } from '../components/CurrentTownCapture';
import { HelpPanel } from '../components/HelpPanel';
import { IsometricTownView } from '../components/IsometricTownView';
import { NaturalFeaturePalette } from '../components/NaturalFeaturePalette';
import { ScenarioPanel } from '../components/ScenarioPanel';
import { TerrainPalette } from '../components/TerrainPalette';
import { TileInspector } from '../components/TileInspector';
import { Toolbar } from '../components/Toolbar';
import { TownGrid } from '../components/TownGrid';
import { useTownStore } from '../state/townStore';
import { useInterfaceStore } from '../state/interfaceStore';
import './App.css';

export function App() {
  const editorMode = useTownStore((state) => state.editorMode);
  const setEditorMode = useTownStore((state) => state.setEditorMode);
  const editorNotice = useTownStore((state) => state.editorNotice);
  const importError = useTownStore((state) => state.importError);
  const clearImportError = useTownStore((state) => state.clearImportError);
  const preferredView = useInterfaceStore((state) => state.preferredView);
  return (
    <div className="app-shell">
      <Toolbar />
      <CaptureGuide />
      <HelpPanel />
      <BoardCorrectionNotice />
      {importError && (
        <div className="error-banner" role="alert">
          <div>
            <strong>Town import was rejected.</strong>
            <pre>{importError}</pre>
            <span>The current town was preserved.</span>
          </div>
          <button onClick={clearImportError} type="button">Dismiss</button>
        </div>
      )}
      <main className="workspace">
        <aside className="left-panel side-panel">
          <ActiveToolSummary />
          <section className="panel-section mode-selector capture-mode-banner">
            <div className="section-heading">
              <h2>Current Town Capture</h2>
              <span className="badge authoritative">Authoritative</span>
            </div>
            <div className="segmented-control">
              <button
                className={editorMode === 'select' ? 'active' : ''}
                onClick={() => setEditorMode('select')}
                title="Select tiles and buildings without changing them"
                type="button"
              >
                Inspect
              </button>
              <button
                className={editorMode === 'paint-terrain' ? 'active' : ''}
                onClick={() => setEditorMode('paint-terrain')}
                title="Choose a neutral visual ground category to paint"
                type="button"
              >
                Ground
              </button>
            </div>
            {editorNotice && <p className="editor-notice" role="status">{editorNotice}</p>}
          </section>
          <BuildingPalette />
          <NaturalFeaturePalette />
          <TerrainPalette />
        </aside>
        {preferredView === 'isometric' ? <IsometricTownView /> : <TownGrid />}
        <aside className="right-panel side-panel">
          <CompactInventorySummary />
          <CurrentTownCapture />
          <BuildingInventory />
          <TileInspector />
          <ScenarioPanel />
          <ActionHistory />
        </aside>
      </main>
    </div>
  );
}
