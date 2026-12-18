import React from 'react';
import { Sparkles, Heart, Headphones, ShoppingCart, FileText, Clock, Layers } from 'lucide-react';
import { Track } from '../types';
import { CREEM_CONFIG, getTrackStemButtons } from '../config/creem';
import { getCardThumbnailUrl } from '../data/coverThumbMap';

interface TrackCardProps {
  track: Track;
  isLiked?: boolean;
  onToggleLike?: (track: Track) => void;
  onBuy: (track: Track) => void;
  onOpenPdf?: () => void;
  onOpenLicenses?: (tab?: 'released' | 'unreleased') => void;
}

export const TrackCard: React.FC<TrackCardProps> = ({
  track,
  isLiked = false,
  onToggleLike,
}) => {
  const originalCover =
    track.coverImage ||
    (track as any).cover ||
    'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600&auto=format&fit=crop&q=80';
  const cover = getCardThumbnailUrl(originalCover, track.id) || originalCover;
  const trackBpm = track.bpm || 120;
  const trackKey = track.key || 'Am';

  const { releasedMp3, wavUnreleased, stemsMidiPack } = CREEM_CONFIG.products;
  const stemButtons = getTrackStemButtons(track);
  const isUnreleased = (track.status || '').toLowerCase() === 'unreleased';
  const cardPrice =
    typeof track.price === 'number' && !Number.isNaN(track.price) && track.price > 0
      ? track.price
      : isUnreleased
      ? wavUnreleased.price
      : releasedMp3.price;

  const stemsMidiUrl =
    track.creemStemsMidiUrl && track.creemStemsMidiUrl.trim().startsWith('https://')
      ? track.creemStemsMidiUrl.trim()
      : '';

  const rawSongPreview = (track.audioPreviewUrl || '').trim();
  const songPreview =
    rawSongPreview && !/\.wav(\?.*)?$/i.test(rawSongPreview) ? rawSongPreview : '';
  const rawReleasedPreview = (track.releasedPreviewUrl || '').trim();
  const releasedPreview =
    rawReleasedPreview && !/\.wav(\?.*)?$/i.test(rawReleasedPreview) ? rawReleasedPreview : '';
  const rawPreview = isUnreleased ? songPreview : releasedPreview || songPreview;
  const directAudioSrc = rawPreview ? rawPreview.replace(/ /g, '%20') : '';

  const formatDisplayPrice = (price: number) => {
    const rounded = Math.round(price * 100) / 100;
    return Number.isInteger(rounded) ? `$${rounded}` : `$${rounded.toFixed(2)}`;
  };

  const formatPlays = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  };

  const chansonBtn = stemButtons.find((b) => b.type === 'chanson');
  const instrumentalBtn = stemButtons.find((b) => b.type === 'instrumental');
  const acapellaBtn = stemButtons.find((b) => b.type === 'acapella');
  const hasAnyBuyButton = Boolean(chansonBtn || instrumentalBtn || acapellaBtn || stemsMidiUrl);

  return (
    <div
      id={`track-card-${track.id}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-800/80 bg-gradient-to-b from-[#131521] to-[#0c0d14] p-4 sm:p-5 shadow-xl transition-all duration-300 hover:border-amber-500/40 hover:shadow-amber-500/5 hover:-translate-y-1"
    >
      <div>
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-neutral-800/80 border border-neutral-800">
          <img
            src={cover}
            alt={track.title}
            width={400}
            height={400}
            onError={(e) => {
              const el = e.currentTarget;
              if (originalCover && el.src !== originalCover) {
                el.src = originalCover;
              }
            }}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="eager"
            decoding="async"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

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

          <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-md bg-black/80 backdrop-blur-md px-2 py-0.5 text-[11px] font-mono text-neutral-300 border border-neutral-700/80">
            <Headphones className="h-3 w-3 text-amber-400" />
            <span>{formatPlays(track.plays || 0)} plays</span>
          </div>
        </div>

        {/* Native Browser Audio Player directly under the cover (natural height, 0 bytes before click) */}
        {directAudioSrc && (
          <div className="mt-3">
            <audio
              controls
              preload="none"
              src={directAudioSrc}
              className="w-full block [color-scheme:dark]"
            />
          </div>
        )}

        {/* Title, Brand & Mandatory License/Delivery Subtitle */}
        <div className="mt-3.5 text-center">
          <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-amber-400 transition-colors tracking-wide uppercase">
            {track.title}
          </h3>
          <p className="mt-1 text-[11px] font-mono tracking-[0.22em] text-amber-400/90 uppercase">
            {CREEM_CONFIG.brandName}
          </p>
          <p className="mt-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.06] px-2.5 py-1.5 text-[11px] leading-snug font-medium text-neutral-200">
            {!isUnreleased && cardPrice <= 2
              ? 'MP3 - Instant Delivery + License PDF - Post on YouTube / TikTok / Insta'
              : 'WAV - Instant Delivery + License PDF - Post on YouTube / TikTok / Insta'}
          </p>
        </div>
      </div>

      {/* Ordered Creem Buttons (1. Full Song, 2. Instrumental, 3. Acapella, 4. Stems + MIDI Pack if available) */}
      <div className="mt-3.5 space-y-2.5 pt-3 border-t border-neutral-800/80">
        {hasAnyBuyButton ? (
          <div className="flex flex-col gap-2">
            {/* 1. BUY FULL SONG / BUY RELEASED MP3 */}
            {chansonBtn && (
              <a
                href={chansonBtn.url}
                target="_blank"
                rel="noopener noreferrer"
                id={`buy-stem-chanson-${track.id}`}
                title={`${track.title} — ${!isUnreleased && (chansonBtn.price || cardPrice) <= 2 ? 'BUY Released $2 - MP3' : `BUY Full Song ${formatDisplayPrice(chansonBtn.price || cardPrice)}`}`}
                className="group/btn flex flex-col gap-0.5 rounded-xl border border-amber-500/60 bg-[#151722] hover:bg-amber-500 hover:border-amber-400 px-3 py-2.5 shadow-md transition-all active:scale-[0.98] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-amber-400 group-hover/btn:text-black">
                    <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {!isUnreleased && (chansonBtn.price || cardPrice) <= 2
                        ? 'BUY Released - MP3'
                        : 'BUY Full Song'}
                    </span>
                  </span>
                  <span className="rounded-md bg-amber-500/15 group-hover/btn:bg-black/15 px-2 py-0.5 text-xs font-mono font-black text-amber-300 group-hover/btn:text-black shrink-0">
                    {formatDisplayPrice(chansonBtn.price || cardPrice)}
                  </span>
                </div>
                <span className="text-[10.5px] leading-snug text-neutral-300 group-hover/btn:text-black/85">
                  {!isUnreleased && (chansonBtn.price || cardPrice) <= 2 ? 'MP3' : 'WAV'} • Instant delivery • License PDF • YouTube / TikTok / Insta
                </span>
              </a>
            )}

            {/* 2. BUY INSTRUMENTAL - $30 */}
            {instrumentalBtn && (
              <a
                href={instrumentalBtn.url}
                target="_blank"
                rel="noopener noreferrer"
                id={`buy-stem-instrumental-${track.id}`}
                title={`${track.title} — BUY Instrumental ${formatDisplayPrice(instrumentalBtn.price)}`}
                className="group/btn flex flex-col gap-0.5 rounded-xl border border-amber-500/50 bg-[#151722] hover:bg-amber-500 hover:border-amber-400 px-3 py-2.5 shadow-md transition-all active:scale-[0.98] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-amber-400 group-hover/btn:text-black">
                    <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                    <span>BUY Instrumental</span>
                  </span>
                  <span className="rounded-md bg-amber-500/15 group-hover/btn:bg-black/15 px-2 py-0.5 text-xs font-mono font-black text-amber-300 group-hover/btn:text-black shrink-0">
                    {formatDisplayPrice(instrumentalBtn.price)}
                  </span>
                </div>
                <span className="text-[10.5px] leading-snug text-neutral-300 group-hover/btn:text-black/85">
                  Instrumental only (no vocals) • WAV • Instant delivery • License PDF
                </span>
              </a>
            )}

            {/* 3. BUY ACAPELLA - $5 */}
            {acapellaBtn && (
              <a
                href={acapellaBtn.url}
                target="_blank"
                rel="noopener noreferrer"
                id={`buy-stem-acapella-${track.id}`}
                title={`${track.title} — BUY Acapella ${formatDisplayPrice(acapellaBtn.price)}`}
                className="group/btn flex flex-col gap-0.5 rounded-xl border border-amber-500/50 bg-[#151722] hover:bg-amber-500 hover:border-amber-400 px-3 py-2.5 shadow-md transition-all active:scale-[0.98] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-amber-400 group-hover/btn:text-black">
                    <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                    <span>BUY Acapella</span>
                  </span>
                  <span className="rounded-md bg-amber-500/15 group-hover/btn:bg-black/15 px-2 py-0.5 text-xs font-mono font-black text-amber-300 group-hover/btn:text-black shrink-0">
                    {formatDisplayPrice(acapellaBtn.price)}
                  </span>
                </div>
                <span className="text-[10.5px] leading-snug text-neutral-300 group-hover/btn:text-black/85">
                  Vocals only (no instrumental) • WAV • Instant delivery • License PDF
                </span>
              </a>
            )}

            {/* 4. BUY STEMS + MIDI PACK - $50 */}
            {stemsMidiUrl && (
              <a
                href={stemsMidiUrl}
                target="_blank"
                rel="noopener noreferrer"
                id={`buy-stems-midi-${track.id}`}
                title={`${track.title} — BUY STEMS + MIDI ${formatDisplayPrice(stemsMidiPack.price)}`}
                className="group/btn flex flex-col gap-0.5 rounded-xl border border-amber-400/80 bg-gradient-to-r from-amber-500/15 to-[#17141f] hover:from-amber-500 hover:to-amber-400 hover:border-amber-300 px-3 py-2.5 shadow-md transition-all active:scale-[0.98] cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-amber-300 group-hover/btn:text-black">
                    <Layers className="h-3.5 w-3.5 shrink-0" />
                    <span>BUY STEMS + MIDI</span>
                  </span>
                  <span className="rounded-md bg-amber-500/20 group-hover/btn:bg-black/15 px-2 py-0.5 text-xs font-mono font-black text-amber-200 group-hover/btn:text-black shrink-0">
                    {formatDisplayPrice(stemsMidiPack.price)}
                  </span>
                </div>
                <span className="text-[10.5px] leading-snug text-neutral-200 group-hover/btn:text-black/85">
                  10 Stems + MIDI + Instrumental • WAV + MIDI • Instant delivery • License PDF
                </span>
              </a>
            )}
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
          <span className={hasAnyBuyButton ? 'text-emerald-400/90 font-semibold' : 'text-neutral-500'}>
            {hasAnyBuyButton
              ? 'Instant Delivery • Creem'
              : 'Coming Soon on Creem'}
          </span>
          <a
            href="/?view=licenses"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 hover:text-amber-300 underline cursor-pointer shrink-0 flex items-center gap-1"
          >
            <FileText className="h-3 w-3" />
            <span>License PDF</span>
          </a>
        </div>
      </div>
    </div>
  );
};
