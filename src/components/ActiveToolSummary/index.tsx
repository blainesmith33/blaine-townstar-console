import { getBuildingDefinition } from '../../domain/buildings';
import { getNaturalFeatureDefinition } from '../../domain/naturalFeatures';
import type { TownStore } from '../../state/townStore';
import { useTownStore } from '../../state/townStore';

export interface ActiveToolView {
  readonly mode: string;
  readonly selection: string;
  readonly instruction: string;
  readonly cancellable: boolean;
}

export const getActiveToolView = (
  state: Pick<TownStore, 'editorMode' | 'selectedBuildingDefinitionId' | 'selectedNaturalFeatureType' | 'movingBuildingId' | 'town'>,
): ActiveToolView => {
  if (state.editorMode === 'place-building' && state.selectedBuildingDefinitionId) {
    const name = getBuildingDefinition(state.selectedBuildingDefinitionId)?.name ?? state.selectedBuildingDefinitionId;
    return { mode: 'Building placement', selection: name, instruction: `Click a tile to place ${name}.`, cancellable: true };
  }
  if (state.editorMode === 'place-natural-feature' && state.selectedNaturalFeatureType) {
    const name = getNaturalFeatureDefinition(state.selectedNaturalFeatureType).name;
    return { mode: 'Natural-feature placement', selection: name, instruction: `Click a tile to place ${name}.`, cancellable: true };
  }
  if (state.editorMode === 'move-building' && state.movingBuildingId) {
    const building = state.town.placedBuildings.find((item) => item.id === state.movingBuildingId);
    const name = building ? getBuildingDefinition(building.definitionId)?.name : undefined;
    return { mode: 'Move building', selection: name ?? state.movingBuildingId, instruction: `Click an unoccupied tile to move ${name ?? 'the selected building'}.`, cancellable: true };
  }
  if (state.editorMode === 'paint-terrain') {
    return { mode: 'Ground mode', selection: 'Neutral ground category', instruction: 'Click a tile to change its visual ground category.', cancellable: false };
  }
  return { mode: 'Inspect mode', selection: 'No placement tool', instruction: 'Click a tile to select it without changing the map.', cancellable: false };
};

export function ActiveToolSummary() {
  const state = useTownStore();
  const cancel = useTownStore((current) => current.cancelActiveTool);
  const view = getActiveToolView(state);
  return (
    <section className="panel-section active-tool-card" aria-label="Active tool summary">
      <div className="active-tool-title"><span /> <strong>{view.mode}</strong></div>
      <p>{view.selection}</p>
      <small>{view.instruction}</small>
      {view.cancellable && <button onClick={cancel} type="button">Cancel tool</button>}
    </section>
  );
}
