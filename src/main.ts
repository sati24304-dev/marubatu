import { AudioManager } from './audio';
import { BoardRenderer } from './boardRenderer';
import {
  cloneBoard,
  countMoves,
  createEmptyBoard,
  evaluatePlayerMove,
  getBestAiMove,
  getGameStatus,
  getPlayerAdvice,
  markSymbol,
  opponentOf,
} from './minimax';
import { loadStats, saveStats, vibrateLight } from './platform';
import type {
  AdviceInfo,
  Board,
  GameStatus,
  HistoryEntry,
  Mark,
  SavedStats,
  ScreenMode,
} from './types';

// Classic perfect-draw demo sequence played gently on the title screen background
const DEMO_MOVES: { cell: number; mark: Mark }[] = [
  { cell: 4, mark: 'O' },
  { cell: 0, mark: 'X' },
  { cell: 2, mark: 'O' },
  { cell: 6, mark: 'X' },
  { cell: 3, mark: 'O' },
  { cell: 5, mark: 'X' },
  { cell: 7, mark: 'O' },
  { cell: 1, mark: 'X' },
  { cell: 8, mark: 'O' },
];

class MarubatsuLabGame {
  private audio: AudioManager;
  private renderer: BoardRenderer;
  private canvas: HTMLCanvasElement;

  // Core game state
  private screen: ScreenMode = 'title';
  private playerMark: Mark = 'O'; // O = ● (先攻), X = × (後攻)
  private history: HistoryEntry[] = [];
  private historyIndex = 0;
  private adviceEnabled = true;
  private currentAdvice: AdviceInfo | null = null;
  private stats: SavedStats = {
    drawsMastered: 0,
    gamesPlayed: 0,
    muted: false,
    adviceEnabled: true,
    preferredSide: 'O',
  };

  // Timing & animation state
  private paused = false;
  private aiThinkRemaining = 0;
  private hoveredCell: number | null = null;
  private focusedCell: number | null = null;
  private lastRafTime = 0;
  private rafId = 0;

  // Title background demo state
  private demoBoard: Board = createEmptyBoard();
  private demoStep = 0;
  private demoTimer = 0.6;
  private demoLastMove: number | null = null;

  // Hardware gamepad polling state
  private gamepadCooldown = 0;
  private prevGamepadButtons: boolean[] = [];

  // DOM references
  private elTitleOverlay!: HTMLElement;
  private elBtnStart!: HTMLButtonElement;
  private elTitleSideO!: HTMLButtonElement;
  private elTitleSideX!: HTMLButtonElement;
  private elBtnSideO!: HTMLButtonElement;
  private elBtnSideX!: HTMLButtonElement;
  private elBtnUndo!: HTMLButtonElement;
  private elBtnRedo!: HTMLButtonElement;
  private elBtnReset!: HTMLButtonElement;
  private elBtnAdvice!: HTMLButtonElement;
  private elBtnMute!: HTMLButtonElement;
  private elTurnBadge!: HTMLElement;
  private elTurnText!: HTMLElement;
  private elMoveCounter!: HTMLElement;
  private elDrawsCount!: HTMLElement;
  private elCoachTag!: HTMLElement;
  private elCoachBody!: HTMLElement;
  private elCoachPanel!: HTMLElement;
  private elResultBanner!: HTMLElement;
  private elResultTitle!: HTMLElement;
  private elResultSub!: HTMLElement;
  private elBtnPlayAgain!: HTMLButtonElement;
  private elBtnReviewUndo!: HTMLButtonElement;

