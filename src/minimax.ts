import type { AdviceInfo, Board, GameStatus, Mark, MoveEvaluation, Outcome } from './types';

export const WIN_LINES: readonly [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const CORNERS = [0, 2, 6, 8] as const;
export const EDGES = [1, 3, 5, 7] as const;
export const CENTER = 4;

export const CELL_LABELS = ['A1', 'B1', 'C1', 'A2', 'B2', 'C2', 'A3', 'B3', 'C3'] as const;

export function createEmptyBoard(): Board {
  return [null, null, null, null, null, null, null, null, null];
}

export function cloneBoard(board: Board): Board {
  return [...board] as Board;
}

export function opponentOf(mark: Mark): Mark {
  return mark === 'O' ? 'X' : 'O';
}

export function markSymbol(mark: Mark): string {
  return mark === 'O' ? '●' : '×';
}

export function getWinningLine(board: Board): { winner: Mark; line: [number, number, number] } | null {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    const v = board[a];
    if (v !== null && v === board[b] && v === board[c]) {
      return { winner: v, line };
    }
  }
  return null;
}

export function getGameStatus(board: Board): GameStatus {
  const win = getWinningLine(board);
  if (win) {
    return win.winner === 'O' ? 'win_O' : 'win_X';
  }
  if (board.every((c) => c !== null)) {
    return 'draw';
  }
  return 'playing';
}

export function countMoves(board: Board): number {
  let n = 0;
  for (let i = 0; i < 9; i++) {
    if (board[i] !== null) n++;
  }
  return n;
}

export function getEmptyCells(board: Board): number[] {
  const res: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) res.push(i);
  }
  return res;
}

// Memoized minimax: returns score from perspective of `turn` player.
// Score > 0: forced win (higher = faster win, 10 - depth)
// Score == 0: forced draw
// Score < 0: forced loss (less negative = slower loss, depth - 10)
const minimaxCache = new Map<string, number>();

function boardKey(board: Board, turn: Mark): string {
  let s = turn;
  for (let i = 0; i < 9; i++) {
    s += board[i] ?? '.';
  }
  return s;
}

export function minimaxScore(board: Board, turn: Mark, depth = 0): number {
  const win = getWinningLine(board);
  if (win) {
    return win.winner === turn ? 10 - depth : depth - 10;
  }
  if (board.every((c) => c !== null)) {
    return 0;
  }

  const key = boardKey(board, turn);
  const cached = minimaxCache.get(key);
  if (cached !== undefined) {
    // Re-adjust cached value relative to current depth
    if (cached > 0) return cached - depth;
    if (cached < 0) return cached + depth;
    return 0;
  }

  let best = -Infinity;
  const next = opponentOf(turn);
  for (let i = 0; i < 9; i++) {
    if (board[i] === null) {
      board[i] = turn;
      const val = -minimaxScore(board, next, depth + 1);
      board[i] = null;
      if (val > best) best = val;
    }
  }

  // Store normalized to depth 0
  let normalized = 0;
  if (best > 0) normalized = best + depth;
  else if (best < 0) normalized = best - depth;
  minimaxCache.set(key, normalized);
  return best;
}

function outcomeSign(score: number): -1 | 0 | 1 {
  if (score > 0) return 1;
  if (score < 0) return -1;
  return 0;
}

export function evaluateAllMoves(board: Board, turn: Mark): Record<number, number> {
  const copy = cloneBoard(board);
  const next = opponentOf(turn);
  const values: Record<number, number> = {};
  for (let i = 0; i < 9; i++) {
    if (copy[i] === null) {
      copy[i] = turn;
      const score = -minimaxScore(copy, next, 1);
      copy[i] = null;
      values[i] = score;
    }
  }
  return values;
}

function findImmediateWinningMoves(board: Board, mark: Mark): number[] {
  const wins: number[] = [];
  const copy = cloneBoard(board);
  for (let i = 0; i < 9; i++) {
    if (copy[i] === null) {
      copy[i] = mark;
      if (getWinningLine(copy)?.winner === mark) {
        wins.push(i);
      }
      copy[i] = null;
    }
  }
  return wins;
}

function countThreatsAfter(board: Board, move: number, mark: Mark): number {
  const copy = cloneBoard(board);
  copy[move] = mark;
  return findImmediateWinningMoves(copy, mark).length;
}

function findForkMoves(board: Board, mark: Mark): number[] {
  const forks: number[] = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null && countThreatsAfter(board, i, mark) >= 2) {
      forks.push(i);
    }
  }
  return forks;
}

