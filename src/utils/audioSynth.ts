/**
 * Real Studio MP3 Audio Engine for FALLEN75 (fallen75.com)
 * Plays actual studio MP3/WAV previews via HTML5 Audio without any generic procedural synth sound.
 */

const STUDIO_MP3_FALLBACKS: Record<string, string> = {
  track_no_sleep_tonight:
    'https://music.fallen75.com/mp3/No%20sleep%20tonight%20(%20instrumental).mp3',
  track_lost_in_the_lights:
    'https://music.fallen75.com/mp3/Lost%20in%20the%20lights%20(%20instrumental).mp3',
  track_the_world_is_still_awake:
    'https://music.fallen75.com/mp3/The%20world%20is%20still%20awake%20(%20instrumental).mp3',
  track_back_to_the_fire:
    'https://music.fallen75.com/mp3/Fire%20in%20the%20night.mp3',
  track_mon_amour_a_paris:
    'https://music.fallen75.com/mp3/Etoile%20de%20paris.mp3',
};

function normalizeAudioUrl(rawUrl?: string, title?: string, id?: string): string {
  if (id && STUDIO_MP3_FALLBACKS[id]) {
    return STUDIO_MP3_FALLBACKS[id];
  }
  const trimmed = (rawUrl || '').trim();
  if (trimmed) {
    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('/api/media/') ||
      trimmed.startsWith('/uploads/') ||
      trimmed.startsWith('blob:') ||
      trimmed.startsWith('data:')
    ) {
      return trimmed;
    }
  }
  if (title) {
    return `https://music.fallen75.com/mp3/${encodeURIComponent(title.trim())}.mp3`;
  }
  return '';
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

  private cleanupAudioElement() {
    if (this.audioElement) {
      this.audioElement.ontimeupdate = null;
      this.audioElement.onloadedmetadata = null;
      this.audioElement.onended = null;
      this.audioElement.onerror = null;
      try {
        this.audioElement.pause();
        this.audioElement.removeAttribute('src');
        this.audioElement.load();
      } catch {}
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

    // Switching to a new track: clean up previous audio without clearing currentTrackId first
    this.cleanupAudioElement();

    this.currentTrackId = track.id;
    this.currentTime = 0;
    this.duration = 30;

    const sourceUrl = normalizeAudioUrl(track.audioPreviewUrl, track.title, track.id);
    if (!sourceUrl) {
      this.isPlaying = false;
      this.notify();
      return;
    }

    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = this.volume;
    audio.src = sourceUrl;
    this.audioElement = audio;

    audio.onloadedmetadata = () => {
      if (this.audioElement === audio && audio.duration && isFinite(audio.duration)) {
        this.duration = audio.duration;
        this.notify();
      }
    };

    audio.ontimeupdate = () => {
      if (this.audioElement === audio) {
        this.currentTime = audio.currentTime;
        if (audio.duration && isFinite(audio.duration)) {
          this.duration = audio.duration;
        }
        this.notify();
      }
    };

    audio.onended = () => {
      if (this.audioElement === audio) {
        this.isPlaying = false;
        this.currentTime = 0;
        this.notify();
      }
    };

    audio.onerror = () => {
      if (this.audioElement !== audio) return;
      // If a custom URL failed, try fallback once without any generic synth sound
      const fallbackUrl =
        STUDIO_MP3_FALLBACKS[track.id] ||
        'https://music.fallen75.com/mp3/Tu%20es%20ma%20chanson.mp3';
      if (audio.src !== fallbackUrl && !audio.dataset.fallbackTried) {
        audio.dataset.fallbackTried = 'true';
        audio.src = fallbackUrl;
        audio.play().catch(() => {
          this.isPlaying = false;
          this.notify();
        });
      } else {
        this.isPlaying = false;
        this.notify();
      }
    };

    this.isPlaying = true;
    this.notify();

    audio.play().catch((err) => {
      console.warn('Audio playback prevented or interrupted:', err);
      if (this.audioElement === audio) {
        this.isPlaying = false;
        this.notify();
      }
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
      console.warn('Resume error:', err);
      this.isPlaying = false;
      this.notify();
    });
  }

  public stop() {
    this.cleanupAudioElement();
    this.audioElement = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.currentTrackId = null;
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
