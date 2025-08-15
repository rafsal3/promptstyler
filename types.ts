export enum AssetType {
    Character = 'characters',
    Place = 'places',
    Object = 'objects',
}

export const TimeOfDayOptions = ['Morning', 'Day', 'Afternoon', 'Evening', 'Night', 'Midnight'] as const;
export type TimeOfDay = typeof TimeOfDayOptions[number];

export const CameraAngleOptions = ['Eye Level', 'High Angle', 'Low Angle', 'Dutch Angle', 'Over-the-Shoulder', 'Birds-Eye View'] as const;
export type CameraAngle = typeof CameraAngleOptions[number];

export const CameraMovementOptions = ['Static', 'Pan', 'Tilt', 'Dolly', 'Truck', 'Crane', 'Handheld'] as const;
export type CameraMovement = typeof CameraMovementOptions[number];

interface BaseAsset {
    id: string;
    name: string;
    description: string;
    tags: string[];
    image?: string; // base64 encoded image
}

export interface CharacterAsset extends BaseAsset {
    type: AssetType.Character;
}

export interface PlaceAsset extends BaseAsset {
    type: AssetType.Place;
    timeOfDay?: TimeOfDay;
}

export interface ObjectAsset extends BaseAsset {
    type: AssetType.Object;
}

export type Asset = CharacterAsset | PlaceAsset | ObjectAsset;

export interface Prompt {
    id: string;
    title: string;
    content: string; // Narrative part of the prompt
    linkedAssetIds: string[];
    placeId?: string;
    timeOfDay?: TimeOfDay;
    cameraAngle?: CameraAngle;
    cameraMovement?: CameraMovement;
}

export interface AppData {
    assets: Asset[];
    prompts: Prompt[];
}