// Strategic priority when picking the single most instructive primary move among equally optimal moves
function pickPrimaryMove(bestMoves: number[], board: Board, mark: Mark): number {
  if (bestMoves.length === 1) return bestMoves[0];
  const opp = opponentOf(mark);
  const movesPlayed = countMoves(board);

  // Opening: prefer center first as easiest to learn, then top-left corner
  if (movesPlayed === 0) {
    if (bestMoves.includes(CENTER)) return CENTER;
  }

  // Prefer immediate fork creation
  for (const m of bestMoves) {
    if (countThreatsAfter(board, m, mark) >= 2) return m;
  }

  // Prefer center if available and optimal
  if (bestMoves.includes(CENTER)) return CENTER;

  // Prefer blocking opponent fork directly if optimal
  const oppForks = findForkMoves(board, opp);
  for (const m of bestMoves) {
    if (oppForks.includes(m)) return m;
  }

  // Prefer corners over edges unless edges are specifically required (e.g. opposite-corner defense)
  for (const c of CORNERS) {
    if (bestMoves.includes(c)) return c;
  }
  return bestMoves[0];
}

export function getBestAiMove(board: Board, aiMark: Mark): number {
  const empty = getEmptyCells(board);
  if (empty.length === 0) return -1;

  const moveValues = evaluateAllMoves(board, aiMark);
  let bestScore = -Infinity;
  for (const idx of empty) {
    if (moveValues[idx] > bestScore) {
      bestScore = moveValues[idx];
    }
  }

  const optimalMoves = empty.filter((idx) => moveValues[idx] === bestScore);

  // If AI goes first on empty board, center or corner gives classic instructive study lines
  if (empty.length === 9) {
    // Alternate/pick corner or center cleanly: center is super classic, corner tests center defense
    return CENTER;
  }

  return pickPrimaryMove(optimalMoves, board, aiMark);
}

export function getPlayerAdvice(board: Board, playerMark: Mark): AdviceInfo | null {
  if (getGameStatus(board) !== 'playing') return null;

  const empty = getEmptyCells(board);
  if (empty.length === 0) return null;

  const opp = opponentOf(playerMark);
  const moveValues = evaluateAllMoves(board, playerMark);

  // Group by outcome sign (+1 win, 0 draw, -1 lose) so all moves achieving the best outcome are highlighted
  let maxOutcome = -1;
  let maxExactScore = -Infinity;
  for (const idx of empty) {
    const s = outcomeSign(moveValues[idx]);
    if (s > maxOutcome) maxOutcome = s;
    if (moveValues[idx] > maxExactScore) maxExactScore = moveValues[idx];
  }

  // For wins, highlight the fastest winning moves; for draws, highlight all draw-preserving moves
  const bestMoves =
    maxOutcome === 1
      ? empty.filter((idx) => moveValues[idx] === maxExactScore)
      : maxOutcome === 0
      ? empty.filter((idx) => outcomeSign(moveValues[idx]) === 0)
      : empty.filter((idx) => moveValues[idx] === maxExactScore);

  const primaryMove = pickPrimaryMove(bestMoves, board, playerMark);
  const outcome: Outcome = maxOutcome > 0 ? 'win' : maxOutcome === 0 ? 'draw' : 'lose';
  const movesPlayed = countMoves(board);
  const cellName = CELL_LABELS[primaryMove];

  // Determine clear, insightful Japanese coaching explanation
  let title = '最善の一手';
  let explanation = `${cellName}に置くと、引き分け以上を確実に維持できます。`;

  const immediateWins = findImmediateWinningMoves(board, playerMark);
  const oppImmediateWins = findImmediateWinningMoves(board, opp);

  if (immediateWins.length > 0 && bestMoves.includes(immediateWins[0])) {
    title = '勝利の一手！';
    explanation = `${cellName}に置くと3つ並び、勝利が決まります！`;
  } else if (outcome === 'lose') {
    title = 'ピンチ（見直し推奨）';
    explanation = 'すでに相手に必勝筋を許しています。「一手戻る」で前の手を変えてみましょう！';
  } else if (oppImmediateWins.length > 0) {
    title = 'リーチを阻止';
    explanation = `相手のリーチを${cellName}で防ぐ必須の一手です。放置すると次の手で負けてしまいます。`;
  } else if (movesPlayed === 0) {
    title = '初手の定石';
    explanation = '初手は中央（B2）が最も分かりやすい定石です。中央を押さえると縦・横・斜めの4ラインすべてに絡めます。';
  } else if (movesPlayed === 1) {
    if (board[CENTER] === opp) {
      title = '対中央の必須定石';
      explanation = '相手が中央を取ったら、4つの角のいずれかに置くのが必須です。辺（上下左右）に置くと必敗になります。';
    } else if (CORNERS.some((c) => board[c] === opp)) {
      title = '対角の必須定石';
      explanation = '相手が角を取ったら、中央（B2）を押さえるのが絶対引き分けへの鉄則です！';
    } else {
      title = '中央を確保';
      explanation = '相手が辺から始めたら、中央（B2）を取ることで主導権を握りつつ安全に守れます。';
    }
  } else if (movesPlayed === 3 && board[CENTER] === playerMark) {
    const oppOppositeCorners =
      (board[0] === opp && board[8] === opp) || (board[2] === opp && board[6] === opp);
    if (oppOppositeCorners && EDGES.includes(primaryMove as 1 | 3 | 5 | 7)) {
      title = '対角線トラップ防衛';
      explanation = '相手が対角線の2つの角を押さえています。ここは辺（B1/A2/C2/B3）に置くのが鉄壁の定石！角に置くと負けます。';
    } else {
      title = 'フォークを警戒';
      explanation = `${cellName}に置いて相手の二方向リーチ（フォーク）を未然に防ぎ、引き分けへ導きましょう。`;
    }
  } else if (countThreatsAfter(board, primaryMove, playerMark) >= 2) {
    title = '二方向リーチ（フォーク）';
    explanation = `${cellName}に置くと2方向同時にリーチを作れる強力な一手です！`;
  } else {
    const oppForks = findForkMoves(board, opp);
    if (oppForks.length > 0) {
      title = 'フォークを阻止';
      explanation = `相手が次に二重リーチを狙っています。${cellName}を押さえて攻め筋を断ちましょう。`;
    } else if (empty.length <= 2) {
      title = '引き分け確定へ';
      explanation = `残りはあとわずか。${cellName}に置けば完全引き分けまであと一歩です！`;
    } else if (outcome === 'win') {
      title = '必勝の攻め';
      explanation = `${cellName}が必勝へ導く最善手です。相手のミスを逃さず攻め切りましょう！`;
    } else {
      title = '引き分けの定石';
      explanation = `${cellName}が最善手です。ここを押さえておけば、完璧なAI相手でも絶対に負けません。`;
    }
  }

  return {
    bestMoves,
    primaryMove,
    outcome,
    title,
    explanation,
    moveValues,
  };
}