  constructor() {
    this.canvas = document.getElementById('board-canvas') as HTMLCanvasElement;
    const slotEl = document.getElementById('board-slot') as HTMLElement;
    this.audio = new AudioManager();
    this.renderer = new BoardRenderer(this.canvas, slotEl);

    document.body.classList.add('is-title-screen');
    this.bindDom();
    this.initGameHistory('O', false);
    this.bindEvents();
    this.registerWindowHandle();
    this.hydrateStorage();

    this.lastRafTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private bindDom(): void {
    this.elTitleOverlay = document.getElementById('title-overlay')!;
    this.elBtnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.elTitleSideO = document.getElementById('title-side-o') as HTMLButtonElement;
    this.elTitleSideX = document.getElementById('title-side-x') as HTMLButtonElement;
    this.elBtnSideO = document.getElementById('btn-side-o') as HTMLButtonElement;
    this.elBtnSideX = document.getElementById('btn-side-x') as HTMLButtonElement;
    this.elBtnUndo = document.getElementById('btn-undo') as HTMLButtonElement;
    this.elBtnRedo = document.getElementById('btn-redo') as HTMLButtonElement;
    this.elBtnReset = document.getElementById('btn-reset') as HTMLButtonElement;
    this.elBtnAdvice = document.getElementById('btn-advice') as HTMLButtonElement;
    this.elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.elTurnBadge = document.getElementById('turn-badge')!;
    this.elTurnText = document.getElementById('turn-text')!;
    this.elMoveCounter = document.getElementById('move-counter')!;
    this.elDrawsCount = document.getElementById('draws-count')!;
    this.elCoachTag = document.getElementById('coach-tag')!;
    this.elCoachBody = document.getElementById('coach-body')!;
    this.elCoachPanel = document.getElementById('coach-panel')!;
    this.elResultBanner = document.getElementById('result-banner')!;
    this.elResultTitle = document.getElementById('result-title')!;
    this.elResultSub = document.getElementById('result-sub')!;
    this.elBtnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;
    this.elBtnReviewUndo = document.getElementById('btn-review-undo') as HTMLButtonElement;
  }

  private hydrateStorage(): void {
    void loadStats().then((loaded) => {
      this.stats = loaded;
      this.adviceEnabled = loaded.adviceEnabled;
      this.audio.setMuted(loaded.muted);
      if (this.screen === 'title') {
        this.playerMark = loaded.preferredSide;
        this.syncTitleSideButtons();
      }
      this.refreshUI();
    });
  }

  private persistStats(): void {
    this.stats.muted = this.audio.isMuted();
    this.stats.adviceEnabled = this.adviceEnabled;
    this.stats.preferredSide = this.playerMark;
    saveStats(this.stats);
  }

  private currentEntry(): HistoryEntry {
    return this.history[this.historyIndex];
  }

  private currentStatus(): GameStatus {
    return getGameStatus(this.currentEntry().board);
  }

  private isPlayerTurn(): boolean {
    const entry = this.currentEntry();
    return this.currentStatus() === 'playing' && entry.turn === this.playerMark;
  }

  private initGameHistory(side: Mark, startPlaying: boolean): void {
    this.playerMark = side;
    this.aiThinkRemaining = 0;
    this.hoveredCell = null;
    this.focusedCell = null;

    this.history = [
      {
        board: createEmptyBoard(),
        lastMove: null,
        lastActor: null,
        turn: 'O',
      },
    ];
    this.historyIndex = 0;

    if (startPlaying) {
      this.screen = 'playing';
      document.body.classList.remove('is-title-screen');
      this.elTitleOverlay.classList.add('is-hidden');
      this.elTitleOverlay.setAttribute('aria-hidden', 'true');
      // If player chose 後攻 (×), schedule AI's opening ● move
      if (this.playerMark === 'X') {
        this.aiThinkRemaining = 0.34;
      }
    }

    this.recomputeAdvice();
    this.syncTitleSideButtons();
    this.refreshUI();
    this.syncWindowState();
  }

  private startGame(side?: Mark): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    vibrateLight(10);
    const chosen = side ?? this.playerMark;
    this.initGameHistory(chosen, true);
    this.persistStats();
  }

  private recomputeAdvice(): void {
    const entry = this.currentEntry();
    const status = getGameStatus(entry.board);
    if (status === 'playing' && entry.turn === this.playerMark) {
      this.currentAdvice = getPlayerAdvice(entry.board, this.playerMark);
    } else {
      this.currentAdvice = null;
    }
  }

