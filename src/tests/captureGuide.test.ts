import { describe, expect, it } from 'vitest';
import { getActiveToolView } from '../components/ActiveToolSummary';
import { buildGuideReview } from '../components/CaptureGuide';
import { requiresDimensionConfirmation } from '../components/MapDimensions';
import { referenceCountLabel } from '../components/ReferenceImagePanel';
import {
  CAPTURE_GUIDE_STORAGE_KEY,
  createCaptureGuideStore,
  type GuideStorage,
} from '../state/captureGuideStore';
import { createInterfaceStore } from '../state/interfaceStore';
import { createTownStore } from '../state/townStore';
import { serializeTown } from '../storage/townFile';

const memoryStorage = () => {
  const values = new Map<string, string>();
  const storage: GuideStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  return { storage, values };
};

describe('guided capture workflow state', () => {
  it('starts with a visible first-use welcome state when no guide record exists', () => {
    const { storage } = memoryStorage();
    const guide = createCaptureGuideStore(storage);
    expect(guide.getState()).toMatchObject({
      hasStoredState: false,
      hasBeenOpened: false,
      currentStep: 1,
      status: 'not-started',
    });
  });

  it('starts the guide at the reference-screenshot step', () => {
    const guide = createCaptureGuideStore(memoryStorage().storage);
    guide.getState().start();
    expect(guide.getState()).toMatchObject({
      hasStoredState: true,
      hasBeenOpened: true,
      currentStep: 1,
      status: 'active',
    });
  });

  it('advances and returns between steps while recording completion markers', () => {
    const guide = createCaptureGuideStore(memoryStorage().storage);
    guide.getState().start();
    guide.getState().next();
    expect(guide.getState().currentStep).toBe(2);
    expect(guide.getState().completedSteps).toContain(1);
    guide.getState().back();
    expect(guide.getState().currentStep).toBe(1);
    guide.getState().goToStep(5);
    expect(guide.getState().currentStep).toBe(5);
  });

  it('dismisses and resumes at the same step', () => {
    const guide = createCaptureGuideStore(memoryStorage().storage);
    guide.getState().start();
    guide.getState().goToStep(4);
    guide.getState().dismiss();
    expect(guide.getState()).toMatchObject({ status: 'dismissed', currentStep: 4 });
    guide.getState().resume();
    expect(guide.getState()).toMatchObject({ status: 'active', currentStep: 4 });
  });

  it('restarts guide progress without resetting authoritative town state', () => {
    const townStore = createTownStore();
    townStore.getState().selectBuildingDefinition('trade-depot');
    townStore.getState().editTile({ x: 2, y: 2 });
    const before = townStore.getState().town;
    const guide = createCaptureGuideStore(memoryStorage().storage);
    guide.getState().start();
    guide.getState().goToStep(7);
    guide.getState().restart();
    expect(guide.getState()).toMatchObject({ status: 'active', currentStep: 1, completedSteps: [] });
    expect(townStore.getState().town).toBe(before);
  });

  it('persists and hydrates progress under the separate versioned key', () => {
    const { storage, values } = memoryStorage();
    const first = createCaptureGuideStore(storage);
    first.getState().start();
    first.getState().goToStep(6);
    expect([...values.keys()]).toEqual([CAPTURE_GUIDE_STORAGE_KEY]);
    const second = createCaptureGuideStore(storage);
    expect(second.getState()).toMatchObject({ hasStoredState: true, currentStep: 6, status: 'active' });
    expect(JSON.parse(values.get(CAPTURE_GUIDE_STORAGE_KEY) ?? '{}').schemaVersion).toBe(1);
  });

  it('excludes guide progress and reference state from town JSON export', () => {
    const townStore = createTownStore();
    const guide = createCaptureGuideStore(memoryStorage().storage);
    guide.getState().start();
    guide.getState().goToStep(8);
    const json = serializeTown(townStore.getState().town);
    expect(json).not.toContain('captureGuide');
    expect(json).not.toContain('completedSteps');
    expect(json).not.toContain('referenceImages');
    expect(json).not.toContain('blob:');
  });

  it('reports reference-image count in guide text and review data', () => {
    const townStore = createTownStore();
    expect(referenceCountLabel(2)).toBe('2 screenshots loaded');
    expect(buildGuideReview(townStore.getState().town, 2, 'idle').referenceCount).toBe(2);
  });

  it('requires confirmation only when valid map dimensions change', () => {
    expect(requiresDimensionConfirmation(12, 12, 12, 12)).toBe(false);
    expect(requiresDimensionConfirmation(12, 12, 14, 10)).toBe(true);
  });

  it('summarizes inspect, placement, and move tools with direct instructions', () => {
    const townStore = createTownStore();
    expect(getActiveToolView(townStore.getState())).toMatchObject({
      mode: 'Inspect mode',
      instruction: 'Click a tile to select it without changing the map.',
    });
    townStore.getState().selectBuildingDefinition('trade-depot');
    expect(getActiveToolView(townStore.getState())).toMatchObject({
      mode: 'Building placement',
      selection: 'Trade Depot',
      instruction: 'Click a tile to place Trade Depot.',
      cancellable: true,
    });
    townStore.getState().editTile({ x: 1, y: 1 });
    const id = townStore.getState().town.placedBuildings[0].id;
    townStore.getState().beginMoveBuilding(id);
    expect(getActiveToolView(townStore.getState()).instruction).toContain('move Trade Depot');
  });

  it('finishes guided setup without claiming reconstruction completion', () => {
    const townStore = createTownStore();
    const before = townStore.getState().town;
    const guide = createCaptureGuideStore(memoryStorage().storage);
    guide.getState().start();
    guide.getState().finish();
    expect(guide.getState()).toMatchObject({ status: 'completed', currentStep: 8 });
    expect(townStore.getState().town).toBe(before);
    expect(townStore.getState().town.placedBuildings).toHaveLength(0);
  });

  it('opens and closes help without adding town history', () => {
    const townStore = createTownStore();
    const ui = createInterfaceStore();
    ui.getState().openHelp();
    expect(ui.getState().helpOpen).toBe(true);
    ui.getState().closeHelp();
    expect(ui.getState().helpOpen).toBe(false);
    expect(townStore.getState().undoHistory).toHaveLength(0);
  });

  it('keeps guide UI changes out of undo history', () => {
    const townStore = createTownStore();
    const guide = createCaptureGuideStore(memoryStorage().storage);
    guide.getState().start();
    guide.getState().next();
    guide.getState().dismiss();
    expect(townStore.getState().undoHistory).toHaveLength(0);
  });

  it('preserves the active current-town state when the guide is dismissed', () => {
    const townStore = createTownStore();
    townStore.getState().updateMetadata({ ...townStore.getState().town.metadata, fuel: 12 });
    const before = townStore.getState().town;
    const guide = createCaptureGuideStore(memoryStorage().storage);
    guide.getState().start();
    guide.getState().dismiss();
    expect(townStore.getState().town).toBe(before);
    expect(townStore.getState().town.metadata.fuel).toBe(12);
  });
});
