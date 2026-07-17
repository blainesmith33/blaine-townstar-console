import { useTownStore } from '../../state/townStore';

export function TileInspector() {
  const town = useTownStore((state) => state.town);
  const selectedTileId = useTownStore((state) => state.selectedTileId);
  const tile = town.map.tiles.find((candidate) => candidate.id === selectedTileId);
  const building = tile
    ? town.placedBuildings.find(
        (candidate) =>
          candidate.coordinate.x === tile.coordinate.x &&
          candidate.coordinate.y === tile.coordinate.y,
      )
    : undefined;

  return (
    <section className="panel-section inspector">
      <div className="section-heading">
        <h2>Tile inspector</h2>
        <span className="eyebrow">{tile ? 'Selected' : 'No selection'}</span>
      </div>
      {tile ? (
        <dl className="property-grid">
          <dt>Tile ID</dt>
          <dd>{tile.id}</dd>
          <dt>Coordinates</dt>
          <dd>
            x {tile.coordinate.x} · y {tile.coordinate.y}
          </dd>
          <dt>Terrain</dt>
          <dd>
            <span className={'inline-swatch terrain-' + tile.terrain} />
            {tile.terrain}
          </dd>
          <dt>Building</dt>
          <dd>{building ? building.definitionId : 'None'}</dd>
        </dl>
      ) : (
        <p className="empty-state">Click any tile to inspect its local editor state.</p>
      )}
    </section>
  );
}
