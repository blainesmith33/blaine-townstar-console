export const STANDARD_TOWNSTAR_WIDTH = 16 as const;
export const STANDARD_TOWNSTAR_HEIGHT = 16 as const;
export const STANDARD_TOWNSTAR_TILE_COUNT =
  STANDARD_TOWNSTAR_WIDTH * STANDARD_TOWNSTAR_HEIGHT;

export const STANDARD_TOWNSTAR_BOARD_LABEL =
  `${STANDARD_TOWNSTAR_WIDTH}×${STANDARD_TOWNSTAR_HEIGHT}` as const;

export const isStandardTownstarBoard = (
  width: number,
  height: number,
): boolean =>
  width === STANDARD_TOWNSTAR_WIDTH && height === STANDARD_TOWNSTAR_HEIGHT;
