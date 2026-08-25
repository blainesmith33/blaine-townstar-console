import { getBuildingDefinition } from '../../domain/buildings';
import { getNaturalFeatureDefinition } from '../../domain/naturalFeatures';
import { useTownStore } from '../../state/townStore';

export function TileInspector() {
  const town = useTownStore((state) => state.town);
  const selectedTileId = useTownStore((state) => state.selectedTileId);
  const selectedBuildingId = useTownStore((state) => state.selectedBuildingId);
  const beginMoveBuilding = useTownStore((state) => state.beginMoveBuilding);
  const removeBuilding = useTownStore((state) => state.removeBuilding);
  const removeNaturalFeature = useTownStore((state) => state.removeNaturalFeature);
  const tile = town.map.tiles.find((candidate) => candidate.id === selectedTileId);
  const building = town.placedBuildings.find(
    (candidate) =>
      candidate.id === selectedBuildingId ||
      (tile &&
        candidate.coordinate.x === tile.coordinate.x &&
        candidate.coordinate.y === tile.coordinate.y),
  );
  const buildingDefinition = building
    ? getBuildingDefinition(building.definitionId)
    : undefined;
  const feature = tile
    ? town.naturalFeatures.find(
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
        <>
          <dl className="property-grid">
            <dt>Tile ID</dt>
            <dd>{tile.id}</dd>
            <dt>Coordinates</dt>
            <dd>x {tile.coordinate.x} · y {tile.coordinate.y}</dd>
            <dt>Ground</dt>
            <dd><span className={'inline-swatch terrain-' + tile.terrain} />{tile.terrain}</dd>
            <dt>Feature</dt>
            <dd>{feature ? getNaturalFeatureDefinition(feature.type).name : 'None'}</dd>
            <dt>Building</dt>
            <dd>{buildingDefinition?.name ?? 'None'}</dd>
            {building && <><dt>Record ID</dt><dd>{building.id}</dd></>}
          </dl>
          {building && (
            <div className="button-row">
              <button onClick={() => beginMoveBuilding(building.id)} title="Choose a new unoccupied destination for this building" type="button">Move building</button>
              <button className="danger-button" onClick={() => removeBuilding(building.id)} title="Explicitly remove this selected building" type="button">Remove</button>
            </div>
          )}
          {feature && (
            <button className="remove-feature-button" onClick={() => removeNaturalFeature(feature.id)} type="button">
              Remove feature marker
            </button>
          )}
        </>
      ) : (
        <p className="empty-state">Click any tile to inspect its captured state.</p>
      )}
    </section>
  );
}
