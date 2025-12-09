export type ItemType = 'text' | 'image';

export interface TierItem {
  id: string;
  type: ItemType;
  content: string; // Text content or Image URL
}

export interface TierDefinition {
  id: string;
  label: string;
  color: string;
  textColor: string;
  description: string;
}

export type TierMap = Record<string, TierItem[]>;
