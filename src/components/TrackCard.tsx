import React from 'react';
import { Play, Pause, Disc, Sparkles, Heart, Headphones, Link2, FileText, Clock, Loader2, Layers } from 'lucide-react';
import { Track } from '../types';
import { CREEM_CONFIG, getTrackStemButtons } from '../config/creem';

interface TrackCardProps {
  track: Track;
  isPlaying: boolean;
  isLoading?: boolean;
  currentTime: number;
  duration: number;
  isLiked?: boolean;
  onTogglePlay: (track: Track) => void;
  onToggleLike?: (track: Track) => void;
  onBuy: (track: Track) => void;
  onOpenPdf?: () => void;
  onOpenLicenses?: (tab?: 'released' | 'unreleased') => void;
}

export const TrackCard: React.FC<TrackCardProps> = ({
  track,
  isPlaying,
  isLoading = false,
  currentTime,
  duration,
  isLiked = false,
  onTogglePlay,
  onToggleLike,
}) => {
  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const cover =
    track.coverImage ||
    (track as any).cover ||
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80';
  const trackBpm = track.bpm || 120;
  const trackKey = track.key || 'Am';

  const { releasedMp3, wavUnreleased } = CREEM_CONFIG.products;
  const stemButtons = getTrackStemButtons(track);
  const isUnreleased = (track.status || '').toLowerCase() === 'unreleased';
  const cardPrice =
    typeof track.price === 'number' && !Number.isNaN(track.price) && track.price > 0
      ? track.price
      : isUnreleased
      ? wavUnreleased.price
      : releasedMp3.price;

  // Check if stem versions have mixed prices (e.g. one is $2.00 Released and another is $15.00 Unreleased)
  const hasMixedPrices =
    stemButtons.length > 1 &&
    new Set(stemButtons.map((b) => Number(b.price).toFixed(2))).size > 1;

  const stemsMidiUrl =
    track.creemStemsMidiUrl && track.creemStemsMidiUrl.trim().startsWith('https://')
      ? track.creemStemsMidiUrl.trim()
      : '';

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const formatPlays = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  return (
    <div
      id={`track-card-${track.id}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-800/80 bg-gradient-to-b from-[#131521] to-[#0c0d14] p-5 shadow-xl transition-all duration-300 hover:border-amber-500/40 hover:shadow-amber-500/5 hover:-translate-y-1"
    >
      <div>
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-neutral-900 border border-neutral-800">
          <img
            src={cover}
            alt={track.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            {isUnreleased ? (
              <span className="rounded-md bg-emerald-500 text-black px-2 py-0.5 text-[11px] font-black tracking-wide shadow-md flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-black animate-pulse" />
                UNRELEASED
              </span>
            ) : (
              <span className="rounded-md bg-rose-500 text-white px-2 py-0.5 text-[11px] font-black tracking-wide shadow-md flex items-center gap-1">
                RELEASED
              </span>
            )}
            <span className="rounded-md bg-black/75 backdrop-blur-md px-2 py-0.5 text-xs font-mono font-bold text-amber-400 border border-amber-500/30">
              {trackBpm} BPM
            </span>
            <span className="rounded-md bg-black/75 backdrop-blur-md px-2 py-0.5 text-xs font-mono font-semibold text-neutral-300 border border-neutral-700">
              {trackKey}
            </span>
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
            {track.featured && (
              <div className="flex items-center gap-1 rounded-md bg-amber-500/90 backdrop-blur-md px-2 py-0.5 text-[11px] font-bold text-black shadow-md">
                <Sparkles className="h-3 w-3" />
                HOT
              </div>
            )}
            <button
              type="button"
              id={`like-btn-${track.id}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike?.(track);
              }}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-mono font-semibold backdrop-blur-md transition-all shadow-md active:scale-90 cursor-pointer ${
                isLiked
                  ? 'bg-red-500/90 text-white shadow-red-500/30 ring-2 ring-red-400/50'
                  : 'bg-black/75 text-neutral-300 hover:text-white hover:bg-neutral-900 border border-neutral-700/80'
              }`}
              title={isLiked ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={isLiked ? 'Unlike' : 'Like'}
            >
              <Heart
                className={`h-3.5 w-3.5 transition-transform ${
                  isLiked ? 'fill-current text-white scale-110' : 'text-neutral-400 hover:text-red-400'
                }`}
              />
              <span>{track.likes || 0}</span>
            </button>
          </div>

          <button
            type="button"
            id={`play-btn-${track.id}`}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlay(track);
            }}
            className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-all duration-200 focus:outline-none cursor-pointer"
            aria-label={isPlaying ? 'Pause' : 'Play preview'}
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-full shadow-2xl transition-transform hover:scale-110 active:scale-95 ${
                isPlaying || isLoading
                  ? 'bg-amber-500 text-black ring-4 ring-amber-500/40'
                  : 'bg-white/90 text-black hover:bg-amber-400'
              }`}
            >
              {isLoading ? (
                <Loader2 className="h-6 w-6 animate-spin text-black" />
              ) : isPlaying ? (
                <Pause className="h-6 w-6 fill-current" />
              ) : (
                <Play className="h-6 w-6 fill-current ml-1" />
              )}
            </div>
          </button>

          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-md bg-black/80 backdrop-blur-md px-2 py-0.5 text-[11px] font-mono text-neutral-300 border border-neutral-700/80">
            <Headphones className="h-3 w-3 text-amber-400" />
            <span>{formatPlays(track.plays || 0)} plays</span>
          </div>

          {(isPlaying || isLoading) && (
            <div
              className={`absolute right-3 z-10 flex items-end gap-1 rounded-md bg-black/85 px-2 py-1 border border-amber-500/40 ${
                stemsMidiUrl ? 'bottom-11' : 'bottom-3'
              }`}
            >
              <span className="h-3 w-1 bg-amber-400 rounded-full animate-bounce [animation-delay:0.1s]" />
              <span className="h-5 w-1 bg-amber-400 rounded-full animate-bounce [animation-delay:0.3s]" />
              <span className="h-2 w-1 bg-amber-400 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="h-4 w-1 bg-amber-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              <span className="text-[10px] font-mono text-amber-300 ml-1">
                {isLoading ? 'LOADING...' : 'PLAYING'}
              </span>
            </div>
          )}

          {stemsMidiUrl && (
            <a
              href={stemsMidiUrl}
              target="_blank"
              rel="noopener noreferrer"
              id={`buy-stems-midi-${track.id}`}
              onClick={(e) => e.stopPropagation()}
              title={`${track.title} — STEMS / MIDI`}
              className="absolute bottom-3 right-3 z-20 inline-flex items-center gap-1 rounded-lg bg-black/85 hover:bg-amber-500 text-amber-400 hover:text-black border border-amber-400/80 px-2.5 py-1 text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-lg backdrop-blur-md transition-all active:scale-95 cursor-pointer"
            >
              <Layers className="h-3 w-3 shrink-0" />
              <span>STEMS / MIDI</span>
            </a>
          )}
        </div>

        {/* Clean Title, Brand Subtitle & Single Price Display */}
        <div className="mt-4 text-center">
          <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-amber-400 transition-colors tracking-wide uppercase">
            {track.title}
          </h3>
          <p className="mt-1 text-xs font-mono tracking-[0.22em] text-amber-400/90 uppercase">
            {CREEM_CONFIG.brandName}
          </p>
          <div className="mt-2 text-2xl font-black text-amber-400 tracking-tight">
            ${cardPrice.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Audio Preview Bar + 1 to 3 Creem Version Buttons */}
      <div className="mt-4 space-y-3 pt-3 border-t border-neutral-800/80">
        <div
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            onTogglePlay(track);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onTogglePlay(track);
            }
          }}
          className="rounded-xl bg-[#090a0f] hover:bg-[#11131c] p-2.5 border border-neutral-800 hover:border-amber-500/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 mb-1.5">
            <span className="flex items-center gap-1.5 text-amber-400/90 font-semibold">
              {isLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-400" />
              ) : isPlaying ? (
                <Pause className="h-3.5 w-3.5 fill-current text-amber-400" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current text-amber-400" />
              )}
              <Disc className={`h-3 w-3 ${isPlaying || isLoading ? 'animate-spin' : ''}`} />
              {isLoading ? 'Loading...' : isPlaying ? 'Playing Preview' : 'Audio Preview'}
            </span>
            <span>
              {isLoading && currentTime === 0
                ? 'Loading...'
                : `${isPlaying ? formatTime(currentTime) : '0:00'} / ${formatTime(duration || 30)}`}
            </span>
          </div>

          <div className="relative h-2 w-full overflow-hidden rounded-full bg-neutral-800">
            <div
              className={`h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-100 ${
                isLoading && currentTime === 0 ? 'w-1/3 animate-pulse' : ''
              }`}
              style={isLoading && currentTime === 0 ? undefined : { width: `${isPlaying ? progressPercent : 0}%` }}
            />
          </div>
        </div>

        {/* Creem Stem Buttons (Chanson / Instrumental / Acapella) */}
        {stemButtons.length > 0 ? (
          <div
            className={`grid gap-2 ${
              stemButtons.length === 3
                ? 'grid-cols-3'
                : stemButtons.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-1'
            }`}
          >
            {stemButtons.map((stem) => (
              <a
                key={stem.type}
                href={stem.url}
                target="_blank"
                rel="noopener noreferrer"
                id={`buy-stem-${stem.type}-${track.id}`}
                title={`${track.title} — ${stem.label} ($${stem.price.toFixed(2)})`}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/60 bg-[#151722] hover:bg-amber-500 hover:text-black hover:border-amber-400 px-2.5 py-2.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-400 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {stem.label.toUpperCase()}
                  {hasMixedPrices ? ` ($${stem.price.toFixed(2)})` : ''}
                </span>
              </a>
            ))}
          </div>
        ) : (
          <div
            id={`buy-track-btn-${track.id}`}
            aria-disabled="true"
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-neutral-700/80 bg-neutral-900/90 px-4 py-2.5 text-xs font-bold text-neutral-400 select-none cursor-not-allowed"
          >
            <Clock className="h-4 w-4 text-amber-400/70" />
            <span>Coming Soon</span>
          </div>
        )}

        {/* Quick Footer Link */}
        <div className="flex items-center justify-between gap-2 text-[10px] pt-1 border-t border-neutral-800/60 font-mono">
          <span className={stemButtons.length > 0 ? 'text-emerald-400/90 font-semibold' : 'text-neutral-500'}>
            {stemButtons.length > 0
              ? `${stemButtons.map((s) => s.label).join(' • ')} • ${isUnreleased ? 'WAV License' : 'MP3 License'}`
              : 'Coming Soon on Creem'}
          </span>
          <a
            href="/?view=licenses"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 hover:text-amber-300 underline cursor-pointer shrink-0 flex items-center gap-1"
          >
            <FileText className="h-3 w-3" />
            <span>PDF Terms</span>
          </a>
        </div>
      </div>
    </div>
  );
};

