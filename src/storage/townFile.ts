import type { TownState } from '../domain/townState';
import { formatValidationError, TownStateSchema } from '../schemas';

export type TownParseResult =
  | { readonly success: true; readonly town: TownState }
  | { readonly success: false; readonly error: string };

export const serializeTown = (town: TownState): string =>
  JSON.stringify(town, null, 2);

export const deserializeTown = (json: string): TownParseResult => {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch (error) {
    return {
      success: false,
      error:
        'Malformed JSON: ' +
        (error instanceof Error ? error.message : 'Unable to parse the file.'),
    };
  }

  const result = TownStateSchema.safeParse(value);
  if (!result.success) {
    return { success: false, error: formatValidationError(result.error) };
  }

  return { success: true, town: result.data as TownState };
};

export const downloadTownFile = (town: TownState): void => {
  const blob = new Blob([serializeTown(town)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = town.id + '-revision-' + town.revision + '.json';
  anchor.click();
  URL.revokeObjectURL(url);
};
