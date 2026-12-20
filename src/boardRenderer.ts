import { getWinningLine } from './minimax';
import type { AdviceInfo, Board, Mark } from './types';

interface Ripple {
  x: number;
  y: number;
  age: number;
  duration: number;
  color: string;
}

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  color: string;
  rotation: number;
  vRot: number;
}

export interface BoardRenderState {
  board: Board;
  lastMove: number | null;
  playerMark: Mark;
  isPlayerTurn: boolean;
  isGameOver: boolean;
  advice: AdviceInfo | null;
  showAdvice: boolean;
  hoveredCell: number | null;
  focusedCell: number | null;
  isTitleDemo: boolean;
}

const COLORS = {
  paperBg: '#F5F2EB',
  cardBg: '#FFFFFF',
  cardBorder: '#DFD9CC',
  cellBase: '#FAF8F4',
  cellHover: '#F3EFE6',
  cellLastO: 'rgba(224, 83, 60, 0.085)',
  cellLastX: 'rgba(43, 91, 132, 0.085)',
  gridLine: '#DCD6C9',
  coordText: '#9C9486',
  markO: '#E0533C',
  markX: '#2B5B84',
  advicePrimaryStroke: '#D99100',
  adviceSecondaryStroke: 'rgba(217, 145, 0, 0.55)',
  adviceBadgeBg: '#D99100',
  adviceBadgeText: '#FFFFFF',
  winLineO: 'rgba(224, 83, 60, 0.90)',
  winLineX: 'rgba(43, 91, 132, 0.90)',
  focusRing: '#2B5B84',
};

const COL_LABELS = ['A', 'B', 'C'];
const ROW_LABELS = ['1', '2', '3'];

export class BoardRenderer {
  private canvas: HTMLCanvasElement;
  private slotEl: HTMLElement;
  private ctx: CanvasRenderingContext2D;
  private viewW = 1280;
  private viewH = 720;
  private dpr = 1;

  // Board card & inner 3x3 grid geometry in viewport CSS pixels
  private cardX = 100;
  private cardY = 100;
  private cardSize = 360;
  private boardX = 124;
  private boardY = 124;
  private boardSize = 312;
  private cellSize = 104;

  // Animation states
  private elapsed = 0;
  private cellAnim: number[] = Array(9).fill(1);
  private prevBoard: Board = [null, null, null, null, null, null, null, null, null];
  private winLineProgress = 0;
  private hadWinLine = false;
  private ripples: Ripple[] = [];
  private sparkles: Sparkle[] = [];

  constructor(canvas: HTMLCanvasElement, slotEl: HTMLElement) {
    this.canvas = canvas;
    this.slotEl = slotEl;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.resize();
  }

  public resize(): void {
    this.viewW = Math.max(320, window.innerWidth);
    this.viewH = Math.max(320, window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.viewW * this.dpr);
    this.canvas.height = Math.round(this.viewH * this.dpr);
    this.canvas.style.width = `${this.viewW}px`;
    this.canvas.style.height = `${this.viewH}px`;

    this.syncSlotGeometry();
  }

  public syncSlotGeometry(): void {
    const rect = this.slotEl.getBoundingClientRect();
    const size = Math.max(220, Math.floor(Math.min(rect.width, rect.height)));
    this.cardSize = size;
    this.cardX = rect.left + (rect.width - size) * 0.5;
    this.cardY = rect.top + (rect.height - size) * 0.5;

    const padLeft = Math.round(size * 0.085);
    const padTop = Math.round(size * 0.085);
    const padRight = Math.round(size * 0.045);
    const padBottom = Math.round(size * 0.045);
    this.boardSize = Math.min(size - padLeft - padRight, size - padTop - padBottom);
    this.boardX = this.cardX + padLeft;
    this.boardY = this.cardY + padTop;
    this.cellSize = this.boardSize / 3;
  }