  public placePlayerMove(cellIndex: number): boolean {
    if (this.screen === 'title') return false;
    if (cellIndex < 0 || cellIndex > 8) return false;
    if (!this.isPlayerTurn()) return false;
    if (this.aiThinkRemaining > 0) return false;

    const entry = this.currentEntry();
    if (entry.board[cellIndex] !== null) return false;

    this.audio.unlockAndStartBgm();

    // Evaluate move quality before applying
    const evaluation = evaluatePlayerMove(entry.board, cellIndex, this.playerMark);

    const nextBoard = cloneBoard(entry.board);
    nextBoard[cellIndex] = this.playerMark;
    const nextTurn = opponentOf(this.playerMark);

    // Truncate any future redo branch when making a new move
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    this.history.push({
      board: nextBoard,
      lastMove: cellIndex,
      lastActor: 'player',
      turn: nextTurn,
      moveTitle: evaluation.title,
      moveNote: evaluation.message,
      wasMistake: evaluation.wasBlunder,
    });
    this.historyIndex = this.history.length - 1;

    this.audio.play(this.playerMark === 'O' ? 'place_o' : 'place_x');
    vibrateLight(12);
    this.renderer.triggerCellRipple(cellIndex, this.playerMark);

    const status = getGameStatus(nextBoard);
    if (status !== 'playing') {
      this.onGameFinished(status);
    } else {
      this.aiThinkRemaining = 0.36;
    }

    this.recomputeAdvice();
    this.refreshUI();
    this.syncWindowState();
    return true;
  }

  private performAiMove(): void {
    const entry = this.currentEntry();
    const status = getGameStatus(entry.board);
    const aiMark = opponentOf(this.playerMark);
    if (status !== 'playing' || entry.turn !== aiMark) return;

    const move = getBestAiMove(entry.board, aiMark);
    if (move < 0) return;

    const nextBoard = cloneBoard(entry.board);
    nextBoard[move] = aiMark;

    // Truncate future branch if any
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }

    this.history.push({
      board: nextBoard,
      lastMove: move,
      lastActor: 'ai',
      turn: this.playerMark,
      moveTitle: entry.moveTitle,
      moveNote: entry.moveNote,
      wasMistake: entry.wasMistake,
    });
    this.historyIndex = this.history.length - 1;

    this.audio.play(aiMark === 'O' ? 'place_o' : 'place_x');
    this.renderer.triggerCellRipple(move, aiMark);

    const nextStatus = getGameStatus(nextBoard);
    if (nextStatus !== 'playing') {
      this.onGameFinished(nextStatus);
    }

