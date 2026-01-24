export interface MissionRule {
  id: number;
  title: string;
  question: string;
  answer: string;
  imageUrl?: string;
}

export enum ViewMode {
  DEFAULT = 'DEFAULT',
  ORBIT = 'ORBIT',
  HISTORY = 'HISTORY'
}