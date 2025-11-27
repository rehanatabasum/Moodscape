export interface MoodData {
  category: string;
  intensity: number; // 1-10
  description: string;
  visualPrompt: string;
  musicDescription: string;
  colorPalette: {
    primary: string;
    secondary: string;
    accent: string;
  };
}

export interface JournalEntry {
  id: string;
  timestamp: number;
  userInput: string;
  moodData: MoodData;
  imageUrl?: string;
}

export type ViewMode = 'input' | 'environment' | 'journal';

export interface FloatingElement {
  id: number;
  x: number;
  y: number;
  size: number;
  delay: number;
  type: 'orb' | 'star' | 'particle';
}