    this.recomputeAdvice();
    this.refreshUI();
    this.syncWindowState();
  }

  private onGameFinished(status: GameStatus): void {
    this.screen = 'gameover';
    this.aiThinkRemaining = 0;
    this.stats.gamesPlayed += 1;

    if (status === 'draw') {
      this.stats.drawsMastered += 1;
      this.audio.play('draw');
      this.renderer.triggerCelebration('draw');
    } else if (
      (status === 'win_O' && this.playerMark === 'O') ||
      (status === 'win_X' && this.playerMark === 'X')
    ) {
      this.audio.play('win');
      this.renderer.triggerCelebration('win');
    } else {
      this.audio.play('lose');
    }

    this.persistStats();
  }

  private getMinUndoIndex(): number {
    // If player is 後攻 (×), index 1 is the player's first decision point (after AI's opening ●)
    if (this.playerMark === 'X' && this.history.length > 1) {
      return 1;
    }
    return 0;
  }

  public canUndo(): boolean {
    return this.screen !== 'title' && this.historyIndex > this.getMinUndoIndex();
  }

  public canRedo(): boolean {
    return this.screen !== 'title' && this.historyIndex < this.history.length - 1;
  }

  public undo(): boolean {
    if (!this.canUndo()) return false;
    this.audio.unlockAndStartBgm();
    this.aiThinkRemaining = 0;

    const minIdx = this.getMinUndoIndex();
    let target = this.historyIndex - 1;
    // Step back to the previous player turn so the player immediately regains control
    while (target > minIdx && this.history[target].turn !== this.playerMark) {
      target--;
    }

    this.historyIndex = Math.max(minIdx, target);
    this.screen = getGameStatus(this.currentEntry().board) === 'playing' ? 'playing' : 'gameover';
    this.audio.play('undo');
    vibrateLight(8);

    this.recomputeAdvice();
    this.refreshUI();
    this.syncWindowState();
    return true;
  }

  public redo(): boolean {
    if (!this.canRedo()) return false;
    this.audio.unlockAndStartBgm();
    this.aiThinkRemaining = 0;

    const maxIdx = this.history.length - 1;
    let target = this.historyIndex + 1;
    // Step forward to the next player turn or terminal game-over position
    while (
      target < maxIdx &&
      this.history[target].turn !== this.playerMark &&
      getGameStatus(this.history[target].board) === 'playing'
    ) {
      target++;
    }

    this.historyIndex = Math.min(maxIdx, target);
    this.screen = getGameStatus(this.currentEntry().board) === 'playing' ? 'playing' : 'gameover';
    this.audio.play('redo');
    vibrateLight(8);

    this.recomputeAdvice();
    this.refreshUI();
    this.syncWindowState();
    return true;
  }

  public toggleAdvice(): boolean {
    this.audio.unlockAndStartBgm();
    this.adviceEnabled = !this.adviceEnabled;
    this.audio.play(this.adviceEnabled ? 'advice' : 'click');
    vibrateLight(8);
    this.persistStats();
    this.refreshUI();
    this.syncWindowState();
    return this.adviceEnabled;
  }

  private syncTitleSideButtons(): void {
    this.elTitleSideO.classList.toggle('is-active', this.playerMark === 'O');
    this.elTitleSideX.classList.toggle('is-active', this.playerMark === 'X');
    this.elBtnSideO.classList.toggle('is-active', this.playerMark === 'O');
    this.elBtnSideX.classList.toggle('is-active', this.playerMark === 'X');
  }

  private refreshUI(): void {
    const entry = this.currentEntry();
    const status = getGameStatus(entry.board);
    const moves = countMoves(entry.board);
    const maxMoves = countMoves(this.history[this.history.length - 1].board);

    this.syncTitleSideButtons();

    // Move & mastery counters
    this.elMoveCounter.textContent =
      maxMoves > moves ? `${moves} / ${maxMoves}手目` : `${moves}手目`;
    this.elDrawsCount.textContent = `${this.stats.drawsMastered}`;

    // Turn indicator
    this.elTurnBadge.classList.remove('is-o', 'is-x', 'is-draw');
    if (status === 'draw') {
      this.elTurnBadge.classList.add('is-draw');
      this.elTurnText.textContent = '完全引き分け！';
    } else if (status === 'win_O') {
      this.elTurnBadge.classList.add('is-o');
      this.elTurnText.textContent = this.playerMark === 'O' ? 'あなたの勝ち！' : 'AI (●) の勝ち';
    } else if (status === 'win_X') {
      this.elTurnBadge.classList.add('is-x');
      this.elTurnText.textContent = this.playerMark === 'X' ? 'あなたの勝ち！' : 'AI (×) の勝ち';
    } else if (entry.turn === this.playerMark) {
      this.elTurnBadge.classList.add(this.playerMark === 'O' ? 'is-o' : 'is-x');
      this.elTurnText.textContent = `あなたの番（${markSymbol(this.playerMark)}）`;
    } else {
      const aiMark = opponentOf(this.playerMark);
      this.elTurnBadge.classList.add(aiMark === 'O' ? 'is-o' : 'is-x');
      this.elTurnText.textContent = `AI思考中（${markSymbol(aiMark)}）…`;
    }

    // Undo / Redo button states
    this.elBtnUndo.disabled = !this.canUndo();
    this.elBtnRedo.disabled = !this.canRedo();

    // Advice toggle button
    this.elBtnAdvice.classList.toggle('is-on', this.adviceEnabled);
    this.elBtnAdvice.setAttribute('aria-pressed', String(this.adviceEnabled));
    this.elBtnAdvice.textContent = this.adviceEnabled ? 'アドバイス ON' : 'アドバイス OFF';

    // Mute button
    const muted = this.audio.isMuted();
    this.elBtnMute.classList.toggle('is-muted', muted);
    this.elBtnMute.setAttribute('aria-pressed', String(muted));
    this.elBtnMute.textContent = muted ? '音声 OFF' : '音声 ON';

    // Coach Panel Content
    this.elCoachPanel.classList.remove('is-warning', 'is-success', 'is-muted-panel');

    if (status === 'draw') {
      this.elCoachPanel.classList.add('is-success');
      this.elCoachTag.textContent = '完全攻略・引き分け';
      this.elCoachBody.textContent =
        'お見事！完璧なAIを相手に一切隙を見せず引き分けに持ち込みました。先攻・後攻を切り替えて別の手順も試してみましょう！';
    } else if (
      (status === 'win_O' && this.playerMark === 'X') ||
      (status === 'win_X' && this.playerMark === 'O')
    ) {
      this.elCoachPanel.classList.add('is-warning');
      this.elCoachTag.textContent = 'AIに攻略されました';
      this.elCoachBody.textContent =
        '途中に隙が生まれました。「一手戻る」で数手前に戻り、アドバイス（★ 最善）を見ながら正しい受け方を確かめてみましょう！';
    } else if (status !== 'playing') {
      this.elCoachPanel.classList.add('is-success');
      this.elCoachTag.textContent = '勝利！';
      this.elCoachBody.textContent = '3つ揃えました！見事な勝利です。';
    } else if (entry.turn !== this.playerMark) {
      if (entry.wasMistake && entry.moveNote) {
        this.elCoachPanel.classList.add('is-warning');
        this.elCoachTag.textContent = entry.moveTitle ?? '注意';
        this.elCoachBody.textContent = entry.moveNote;
      } else {
        this.elCoachTag.textContent = 'AIコーチ応答中';
        this.elCoachBody.textContent = entry.moveNote ?? 'AIが最善手を打っています…';
      }
    } else if (this.adviceEnabled && this.currentAdvice) {
      if (this.currentAdvice.outcome === 'lose') {
        this.elCoachPanel.classList.add('is-warning');
      }
      this.elCoachTag.textContent = `★ ${this.currentAdvice.title}`;
      this.elCoachBody.textContent = this.currentAdvice.explanation;
    } else {
      this.elCoachPanel.classList.add('is-muted-panel');
      this.elCoachTag.textContent = '実戦モード（アドバイスOFF）';
      this.elCoachBody.textContent =
        '自力で最善手を探してみましょう！迷ったときは「アドバイス ON」を押すといつでもヒントが見られます。';
    }

    // Inline Result Banner
    if (status !== 'playing' && this.screen !== 'title') {
      this.elResultBanner.classList.add('is-visible');
      this.elResultBanner.classList.remove('is-draw', 'is-lose', 'is-win');
      if (status === 'draw') {
        this.elResultBanner.classList.add('is-draw');
        this.elResultTitle.textContent = '完全引き分け達成！';
        this.elResultSub.textContent = '最善手順をマスターしました';
      } else if (
        (status === 'win_O' && this.playerMark === 'O') ||
        (status === 'win_X' && this.playerMark === 'X')
      ) {
        this.elResultBanner.classList.add('is-win');
        this.elResultTitle.textContent = 'あなたの勝ち！';
        this.elResultSub.textContent = '素晴らしい一局でした';
      } else {
        this.elResultBanner.classList.add('is-lose');
        this.elResultTitle.textContent = 'AIの勝ち';
        this.elResultSub.textContent = '一手戻って別ルートを研究できます';
      }
    } else {
      this.elResultBanner.classList.remove('is-visible');
    }
  }

  private bindEvents(): void {
    // Title screen controls
    this.elTitleSideO.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.playerMark = 'O';
      this.syncTitleSideButtons();
    });

    this.elTitleSideX.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.playerMark = 'X';
      this.syncTitleSideButtons();
    });

    this.elBtnStart.addEventListener('click', () => {
      this.startGame(this.playerMark);
    });

    // In-game side selector (quick switch & restart)
    this.elBtnSideO.addEventListener('click', () => {
      if (this.screen === 'title') {
        this.startGame('O');
        return;
      }
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      vibrateLight(8);
      this.initGameHistory('O', true);
      this.persistStats();
    });

    this.elBtnSideX.addEventListener('click', () => {
      if (this.screen === 'title') {
        this.startGame('X');
        return;
      }
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      vibrateLight(8);
      this.initGameHistory('X', true);
      this.persistStats();
    });

    // Undo / Redo / Reset / Advice / Mute
    this.elBtnUndo.addEventListener('click', () => this.undo());
    this.elBtnRedo.addEventListener('click', () => this.redo());
    this.elBtnReset.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      vibrateLight(10);
      this.initGameHistory(this.playerMark, true);
    });
    this.elBtnAdvice.addEventListener('click', () => this.toggleAdvice());
    this.elBtnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      const nowMuted = this.audio.toggleMute();
      if (!nowMuted) this.audio.play('click');
      this.persistStats();
      this.refreshUI();
    });

    this.elBtnPlayAgain.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.play('click');
      this.initGameHistory(this.playerMark, true);
    });

    this.elBtnReviewUndo.addEventListener('click', () => {
      this.undo();
    });

    // Canvas pointer interactions (unified mouse & touch)
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const cell = this.renderer.getCellAtClientPoint(e.clientX, e.clientY);
      this.hoveredCell = cell;
      this.canvas.style.cursor =
        cell !== null &&
        this.screen === 'playing' &&
        this.isPlayerTurn() &&
        this.currentEntry().board[cell] === null
          ? 'pointer'
          : 'default';
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoveredCell = null;
      this.canvas.style.cursor = 'default';
    });

    this.canvas.addEventListener('pointerdown', (e) => {
      this.audio.unlockAndStartBgm();
      const cell = this.renderer.getCellAtClientPoint(e.clientX, e.clientY);
      if (cell !== null) {
        this.focusedCell = null;
        this.placePlayerMove(cell);
      }
    });

    // Keyboard controls (Arrows/WASD + Enter/Space, Z=Undo, Y=Redo, H=Advice, R=Reset)
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.startGame(this.playerMark);
        }
        return;
      }

      if (e.key === 'z' || e.key === 'Z' || (e.key === 'Backspace' && !e.metaKey)) {
        e.preventDefault();
        this.undo();
        return;
      }
      if (e.key === 'y' || e.key === 'Y') {
        e.preventDefault();
        this.redo();
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        this.toggleAdvice();
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        this.initGameHistory(this.playerMark, true);
        return;
      }

      // 1-9 number keys map directly to cells 0-8
      if (e.key >= '1' && e.key <= '9') {
        this.placePlayerMove(Number(e.key) - 1);
        return;
      }

      // Arrow / WASD grid navigation
      let dCol = 0;
      let dRow = 0;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dCol = -1;
      else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dCol = 1;
      else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dRow = -1;
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dRow = 1;

      if (dCol !== 0 || dRow !== 0) {
        e.preventDefault();
        const cur = this.focusedCell ?? 4;
        const col = (cur % 3 + dCol + 3) % 3;
        const row = (Math.floor(cur / 3) + dRow + 3) % 3;
        this.focusedCell = row * 3 + col;
        return;
      }

      if ((e.key === 'Enter' || e.key === ' ') && this.focusedCell !== null) {
        e.preventDefault();
        this.placePlayerMove(this.focusedCell);
      }
    });

    // Resize listener
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleResize);
  }

  private handleResize = (): void => {
    this.renderer.resize();
  };

  private pollHardwareGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

    if (this.screen === 'title') {
      if (justPressed(0) || justPressed(9)) {
        this.startGame(this.playerMark);
      }
    } else {
      if (this.gamepadCooldown <= 0) {
        let dCol = 0;
        let dRow = 0;
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        if (pressed(14) || axX < -0.5) dCol = -1;
        else if (pressed(15) || axX > 0.5) dCol = 1;
        if (pressed(12) || axY < -0.5) dRow = -1;
        else if (pressed(13) || axY > 0.5) dRow = 1;

        if (dCol !== 0 || dRow !== 0) {
          const cur = this.focusedCell ?? 4;
          const col = (cur % 3 + dCol + 3) % 3;
          const row = (Math.floor(cur / 3) + dRow + 3) % 3;
          this.focusedCell = row * 3 + col;
          this.gamepadCooldown = 0.2;
        }
      }

      if (justPressed(0) && this.focusedCell !== null) {
        this.placePlayerMove(this.focusedCell);
      } else if (justPressed(1) || justPressed(4)) {
        this.undo();
      } else if (justPressed(5)) {
        this.redo();
      } else if (justPressed(3)) {
        this.toggleAdvice();
      }
    }

    this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
  }

  private stepSimulation(dt: number): void {
    if (this.paused) return;

    if (this.screen === 'title') {
      this.demoTimer -= dt;
      if (this.demoTimer <= 0) {
        if (this.demoStep >= DEMO_MOVES.length) {
          this.demoBoard = createEmptyBoard();
          this.demoStep = 0;
          this.demoLastMove = null;
          this.demoTimer = 0.8;
        } else {
          const m = DEMO_MOVES[this.demoStep];
          this.demoBoard = cloneBoard(this.demoBoard);
          this.demoBoard[m.cell] = m.mark;
          this.demoLastMove = m.cell;
          this.demoStep++;
          this.demoTimer = this.demoStep >= DEMO_MOVES.length ? 1.8 : 0.78;
        }
      }
    } else if (this.aiThinkRemaining > 0) {
      this.aiThinkRemaining -= dt;
      if (this.aiThinkRemaining <= 0) {
        this.aiThinkRemaining = 0;
        this.performAiMove();
      }
    }

    this.pollHardwareGamepad(dt);

    const activeBoard = this.screen === 'title' ? this.demoBoard : this.currentEntry().board;
    const activeLastMove = this.screen === 'title' ? this.demoLastMove : this.currentEntry().lastMove;

    this.renderer.update(dt, {
      board: activeBoard,
      lastMove: activeLastMove,
      playerMark: this.playerMark,
      isPlayerTurn: this.isPlayerTurn(),
      isGameOver: this.currentStatus() !== 'playing',
      advice: this.currentAdvice,
      showAdvice: this.adviceEnabled,
      hoveredCell: this.hoveredCell,
      focusedCell: this.focusedCell,
      isTitleDemo: this.screen === 'title',
    });
  }

  private renderFrame(): void {
    const activeBoard = this.screen === 'title' ? this.demoBoard : this.currentEntry().board;
    const activeLastMove = this.screen === 'title' ? this.demoLastMove : this.currentEntry().lastMove;

    this.renderer.render({
      board: activeBoard,
      lastMove: activeLastMove,
      playerMark: this.playerMark,
      isPlayerTurn: this.isPlayerTurn(),
      isGameOver: this.currentStatus() !== 'playing',
      advice: this.currentAdvice,
      showAdvice: this.adviceEnabled,
      hoveredCell: this.hoveredCell,
      focusedCell: this.focusedCell,
      isTitleDemo: this.screen === 'title',
    });
  }

  private loop = (now: number): void => {
    const dt = Math.min(0.1, Math.max(0.001, (now - this.lastRafTime) / 1000));
    this.lastRafTime = now;

    this.stepSimulation(dt);
    this.renderFrame();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private syncWindowState(): void {
    if (!window.game) return;
    const entry = this.currentEntry();
    window.game.state = {
      screen: this.screen,
      score: this.stats.drawsMastered,
      lives: 1,
      player: {
        mark: this.playerMark,
        turn: entry.turn,
        moveCount: countMoves(entry.board),
        historyIndex: this.historyIndex,
        historyLength: this.history.length,
        adviceEnabled: this.adviceEnabled,
        status: getGameStatus(entry.board),
      },
      board: cloneBoard(entry.board),
      advice: this.currentAdvice,
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      state: {
        screen: this.screen,
        score: this.stats.drawsMastered,
        lives: 1,
        player: {
          mark: this.playerMark,
          turn: 'O',
          moveCount: 0,
          historyIndex: 0,
          historyLength: 1,
          adviceEnabled: this.adviceEnabled,
          status: 'playing',
        },
        board: createEmptyBoard(),
        advice: null,
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
        self.renderFrame();
        self.syncWindowState();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
        self.lastRafTime = performance.now();
      },
      placeAt(cellIndex: number): boolean {
        return self.placePlayerMove(cellIndex);
      },
      undo(): boolean {
        return self.undo();
      },
      redo(): boolean {
        return self.redo();
      },
      selectSide(mark: Mark): void {
        self.initGameHistory(mark, true);
      },
      toggleAdvice(): boolean {
        return self.toggleAdvice();
      },
    };
    this.syncWindowState();
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]);
    } catch {
      // Proceed even if font readiness rejects
    }
  }
  new MarubatsuLabGame();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void boot());
} else {
  void boot();
}
