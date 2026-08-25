import { create } from 'zustand';
import {
  CAMERA_ROTATIONS,
  type CameraRotation,
} from '../rendering/isometricProjection';

export const INTERFACE_STORAGE_KEY =
  'blaine-townstar-console:interface:v1';
export const INTERFACE_SCHEMA_VERSION = 1 as const;

export type MapViewMode = 'isometric' | 'technical-grid';

export interface InterfacePreferences {
  readonly schemaVersion: typeof INTERFACE_SCHEMA_VERSION;
  readonly preferredView: MapViewMode;
  readonly cameraRotation: CameraRotation;
  readonly acknowledgedCustomMapSignature: string | null;
}

export interface InterfaceStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface IsometricViewState {
  readonly zoom: number;
  readonly panX: number;
  readonly panY: number;
}

export interface InterfaceStore extends InterfacePreferences {
  helpOpen: boolean;
  isometricExpandedCoordinates: boolean;
  isometricView: IsometricViewState;
  openHelp: () => void;
  closeHelp: () => void;
  setPreferredView: (view: MapViewMode) => void;
  setCameraRotation: (rotation: CameraRotation) => void;
  setIsometricView: (view: Partial<IsometricViewState>) => void;
  resetIsometricView: () => void;
  toggleIsometricExpandedCoordinates: () => void;
  acknowledgeCustomMap: (width: number, height: number) => void;
  clearCustomMapAcknowledgment: () => void;
}

export const DEFAULT_INTERFACE_PREFERENCES: InterfacePreferences = {
  schemaVersion: INTERFACE_SCHEMA_VERSION,
  preferredView: 'isometric',
  cameraRotation: 0,
  acknowledgedCustomMapSignature: null,
};

export const DEFAULT_ISOMETRIC_VIEW: IsometricViewState = {
  zoom: 1,
  panX: 0,
  panY: 0,
};

export const parseInterfacePreferences = (
  value: string | null,
): InterfacePreferences | null => {
  if (!value) return null;
  try {
    const candidate = JSON.parse(value) as Partial<InterfacePreferences>;
    if (
      candidate.schemaVersion !== INTERFACE_SCHEMA_VERSION ||
      (candidate.preferredView !== 'isometric' &&
        candidate.preferredView !== 'technical-grid') ||
      !CAMERA_ROTATIONS.includes(candidate.cameraRotation as CameraRotation)
    ) {
      return null;
    }
    return {
      schemaVersion: INTERFACE_SCHEMA_VERSION,
      preferredView: candidate.preferredView,
      cameraRotation: candidate.cameraRotation as CameraRotation,
      acknowledgedCustomMapSignature:
        typeof candidate.acknowledgedCustomMapSignature === 'string'
          ? candidate.acknowledgedCustomMapSignature
          : null,
    };
  } catch {
    return null;
  }
};

const browserStorage = (): InterfaceStorage | undefined =>
  typeof window === 'undefined' ? undefined : window.localStorage;

export const createInterfaceStore = (storage = browserStorage()) => {
  const preferences =
    parseInterfacePreferences(storage?.getItem(INTERFACE_STORAGE_KEY) ?? null) ??
    DEFAULT_INTERFACE_PREFERENCES;

  return create<InterfaceStore>((set, get) => {
    const persist = (next: InterfacePreferences) => {
      storage?.setItem(INTERFACE_STORAGE_KEY, JSON.stringify(next));
      set(next);
    };
    return {
      ...preferences,
      helpOpen: false,
      isometricExpandedCoordinates: false,
      isometricView: DEFAULT_ISOMETRIC_VIEW,
      openHelp: () => set({ helpOpen: true }),
      closeHelp: () => set({ helpOpen: false }),
      setPreferredView: (preferredView) =>
        persist({
          schemaVersion: INTERFACE_SCHEMA_VERSION,
          preferredView,
          cameraRotation: get().cameraRotation,
          acknowledgedCustomMapSignature: get().acknowledgedCustomMapSignature,
        }),
      setCameraRotation: (cameraRotation) => {
        if (!CAMERA_ROTATIONS.includes(cameraRotation)) return;
        persist({
          schemaVersion: INTERFACE_SCHEMA_VERSION,
          preferredView: get().preferredView,
          cameraRotation,
          acknowledgedCustomMapSignature: get().acknowledgedCustomMapSignature,
        });
      },
      setIsometricView: (view) =>
        set((state) => ({
          isometricView: { ...state.isometricView, ...view },
        })),
      resetIsometricView: () => set({ isometricView: DEFAULT_ISOMETRIC_VIEW }),
      toggleIsometricExpandedCoordinates: () =>
        set((state) => ({
          isometricExpandedCoordinates: !state.isometricExpandedCoordinates,
        })),
      acknowledgeCustomMap: (width, height) =>
        persist({
          schemaVersion: INTERFACE_SCHEMA_VERSION,
          preferredView: get().preferredView,
          cameraRotation: get().cameraRotation,
          acknowledgedCustomMapSignature: `${width}×${height}`,
        }),
      clearCustomMapAcknowledgment: () =>
        persist({
          schemaVersion: INTERFACE_SCHEMA_VERSION,
          preferredView: get().preferredView,
          cameraRotation: get().cameraRotation,
          acknowledgedCustomMapSignature: null,
        }),
    };
  });
};

export const useInterfaceStore = createInterfaceStore();
