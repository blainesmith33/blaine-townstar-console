import { create } from 'zustand';
import type { TownAction } from '../domain/actions';
import { describeAction } from '../domain/actions';
import type { BuildingDefinitionId } from '../domain/buildings';
import type { Coordinate } from '../domain/coordinates';
import type { NaturalFeatureType } from '../domain/naturalFeatures';
import { naturalFeatureIdFor } from '../domain/naturalFeatures';
import type { TerrainType } from '../domain/terrain';
import {
  STANDARD_TOWNSTAR_HEIGHT,
  STANDARD_TOWNSTAR_WIDTH,
} from '../domain/townDefaults';
import {
  createTown,
  getBuildingAt,
  getNaturalFeatureAt,
  getTile,
  type CurrentTownMetadata,
  type DisplaySettings,
  type NorthDirection,
  type TownState,
} from '../domain/townState';
import { applyAction } from '../engine/applyAction';
import { loadTownLocally, saveTownLocally } from '../storage/localStorage';
import { deserializeTown } from '../storage/townFile';

export interface ViewState {
  readonly zoom: number;
  readonly panX: number;
  readonly panY: number;
}

export interface HistoryEntry {
  readonly action: TownAction;
  readonly description: string;
  readonly before: TownState;
  readonly after: TownState;
}

export type EditorMode =
  | 'select'
  | 'paint-terrain'
  | 'place-building'
  | 'move-building'
  | 'place-natural-feature';
export type SaveStatus = 'idle' | 'saved' | 'loaded' | 'error';

export interface TownStore {
  town: TownState;
  selectedTileId: string | null;
  selectedBuildingId: string | null;
  selectedBuildingDefinitionId: BuildingDefinitionId | null;
  selectedNaturalFeatureType: NaturalFeatureType | null;
  movingBuildingId: string | null;
  selectedTerrain: TerrainType;
  editorMode: EditorMode;
  editorNotice: string | null;
  undoHistory: readonly HistoryEntry[];
  redoHistory: readonly HistoryEntry[];
  view: ViewState;
  saveStatus: SaveStatus;
  saveMessage: string;
  importError: string | null;
  selectTile: (tileId: string) => void;
  setSelectedTerrain: (terrain: TerrainType) => void;
  setEditorMode: (mode: EditorMode) => void;
  selectBuildingDefinition: (definitionId: BuildingDefinitionId) => void;
  selectNaturalFeature: (featureType: NaturalFeatureType) => void;
  cancelActiveTool: () => void;
  beginMoveBuilding: (buildingId: string) => void;
  removeBuilding: (buildingId: string) => boolean;
  removeNaturalFeature: (featureId: string) => boolean;
  editTile: (coordinate: Coordinate) => void;
  performAction: (action: TownAction, timestamp?: string) => boolean;
  updateMetadata: (metadata: CurrentTownMetadata) => void;
  setNorthDirection: (northDirection: NorthDirection) => void;
  setDisplaySettings: (settings: DisplaySettings) => void;
  newTown: (width: number, height: number, timestamp?: string) => void;
  resetToStandardTown: (timestamp?: string) => void;
  undo: () => void;
  redo: () => void;
  setView: (view: Partial<ViewState>) => void;
  resetView: () => void;
  saveLocal: () => void;
  loadLocal: () => void;
  importJson: (json: string) => boolean;
  clearImportError: () => void;
}

const initialTown = (): TownState =>
  createTown({
    width: STANDARD_TOWNSTAR_WIDTH,
    height: STANDARD_TOWNSTAR_HEIGHT,
    terrain: 'grass',
    timestamp: '2000-01-01T00:00:00.000Z',
  });

const defaultView: ViewState = { zoom: 1, panX: 0, panY: 0 };

const actionId = (
  prefix: string,
  town: TownState,
  coordinate?: Coordinate,
): string =>
  [prefix, town.revision + 1, coordinate?.x, coordinate?.y]
    .filter((value) => value !== undefined)
    .join('-');

const idleToolState = {
  editorMode: 'select' as const,
  selectedBuildingDefinitionId: null,
  selectedNaturalFeatureType: null,
  movingBuildingId: null,
};

