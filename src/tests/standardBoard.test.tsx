import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  boardSignature,
  shouldShowBoardCorrection,
} from '../components/BoardCorrectionNotice';
import { buildGuideReview } from '../components/CaptureGuide';
import { MapDimensionEditor } from '../components/MapDimensions';
import { ReferenceImageProvider } from '../components/ReferenceImagePanel';
import { TownGrid } from '../components/TownGrid';
import { tileIdFor } from '../domain/coordinates';
import {
  STANDARD_TOWNSTAR_HEIGHT,
  STANDARD_TOWNSTAR_TILE_COUNT,
  STANDARD_TOWNSTAR_WIDTH,
} from '../domain/townDefaults';
import { createTown } from '../domain/townState';
import {
  createInterfaceStore,
  INTERFACE_STORAGE_KEY,
  type InterfaceStorage,
} from '../state/interfaceStore';
import { createTownStore } from '../state/townStore';
import { deserializeTown, serializeTown } from '../storage/townFile';

const memoryStorage = () => {
  const values = new Map<string, string>();
  const storage: InterfaceStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  return { storage, values };
};

describe('standard Townstar board', () => {
  it('centralizes a 16×16 default with 256 stable coordinates from 0 through 15', () => {
    expect(STANDARD_TOWNSTAR_WIDTH).toBe(16);
    expect(STANDARD_TOWNSTAR_HEIGHT).toBe(16);
    expect(STANDARD_TOWNSTAR_TILE_COUNT).toBe(256);
    const town = createTown();
    expect(town.map).toMatchObject({ width: 16, height: 16 });
    expect(town.map.tiles).toHaveLength(256);
    expect(town.map.tiles.at(0)?.coordinate).toEqual({ x: 0, y: 0 });
    expect(town.map.tiles.at(-1)).toEqual({
      id: 'tile-15-15',
      coordinate: { x: 15, y: 15 },
      terrain: 'empty',
    });
    expect(tileIdFor({ x: 15, y: 15 })).toBe('tile-15-15');
  });

  it('uses the standard board for a fresh store while retaining custom dimensions', () => {
    const store = createTownStore();
    expect(store.getState().town.map.tiles).toHaveLength(256);
    store.getState().newTown(7, 5, '2026-07-16T12:00:00.000Z');
    expect(store.getState().town.map).toMatchObject({ width: 7, height: 5 });
    expect(store.getState().town.map.tiles).toHaveLength(35);
  });

  it('shows correction for unacknowledged 12×12, 18×18, and other custom maps but not standard', () => {
    expect(shouldShowBoardCorrection(12, 12, null)).toBe(true);
    expect(shouldShowBoardCorrection(18, 18, null)).toBe(true);
    expect(shouldShowBoardCorrection(10, 10, null)).toBe(true);
    expect(shouldShowBoardCorrection(16, 16, null)).toBe(false);
    expect(shouldShowBoardCorrection(12, 12, boardSignature(12, 12))).toBe(false);
    expect(shouldShowBoardCorrection(18, 18, boardSignature(18, 18))).toBe(false);
    expect(shouldShowBoardCorrection(18, 18, boardSignature(12, 12))).toBe(true);
  });

  it('acknowledges custom 12×12 and 18×18 maps without changing authoritative town state', () => {
    for (const size of [12, 18]) {
      const townStore = createTownStore();
      townStore.getState().newTown(size, size);
      const before = townStore.getState().town;
      const { storage, values } = memoryStorage();
      const ui = createInterfaceStore(storage);
      ui.getState().acknowledgeCustomMap(size, size);
      expect(townStore.getState().town).toBe(before);
      expect(JSON.parse(values.get(INTERFACE_STORAGE_KEY) ?? '{}')).toMatchObject({
        acknowledgedCustomMapSignature: `${size}×${size}`,
      });
      expect(townStore.getState().undoHistory.at(-1)?.after).toBe(before);
    }
  });

  it('stores dimension-specific acknowledgment and can clear it for a standard reset', () => {
    const { storage, values } = memoryStorage();
    const ui = createInterfaceStore(storage);
    ui.getState().acknowledgeCustomMap(18, 18);
    expect(shouldShowBoardCorrection(12, 12, ui.getState().acknowledgedCustomMapSignature)).toBe(true);
    ui.getState().clearCustomMapAcknowledgment();
    expect(ui.getState().acknowledgedCustomMapSignature).toBeNull();
    expect(JSON.parse(values.get(INTERFACE_STORAGE_KEY) ?? '{}').acknowledgedCustomMapSignature).toBeNull();
  });

  it('assigns unique history action IDs across repeated custom and standard resets', () => {
    const store = createTownStore();
    store.getState().newTown(18, 18);
    store.getState().resetToStandardTown();
    store.getState().newTown(12, 12);
    store.getState().resetToStandardTown();
    const ids = store.getState().undoHistory.map((entry) => entry.action.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('resets a temporary 12×12 capture to an empty standard board while preserving safe fields', () => {
    const store = createTownStore();
    store.getState().newTown(12, 12);
    store.getState().updateMetadata({
      ...store.getState().town.metadata,
      cash: 31415,
      fuel: 7,
      otherInventoryNotes: 'Observed before board correction.',
    });
    store.getState().selectBuildingDefinition('trade-depot');
    store.getState().editTile({ x: 1, y: 1 });
    store.getState().selectNaturalFeature('tree');
    store.getState().editTile({ x: 10, y: 10 });
    const expectedInventory = store.getState().town.expectedBuildingInventory;
    store.getState().resetToStandardTown('2026-07-16T13:00:00.000Z');

    const reset = store.getState().town;
    expect(reset.map).toMatchObject({ width: 16, height: 16 });
    expect(reset.map.tiles).toHaveLength(256);
    expect(reset.placedBuildings).toEqual([]);
    expect(reset.naturalFeatures).toEqual([]);
    expect(reset.map.tiles.every((tile) => tile.terrain === 'grass')).toBe(true);
    expect(reset.metadata).toMatchObject({ cash: 31415, fuel: 7, otherInventoryNotes: 'Observed before board correction.' });
    expect(reset.expectedBuildingInventory).toEqual(expectedInventory);

    store.getState().undo();
    expect(store.getState().town.map).toMatchObject({ width: 12, height: 12 });
    expect(store.getState().town.placedBuildings).toHaveLength(1);
    expect(store.getState().town.naturalFeatures).toHaveLength(1);
  });

  it('reports the standard tile count in guided review data', () => {
    const store = createTownStore();
    const review = buildGuideReview(store.getState().town, 0, 'idle');
    expect(review.tileCount).toBe(256);
    expect(store.getState().town.map).toMatchObject({ width: 16, height: 16 });
  });

  it('initializes the guide dimension editor to the centralized 16×16 standard', () => {
    const markup = renderToStaticMarkup(<MapDimensionEditor preferStandard />);
    expect(markup).toContain('Standard Townstar board: 16×16');
    expect(markup).toContain('aria-label="Map width" disabled=""');
    expect(markup).toContain('aria-label="Map height" disabled=""');
    expect(markup.match(/value="16"/g)).toHaveLength(2);
  });

  it('renders all 256 Technical Grid tiles with axes through 15', () => {
    const markup = renderToStaticMarkup(
      <ReferenceImageProvider><TownGrid /></ReferenceImageProvider>,
    );
    expect(markup.match(/data-coordinate=/g)).toHaveLength(256);
    expect(markup).toContain('data-tile-count="256"');
    expect(markup).toContain('15,15');
    expect(markup).toContain('>15</text>');
  });

  it('preserves 16×16 dimensions through save, export, and import validation', () => {
    const original = createTownStore();
    original.getState().selectBuildingDefinition('silo');
    original.getState().editTile({ x: 15, y: 15 });
    const json = serializeTown(original.getState().town);
    const result = deserializeTown(json);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.town.map).toMatchObject({ width: 16, height: 16 });
      expect(result.town.map.tiles).toHaveLength(256);
      expect(result.town.placedBuildings[0].coordinate).toEqual({ x: 15, y: 15 });
    }
  });

  it('keeps board-correction acknowledgment outside authoritative JSON', () => {
    const townStore = createTownStore();
    const { storage } = memoryStorage();
    const ui = createInterfaceStore(storage);
    ui.getState().acknowledgeCustomMap(18, 18);
    const json = serializeTown(townStore.getState().town);
    expect(json).not.toContain('acknowledgedCustomMapSignature');
    expect(json).not.toContain('18×18');
    expect(json).not.toContain(INTERFACE_STORAGE_KEY);
  });
});
