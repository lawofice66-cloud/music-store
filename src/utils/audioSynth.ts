/**
 * Real Studio MP3 Audio Engine for FALLEN75 (fallen75.com)
 * Strict 1-to-1 per-card MP3 streaming:
 * - Plays ONLY the exact verified R2 MP3 URL bound to that specific track ID + stem type.
 * - ZERO fallback to another song (never plays "Tu es ma chanson.mp3" or any other title).
 * - Supports both root-level R2 MP3s (/<file>.mp3) and /mp3/<file>.mp3 via /api/audio-proxy.
 * - Strictly 1 active sound at a time across the entire storefront.
 */

const R2_DIRECT_BASE = 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev';
const MUSIC_DOMAIN_BASE = 'https://music.fallen75.com';

export type ActiveStemType = 'song' | 'instrumental' | 'acapella' | 'released';

export interface AudioEngineState {
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  trackId: string | null;
  activeKey: string | null;
  activeStem: ActiveStemType | null;
}

/**
 * Extracts a clean, validated R2 MP3 path (either /<file>.mp3 or /mp3/<file>.mp3).
 * Strictly rejects WAV files and path traversal.
 */
function extractMp3Path(url: string): string | null {
  const trimmed = (url || '').trim();
  if (!trimmed || /\.wav(\?.*)?$/i.test(trimmed) || trimmed.includes('/wav/')) {
    return null;
  }

  let rawPath: string | null = null;
  if (trimmed.startsWith(R2_DIRECT_BASE)) {
    rawPath = trimmed.slice(R2_DIRECT_BASE.length);
  } else if (trimmed.startsWith(MUSIC_DOMAIN_BASE)) {
    rawPath = trimmed.slice(MUSIC_DOMAIN_BASE.length);
  }
  if (!rawPath) return null;

  // Strip query/hash if any
  const cleanPath = rawPath.split('?')[0].split('#')[0];
  if (!cleanPath.startsWith('/') || cleanPath.includes('..') || cleanPath.includes('\\')) {
    return null;
  }
  if (!/\.mp3$/i.test(cleanPath)) {
    return null;
  }

  const segments = cleanPath.slice(1).split('/');
  if (segments.length === 1 && segments[0].length > 4) {
    return cleanPath;
  }
  if (segments.length === 2 && segments[0] === 'mp3' && segments[1].length > 4) {
    return cleanPath;
  }
  return null;
}

/**
 * Builds strict candidate URLs for ONE exact MP3 file (never another song, never WAV).
 */
function buildStrictPreviewCandidates(mp3Url?: string): string[] {
  const trimmed = (mp3Url || '').trim();
  if (!trimmed || trimmed.startsWith('blob:')) return [];

  // Strictly refuse WAV files — previews must ONLY be lightweight 30s MP3 files
  if (/\.wav(\?.*)?$/i.test(trimmed) || trimmed.includes('/wav/')) {
    return [];
  }

  const candidates: string[] = [];
  const add = (u: string) => {
    if (u && !candidates.includes(u)) candidates.push(u);
  };

  if (
    trimmed.startsWith('/api/media/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('data:')
  ) {
    add(trimmed);
    return candidates;
  }

  const mp3Path = extractMp3Path(trimmed);
  if (mp3Path) {
    // 1. Same-origin /api/audio-proxy?strict=1 (0 CORS/ISP issues, instant HTTP 206 Range streaming, 0 wrong-song fallback)
    add(`/api/audio-proxy?path=${encodeURIComponent(mp3Path)}&strict=1`);
    // 2. Custom Cloudflare CDN domain music.fallen75.com (exact same file path)
    add(`${MUSIC_DOMAIN_BASE}${mp3Path}`);
    // 3. Direct R2 bucket URL (exact same file path)
    add(`${R2_DIRECT_BASE}${mp3Path}`);
  } else if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    add(trimmed);
  }

  return candidates;
}

class AudioEngine {
  private isPlaying = false;
  private isLoading = false;
  private currentTrackId: string | null = null;
  private currentActiveKey: string | null = null;
  private currentActiveStem: ActiveStemType | null = null;
  private currentTime = 0;
  private duration = 30;
  private volume = 0.8;
  private listeners: ((state: AudioEngineState) => void)[] = [];
  private audioElement: HTMLAudioElement | null = null;
  private candidateQueue: string[] = [];
  private candidateIndex = 0;
  private lastFailedIndex = -1;
  private playRequestNonce = 0;
  private lastSourceSwitchTime = 0;
  private loadWatchdog: ReturnType<typeof setTimeout> | null = null;

