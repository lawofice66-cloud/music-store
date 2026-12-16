import React from 'react';
import { Play, Pause, Volume2, VolumeX, ShoppingCart, Music, X, Heart, Headphones, ExternalLink, Clock, Loader2 } from 'lucide-react';
import { Track } from '../types';
import { getTrackCreemLink } from '../config/creem';

interface BottomPlayerProps {
  track: Track | null;
  isPlaying: boolean;
  isLoading?: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isLiked?: boolean;
  onTogglePlay: () => void;
  onToggleLike?: (track: Track) => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (val: number) => void;
  onBuy: (track: Track) => void;
  onClose: () => void;
}

export const BottomPlayer: React.FC<BottomPlayerProps> = ({
  track,
  isPlaying,
  isLoading = false,
  currentTime,
  duration,
  volume,
  isLiked = false,
  onTogglePlay,
  onToggleLike,
  onSeek,
  onVolumeChange,
  onBuy,
  onClose,
}) => {
  if (!track) return null;

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;
  const creemLink = getTrackCreemLink(track);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSliderClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(ratio * duration);
  };

  const cover =
    track.coverImage ||
    (track as any).cover ||
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80';
  const trackBpm = track.bpm || 120;
  const trackKey = track.key || 'Am';

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-neutral-800 bg-[#090a0f]/95 backdrop-blur-xl px-4 py-3 sm:px-6 shadow-[0_-10px_25px_-5px_rgba(0,0,0,0.5)]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Track info & Like button */}
        <div className="flex items-center gap-3 min-w-0 max-w-[200px] sm:max-w-[280px]">
          <div className="relative h-12 w-12 rounded-lg overflow-hidden shrink-0 border border-neutral-700 bg-neutral-900">
            <img src={cover} alt={track.title} className="h-full w-full object-cover" />
            {(isPlaying || isLoading) && (
              <span className="absolute inset-0 bg-black/40 flex items-center justify-center">
                {isLoading ? (
                  <Loader2 className="h-4 w-4 text-amber-400 animate-spin" />
                ) : (
                  <Music className="h-4 w-4 text-amber-400 animate-pulse" />
                )}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold text-white truncate">{track.title}</h4>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
                {trackBpm} BPM
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5 text-xs text-neutral-400">
              {isLoading ? (
                <span className="text-amber-400 font-semibold animate-pulse">Loading...</span>
              ) : (
                <span className="truncate">{trackKey}</span>
              )}
              <span className="text-neutral-600">•</span>
              <span className="flex items-center gap-0.5 text-[11px] font-mono text-neutral-400 shrink-0">
                <Headphones className="h-3 w-3 text-amber-400" />
                {(track.plays || 0).toLocaleString()}
              </span>
            </div>
          </div>

          {/* Quick like button in player */}
          <button
            type="button"
            onClick={() => onToggleLike?.(track)}
            className={`p-1.5 rounded-full transition-all active:scale-90 cursor-pointer ${
              isLiked
                ? 'text-red-500 bg-red-500/10 hover:bg-red-500/20'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
            title={isLiked ? 'Remove from favorites' : 'Add to favorites'}
            aria-label="Like track"
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Center: Play controls & Seek bar */}
        <div className="flex flex-1 flex-col items-center max-w-md px-2">
          <div className="flex items-center gap-3 mb-1.5">
            <button
              type="button"
              onClick={onTogglePlay}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-500 text-black hover:bg-amber-400 active:scale-95 transition-all shadow-md shadow-amber-500/20 cursor-pointer"
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin text-black" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="h-5 w-5 fill-current ml-0.5" />
              )}
            </button>
            {isLoading && (
              <span className="text-xs font-mono font-bold text-amber-400 animate-pulse">
                Loading...
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div className="flex w-full items-center gap-2 text-[11px] font-mono text-neutral-400">
            <span>{isLoading && currentTime === 0 ? 'Loading...' : formatTime(currentTime)}</span>
            <div
              onClick={handleSliderClick}
              className="group relative h-2 flex-1 rounded-full bg-neutral-800 cursor-pointer overflow-hidden"
            >
              <div
                className={`h-full bg-gradient-to-r from-amber-500 to-amber-300 ${
                  isLoading && currentTime === 0 ? 'w-1/3 animate-pulse' : ''
                }`}
                style={isLoading && currentTime === 0 ? undefined : { width: `${progressPercent}%` }}
              />
            </div>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Right side: Volume & Creem Buy Now buttons */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Volume slider (desktop) */}
          <div className="hidden lg:flex items-center gap-2 text-neutral-400 mr-1">
            {volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
              className="h-1.5 w-16 cursor-pointer accent-amber-500"
            />
          </div>

          {creemLink ? (
            <a
              href={creemLink.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 px-3.5 py-2 text-xs font-bold text-black hover:from-amber-400 hover:to-amber-300 active:scale-95 transition-all shadow-lg shadow-amber-500/20"
              title={`${track.title} — ${creemLink.label}`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>Buy on Creem</span>
              <ExternalLink className="h-3 w-3 hidden sm:inline" />
            </a>
          ) : (
            <span
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-700/80 bg-neutral-900 px-3 py-2 text-xs font-bold text-neutral-400 select-none"
            >
              <Clock className="h-3.5 w-3.5 text-amber-400/70" />
              <span>Coming Soon</span>
            </span>
          )}

          <button
            type="button"
            id="close-bottom-player-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900/80 text-neutral-400 hover:border-red-500/40 hover:bg-red-500/15 hover:text-red-300 transition-all cursor-pointer"
            title="Close player"
            aria-label="Close player"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
