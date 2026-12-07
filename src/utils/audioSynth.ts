/**
 * Real Studio MP3 Audio Engine for FALLEN75 (fallen75.com)
 * Plays actual studio MP3/WAV previews via HTML5 Audio with multi-origin R2 fallback
 * (Direct R2 bucket -> music.fallen75.com -> same-origin /api/audio-proxy).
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

function buildCandidateUrls(rawUrl?: string, title?: string, id?: string): string[] {
  const candidates: string[] = [];
  const addCandidate = (u?: string) => {
    const clean = (u || '').trim();
    if (clean && !candidates.includes(clean)) {
      candidates.push(clean);
    }
  };

  if (id && STUDIO_MP3_FALLBACKS[id]) {
    const fb = STUDIO_MP3_FALLBACKS[id];
    addCandidate(fb);
    addCandidate(fb.replace(R2_DIRECT_BASE, MUSIC_DOMAIN_BASE));
  }

  const trimmed = (rawUrl || '').trim();
  const isCustomUpload =
    trimmed.startsWith('/api/media/') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('data:');

  if (isCustomUpload) {
    addCandidate(trimmed);
  }

  // Resolve canonical R2 URL from catalog by ID or title
  const canonicalUrl =
    (id && CANONICAL_AUDIO_BY_ID.get(id)) ||
    (title && CANONICAL_AUDIO_BY_TITLE.get(title.toLowerCase().trim())) ||
    (trimmed.startsWith('http') ? trimmed : '');

  const primaryHttp =
    canonicalUrl && canonicalUrl.startsWith('http')
      ? canonicalUrl
      : trimmed.startsWith('http')
      ? trimmed
      : title
      ? `${R2_DIRECT_BASE}/mp3/${encodeURIComponent(title.trim())}.mp3`
      : '';

  if (primaryHttp) {
    // 1. Direct Cloudflare R2 public URL (pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev)
    if (primaryHttp.startsWith(MUSIC_DOMAIN_BASE)) {
      const r2Url = primaryHttp.replace(MUSIC_DOMAIN_BASE, R2_DIRECT_BASE);
      addCandidate(r2Url);
      addCandidate(primaryHttp);
      const pathPart = primaryHttp.slice(MUSIC_DOMAIN_BASE.length);
      addCandidate(`/api/audio-proxy?path=${encodeURIComponent(pathPart)}`);
    } else if (primaryHttp.startsWith(R2_DIRECT_BASE)) {
      addCandidate(primaryHttp);
      addCandidate(primaryHttp.replace(R2_DIRECT_BASE, MUSIC_DOMAIN_BASE));
      const pathPart = primaryHttp.slice(R2_DIRECT_BASE.length);
      addCandidate(`/api/audio-proxy?path=${encodeURIComponent(pathPart)}`);
    } else {
      addCandidate(primaryHttp);
    }
  }

  // Final safety net studio MP3
  addCandidate(`${R2_DIRECT_BASE}/mp3/Tu%20es%20ma%20chanson.mp3`);
  addCandidate(`${MUSIC_DOMAIN_BASE}/mp3/Tu%20es%20ma%20chanson.mp3`);

  return candidates;
}

class AudioEngine {
  private isPlaying = false;
  private currentTrackId: string | null = null;
  private currentTime = 0;
  private duration = 30;
  private volume = 0.8;
  private listeners: ((state: {
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    trackId: string | null;
  }) => void)[] = [];
  private audioElement: HTMLAudioElement | null = null;
  private candidateQueue: string[] = [];
  private candidateIndex = 0;

  public subscribe(
    fn: (state: {
      isPlaying: boolean;
      currentTime: number;
      duration: number;
      trackId: string | null;
    }) => void
  ) {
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

  public getState() {
    return {
      isPlaying: this.isPlaying,
      currentTime: this.currentTime,
      duration: this.duration,
      trackId: this.currentTrackId,
    };
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.audioElement) {
      this.audioElement.volume = this.volume;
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

      audio.ontimeupdate = () => {
        this.currentTime = audio.currentTime;
        if (audio.duration && isFinite(audio.duration)) {
          this.duration = audio.duration;
        }
        this.notify();
      };

      audio.onended = () => {
        this.isPlaying = false;
        this.currentTime = 0;
        this.notify();
      };

      audio.onerror = () => {
        this.tryNextCandidate();
      };

      this.audioElement = audio;
    }
    return this.audioElement;
  }

  private tryNextCandidate() {
    if (!this.currentTrackId) return;
    this.candidateIndex += 1;
    if (this.candidateIndex < this.candidateQueue.length) {
      const nextUrl = this.candidateQueue[this.candidateIndex];
      const audio = this.ensureAudioElement();
      audio.src = nextUrl;
      audio.load();
      this.isPlaying = true;
      this.notify();
      audio.play().catch((err) => {
        if (err && err.name === 'AbortError') return;
        this.tryNextCandidate();
      });
    } else {
      this.isPlaying = false;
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
    // If clicking play on the currently playing track, pause it
    if (this.currentTrackId === track.id && this.isPlaying) {
      this.pause();
      return;
    }

    // If clicking play on the currently paused track, resume it
    if (
      this.currentTrackId === track.id &&
      !this.isPlaying &&
      this.audioElement &&
      this.audioElement.src
    ) {
      this.resume();
      return;
    }

    const candidates = buildCandidateUrls(track.audioPreviewUrl, track.title, track.id);
    if (candidates.length === 0) {
      this.isPlaying = false;
      this.notify();
      return;
    }

    this.currentTrackId = track.id;
    this.currentTime = 0;
    this.duration = 30;
    this.candidateQueue = candidates;
    this.candidateIndex = 0;

    const audio = this.ensureAudioElement();
    try {
      audio.pause();
    } catch {}

    audio.volume = this.volume;
    audio.src = this.candidateQueue[0];
    audio.load();

    this.isPlaying = true;
    this.notify();

    audio.play().catch((err) => {
      if (err && err.name === 'AbortError') {
        return;
      }
      console.warn('Primary audio source failed, trying fallback:', err);
      this.tryNextCandidate();
    });
  }

  public pause() {
    if (this.audioElement) {
      try {
        this.audioElement.pause();
      } catch {}
    }
    this.isPlaying = false;
    this.notify();
  }

  public resume() {
    if (!this.currentTrackId || !this.audioElement) return;
    this.isPlaying = true;
    this.notify();
    this.audioElement.play().catch((err) => {
      if (err && err.name === 'AbortError') return;
      console.warn('Resume error, trying next candidate:', err);
      this.tryNextCandidate();
    });
  }

  public stop() {
    this.currentTrackId = null;
    this.candidateQueue = [];
    this.candidateIndex = 0;
    this.isPlaying = false;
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
