export type Mark = 'O' | 'X';
export type CellValue = Mark | null;
export type Board = [
  CellValue, CellValue, CellValue,
  CellValue, CellValue, CellValue,
  CellValue, CellValue, CellValue,
];

export type GameStatus = 'playing' | 'win_O' | 'win_X' | 'draw';
export type ScreenMode = 'title' | 'playing' | 'gameover';
export type Outcome = 'win' | 'draw' | 'lose';

export interface AdviceInfo {
  bestMoves: number[];
  primaryMove: number;
  outcome: Outcome;
  title: string;
  explanation: string;
  moveValues: Record<number, number>;
}

export interface MoveEvaluation {
  isOptimal: boolean;
  wasBlunder: boolean;
  title: string;
  message: string;
}

export interface HistoryEntry {
  board: Board;
  lastMove: number | null;
  lastActor: 'player' | 'ai' | null;
  turn: Mark;
  moveTitle?: string;
  moveNote?: string;
  wasMistake?: boolean;
}

export interface SavedStats {
  drawsMastered: number;
  gamesPlayed: number;
  muted: boolean;
  adviceEnabled: boolean;
  preferredSide: Mark;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    player: {
      mark: Mark;
      turn: Mark;
      moveCount: number;
      historyIndex: number;
      historyLength: number;
      adviceEnabled: boolean;
      status: GameStatus;
    };
    board: Board;
    advice: AdviceInfo | null;
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  placeAt(cellIndex: number): boolean;
  undo(): boolean;
  redo(): boolean;
  selectSide(mark: Mark): void;
  toggleAdvice(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get?: (key: string) => Promise<unknown>;
        set?: (key: string, value: unknown) => Promise<void>;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
