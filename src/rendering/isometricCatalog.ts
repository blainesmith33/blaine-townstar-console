import type { BuildingDefinitionId } from '../domain/buildings';
import type { NaturalFeatureType } from '../domain/naturalFeatures';
import type { TerrainType } from '../domain/terrain';

export type IsometricBuildingShape =
  | 'depot'
  | 'tank'
  | 'house'
  | 'shed'
  | 'silo'
  | 'farm-house'
  | 'warehouse'
  | 'field';

export interface IsometricBuildingVisual {
  readonly definitionId: BuildingDefinitionId;
  readonly shape: IsometricBuildingShape;
  readonly width: number;
  readonly depth: number;
  readonly visualHeight: number;
  readonly wallColor: string;
  readonly roofColor: string;
  readonly accentColor: string;
  readonly label: string;
  readonly visualCategory: 'commercial' | 'storage' | 'workforce' | 'agriculture';
  readonly depthOffset: number;
}

export const ISOMETRIC_BUILDING_CATALOG: Readonly<
  Record<BuildingDefinitionId, IsometricBuildingVisual>
> = {
  'trade-depot': {
    definitionId: 'trade-depot', shape: 'depot', width: 62, depth: 30,
    visualHeight: 42, wallColor: '#46789d', roofColor: '#77b5d5',
    accentColor: '#d9eef8', label: 'TD', visualCategory: 'commercial', depthOffset: 0,
  },
  'fuel-storage': {
    definitionId: 'fuel-storage', shape: 'tank', width: 45, depth: 25,
    visualHeight: 50, wallColor: '#a36d3d', roofColor: '#d6a066',
    accentColor: '#f4d3a5', label: 'FS', visualCategory: 'storage', depthOffset: 1,
  },
  'builder-house': {
    definitionId: 'builder-house', shape: 'house', width: 54, depth: 28,
    visualHeight: 48, wallColor: '#7968a3', roofColor: '#a697cf',
    accentColor: '#eee8ff', label: 'BH', visualCategory: 'workforce', depthOffset: 0,
  },
  'wood-shed': {
    definitionId: 'wood-shed', shape: 'shed', width: 57, depth: 29,
    visualHeight: 35, wallColor: '#765438', roofColor: '#a47a52',
    accentColor: '#e6c49b', label: 'WS', visualCategory: 'storage', depthOffset: 0,
  },
  silo: {
    definitionId: 'silo', shape: 'silo', width: 40, depth: 23,
    visualHeight: 62, wallColor: '#74808e', roofColor: '#aab4c0',
    accentColor: '#f1f5f8', label: 'SI', visualCategory: 'storage', depthOffset: 2,
  },
  'farm-house': {
    definitionId: 'farm-house', shape: 'farm-house', width: 58, depth: 30,
    visualHeight: 49, wallColor: '#a15656', roofColor: '#d78479',
    accentColor: '#ffe0ca', label: 'FH', visualCategory: 'agriculture', depthOffset: 0,
  },
  storehouse: {
    definitionId: 'storehouse', shape: 'warehouse', width: 64, depth: 32,
    visualHeight: 41, wallColor: '#4f7180', roofColor: '#79a1ad',
    accentColor: '#d4f0f2', label: 'ST', visualCategory: 'storage', depthOffset: 0,
  },
  'wheat-field': {
    definitionId: 'wheat-field', shape: 'field', width: 69, depth: 34,
    visualHeight: 15, wallColor: '#8d7535', roofColor: '#c3a74b',
    accentColor: '#f3da7a', label: 'WF', visualCategory: 'agriculture', depthOffset: -2,
  },
};

export interface IsometricFeatureVisual {
  readonly featureType: NaturalFeatureType;
  readonly shape: NaturalFeatureType;
  readonly visualHeight: number;
  readonly primaryColor: string;
  readonly secondaryColor: string;
  readonly label: string;
  readonly lowProfile: boolean;
  readonly depthOffset: number;
}

export const ISOMETRIC_FEATURE_CATALOG: Readonly<
  Record<NaturalFeatureType, IsometricFeatureVisual>
> = {
  tree: { featureType: 'tree', shape: 'tree', visualHeight: 62, primaryColor: '#3e8057', secondaryColor: '#77543a', label: 'TR', lowProfile: false, depthOffset: 2 },
  rock: { featureType: 'rock', shape: 'rock', visualHeight: 27, primaryColor: '#8d949e', secondaryColor: '#5f6873', label: 'RK', lowProfile: false, depthOffset: 0 },
  pond: { featureType: 'pond', shape: 'pond', visualHeight: 2, primaryColor: '#2d87b0', secondaryColor: '#65bbd6', label: 'PD', lowProfile: true, depthOffset: -3 },
  'mountain-cliff': { featureType: 'mountain-cliff', shape: 'mountain-cliff', visualHeight: 78, primaryColor: '#77716c', secondaryColor: '#aaa49c', label: 'MC', lowProfile: false, depthOffset: 3 },
  'shoreline-map-edge': { featureType: 'shoreline-map-edge', shape: 'shoreline-map-edge', visualHeight: 3, primaryColor: '#398eb2', secondaryColor: '#d8bd7e', label: 'SH', lowProfile: true, depthOffset: -3 },
  'empty-ground': { featureType: 'empty-ground', shape: 'empty-ground', visualHeight: 1, primaryColor: '#b6c0ca', secondaryColor: '#768391', label: 'EG', lowProfile: true, depthOffset: -3 },
  road: { featureType: 'road', shape: 'road', visualHeight: 2, primaryColor: '#6b625b', secondaryColor: '#c6b46f', label: 'RD', lowProfile: true, depthOffset: -3 },
};

export interface IsometricTerrainVisual {
  readonly terrain: TerrainType;
  readonly topColor: string;
  readonly leftColor: string;
  readonly rightColor: string;
  readonly patternId?: string;
  readonly label: string;
}

export const ISOMETRIC_TERRAIN_CATALOG: Readonly<Record<TerrainType, IsometricTerrainVisual>> = {
  empty: { terrain: 'empty', topColor: '#52606a', leftColor: '#37424b', rightColor: '#424e57', patternId: 'iso-empty-pattern', label: 'Empty' },
  grass: { terrain: 'grass', topColor: '#5f8f61', leftColor: '#3f6647', rightColor: '#4c7652', patternId: 'iso-grass-pattern', label: 'Grass' },
  dirt: { terrain: 'dirt', topColor: '#8b674c', leftColor: '#624936', rightColor: '#73543e', patternId: 'iso-dirt-pattern', label: 'Dirt' },
  water: { terrain: 'water', topColor: '#3b88a9', leftColor: '#225d77', rightColor: '#2c6e89', patternId: 'iso-water-pattern', label: 'Water' },
  blocked: { terrain: 'blocked', topColor: '#565763', leftColor: '#393a43', rightColor: '#474852', patternId: 'iso-blocked-pattern', label: 'Blocked' },
};

export const getIsometricBuildingVisual = (
  definitionId: BuildingDefinitionId,
): IsometricBuildingVisual => ISOMETRIC_BUILDING_CATALOG[definitionId];

export const getIsometricFeatureVisual = (
  featureType: NaturalFeatureType,
): IsometricFeatureVisual => ISOMETRIC_FEATURE_CATALOG[featureType];
