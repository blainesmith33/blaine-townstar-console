import { describe, expect, it } from 'vitest';
import {
  calculateBuildingInventoryTotals,
  INITIAL_EXPECTED_BUILDING_INVENTORY,
  summarizeBuildingInventory,
  type PlacedBuilding,
} from '../domain/buildings';

describe('building inventory summary', () => {
  it('reports expected, placed, difference, and status', () => {
    const placed: PlacedBuilding[] = [
      { id: 'trade-1', definitionId: 'trade-depot', coordinate: { x: 0, y: 0 } },
      { id: 'wheat-1', definitionId: 'wheat-field', coordinate: { x: 1, y: 0 } },
      { id: 'wheat-2', definitionId: 'wheat-field', coordinate: { x: 2, y: 0 } },
      { id: 'wheat-3', definitionId: 'wheat-field', coordinate: { x: 3, y: 0 } },
    ];
    const summary = summarizeBuildingInventory(
      INITIAL_EXPECTED_BUILDING_INVENTORY,
      placed,
    );
    expect(summary.find((item) => item.definitionId === 'trade-depot')).toMatchObject({
      expectedQuantity: 1,
      placedQuantity: 1,
      difference: 0,
      status: 'complete',
    });
    expect(summary.find((item) => item.definitionId === 'fuel-storage')).toMatchObject({
      expectedQuantity: 1,
      placedQuantity: 0,
      difference: -1,
      status: 'missing',
    });
    expect(summary.find((item) => item.definitionId === 'wheat-field')).toMatchObject({
      expectedQuantity: 2,
      placedQuantity: 3,
      difference: 1,
      status: 'excess',
    });
  });

  it('calculates compact placed, expected, missing, and excess totals', () => {
    const summary = summarizeBuildingInventory(
      INITIAL_EXPECTED_BUILDING_INVENTORY,
      [
        { id: 'trade-1', definitionId: 'trade-depot', coordinate: { x: 0, y: 0 } },
        { id: 'trade-2', definitionId: 'trade-depot', coordinate: { x: 1, y: 0 } },
        { id: 'wheat-1', definitionId: 'wheat-field', coordinate: { x: 2, y: 0 } },
      ],
    );
    expect(calculateBuildingInventoryTotals(summary)).toEqual({
      placed: 3,
      expected: 9,
      missing: 7,
      excess: 1,
    });
  });
});