  public getCellAtClientPoint(clientX: number, clientY: number): number | null {
    const x = clientX;
    const y = clientY;
    if (
      x < this.boardX ||
      y < this.boardY ||
      x >= this.boardX + this.boardSize ||
      y >= this.boardY + this.boardSize
    ) {
      return null;
    }
    const col = Math.floor((x - this.boardX) / this.cellSize);
    const row = Math.floor((y - this.boardY) / this.cellSize);
    if (col < 0 || col > 2 || row < 0 || row > 2) return null;
    return row * 3 + col;
  }

  public getCellCenter(index: number): { x: number; y: number } {
    const col = index % 3;
    const row = Math.floor(index / 3);
    return {
      x: this.boardX + (col + 0.5) * this.cellSize,
      y: this.boardY + (row + 0.5) * this.cellSize,
    };
  }

  public triggerCellRipple(index: number, mark: Mark): void {
    const center = this.getCellCenter(index);
    this.ripples.push({
      x: center.x,
      y: center.y,
      age: 0,
      duration: 0.42,
      color: mark === 'O' ? COLORS.markO : COLORS.markX,
    });
  }

  public triggerCelebration(kind: 'draw' | 'win'): void {
    const palette =
      kind === 'draw'
        ? ['#E5A00D', '#E0533C', '#2B5B84', '#4B9B76']
        : ['#E0533C', '#F2B84B', '#4B9B76', '#2B5B84'];
    const cx = this.boardX + this.boardSize * 0.5;
    const cy = this.boardY + this.boardSize * 0.5;
    for (let i = 0; i < 32; i++) {
      const angle = (Math.PI * 2 * i) / 32 + (Math.random() - 0.5) * 0.25;
      const speed = 90 + Math.random() * 170;
      this.sparkles.push({
        x: cx + (Math.random() - 0.5) * 48,
        y: cy + (Math.random() - 0.5) * 48,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 45,
        size: 4.5 + Math.random() * 5,
        age: 0,
        life: 0.9 + Math.random() * 0.45,
        color: palette[i % palette.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 7,
      });
    }
  }

  public syncBoardChanges(board: Board): void {
    for (let i = 0; i < 9; i++) {
      if (board[i] !== null && this.prevBoard[i] !== board[i]) {
        this.cellAnim[i] = 0;
      } else if (board[i] === null) {
        this.cellAnim[i] = 1;
      }
      this.prevBoard[i] = board[i];
    }

    const win = getWinningLine(board);
    if (win && !this.hadWinLine) {
      this.winLineProgress = 0;
      this.hadWinLine = true;
    } else if (!win) {
      this.hadWinLine = false;
      this.winLineProgress = 0;
    }
  }

  public update(dt: number, state: BoardRenderState): void {
    this.elapsed += dt;
    this.syncSlotGeometry();
    this.syncBoardChanges(state.board);

    for (let i = 0; i < 9; i++) {
      if (this.cellAnim[i] < 1) {
        this.cellAnim[i] = Math.min(1, this.cellAnim[i] + dt / 0.24);
      }
    }

    if (this.hadWinLine && this.winLineProgress < 1) {
      this.winLineProgress = Math.min(1, this.winLineProgress + dt / 0.34);
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      this.ripples[i].age += dt;
      if (this.ripples[i].age >= this.ripples[i].duration) {
        this.ripples.splice(i, 1);
      }
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 190 * dt;
      s.vx *= Math.pow(0.96, dt * 60);
      s.rotation += s.vRot * dt;
      if (s.age >= s.life) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  public render(state: BoardRenderState): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Full-viewport warm washi-paper studio backdrop
    ctx.fillStyle = COLORS.paperBg;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Subtle warm radial atmosphere accents
    const g1 = ctx.createRadialGradient(
      this.viewW * 0.14,
      this.viewH * 0.14,
      10,
      this.viewW * 0.14,
      this.viewH * 0.14,
      Math.max(this.viewW, this.viewH) * 0.42
    );
    g1.addColorStop(0, 'rgba(224, 83, 60, 0.065)');
    g1.addColorStop(1, 'rgba(224, 83, 60, 0)');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    const g2 = ctx.createRadialGradient(
      this.viewW * 0.86,
      this.viewH * 0.86,
      10,
      this.viewW * 0.86,
      this.viewH * 0.86,
      Math.max(this.viewW, this.viewH) * 0.45
    );
    g2.addColorStop(0, 'rgba(43, 91, 132, 0.075)');
    g2.addColorStop(1, 'rgba(43, 91, 132, 0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Outer white tactile board card
    const cardRadius = Math.round(this.cardSize * 0.055);
    ctx.save();
    ctx.shadowColor = 'rgba(31, 37, 44, 0.08)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    this.drawRoundedRect(ctx, this.cardX, this.cardY, this.cardSize, this.cardSize, cardRadius);
    ctx.fillStyle = COLORS.cardBg;
    ctx.fill();
    ctx.restore();

    this.drawRoundedRect(ctx, this.cardX, this.cardY, this.cardSize, this.cardSize, cardRadius);
    ctx.strokeStyle = COLORS.cardBorder;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Coordinate labels (A B C / 1 2 3)
    const coordFontSize = Math.max(11, Math.round(this.cardSize * 0.032));
    ctx.font = `700 ${coordFontSize}px "SpaceMono", monospace`;
    ctx.fillStyle = COLORS.coordText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const topGap = this.boardY - this.cardY;
    const leftGap = this.boardX - this.cardX;
    for (let col = 0; col < 3; col++) {
      const x = this.boardX + (col + 0.5) * this.cellSize;
      ctx.fillText(COL_LABELS[col], x, this.cardY + topGap * 0.52);
    }
    for (let row = 0; row < 3; row++) {
      const y = this.boardY + (row + 0.5) * this.cellSize;
      ctx.fillText(ROW_LABELS[row], this.cardX + leftGap * 0.5, y);
    }

    // Inner rounded 3x3 grid background
    const radius = Math.round(this.boardSize * 0.045);
    this.drawRoundedRect(ctx, this.boardX, this.boardY, this.boardSize, this.boardSize, radius);
    ctx.fillStyle = COLORS.cellBase;
    ctx.fill();

    // Clip inside rounded board for cell fills & grid lines
    ctx.save();
    this.drawRoundedRect(ctx, this.boardX, this.boardY, this.boardSize, this.boardSize, radius);
    ctx.clip();

    const showAdviceHints =
      !state.isTitleDemo &&
      state.showAdvice &&
      state.isPlayerTurn &&
      !state.isGameOver &&
      state.advice !== null;

    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);

    for (let i = 0; i < 9; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx = this.boardX + col * this.cellSize;
      const cy = this.boardY + row * this.cellSize;
      const val = state.board[i];

      if (i === state.lastMove && val !== null) {
        ctx.fillStyle = val === 'O' ? COLORS.cellLastO : COLORS.cellLastX;
        ctx.fillRect(cx, cy, this.cellSize, this.cellSize);
      } else if (
        !state.isTitleDemo &&
        state.isPlayerTurn &&
        !state.isGameOver &&
        val === null &&
        (i === state.hoveredCell || i === state.focusedCell)
      ) {
        ctx.fillStyle = COLORS.cellHover;
        ctx.fillRect(cx, cy, this.cellSize, this.cellSize);
      }

      if (showAdviceHints && state.advice && state.advice.primaryMove === i && val === null) {
        ctx.fillStyle = `rgba(229, 160, 13, ${0.10 + pulse * 0.09})`;
        ctx.fillRect(cx, cy, this.cellSize, this.cellSize);
      }
    }

    // Crisp minimalist grid lines
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = Math.max(2, this.boardSize * 0.0075);
    ctx.lineCap = 'round';
    for (let k = 1; k <= 2; k++) {
      const vx = this.boardX + k * this.cellSize;
      ctx.beginPath();
      ctx.moveTo(vx, this.boardY + 10);
      ctx.lineTo(vx, this.boardY + this.boardSize - 10);
      ctx.stroke();

      const hy = this.boardY + k * this.cellSize;
      ctx.beginPath();
      ctx.moveTo(this.boardX + 10, hy);
      ctx.lineTo(this.boardX + this.boardSize - 10, hy);
      ctx.stroke();
    }

    ctx.restore();

    // Inner grid outer border
    this.drawRoundedRect(ctx, this.boardX, this.boardY, this.boardSize, this.boardSize, radius);
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = Math.max(1.5, this.boardSize * 0.006);
    ctx.stroke();

    // Advice overlays on empty optimal cells
    if (showAdviceHints && state.advice) {
      const primary = state.advice.primaryMove;
      for (const idx of state.advice.bestMoves) {
        if (state.board[idx] !== null) continue;
        const col = idx % 3;
        const row = Math.floor(idx / 3);
        const cx = this.boardX + col * this.cellSize;
        const cy = this.boardY + row * this.cellSize;
        const centerX = cx + this.cellSize * 0.5;
        const centerY = cy + this.cellSize * 0.5;

        if (idx === primary) {
          const inset = this.cellSize * 0.09;
          ctx.save();
          this.drawRoundedRect(
            ctx,
            cx + inset,
            cy + inset,
            this.cellSize - inset * 2,
            this.cellSize - inset * 2,
            10
          );
          ctx.strokeStyle = COLORS.advicePrimaryStroke;
          ctx.lineWidth = 2.4 + pulse * 0.8;
          ctx.globalAlpha = 0.72 + pulse * 0.28;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(centerX, centerY - this.cellSize * 0.05, this.cellSize * (0.14 + pulse * 0.03), 0, Math.PI * 2);
          ctx.strokeStyle = COLORS.advicePrimaryStroke;
          ctx.lineWidth = 2;
          ctx.globalAlpha = 0.45 + pulse * 0.35;
          ctx.stroke();

          const badgeW = Math.min(this.cellSize * 0.72, 74);
          const badgeH = Math.max(20, this.cellSize * 0.22);
          const badgeX = centerX - badgeW * 0.5;
          const badgeY = cy + this.cellSize - badgeH - inset - 4;
          ctx.globalAlpha = 1;
          this.drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeH * 0.5);
          ctx.fillStyle = COLORS.adviceBadgeBg;
          ctx.fill();

          ctx.fillStyle = COLORS.adviceBadgeText;
          ctx.font = `700 ${Math.max(10, Math.round(badgeH * 0.58))}px "VarelaRound", "Noto Sans JP", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('★ 最善', centerX, badgeY + badgeH * 0.52);
          ctx.restore();
        } else {
          ctx.save();
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.arc(centerX, centerY, this.cellSize * 0.16, 0, Math.PI * 2);
          ctx.strokeStyle = COLORS.adviceSecondaryStroke;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#B87B00';
          ctx.font = `700 ${Math.max(10, Math.round(this.cellSize * 0.11))}px "VarelaRound", "Noto Sans JP", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('互角', centerX, centerY + this.cellSize * 0.29);
          ctx.restore();
        }
      }
    }

    // Hover preview ghost mark
    if (
      !state.isTitleDemo &&
      state.isPlayerTurn &&
      !state.isGameOver &&
      state.hoveredCell !== null &&
      state.board[state.hoveredCell] === null
    ) {
      const center = this.getCellCenter(state.hoveredCell);
      ctx.save();
      ctx.globalAlpha = 0.22;
      if (state.playerMark === 'O') {
        this.drawO(ctx, center.x, center.y, this.cellSize * 0.28, 1);
      } else {
        this.drawX(ctx, center.x, center.y, this.cellSize * 0.25, 1);
      }
      ctx.restore();
    }

    // Keyboard focus ring
    if (
      !state.isTitleDemo &&
      state.focusedCell !== null &&
      !state.isGameOver &&
      state.isPlayerTurn
    ) {
      const col = state.focusedCell % 3;
      const row = Math.floor(state.focusedCell / 3);
      const inset = 5;
      ctx.save();
      this.drawRoundedRect(
        ctx,
        this.boardX + col * this.cellSize + inset,
        this.boardY + row * this.cellSize + inset,
        this.cellSize - inset * 2,
        this.cellSize - inset * 2,
        8
      );
      ctx.strokeStyle = COLORS.focusRing;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.stroke();
      ctx.restore();
    }

    // Ripples
    for (const r of this.ripples) {
      const t = r.age / r.duration;
      const ease = 1 - Math.pow(1 - t, 3);
      ctx.save();
      ctx.beginPath();
      ctx.arc(r.x, r.y, this.cellSize * (0.14 + ease * 0.34), 0, Math.PI * 2);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5 * (1 - t);
      ctx.globalAlpha = 0.35 * (1 - t);
      ctx.stroke();
      ctx.restore();
    }

    // Placed ● and × marks
    for (let i = 0; i < 9; i++) {
      const mark = state.board[i];
      if (!mark) continue;
      const center = this.getCellCenter(i);
      const t = this.cellAnim[i];
      if (mark === 'O') {
        this.drawO(ctx, center.x, center.y, this.cellSize * 0.28, t);
      } else {
        this.drawX(ctx, center.x, center.y, this.cellSize * 0.25, t);
      }
    }

    // Winning line animation
    const win = getWinningLine(state.board);
    if (win) {
      const p0 = this.getCellCenter(win.line[0]);
      const p2 = this.getCellCenter(win.line[2]);
      const ease = 1 - Math.pow(1 - this.winLineProgress, 3);
      const ex = p0.x + (p2.x - p0.x) * ease;
      const ey = p0.y + (p2.y - p0.y) * ease;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = win.winner === 'O' ? COLORS.winLineO : COLORS.winLineX;
      ctx.lineWidth = Math.max(7, this.cellSize * 0.085);
      ctx.lineCap = 'round';
      ctx.shadowColor = 'rgba(0,0,0,0.16)';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.restore();
    }

    // Celebratory sparkles across the viewport
    for (const s of this.sparkles) {
      const alpha = Math.max(0, 1 - s.age / s.life);
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rotation);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.fillRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size * 0.72);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawO(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number, progress: number): void {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const scale =
      progress >= 1
        ? 1
        : 1 + c3 * Math.pow(progress - 1, 3) + c1 * Math.pow(progress - 1, 2);
    const r = Math.max(0.1, radius * scale);

    ctx.save();
    ctx.shadowColor = 'rgba(224, 83, 60, 0.22)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.markO;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.beginPath();
    ctx.arc(cx - r * 0.24, cy - r * 0.24, r * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.fill();
    ctx.restore();
  }

  private drawX(ctx: CanvasRenderingContext2D, cx: number, cy: number, half: number, progress: number): void {
    const strokeW = Math.max(7, this.cellSize * 0.115);
    const p1 = Math.min(1, progress * 2);
    const p2 = Math.max(0, Math.min(1, (progress - 0.42) / 0.58));

    const ease1 = 1 - Math.pow(1 - p1, 3);
    const ease2 = 1 - Math.pow(1 - p2, 3);

    ctx.save();
    ctx.strokeStyle = COLORS.markX;
    ctx.lineWidth = strokeW;
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(43, 91, 132, 0.18)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;

    if (ease1 > 0) {
      ctx.beginPath();
      ctx.moveTo(cx - half, cy - half);
      ctx.lineTo(cx - half + 2 * half * ease1, cy - half + 2 * half * ease1);
      ctx.stroke();
    }

    if (ease2 > 0) {
      ctx.beginPath();
      ctx.moveTo(cx + half, cy - half);
      ctx.lineTo(cx + half - 2 * half * ease2, cy - half + 2 * half * ease2);
      ctx.stroke();
    }

    ctx.restore();
  }

  private drawRoundedRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
