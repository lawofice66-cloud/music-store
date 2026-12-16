/**
 * Real Studio MP3 Audio Engine for FALLEN75 (fallen75.com)
 * Plays lightweight studio MP3 previews via HTML5 Audio with same-origin /api/audio-proxy
 * primary streaming + multi-origin Cloudflare R2 fallback (music.fallen75.com & pub-*.r2.dev).
 */
import { GLOBAL_TRACKS_CATALOG } from '../data/tracksData';

const R2_DIRECT_BASE = 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev';
const MUSIC_DOMAIN_BASE = 'https://music.fallen75.com';

const STUDIO_MP3_FALLBACKS: Record<string, string> = {
  track_no_sleep_tonight:
    'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20sleep%20tonight%20(%20instrumental).mp3',
  track_lost_in_the_lights:
    'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Lost%20in%20the%20lights%20(%20instrumental).mp3',
  track_the_world_is_still_awake:
    'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20world%20is%20still%20awake%20(%20instrumental).mp3',
  track_back_to_the_fire:
    'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Fire%20in%20the%20night.mp3',
  track_mon_amour_a_paris:
    'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Etoile%20de%20paris.mp3',
};

const CANONICAL_AUDIO_BY_ID = new Map<string, string>(
  GLOBAL_TRACKS_CATALOG.map((t) => [t.id, t.audioPreviewUrl || ''])
);

const CANONICAL_AUDIO_BY_TITLE = new Map<string, string>(
  GLOBAL_TRACKS_CATALOG.map((t) => [(t.title || '').toLowerCase().trim(), t.audioPreviewUrl || ''])
);

/**
 * Ensures any preview URL always points to a lightweight MP3 stream (never a heavy 24-bit WAV file).
 */
function toLightweightMp3Url(rawUrl: string): string {
  let u = (rawUrl || '').trim();
  if (!u) return '';
  if (u.startsWith('data:') || u.startsWith('/api/') || u.startsWith('/uploads/')) {
    return u;
  }
  if (/\.wav(\?.*)?$/i.test(u) || u.includes('/wav/')) {
    u = u.replace('/wav/', '/mp3/').replace(/\.wav(\?.*)?$/i, '.mp3');
  }
  return u;
}

function extractMp3Path(url: string): string | null {
  if (url.startsWith(R2_DIRECT_BASE)) {
    const p = url.slice(R2_DIRECT_BASE.length);
    return p.startsWith('/mp3/') ? p : null;
  }
  if (url.startsWith(MUSIC_DOMAIN_BASE)) {
    const p = url.slice(MUSIC_DOMAIN_BASE.length);
    return p.startsWith('/mp3/') ? p : null;
  }
  return null;
}

function buildCandidateUrls(rawUrl?: string, title?: string, id?: string): string[] {
  const candidates: string[] = [];
  const addCandidate = (u?: string) => {
    const clean = toLightweightMp3Url(u || '');
    if (clean && !candidates.includes(clean)) {
      candidates.push(clean);
    }
  };

  const addR2WithSameOriginProxyFirst = (fullUrl: string) => {
    const clean = toLightweightMp3Url(fullUrl);
    const mp3Path = extractMp3Path(clean);
    if (mp3Path) {
      // 1. Same-origin /api/audio-proxy first: 0 CORS/DNS/ISP blocks on PC & preview, instant 206 streaming
      addCandidate(`/api/audio-proxy?path=${encodeURIComponent(mp3Path)}`);
      // 2. Custom Cloudflare CDN domain music.fallen75.com
      addCandidate(`${MUSIC_DOMAIN_BASE}${mp3Path}`);
      // 3. Direct R2 bucket URL
      addCandidate(`${R2_DIRECT_BASE}${mp3Path}`);
    } else {
      addCandidate(clean);
    }
  };

  if (id && STUDIO_MP3_FALLBACKS[id]) {
    addR2WithSameOriginProxyFirst(STUDIO_MP3_FALLBACKS[id]);
  }

  const trimmed = toLightweightMp3Url(rawUrl || '');
  const isCustomUpload =
    trimmed.startsWith('/api/media/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('data:');

  if (isCustomUpload) {
    addCandidate(trimmed);
  }

  // If the track has an explicit http(s) audioPreviewUrl (including custom R2 URL set in Edition), prioritize it
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    addR2WithSameOriginProxyFirst(trimmed);
  }

  // Resolve canonical R2 URL from catalog by ID or title as fallback
  const canonicalUrl = toLightweightMp3Url(
    (id && CANONICAL_AUDIO_BY_ID.get(id)) ||
      (title && CANONICAL_AUDIO_BY_TITLE.get(title.toLowerCase().trim())) ||
      (trimmed.startsWith('http') ? trimmed : '')
  );

  const primaryHttp =
    canonicalUrl && canonicalUrl.startsWith('http')
      ? canonicalUrl
      : trimmed.startsWith('http')
      ? trimmed
      : title
      ? `${R2_DIRECT_BASE}/mp3/${encodeURIComponent(title.trim())}.mp3`
      : '';

  if (primaryHttp) {
    addR2WithSameOriginProxyFirst(primaryHttp);
  }

  // Final safety net studio MP3
  addR2WithSameOriginProxyFirst(`${R2_DIRECT_BASE}/mp3/Tu%20es%20ma%20chanson.mp3`);

  return candidates;
}

