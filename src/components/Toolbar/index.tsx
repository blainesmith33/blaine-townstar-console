import { useRef, useState, type ChangeEvent } from 'react';
import { downloadTownFile } from '../../storage/townFile';
import { useCaptureGuideStore } from '../../state/captureGuideStore';
import { useInterfaceStore } from '../../state/interfaceStore';
import { useTownStore } from '../../state/townStore';
import { MapDimensionEditor } from '../MapDimensions';
import { useReferenceImages } from '../ReferenceImagePanel';

export function Toolbar() {
  const town = useTownStore((state) => state.town);
  const undoCount = useTownStore((state) => state.undoHistory.length);
  const redoCount = useTownStore((state) => state.redoHistory.length);
  const saveStatus = useTownStore((state) => state.saveStatus);
  const saveMessage = useTownStore((state) => state.saveMessage);
  const undo = useTownStore((state) => state.undo);
  const redo = useTownStore((state) => state.redo);
  const saveLocal = useTownStore((state) => state.saveLocal);
  const loadLocal = useTownStore((state) => state.loadLocal);
  const importJson = useTownStore((state) => state.importJson);
  const resetView = useTownStore((state) => state.resetView);
  const guideStatus = useCaptureGuideStore((state) => state.status);
  const startGuide = useCaptureGuideStore((state) => state.start);
  const resumeGuide = useCaptureGuideStore((state) => state.resume);
  const openHelp = useInterfaceStore((state) => state.openHelp);
  const preferredView = useInterfaceStore((state) => state.preferredView);
  const setPreferredView = useInterfaceStore((state) => state.setPreferredView);
  const resetIsometricView = useInterfaceStore((state) => state.resetIsometricView);
  const { images, showPanel } = useReferenceImages();
  const [dimensionsOpen, setDimensionsOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) importJson(await file.text());
    event.target.value = '';
  };

  return (
    <header className="toolbar">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">TS</span>
        <span>
          <strong>Townstar Console</strong>
          <small>Private local workspace</small>
        </span>
      </div>
      <div className="toolbar-group view-switch" aria-label="Town map view">
        <button
          aria-pressed={preferredView === 'isometric'}
          className={preferredView === 'isometric' ? 'active' : ''}
          onClick={() => setPreferredView('isometric')}
          title="Game-like isometric view of the authoritative town"
          type="button"
        >Isometric</button>
        <button
          aria-pressed={preferredView === 'technical-grid'}
          className={preferredView === 'technical-grid' ? 'active' : ''}
          onClick={() => setPreferredView('technical-grid')}
          title="Precise square-grid coordinate view of the same authoritative town"
          type="button"
        >Technical Grid</button>
      </div>
      <div className="toolbar-group primary-tools">
        <button className="capture-button" onClick={guideStatus === 'not-started' ? startGuide : resumeGuide} type="button">
          {guideStatus === 'not-started' ? 'Capture My Town' : 'Resume Capture Guide'}
        </button>
        <button onClick={showPanel} title="Open session-only local reference images" type="button">References ({images.length})</button>
        <button onClick={openHelp} type="button">Help</button>
      </div>
      <div className="toolbar-group map-size-control">
        <button onClick={() => setDimensionsOpen((open) => !open)} title="Change map size with confirmation" type="button">Map {town.map.width}×{town.map.height}</button>
        {dimensionsOpen && <div className="toolbar-popover"><strong>Map dimensions</strong><MapDimensionEditor onApplied={() => setDimensionsOpen(false)} /></div>}
      </div>
      <div className="toolbar-group history-tools">
        <button disabled={undoCount === 0} onClick={undo} title="Undo the latest authoritative town change" type="button">Undo</button>
        <button disabled={redoCount === 0} onClick={redo} title="Redo the latest undone town change" type="button">Redo</button>
      </div>
      <div className="toolbar-group file-tools">
        <button onClick={saveLocal} title="Store this authoritative town in this browser" type="button">Save</button>
        <button onClick={loadLocal} title="Load the authoritative town saved in this browser" type="button">Load</button>
        <button onClick={() => downloadTownFile(town)} title="Download a user-controlled JSON backup" type="button">Export</button>
        <button onClick={() => fileInput.current?.click()} title="Import a validated town JSON file" type="button">Import</button>
        <input
          accept="application/json,.json"
          className="visually-hidden"
          onChange={handleImport}
          ref={fileInput}
          type="file"
        />
        <button onClick={preferredView === 'isometric' ? resetIsometricView : resetView} title="Center the active map view and restore default zoom" type="button">Reset view</button>
      </div>
      <div className={'save-indicator status-' + saveStatus} title={saveMessage}>
        <span />
        {saveMessage}
      </div>
    </header>
  );
}
