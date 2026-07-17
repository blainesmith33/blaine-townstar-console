import { ActionHistory } from '../components/ActionHistory';
import { BuildingPalette } from '../components/BuildingPalette';
import { ScenarioPanel } from '../components/ScenarioPanel';
import { TerrainPalette } from '../components/TerrainPalette';
import { TileInspector } from '../components/TileInspector';
import { Toolbar } from '../components/Toolbar';
import { TownGrid } from '../components/TownGrid';
import { useTownStore } from '../state/townStore';
import './App.css';

export function App() {
  const editorMode = useTownStore((state) => state.editorMode);
  const setEditorMode = useTownStore((state) => state.setEditorMode);
  const importError = useTownStore((state) => state.importError);
  const clearImportError = useTownStore((state) => state.clearImportError);

  return (
    <div className="app-shell">
      <Toolbar />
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
          <section className="panel-section mode-selector">
            <div className="section-heading"><h2>Editor mode</h2></div>
            <div className="segmented-control">
              <button
                className={editorMode === 'select' ? 'active' : ''}
                onClick={() => setEditorMode('select')}
                type="button"
              >
                Inspect
              </button>
              <button
                className={editorMode === 'paint-terrain' ? 'active' : ''}
                onClick={() => setEditorMode('paint-terrain')}
                type="button"
              >
                Paint
              </button>
            </div>
          </section>
          <TerrainPalette />
          <BuildingPalette />
        </aside>
        <TownGrid />
        <aside className="right-panel side-panel">
          <TileInspector />
          <ScenarioPanel />
          <ActionHistory />
        </aside>
      </main>
    </div>
  );
}
