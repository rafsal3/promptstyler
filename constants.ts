import { AssetType } from './types';

export const DB_NAME = 'PromptStylerDB';
export const DB_VERSION = 2;

export const ASSET_TYPES = [
    { key: AssetType.Character, label: 'Characters' },
    { key: AssetType.Place, label: 'Places' },
    { key: AssetType.Object, label: 'Objects' },
];

export const OBJECT_STORES = [AssetType.Character, AssetType.Place, AssetType.Object, 'prompts'];
