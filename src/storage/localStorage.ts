import type { TownState } from '../domain/townState';
import { deserializeTown, serializeTown, type TownParseResult } from './townFile';

export const TOWN_STORAGE_KEY = 'blaine-townstar-console:town-state:v2';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export const saveTownLocally = (
  town: TownState,
  storage: StorageLike = window.localStorage,
): void => {
  storage.setItem(TOWN_STORAGE_KEY, serializeTown(town));
};

export const loadTownLocally = (
  storage: StorageLike = window.localStorage,
): TownParseResult => {
  const saved = storage.getItem(TOWN_STORAGE_KEY);
  return saved === null
    ? { success: false, error: 'No locally saved town was found.' }
    : deserializeTown(saved);
};
