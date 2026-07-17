import { create } from 'zustand';
import type { TownAction } from '../domain/actions';
import { describeAction } from '../domain/actions';
import type { Coordinate } from '../domain/coordinates';
import type { TerrainType } from '../domain/terrain';
import { createTown, getTile, type TownState } from '../domain/townState';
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

export type EditorMode = 'select' | 'paint-terrain';
export type SaveStatus = 'idle' | 'saved' | 'loaded' | 'error';

export interface TownStore {
  town: TownState;
  selectedTileId: string | null;
  selectedTerrain: TerrainType;
  editorMode: EditorMode;
  undoHistory: readonly HistoryEntry[];
  redoHistory: readonly HistoryEntry[];
  view: ViewState;
  saveStatus: SaveStatus;
  saveMessage: string;
  importError: string | null;
  selectTile: (tileId: string) => void;
  setSelectedTerrain: (terrain: TerrainType) => void;
  setEditorMode: (mode: EditorMode) => void;
  editTile: (coordinate: Coordinate) => void;
  performAction: (action: TownAction, timestamp?: string) => void;
  newTown: (width: number, height: number, timestamp?: string) => void;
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
    width: 12,
    height: 12,
    terrain: 'grass',
    timestamp: '2000-01-01T00:00:00.000Z',
  });

const defaultView: ViewState = { zoom: 1, panX: 0, panY: 0 };

export const createTownStore = () =>
  create<TownStore>((set, get) => ({
    town: initialTown(),
    selectedTileId: null,
    selectedTerrain: 'grass',
    editorMode: 'select',
    undoHistory: [],
    redoHistory: [],
    view: defaultView,
    saveStatus: 'idle',
    saveMessage: 'Not saved this session',
    importError: null,

    selectTile: (tileId) => set({ selectedTileId: tileId }),
    setSelectedTerrain: (selectedTerrain) =>
      set({ selectedTerrain, editorMode: 'paint-terrain' }),
    setEditorMode: (editorMode) => set({ editorMode }),

    editTile: (coordinate) => {
      const state = get();
      const tile = getTile(state.town, coordinate);
      if (!tile) return;
      state.selectTile(tile.id);
      if (state.editorMode === 'paint-terrain' && tile.terrain !== state.selectedTerrain) {
        state.performAction({
          id:
            'terrain-' +
            state.town.revision +
            '-' +
            coordinate.x +
            '-' +
            coordinate.y +
            '-' +
            state.selectedTerrain,
          type: 'set-terrain',
          coordinate,
          terrain: state.selectedTerrain,
        });
      }
    },

    performAction: (action, timestamp = new Date().toISOString()) => {
      const before = get().town;
      const after = applyAction(before, action, timestamp);
      const entry: HistoryEntry = {
        action,
        description: describeAction(action),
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
      }));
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
      get().performAction({
        id: 'reset-' + get().town.revision + '-' + width + '-' + height,
        type: 'reset-town',
        nextTown,
      });
      set({ selectedTileId: null });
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
      });
    },

    setView: (view) =>
      set((state) => ({ view: { ...state.view, ...view } })),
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
        undoHistory: [],
        redoHistory: [],
        saveStatus: 'loaded',
        saveMessage: 'Loaded local save',
        importError: null,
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
        undoHistory: [],
        redoHistory: [],
        saveStatus: 'loaded',
        saveMessage: 'Imported validated town',
        importError: null,
      });
      return true;
    },

    clearImportError: () => set({ importError: null }),
  }));

export const useTownStore = createTownStore();
