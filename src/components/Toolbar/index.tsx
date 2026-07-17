import { useRef, useState, type ChangeEvent } from 'react';
import { downloadTownFile } from '../../storage/townFile';
import { useTownStore } from '../../state/townStore';

export function Toolbar() {
  const town = useTownStore((state) => state.town);
  const undoCount = useTownStore((state) => state.undoHistory.length);
  const redoCount = useTownStore((state) => state.redoHistory.length);
  const saveStatus = useTownStore((state) => state.saveStatus);
  const saveMessage = useTownStore((state) => state.saveMessage);
  const newTown = useTownStore((state) => state.newTown);
  const undo = useTownStore((state) => state.undo);
  const redo = useTownStore((state) => state.redo);
  const saveLocal = useTownStore((state) => state.saveLocal);
  const loadLocal = useTownStore((state) => state.loadLocal);
  const importJson = useTownStore((state) => state.importJson);
  const resetView = useTownStore((state) => state.resetView);
  const [width, setWidth] = useState(town.map.width);
  const [height, setHeight] = useState(town.map.height);
  const fileInput = useRef<HTMLInputElement>(null);

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) importJson(await file.text());
    event.target.value = '';
  };

  const resetTown = () => {
    if (
      Number.isInteger(width) &&
      Number.isInteger(height) &&
      width > 0 &&
      height > 0
    ) {
      newTown(width, height);
    }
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
      <div className="toolbar-group dimensions">
        <label>
          W
          <input
            aria-label="Town width"
            min="1"
            onChange={(event) => setWidth(event.target.valueAsNumber)}
            type="number"
            value={width}
          />
        </label>
        <label>
          H
          <input
            aria-label="Town height"
            min="1"
            onChange={(event) => setHeight(event.target.valueAsNumber)}
            type="number"
            value={height}
          />
        </label>
        <button onClick={resetTown} type="button">New / reset</button>
      </div>
      <div className="toolbar-group">
        <button disabled={undoCount === 0} onClick={undo} type="button">Undo</button>
        <button disabled={redoCount === 0} onClick={redo} type="button">Redo</button>
        <button onClick={saveLocal} type="button">Save locally</button>
        <button onClick={loadLocal} type="button">Load locally</button>
      </div>
      <div className="toolbar-group">
        <button onClick={() => downloadTownFile(town)} type="button">Export JSON</button>
        <button onClick={() => fileInput.current?.click()} type="button">Import JSON</button>
        <input
          accept="application/json,.json"
          className="visually-hidden"
          onChange={handleImport}
          ref={fileInput}
          type="file"
        />
        <button onClick={resetView} type="button">Reset view</button>
      </div>
      <div className={'save-indicator status-' + saveStatus} title={saveMessage}>
        <span />
        {saveMessage}
      </div>
    </header>
  );
}
