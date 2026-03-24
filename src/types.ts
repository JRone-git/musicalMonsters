export type InstrumentType = 'piano' | 'flute' | 'bell' | 'strings' | 'drums';

export interface Monster {
  id: string;
  name: string;
  color: string;
  note: string;
  frequency: number;
}

export type GameMode = 'home' | 'explorer' | 'learn' | 'quiz' | 'beat';

export interface BeatStep {
  monsterId: string | null;
}
