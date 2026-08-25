import { referenceCountLabel, useReferenceImages } from './ReferenceImageContext';

export { ReferenceImageProvider, referenceCountLabel, useReferenceImages } from './ReferenceImageContext';

export function ReferenceImagePanel() {
  const {
    active,
    activeIndex,
    hidePanel,
    images,
    openPicker,
    removeActive,
    setActiveIndex,
    setZoom,
    togglePanel,
    visible,
    zoom,
  } = useReferenceImages();

  return (
    <>
      <button
        className="reference-toggle"
        onClick={togglePanel}
        title="Open local, session-only reference screenshots"
        type="button"
      >
        {visible ? 'Hide references' : 'References'} ({images.length})
      </button>
      {visible && (
        <aside className="reference-panel" aria-label="Local reference screenshots">
          <div className="reference-header">
            <div>
              <strong>Local references</strong>
              <small>{active?.name ?? 'No image selected'}</small>
            </div>
            <button aria-label="Hide reference panel" onClick={hidePanel} type="button">×</button>
          </div>
          <div className="reference-actions">
            <button onClick={openPicker} type="button">Add images</button>
            <button disabled={!active || activeIndex === 0} onClick={() => setActiveIndex(activeIndex - 1)} type="button">Previous</button>
            <button disabled={!active || activeIndex === images.length - 1} onClick={() => setActiveIndex(activeIndex + 1)} type="button">Next</button>
            <button disabled={!active} onClick={removeActive} type="button">Remove</button>
          </div>
          {active ? (
            <>
              <div className="reference-zoom-row">
                <button aria-label="Zoom reference out" onClick={() => setZoom(zoom - 0.25)} type="button">−</button>
                <input
                  aria-label="Reference image zoom"
                  max="3"
                  min="0.5"
                  onChange={(event) => setZoom(event.target.valueAsNumber)}
                  step="0.25"
                  type="range"
                  value={zoom}
                />
                <button aria-label="Zoom reference in" onClick={() => setZoom(zoom + 0.25)} type="button">+</button>
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <div className="reference-image-frame">
                <img alt={'Local reference: ' + active.name} src={active.url} style={{ transform: 'scale(' + zoom + ')' }} />
              </div>
            </>
          ) : (
            <div className="reference-empty">Select one or more screenshots from this device.</div>
          )}
          <p className="privacy-note">
            Selected images remain in this local browser session. They are not uploaded, saved in town JSON, or synchronized.
          </p>
          <span className="visually-hidden" aria-live="polite">{referenceCountLabel(images.length)}</span>
        </aside>
      )}
    </>
  );
}
