export interface Wheel {
  id: string;
  title: string;
  slices: string[];
  paletteIdx: number;
  sortOrder: number;
  // client-only state
  angle: number;
  spinning: boolean;
  result: string | null;
  editorOpen: boolean;
  editingTitle: boolean;
}

export interface WheelFolder {
  id: string;
  name: string;
  wheelIds: string[];
  sortOrder: number;
}

export interface FormulaCondition {
  wheelId: string;
  value: string;
}

export interface Formula {
  id: string;
  folderId: string;
  dish: string;
  description: string;
  conditions: FormulaCondition[];
  active: boolean;
}

export interface FormulaFolder {
  id: string;
  name: string;
  active: boolean;
  formulas: Formula[];
}

export interface BrandSettings {
  logoMain: string;
  logoAccent: string;
  logoSub: string;
  accentColor: string;
}

export interface SpinResult {
  wheel: string;
  value: string;
}

export interface HistoryEntry {
  id: string;
  n: number;
  results: SpinResult[];
  match: Formula | null;
  time: string;
  createdAt?: string;
}

export type WinStyle = 'confetti' | 'textflash' | 'gif' | 'combo';
export type TileMode = 'flood' | 'single';
