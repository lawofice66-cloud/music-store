import React, { useState } from 'react';
import {
  Play,
  Pause,
  ShoppingCart,
  FileText,
  Loader2,
  Disc3,
  Heart,
  ExternalLink,
} from 'lucide-react';
import { Track } from '../types';

export type ProductCardKind =
  | 'complete_song'
  | 'instrumental'
  | 'acapella'
  | 'released'
  | 'stems_midi';

interface ProductCardProps {
  track: Track;
  kind: ProductCardKind;
  buyUrl?: string;
  buyLabel: string;
  previewLabel?: string;
  previewUrl?: string;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  isLiked?: boolean;
  highlightLabel?: string;
  onTogglePlay?: () => void;
  onToggleLike?: (track: Track) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  track,
  kind,
  buyUrl,
  buyLabel,
  previewLabel,
  previewUrl,
  isPlaying,
  isLoading,
  currentTime,
  duration,
  isLiked = false,
  highlightLabel,
  onTogglePlay,
  onToggleLike,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const cover =
    track.coverImage ||
    (track as any).cover ||
    '';

  const hasPreview = Boolean(previewUrl && onTogglePlay);
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const formatLine =
    kind === 'released'
      ? 'MP3 · Instant Delivery + License PDF'
      : kind === 'stems_midi'
      ? '10 Stems + MIDI + Instr · WAV + MIDI · License PDF'
      : 'WAV · Instant Delivery + License PDF';

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  // Compact reduced-image layout specifically for Section 5: STEMS + MIDI
  if (kind === 'stems_midi') {
    return (
      <article
        id={`product-card-${kind}-${track.id}`}
        className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-800/90 bg-[#11131d] p-3 transition-all duration-200 hover:border-amber-500/45 hover:-translate-y-0.5"
      >
        <div className="flex items-center gap-3">
          {/* Reduced Square Thumbnail for STEMS + MIDI */}
          <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-900 border border-neutral-800/80">
            {cover && !imgFailed ? (
              <img
                src={cover}
                alt={track.title}
                referrerPolicy="no-referrer"
                loading="lazy"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-neutral-900 via-[#161926] to-neutral-950 p-2 text-center">
                <Disc3 className="h-6 w-6 text-amber-400/70" />
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-amber-300 transition-colors">
              {track.title}
            </h4>
            <p className="mt-1 text-[11px] text-neutral-400 leading-snug">
              {formatLine}
            </p>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-neutral-800/80 space-y-2">
          {buyUrl ? (
            <a
              href={buyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-2 text-xs font-black tracking-wide text-black transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{buyLabel}</span>
              <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
            </a>
          ) : (
            <div className="w-full rounded-lg border border-neutral-800 bg-neutral-900/70 px-3 py-2 text-center text-xs font-semibold text-neutral-500">
              Coming Soon
            </div>
          )}

          <div className="flex items-center justify-between text-[10px] text-neutral-500">
            <span>YouTube · TikTok · Insta</span>
            <a
              href="/?view=licenses"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-neutral-400 hover:text-amber-300 transition-colors underline underline-offset-2 shrink-0"
            >
              <FileText className="h-3 w-3" />
              <span>License PDF</span>
            </a>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      id={`product-card-${kind}-${track.id}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-800/90 bg-[#11131d] p-3.5 transition-all duration-200 hover:border-amber-500/45 hover:-translate-y-0.5"
    >
      <div>
        {/* Square Cover Artwork */}
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-900 border border-neutral-800/80">
          {cover && !imgFailed ? (
            <img
              src={cover}
              alt={track.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-neutral-900 via-[#161926] to-neutral-950 p-4 text-center">
              <Disc3 className="h-9 w-9 text-amber-400/70 mb-2" />
              <span className="text-xs font-bold text-neutral-300 line-clamp-2">
                {track.title}
              </span>
            </div>
          )}

          {/* Subtle bottom scrim for legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

          {/* Optional single subtle highlight label (e.g. Just Dropped) */}
          {highlightLabel && (
            <span className="absolute top-2 left-2 z-10 rounded bg-amber-500 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-black">
              {highlightLabel}
            </span>
          )}

          {/* Favorite Heart Button */}
          {onToggleLike && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleLike(track);
              }}
              aria-label={isLiked ? 'Remove from favorites' : 'Add to favorites'}
              className={`absolute top-2 right-2 z-20 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all active:scale-90 cursor-pointer ${
                isLiked
                  ? 'bg-red-500/90 text-white'
                  : 'bg-black/65 text-neutral-300 hover:bg-black/85 hover:text-white'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
          )}

          {/* Center Play Overlay — ONLY rendered if a real verified 30s MP3 preview exists */}
          {hasPreview && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePlay?.();
              }}
              aria-label={isPlaying ? `Pause ${track.title}` : `Preview ${track.title}`}
              className="absolute inset-0 z-10 flex items-center justify-center bg-black/15 hover:bg-black/30 transition-colors cursor-pointer focus:outline-none"
            >
              <span
                className={`flex h-12 w-12 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 ${
                  isPlaying || isLoading
                    ? 'bg-amber-500 text-black ring-4 ring-amber-500/35'
                    : 'bg-white/90 text-black hover:bg-amber-400'
                }`}
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" />
                ) : (
                  <Play className="h-5 w-5 fill-current ml-0.5" />
                )}
              </span>
            </button>
          )}

          {/* Inline thin playback progress strip at bottom of artwork when active */}
          {hasPreview && (isPlaying || isLoading) && (
            <div className="absolute bottom-0 left-0 right-0 z-20 bg-black/80 px-2.5 py-1.5">
              <div className="flex items-center justify-between text-[10px] font-mono text-amber-300 tabular-nums mb-1">
                <span>{isLoading ? 'Loading...' : 'Playing 30s preview'}</span>
                <span>
                  {formatTime(currentTime)} / {formatTime(duration || 30)}
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-700">
                <div
                  className={`h-full bg-amber-400 transition-all duration-100 ${
                    isLoading && currentTime === 0 ? 'w-1/3 animate-pulse' : ''
                  }`}
                  style={
                    isLoading && currentTime === 0
                      ? undefined
                      : { width: `${progressPercent}%` }
                  }
                />
              </div>
            </div>
          )}
        </div>

        {/* Clean Title + Single Format / Delivery Line */}
        <div className="mt-3">
          <h4 className="text-sm sm:text-[15px] font-bold text-white leading-snug line-clamp-1 group-hover:text-amber-300 transition-colors">
            {track.title}
          </h4>
          <p className="mt-1 text-[11px] text-neutral-400 leading-snug">
            {formatLine}
          </p>
        </div>
      </div>

      {/* Action Controls: Optional Inline Preview Button (NEVER opens Creem) + Clear BUY CTA */}
      <div className="mt-3 pt-2.5 border-t border-neutral-800/80 space-y-2">
        {hasPreview && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlay?.();
            }}
            className={`w-full flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${
              isPlaying || isLoading
                ? 'border-amber-400/70 bg-amber-500/15 text-amber-300'
                : 'border-neutral-700/90 bg-[#171a27] text-neutral-200 hover:border-amber-400/50 hover:text-white'
            }`}
          >
            {isLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
            ) : isPlaying ? (
              <Pause className="h-3.5 w-3.5 fill-current shrink-0" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current shrink-0" />
            )}
            <span className="truncate">
              {isLoading
                ? 'Loading...'
                : isPlaying
                ? 'Pause Preview'
                : previewLabel || 'Preview 30s'}
            </span>
          </button>
        )}

        {buyUrl ? (
          <a
            href={buyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-2.5 text-xs font-black tracking-wide text-black transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{buyLabel}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
          </a>
        ) : (
          <div className="w-full rounded-lg border border-neutral-800 bg-neutral-900/70 px-3 py-2.5 text-center text-xs font-semibold text-neutral-400">
            {buyLabel} · Link in Edition
          </div>
        )}

        <div className="flex items-center justify-between text-[10px] text-neutral-500 pt-0.5">
          <span>YouTube · TikTok · Insta</span>
          <a
            href="/?view=licenses"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-neutral-400 hover:text-amber-300 transition-colors underline underline-offset-2 shrink-0"
          >
            <FileText className="h-3 w-3" />
            <span>License PDF</span>
          </a>
        </div>
      </div>
    </article>
  );
};
