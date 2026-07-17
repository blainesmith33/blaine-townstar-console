import { useTownStore } from '../../state/townStore';

export function ActionHistory() {
  const entries = useTownStore((state) => state.undoHistory);
  const redoCount = useTownStore((state) => state.redoHistory.length);

  return (
    <section className="panel-section history-panel">
      <div className="section-heading">
        <h2>Action history</h2>
        <span className="eyebrow">
          {entries.length} applied · {redoCount} redo
        </span>
      </div>
      {entries.length === 0 ? (
        <p className="empty-state">Terrain edits and resets will appear here.</p>
      ) : (
        <ol className="history-list">
          {[...entries].reverse().map((entry) => (
            <li key={entry.action.id}>
              <span className="history-index">r{entry.after.revision}</span>
              <span>{entry.description}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
