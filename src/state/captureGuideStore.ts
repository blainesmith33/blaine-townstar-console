import { create } from 'zustand';

export const CAPTURE_GUIDE_STORAGE_KEY =
  'blaine-townstar-console:capture-guide:v1';
export const CAPTURE_GUIDE_SCHEMA_VERSION = 1 as const;
export const CAPTURE_GUIDE_STEP_COUNT = 8 as const;

export type CaptureGuideStatus =
  | 'not-started'
  | 'active'
  | 'dismissed'
  | 'completed';

export interface CaptureGuideProgress {
  readonly schemaVersion: typeof CAPTURE_GUIDE_SCHEMA_VERSION;
  readonly hasBeenOpened: boolean;
  readonly currentStep: number;
  readonly status: CaptureGuideStatus;
  readonly completedSteps: readonly number[];
}

export interface GuideStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface CaptureGuideStore extends CaptureGuideProgress {
  hasStoredState: boolean;
  start: () => void;
  goToStep: (step: number) => void;
  next: () => void;
  back: () => void;
  dismiss: () => void;
  resume: () => void;
  restart: () => void;
  finish: () => void;
}

export const INITIAL_CAPTURE_GUIDE_PROGRESS: CaptureGuideProgress = {
  schemaVersion: CAPTURE_GUIDE_SCHEMA_VERSION,
  hasBeenOpened: false,
  currentStep: 1,
  status: 'not-started',
  completedSteps: [],
};

const validStep = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) >= 1 && Number(value) <= CAPTURE_GUIDE_STEP_COUNT;

export const parseCaptureGuideProgress = (
  value: string | null,
): CaptureGuideProgress | null => {
  if (!value) return null;
  try {
    const candidate = JSON.parse(value) as Partial<CaptureGuideProgress>;
    if (
      candidate.schemaVersion !== CAPTURE_GUIDE_SCHEMA_VERSION ||
      typeof candidate.hasBeenOpened !== 'boolean' ||
      !validStep(candidate.currentStep) ||
      !['not-started', 'active', 'dismissed', 'completed'].includes(
        candidate.status ?? '',
      ) ||
      !Array.isArray(candidate.completedSteps) ||
      !candidate.completedSteps.every(validStep)
    ) {
      return null;
    }
    return {
      schemaVersion: CAPTURE_GUIDE_SCHEMA_VERSION,
      hasBeenOpened: candidate.hasBeenOpened,
      currentStep: candidate.currentStep,
      status: candidate.status as CaptureGuideStatus,
      completedSteps: [...new Set(candidate.completedSteps)].sort((a, b) => a - b),
    };
  } catch {
    return null;
  }
};

const browserStorage = (): GuideStorage | undefined =>
  typeof window === 'undefined' ? undefined : window.localStorage;

export const createCaptureGuideStore = (storage = browserStorage()) => {
  const stored = parseCaptureGuideProgress(
    storage?.getItem(CAPTURE_GUIDE_STORAGE_KEY) ?? null,
  );
  const initial = stored ?? INITIAL_CAPTURE_GUIDE_PROGRESS;

  return create<CaptureGuideStore>((set, get) => {
    const update = (next: CaptureGuideProgress) => {
      storage?.setItem(CAPTURE_GUIDE_STORAGE_KEY, JSON.stringify(next));
      set({ ...next, hasStoredState: true });
    };
    const completeCurrentStep = (): readonly number[] =>
      [...new Set([...get().completedSteps, get().currentStep])].sort((a, b) => a - b);

    return {
      ...initial,
      hasStoredState: stored !== null,
      start: () =>
        update({
          ...INITIAL_CAPTURE_GUIDE_PROGRESS,
          hasBeenOpened: true,
          status: 'active',
        }),
      goToStep: (step) => {
        if (!validStep(step)) return;
        update({
          schemaVersion: CAPTURE_GUIDE_SCHEMA_VERSION,
          hasBeenOpened: true,
          currentStep: step,
          status: 'active',
          completedSteps: get().completedSteps,
        });
      },
      next: () =>
        update({
          schemaVersion: CAPTURE_GUIDE_SCHEMA_VERSION,
          hasBeenOpened: true,
          currentStep: Math.min(CAPTURE_GUIDE_STEP_COUNT, get().currentStep + 1),
          status: 'active',
          completedSteps: completeCurrentStep(),
        }),
      back: () =>
        update({
          schemaVersion: CAPTURE_GUIDE_SCHEMA_VERSION,
          hasBeenOpened: true,
          currentStep: Math.max(1, get().currentStep - 1),
          status: 'active',
          completedSteps: get().completedSteps,
        }),
      dismiss: () =>
        update({
          schemaVersion: CAPTURE_GUIDE_SCHEMA_VERSION,
          hasBeenOpened: true,
          currentStep: get().currentStep,
          status: 'dismissed',
          completedSteps: get().completedSteps,
        }),
      resume: () =>
        update({
          schemaVersion: CAPTURE_GUIDE_SCHEMA_VERSION,
          hasBeenOpened: true,
          currentStep: get().currentStep,
          status: 'active',
          completedSteps: get().completedSteps,
        }),
      restart: () =>
        update({
          ...INITIAL_CAPTURE_GUIDE_PROGRESS,
          hasBeenOpened: true,
          status: 'active',
        }),
      finish: () =>
        update({
          schemaVersion: CAPTURE_GUIDE_SCHEMA_VERSION,
          hasBeenOpened: true,
          currentStep: CAPTURE_GUIDE_STEP_COUNT,
          status: 'completed',
          completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        }),
    };
  });
};

export const useCaptureGuideStore = createCaptureGuideStore();