export const createTownStore = () =>
  create<TownStore>((set, get) => ({
    town: initialTown(),
    selectedTileId: null,
    selectedBuildingId: null,
    selectedBuildingDefinitionId: null,
    selectedNaturalFeatureType: null,
    movingBuildingId: null,
    selectedTerrain: 'grass',
    editorMode: 'select',
    editorNotice: null,
    undoHistory: [],
    redoHistory: [],
    view: defaultView,
    saveStatus: 'idle',
    saveMessage: 'Not saved this session',
    importError: null,

    selectTile: (selectedTileId) => set({ selectedTileId }),
    setSelectedTerrain: (selectedTerrain) =>
      set({
        selectedTerrain,
        editorMode: 'paint-terrain',
        selectedBuildingDefinitionId: null,
        selectedNaturalFeatureType: null,
        movingBuildingId: null,
        editorNotice: null,
      }),
    setEditorMode: (editorMode) =>
      set({
        editorMode,
        selectedBuildingDefinitionId: null,
        selectedNaturalFeatureType: null,
        movingBuildingId: null,
        editorNotice: null,
      }),
    selectBuildingDefinition: (selectedBuildingDefinitionId) =>
      set({
        selectedBuildingDefinitionId,
        selectedNaturalFeatureType: null,
        movingBuildingId: null,
        editorMode: 'place-building',
        editorNotice: null,
      }),
    selectNaturalFeature: (selectedNaturalFeatureType) =>
      set({
        selectedNaturalFeatureType,
        selectedBuildingDefinitionId: null,
        movingBuildingId: null,
        editorMode: 'place-natural-feature',
        editorNotice: null,
      }),
    cancelActiveTool: () => set({ ...idleToolState, editorNotice: 'Active tool cancelled.' }),
    beginMoveBuilding: (movingBuildingId) =>
      set({
        movingBuildingId,
        selectedBuildingId: movingBuildingId,
        selectedBuildingDefinitionId: null,
        selectedNaturalFeatureType: null,
        editorMode: 'move-building',
        editorNotice: 'Choose an unoccupied destination tile.',
      }),
    removeBuilding: (buildingId) => {
      const state = get();
      const success = state.performAction({
        id: actionId('remove-building', state.town),
        type: 'remove-building',
        buildingId,
      });
      if (success) {
        set({ ...idleToolState, selectedBuildingId: null, editorNotice: 'Building removed.' });
      }
      return success;
    },
    removeNaturalFeature: (featureId) => {
      const state = get();
      const success = state.performAction({
        id: actionId('remove-feature', state.town),
        type: 'remove-natural-feature',
        featureId,
      });
      if (success) set({ editorNotice: 'Natural-feature marker removed.' });
      return success;
    },

    editTile: (coordinate) => {
      const state = get();
      const tile = getTile(state.town, coordinate);
      if (!tile) {
        set({ editorNotice: 'Coordinate is outside the town map.' });
        return;
      }
      const buildingAtTile = getBuildingAt(state.town, coordinate);
      set({
        selectedTileId: tile.id,
        selectedBuildingId:
          state.editorMode === 'select' ? buildingAtTile?.id ?? null : state.selectedBuildingId,
      });

      if (state.editorMode === 'paint-terrain') {
        if (tile.terrain === state.selectedTerrain) return;
        state.performAction({
          id: actionId('terrain-' + state.selectedTerrain, state.town, coordinate),
          type: 'set-terrain',
          coordinate,
          terrain: state.selectedTerrain,
        });
        return;
      }

      if (state.editorMode === 'place-building' && state.selectedBuildingDefinitionId) {
        const serial = state.town.revision + 1;
        const buildingId = 'placed-' + state.selectedBuildingDefinitionId + '-' + serial;
        const success = state.performAction({
          id: actionId('place-' + state.selectedBuildingDefinitionId, state.town, coordinate),
          type: 'place-building',
          buildingId,
          definitionId: state.selectedBuildingDefinitionId,
          coordinate,
        });
        if (success) {
          set({ selectedBuildingId: buildingId, editorNotice: 'Building placed.' });
        }
        return;
      }

      if (state.editorMode === 'move-building' && state.movingBuildingId) {
        const success = state.performAction({
          id: actionId('move-building', state.town, coordinate),
          type: 'move-building',
          buildingId: state.movingBuildingId,
          to: coordinate,
        });
        if (success) {
          set({
            ...idleToolState,
            selectedBuildingId: state.movingBuildingId,
            editorNotice: 'Building moved.',
          });
        }
        return;
      }

      if (state.editorMode === 'place-natural-feature' && state.selectedNaturalFeatureType) {
        const existing = getNaturalFeatureAt(state.town, coordinate);
        if (existing?.type === state.selectedNaturalFeatureType) {
          set({ editorNotice: 'That marker is already on this tile.' });
          return;
        }
        state.performAction({
          id: actionId('feature-' + state.selectedNaturalFeatureType, state.town, coordinate),
          type: 'set-natural-feature',
          featureId: naturalFeatureIdFor(coordinate),
          featureType: state.selectedNaturalFeatureType,
          coordinate,
        });
      }
    },

    performAction: (action, timestamp = new Date().toISOString()) => {
      const before = get().town;
      try {
        const after = applyAction(before, action, timestamp);
        const entry: HistoryEntry = {
          action,
          description: describeAction(action, before),
          before,
          after,
        };
        set((state) => ({
          town: after,
          undoHistory: [...state.undoHistory, entry],
          redoHistory: [],
          saveStatus: 'idle',
          saveMessage: 'Unsaved changes',
          importError: null,
          editorNotice: null,
        }));
        return true;
      } catch (error) {
        set({
          editorNotice:
            error instanceof Error ? error.message : 'The editor action was rejected.',
        });
        return false;
      }
    },

    updateMetadata: (metadata) => {
      const state = get();
      if (JSON.stringify(metadata) === JSON.stringify(state.town.metadata)) return;
      state.performAction({
        id: actionId('capture-metadata', state.town),
        type: 'set-capture-metadata',
        metadata,
      });
    },
    setNorthDirection: (northDirection) => {
      const state = get();
      if (state.town.coordinateSettings.northDirection === northDirection) return;
      state.performAction({
        id: actionId('orientation-' + northDirection, state.town),
        type: 'set-orientation',
        northDirection,
      });
    },
    setDisplaySettings: (settings) => {
      const state = get();
      if (JSON.stringify(settings) === JSON.stringify(state.town.displaySettings)) return;
      state.performAction({
        id: actionId('display-settings', state.town),
        type: 'set-display-settings',
        settings,
      });
    },

    newTown: (width, height, timestamp = new Date().toISOString()) => {
      const nextTown = createTown({
        id: 'current-town',
        name: 'Current town',
        width,
        height,
        terrain: 'grass',
        timestamp,
      });
      const success = get().performAction({
        id: `reset-${get().undoHistory.length + 1}-${get().town.revision}-${width}-${height}`,
        type: 'reset-town',
        nextTown,
      });
      if (success) {
        set({
          ...idleToolState,
          selectedTileId: null,
          selectedBuildingId: null,
          editorNotice: null,
        });
      }
    },

    resetToStandardTown: (timestamp = new Date().toISOString()) => {
      const state = get();
      const cleanTown = createTown({
        id: state.town.id,
        name: state.town.name,
        width: STANDARD_TOWNSTAR_WIDTH,
        height: STANDARD_TOWNSTAR_HEIGHT,
        terrain: 'grass',
        timestamp,
      });
      const nextTown: TownState = {
        ...cleanTown,
        metadata: { ...state.town.metadata },
        expectedBuildingInventory: state.town.expectedBuildingInventory.map((item) => ({ ...item })),
        coordinateSettings: { ...state.town.coordinateSettings },
        displaySettings: { ...state.town.displaySettings },
      };
      const success = state.performAction({
        id: `reset-standard-${state.undoHistory.length + 1}-${state.town.revision}-${STANDARD_TOWNSTAR_WIDTH}-${STANDARD_TOWNSTAR_HEIGHT}`,
        type: 'reset-town',
        nextTown,
      });
      if (success) {
        set({
          ...idleToolState,
          selectedTileId: null,
          selectedBuildingId: null,
          editorNotice: `Reset to the standard ${STANDARD_TOWNSTAR_WIDTH}×${STANDARD_TOWNSTAR_HEIGHT} Townstar board.`,
        });
      }
    },

    undo: () => {
      const state = get();
      const entry = state.undoHistory.at(-1);
      if (!entry) return;
      set({
        town: entry.before,
        undoHistory: state.undoHistory.slice(0, -1),
        redoHistory: [...state.redoHistory, entry],
        saveStatus: 'idle',
        saveMessage: 'Unsaved changes',
        selectedBuildingId: null,
        ...idleToolState,
        editorNotice: 'Undid: ' + entry.description,
      });
    },

    redo: () => {
      const state = get();
      const entry = state.redoHistory.at(-1);
      if (!entry) return;
      set({
        town: entry.after,
        undoHistory: [...state.undoHistory, entry],
        redoHistory: state.redoHistory.slice(0, -1),
        saveStatus: 'idle',
        saveMessage: 'Unsaved changes',
        selectedBuildingId: null,
        ...idleToolState,
        editorNotice: 'Redid: ' + entry.description,
      });
    },

    setView: (view) => set((state) => ({ view: { ...state.view, ...view } })),
    resetView: () => set({ view: defaultView }),

    saveLocal: () => {
      try {
        saveTownLocally(get().town);
        set({
          saveStatus: 'saved',
          saveMessage: 'Saved in this browser',
          importError: null,
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unable to save locally.';
        set({ saveStatus: 'error', saveMessage: message });
      }
    },

    loadLocal: () => {
      const result = loadTownLocally();
      if (!result.success) {
        set({
          saveStatus: 'error',
          saveMessage: result.error,
          importError: result.error,
        });
        return;
      }
      set({
        town: result.town,
        selectedTileId: null,
        selectedBuildingId: null,
        undoHistory: [],
        redoHistory: [],
        ...idleToolState,
        saveStatus: 'loaded',
        saveMessage: 'Loaded local save',
        importError: null,
        editorNotice: null,
      });
    },

    importJson: (json) => {
      const result = deserializeTown(json);
      if (!result.success) {
        set({
          saveStatus: 'error',
          saveMessage: 'Import rejected',
          importError: result.error,
        });
        return false;
      }
      set({
        town: result.town,
        selectedTileId: null,
        selectedBuildingId: null,
        undoHistory: [],
        redoHistory: [],
        ...idleToolState,
        saveStatus: 'loaded',
        saveMessage: 'Imported validated town',
        importError: null,
        editorNotice: null,
      });
      return true;
    },

    clearImportError: () => set({ importError: null }),
  }));

export const useTownStore = createTownStore();
