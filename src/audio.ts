import { Howl, Howler } from 'howler';

export type SfxName =
  | 'place_o'
  | 'place_x'
  | 'advice'
  | 'undo'
  | 'redo'
  | 'draw'
  | 'lose'
  | 'win'
  | 'click';

export class AudioManager {
  private bgm: Howl | null = null;
  private sfx: Partial<Record<SfxName, Howl>> = {};
  private muted = false;
  private unlocked = false;
  private bgmStarted = false;

  constructor() {
    this.bgm = new Howl({
      src: ['assets/audio/bgm_study.mp3'],
      loop: true,
      volume: 0.24,
      preload: true,
    });

    const sfxMap: Record<SfxName, { path: string; volume: number }> = {
      place_o: { path: 'assets/audio/sfx_place_o.wav', volume: 0.55 },
      place_x: { path: 'assets/audio/sfx_place_x.wav', volume: 0.52 },
      advice: { path: 'assets/audio/sfx_advice.wav', volume: 0.45 },
      undo: { path: 'assets/audio/sfx_undo.wav', volume: 0.48 },
      redo: { path: 'assets/audio/sfx_redo.wav', volume: 0.48 },
      draw: { path: 'assets/audio/sfx_draw.wav', volume: 0.58 },
      lose: { path: 'assets/audio/sfx_lose.wav', volume: 0.52 },
      win: { path: 'assets/audio/sfx_win.wav', volume: 0.58 },
      click: { path: 'assets/audio/sfx_click.wav', volume: 0.40 },
    };

    (Object.keys(sfxMap) as SfxName[]).forEach((key) => {
      const cfg = sfxMap[key];
      this.sfx[key] = new Howl({
        src: [cfg.path],
        volume: cfg.volume,
        preload: true,
      });
    });
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      try {
        if (Howler.ctx && Howler.ctx.state === 'suspended') {
          void Howler.ctx.resume();
        }
      } catch {
        // Ignore audio context resume errors
      }
    }
    if (!this.bgmStarted && this.bgm && !this.muted) {
      this.bgmStarted = true;
      try {
        this.bgm.play();
      } catch {
        this.bgmStarted = false;
      }
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    Howler.mute(muted);
    if (!muted && this.unlocked && !this.bgmStarted && this.bgm) {
      this.bgmStarted = true;
      try {
        this.bgm.play();
      } catch {
        this.bgmStarted = false;
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  public play(name: SfxName): void {
    if (this.muted || !this.unlocked) return;
    const sound = this.sfx[name];
    if (sound) {
      try {
        sound.play();
      } catch {
        // Ignore playback errors
      }
    }
  }
}