export function evaluatePlayerMove(
  boardBefore: Board,
  moveIndex: number,
  playerMark: Mark
): MoveEvaluation {
  const moveValues = evaluateAllMoves(boardBefore, playerMark);
  const empty = getEmptyCells(boardBefore);
  let bestOutcome = -1;
  for (const idx of empty) {
    const s = outcomeSign(moveValues[idx]);
    if (s > bestOutcome) bestOutcome = s;
  }

  const chosenOutcome = outcomeSign(moveValues[moveIndex] ?? -1);
  const opp = opponentOf(playerMark);
  const oppThreats = findImmediateWinningMoves(boardBefore, opp);
  const cellName = CELL_LABELS[moveIndex];

  if (chosenOutcome === bestOutcome) {
    if (oppThreats.includes(moveIndex)) {
      return {
        isOptimal: true,
        wasBlunder: false,
        title: 'ナイスブロック！',
        message: `${cellName}で相手のリーチをしっかり防ぎました。`,
      };
    }
    if (bestOutcome === 0) {
      return {
        isOptimal: true,
        wasBlunder: false,
        title: '最善手！',
        message: `${cellName}は完璧な一手です。引き分けラインを維持しています。`,
      };
    }
    if (bestOutcome === 1) {
      return {
        isOptimal: true,
        wasBlunder: false,
        title: '見事な攻め！',
        message: `${cellName}は勝利に直結する最善手です。`,
      };
    }
    return {
      isOptimal: true,
      wasBlunder: false,
      title: '粘りの一手',
      message: `${cellName}で粘りましたが、前の手を見直すと引き分けにできます。`,
    };
  }

  if (bestOutcome >= 0 && chosenOutcome < 0) {
    return {
      isOptimal: false,
      wasBlunder: true,
      title: 'おっと！隙ができました',
      message: `${cellName}は相手に必勝筋を許す手です。「一手戻る」で別のマスを試してみましょう！`,
    };
  }

  return {
    isOptimal: false,
    wasBlunder: false,
    title: 'チャンスを逃しました',
    message: `${cellName}でも引き分けにはなりますが、さらに強い手がありました。`,
  };
}