  public subscribe(fn: (state: AudioEngineState) => void) {
    this.listeners.push(fn);
    fn(this.getState());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((l) => l(state));
  }

  public getState(): AudioEngineState {
    return {
      isPlaying: this.isPlaying,
      isLoading: this.isLoading,
      currentTime: this.currentTime,
      duration: this.duration,
      trackId: this.currentTrackId,
      activeKey: this.currentActiveKey,
      activeStem: this.currentActiveStem,
    };
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
    }
  }

  private clearWatchdog() {
    if (this.loadWatchdog) {
      clearTimeout(this.loadWatchdog);
      this.loadWatchdog = null;
    }
  }

  private ensureAudioElement(): HTMLAudioElement {
    if (!this.audioElement) {
      const audio = new Audio();
      audio.preload = 'auto';
      audio.volume = this.volume;

      audio.onloadedmetadata = () => {
        if (audio.duration && isFinite(audio.duration)) {
          this.duration = audio.duration;
          this.notify();
        }
      };

      audio.oncanplay = () => {
        this.clearWatchdog();
        if (this.isLoading) {
          this.isLoading = false;
          this.notify();
        }
      };

      audio.ontimeupdate = () => {
        this.currentTime = audio.currentTime;
        if (audio.duration && isFinite(audio.duration)) {
          this.duration = audio.duration;
        }
        if (!audio.paused) {
          this.isPlaying = true;
          if (audio.currentTime > 0) {
            this.isLoading = false;
          }
        }
        this.notify();
      };

      audio.onplaying = () => {
        this.clearWatchdog();
        this.isLoading = false;
        this.isPlaying = true;
        this.notify();
      };

      audio.onwaiting = () => {
        if (!audio.paused && this.currentTrackId) {
          this.isLoading = true;
          this.notify();
        }
      };

      audio.onpause = () => {
        if (audio.ended) return;
        // Ignore synthetic pause fired by browser during the first 350ms of switching audio.src
        if (Date.now() - this.lastSourceSwitchTime < 350 && this.isLoading) {
          return;
        }
        this.isPlaying = false;
        this.isLoading = false;
        this.notify();
      };

      audio.onended = () => {
        this.clearWatchdog();
        this.isPlaying = false;
        this.isLoading = false;
        this.currentTime = 0;
        this.notify();
      };

      audio.onerror = () => {
        this.clearWatchdog();
        if (this.lastFailedIndex === this.candidateIndex) return;
        this.lastFailedIndex = this.candidateIndex;
        this.tryNextCandidate();
      };

      this.audioElement = audio;
    }
    return this.audioElement;
  }

  private startCurrentCandidate(nonce: number) {
    if (!this.currentTrackId || nonce !== this.playRequestNonce) return;
    this.clearWatchdog();
    const url = this.candidateQueue[this.candidateIndex];
    if (!url) {
      this.isPlaying = false;
      this.isLoading = false;
      this.notify();
      return;
    }

    const audio = this.ensureAudioElement();
    this.lastSourceSwitchTime = Date.now();
    audio.volume = this.volume;
    audio.src = url;
    this.isLoading = true;
    this.isPlaying = true;
    this.notify();

    // Watchdog: if candidate hangs for > 3.5s without buffering, try next mirror of the EXACT same file
    this.loadWatchdog = setTimeout(() => {
      if (
        nonce === this.playRequestNonce &&
        this.currentTrackId &&
        audio.readyState < 2 &&
        audio.paused
      ) {
        if (this.lastFailedIndex !== this.candidateIndex) {
          this.lastFailedIndex = this.candidateIndex;
          this.tryNextCandidate();
        }
      }
    }, 3500);

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (nonce !== this.playRequestNonce) return;
          this.clearWatchdog();
          this.isLoading = false;
          this.isPlaying = true;
          this.notify();
        })
        .catch((err) => {
          if (nonce !== this.playRequestNonce) return;
          if (err && err.name === 'AbortError') {
            if (audio.readyState >= 2 && audio.paused) {
              audio.play().catch(() => {});
            } else {
              const retryOnCanPlay = () => {
                audio.removeEventListener('canplay', retryOnCanPlay);
                if (nonce === this.playRequestNonce && this.currentTrackId && audio.paused) {
                  audio.play().catch(() => {});
                }
              };
              audio.addEventListener('canplay', retryOnCanPlay, { once: true });
            }
            return;
          }
          this.clearWatchdog();
          if (this.lastFailedIndex === this.candidateIndex) return;
          this.lastFailedIndex = this.candidateIndex;
          this.tryNextCandidate();
        });
    }
  }

  private tryNextCandidate() {
    if (!this.currentTrackId) return;
    this.candidateIndex += 1;
    if (this.candidateIndex < this.candidateQueue.length) {
      this.startCurrentCandidate(this.playRequestNonce);
    } else {
      this.clearWatchdog();
      this.isPlaying = false;
      this.isLoading = false;
      this.notify();
    }
  }

  public playTrack(track: {
    id: string;
    title?: string;
    audioPreviewUrl?: string;
    releasedPreviewUrl?: string;
    status?: string;
  }) {
    const isReleased = (track.status || '').toLowerCase() !== 'unreleased';
    const stemType: ActiveStemType = isReleased ? 'released' : 'song';
    const mp3Url = isReleased
      ? track.releasedPreviewUrl || track.audioPreviewUrl || ''
      : track.audioPreviewUrl || '';
    this.playStemPreview(track.id, stemType, mp3Url);
  }

  public playStemPreview(
    trackId: string,
    stemType: ActiveStemType,
    mp3Url: string
  ) {
    const targetKey = `${trackId}:${stemType}`;
    const isSameKey = this.currentActiveKey === targetKey;
    const isActuallyPlaying =
      isSameKey &&
      this.isPlaying &&
      this.audioElement !== null &&
      !this.audioElement.paused;

    // Clicking an active preview pauses it
    if (isActuallyPlaying) {
      this.pause();
      return;
    }

    // Resume if paused on the exact same trackId + stemType
    if (
      isSameKey &&
      this.audioElement &&
      this.audioElement.src &&
      this.candidateQueue.length > 0
    ) {
      this.resume();
      return;
    }

    const candidates = buildStrictPreviewCandidates(mp3Url);
    if (candidates.length === 0) {
      this.stop();
      return;
    }

    // Strictly stop any previously playing sound (only 1 sound at a time)
    if (this.audioElement && !this.audioElement.paused) {
      try {
        this.audioElement.pause();
      } catch {}
    }

    this.playRequestNonce += 1;
    const currentNonce = this.playRequestNonce;

    this.currentTrackId = trackId;
    this.currentActiveKey = targetKey;
    this.currentActiveStem = stemType;
    this.currentTime = 0;
    this.duration = 30;
    this.candidateQueue = candidates;
    this.candidateIndex = 0;
    this.lastFailedIndex = -1;

    this.startCurrentCandidate(currentNonce);
  }

  public toggleCurrent() {
    if (!this.currentTrackId || !this.audioElement) return;
    if (this.isPlaying && !this.audioElement.paused) {
      this.pause();
    } else {
      this.resume();
    }
  }

  public pause() {
    this.clearWatchdog();
    this.playRequestNonce += 1;
    if (this.audioElement) {
      try {
        this.audioElement.pause();
      } catch {}
    }
    this.isPlaying = false;
    this.isLoading = false;
    this.notify();
  }

  public resume() {
    if (!this.currentTrackId || !this.audioElement) return;
    const currentNonce = ++this.playRequestNonce;
    this.isPlaying = true;
    this.isLoading = this.audioElement.readyState < 2;
    this.notify();
    this.audioElement
      .play()
      .then(() => {
        if (currentNonce !== this.playRequestNonce) return;
        this.isLoading = false;
        this.isPlaying = true;
        this.notify();
      })
      .catch((err) => {
        if (currentNonce !== this.playRequestNonce) return;
        if (err && err.name === 'AbortError') return;
        if (this.lastFailedIndex !== this.candidateIndex) {
          this.lastFailedIndex = this.candidateIndex;
          this.tryNextCandidate();
        }
      });
  }

  public stop() {
    this.clearWatchdog();
    this.playRequestNonce += 1;
    this.currentTrackId = null;
    this.currentActiveKey = null;
    this.currentActiveStem = null;
    this.candidateQueue = [];
    this.candidateIndex = 0;
    this.isPlaying = false;
    this.isLoading = false;
    this.currentTime = 0;
    if (this.audioElement) {
      try {
        this.audioElement.pause();
        this.audioElement.currentTime = 0;
      } catch {}
    }
    this.notify();
  }

  public seek(seconds: number) {
    this.currentTime = Math.max(0, Math.min(this.duration, seconds));
    if (this.audioElement) {
      try {
        this.audioElement.currentTime = this.currentTime;
      } catch {}
    }
    this.notify();
  }
}

export const audioEngine = new AudioEngine();
