import { describe, expect, it } from 'vitest';
import { createCaptureGuideStore, type GuideStorage } from '../state/captureGuideStore';
import {
  createInterfaceStore,
  INTERFACE_STORAGE_KEY,
  type InterfaceStorage,
} from '../state/interfaceStore';
import { createTownStore } from '../state/townStore';
import { serializeTown } from '../storage/townFile';

const memoryStorage = () => {
  const values = new Map<string, string>();
  const storage: InterfaceStorage & GuideStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  return { storage, values };
};

describe('map view interface state', () => {
  it('defaults to Isometric View and persists the preferred view separately', () => {
    const { storage, values } = memoryStorage();
    const first = createInterfaceStore(storage);
    expect(first.getState().preferredView).toBe('isometric');
    first.getState().setPreferredView('technical-grid');
    expect(JSON.parse(values.get(INTERFACE_STORAGE_KEY) ?? '{}')).toMatchObject({ schemaVersion: 1, preferredView: 'technical-grid', cameraRotation: 0 });
    expect(createInterfaceStore(storage).getState().preferredView).toBe('technical-grid');
  });

  it('switches views without changing town identity, selection, or undo history', () => {
    const townStore = createTownStore();
    townStore.getState().editTile({ x: 3, y: 3 });
    const town = townStore.getState().town;
    const selection = townStore.getState().selectedTileId;
    const historyLength = townStore.getState().undoHistory.length;
    const ui = createInterfaceStore(memoryStorage().storage);
    ui.getState().setPreferredView('technical-grid');
    ui.getState().setPreferredView('isometric');
    expect(townStore.getState().town).toBe(town);
    expect(townStore.getState().selectedTileId).toBe(selection);
    expect(townStore.getState().undoHistory).toHaveLength(historyLength);
  });

  it('rotates the camera without mutating authoritative coordinates or history', () => {
    const townStore = createTownStore();
    townStore.getState().selectBuildingDefinition('silo');
    townStore.getState().editTile({ x: 4, y: 6 });
    const before = townStore.getState().town;
    const historyLength = townStore.getState().undoHistory.length;
    const ui = createInterfaceStore(memoryStorage().storage);
    ui.getState().setCameraRotation(90);
    ui.getState().setCameraRotation(270);
    expect(townStore.getState().town).toBe(before);
    expect(townStore.getState().town.placedBuildings[0].coordinate).toEqual({ x: 4, y: 6 });
    expect(townStore.getState().undoHistory).toHaveLength(historyLength);
  });

  it('keeps independent pan and zoom state when switching views', () => {
    const townStore = createTownStore();
    const ui = createInterfaceStore(memoryStorage().storage);
    townStore.getState().setView({ zoom: 1.6, panX: 11, panY: -8 });
    ui.getState().setIsometricView({ zoom: 1.25, panX: -20, panY: 14 });
    ui.getState().setPreferredView('technical-grid');
    ui.getState().setPreferredView('isometric');
    expect(townStore.getState().view).toEqual({ zoom: 1.6, panX: 11, panY: -8 });
    expect(ui.getState().isometricView).toEqual({ zoom: 1.25, panX: -20, panY: 14 });
  });

  it('excludes view preference and camera state from authoritative JSON', () => {
    const townStore = createTownStore();
    const ui = createInterfaceStore(memoryStorage().storage);
    ui.getState().setPreferredView('technical-grid');
    ui.getState().setCameraRotation(180);
    const json = serializeTown(townStore.getState().town);
    expect(json).not.toContain('preferredView');
    expect(json).not.toContain('cameraRotation');
    expect(json).not.toContain(INTERFACE_STORAGE_KEY);
  });

  it('keeps guide progress active across both map views', () => {
    const { storage } = memoryStorage();
    const guide = createCaptureGuideStore(storage);
    const ui = createInterfaceStore(storage);
    guide.getState().start();
    guide.getState().goToStep(5);
    ui.getState().setPreferredView('technical-grid');
    expect(guide.getState()).toMatchObject({ status: 'active', currentStep: 5 });
    ui.getState().setPreferredView('isometric');
    expect(guide.getState()).toMatchObject({ status: 'active', currentStep: 5 });
  });

  it('preserves existing town save/import/export behavior after view changes', () => {
    const townStore = createTownStore();
    const ui = createInterfaceStore(memoryStorage().storage);
    townStore.getState().selectNaturalFeature('road');
    townStore.getState().editTile({ x: 1, y: 8 });
    ui.getState().setPreferredView('technical-grid');
    ui.getState().setCameraRotation(90);
    const json = serializeTown(townStore.getState().town);
    const imported = createTownStore();
    expect(imported.getState().importJson(json)).toBe(true);
    expect(imported.getState().town).toEqual(townStore.getState().town);
  });
});
