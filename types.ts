
export interface InspirationItem {
  id: string;
  url: string;
  title: string;
  description: string;
  thumbnail: string;
  platform: 'youtube' | 'pinterest' | 'vimeo' | 'google_drive' | 'other';
  tags: string[];
  aiInsight: string;
  dateAdded: number;
}

export interface GeminiAnalysis {
  title: string;
  description: string;
  tags: string[];
  insight: string;
  visualKeyword: string;
}

export type FilterType = 'All' | 'Motion Graphics' | '3D Animation' | 'Short Form' | 'Typography' | 'VFX' | 'Color Grade';