function buildStrictStemPreviewCandidates(mp3Url: string): string[] {
  const trimmed = (mp3Url || '').trim();
  if (!trimmed) return [];
  // Strictly refuse WAV files — previews must ONLY be 30s MP3 files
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
    add(`/api/audio-proxy?path=${encodeURIComponent(mp3Path)}&strict=1`);
    add(`${MUSIC_DOMAIN_BASE}${mp3Path}`);
    add(`${R2_DIRECT_BASE}${mp3Path}`);
  } else if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    add(trimmed);
  }
  return candidates;
}

export type ActiveStemType = 'song' | 'instrumental' | 'acapella';

export interface AudioEngineState {
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  trackId: string | null;
  activeKey: string | null;
  activeStem: ActiveStemType | null;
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

    // Watchdog: if candidate hangs for > 3.5s without buffering, try next fallback candidate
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
            // On desktop browsers, setting audio.src can briefly interrupt play(); retry once ready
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
    downloadFileName?: string;
    bpm?: number;
    audioPreset?: string;
  }) {
    const targetKey = `${track.id}:song`;
    const isSameKey = this.currentActiveKey === targetKey;
    const isActuallyPlaying =
      isSameKey &&
      this.isPlaying &&
      this.audioElement !== null &&
      !this.audioElement.paused;

    // If clicking play on the currently playing song, pause it
    if (isActuallyPlaying) {
      this.pause();
      return;
    }

    // If clicking play on the currently selected but paused song, resume it immediately
    if (
      isSameKey &&
      this.audioElement &&
      this.audioElement.src &&
      this.candidateQueue.length > 0
    ) {
      this.resume();
      return;
    }

    const candidates = buildCandidateUrls(track.audioPreviewUrl, track.title, track.id);
    if (candidates.length === 0) {
      this.isPlaying = false;
      this.isLoading = false;
      this.notify();
      return;
    }

    // Stop any previous playback before starting the new sound
    if (this.audioElement && !this.audioElement.paused) {
      try {
        this.audioElement.pause();
      } catch {}
    }

    this.playRequestNonce += 1;
    const currentNonce = this.playRequestNonce;

    this.currentTrackId = track.id;
    this.currentActiveKey = targetKey;
    this.currentActiveStem = 'song';
    this.currentTime = 0;
    this.duration = 30;
    this.candidateQueue = candidates;
    this.candidateIndex = 0;
    this.lastFailedIndex = -1;

    this.startCurrentCandidate(currentNonce);
  }

  public playStemPreview(
    trackId: string,
    stemType: 'instrumental' | 'acapella',
    mp3Url: string
  ) {
    const targetKey = `${trackId}:${stemType}`;
    const isSameKey = this.currentActiveKey === targetKey;
    const isActuallyPlaying =
      isSameKey &&
      this.isPlaying &&
      this.audioElement !== null &&
      !this.audioElement.paused;

    // Clicking an active stem preview stops/pauses it
    if (isActuallyPlaying) {
      this.pause();
      return;
    }

    // Resume if paused on the exact same stem preview
    if (
      isSameKey &&
      this.audioElement &&
      this.audioElement.src &&
      this.candidateQueue.length > 0
    ) {
      this.resume();
      return;
    }

    const candidates = buildStrictStemPreviewCandidates(mp3Url);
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
