import React, { useEffect, useRef, useState } from 'react';
import {
  ShoppingCart,
  FileText,
  Disc3,
  Heart,
  ExternalLink,
} from 'lucide-react';
import { Track } from '../types';
import { getCardThumbnailUrl } from '../data/coverThumbMap';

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
  previewUrl?: string;
  priority?: boolean;
  isLiked?: boolean;
  highlightLabel?: string;
  onToggleLike?: (track: Track) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  track,
  kind,
  buyUrl,
  buyLabel,
  previewUrl,
  priority = false,
  isLiked = false,
  highlightLabel,
  onToggleLike,
}) => {
  const originalCover = (track.coverImage || (track as any).cover || '').trim();
  const optimizedThumb = getCardThumbnailUrl(originalCover, track.id);
  const [useFallbackCover, setUseFallbackCover] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [shouldLoadImg, setShouldLoadImg] = useState(priority);
  const cardRef = useRef<HTMLElement | null>(null);

  const activeCoverSrc =
    useFallbackCover || !optimizedThumb ? originalCover : optimizedThumb;

  // Reset image states if track cover changes (e.g. edited in AdminPanel)
  useEffect(() => {
    setUseFallbackCover(false);
    setImgFailed(false);
    setImgLoaded(false);
  }, [originalCover, track.id]);

  // Preload cards 600px BEFORE they enter the viewport (priority cards load immediately)
  useEffect(() => {
    if (priority) {
      setShouldLoadImg(true);
      return;
    }
    if (shouldLoadImg) return;
    const node = cardRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoadImg(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadImg(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [priority, shouldLoadImg]);

  const handleImgError = () => {
    if (!useFallbackCover && optimizedThumb && originalCover && optimizedThumb !== originalCover) {
      setUseFallbackCover(true);
    } else {
      setImgFailed(true);
    }
  };

  const directAudioSrc = previewUrl ? previewUrl.trim().replace(/ /g, '%20') : '';

  const formatLine =
    kind === 'released'
      ? 'MP3 · Instant Delivery + License PDF'
      : kind === 'stems_midi'
      ? '10 Stems + MIDI + Instr · WAV + MIDI · License PDF'
      : 'WAV · Instant Delivery + License PDF';

  // Compact reduced-image layout specifically for Section 5: STEMS + MIDI (no audio preview)
  if (kind === 'stems_midi') {
    return (
      <article
        ref={cardRef}
        id={`product-card-${kind}-${track.id}`}
        className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-800/90 bg-[#11131d] p-3 transition-all duration-200 hover:border-amber-500/45 hover:-translate-y-0.5"
      >
        <div className="flex items-center gap-3">
          {/* Reduced Square Thumbnail for STEMS + MIDI with soft gray placeholder */}
          <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-800/80 border border-neutral-800/80">
            {activeCoverSrc && !imgFailed && shouldLoadImg ? (
              <img
                src={activeCoverSrc}
                alt={track.title}
                width={96}
                height={96}
                referrerPolicy="no-referrer"
                loading={priority ? 'eager' : 'lazy'}
                decoding="async"
                onLoad={() => setImgLoaded(true)}
                onError={handleImgError}
                className={`h-full w-full object-cover transition-all duration-200 group-hover:scale-[1.04] ${
                  imgLoaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : imgFailed ? (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-neutral-900 via-[#161926] to-neutral-950 p-2 text-center">
                <Disc3 className="h-6 w-6 text-amber-400/70" />
              </div>
            ) : (
              <div className="h-full w-full bg-neutral-800/80" aria-hidden="true" />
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
      ref={cardRef}
      id={`product-card-${kind}-${track.id}`}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-800/90 bg-[#11131d] p-3.5 transition-all duration-200 hover:border-amber-500/45 hover:-translate-y-0.5"
    >
      <div>
        {/* Compact WebP Cover Artwork (<=50 KB) with subtle gray placeholder & 600px preloading */}
        <div className="relative h-40 sm:h-44 w-full overflow-hidden rounded-lg bg-neutral-800/80 border border-neutral-800/80">
          {activeCoverSrc && !imgFailed && shouldLoadImg ? (
            <img
              src={activeCoverSrc}
              alt={track.title}
              width={400}
              height={400}
              referrerPolicy="no-referrer"
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={priority && highlightLabel ? 'high' : 'auto'}
              onLoad={() => setImgLoaded(true)}
              onError={handleImgError}
              className={`h-full w-full object-cover transition-all duration-200 group-hover:scale-[1.03] ${
                imgLoaded ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ) : imgFailed ? (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-neutral-900 via-[#161926] to-neutral-950 p-4 text-center">
              <Disc3 className="h-9 w-9 text-amber-400/70 mb-2" />
              <span className="text-xs font-bold text-neutral-300 line-clamp-2">
                {track.title}
              </span>
            </div>
          ) : (
            <div className="h-full w-full bg-neutral-800/80" aria-hidden="true" />
          )}

          {/* Subtle bottom scrim for legibility */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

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
        </div>

        {/* Native Browser Audio Player directly under the cover (0 bytes loaded before click) */}
        {directAudioSrc && (
          <div className="mt-2.5">
            <audio
              controls
              preload="none"
              src={directAudioSrc}
              className="w-full h-9 rounded-md [color-scheme:dark]"
            />
          </div>
        )}

        {/* Clean Title + Single Format / Delivery Line */}
        <div className="mt-2.5">
          <h4 className="text-sm sm:text-[15px] font-bold text-white leading-snug line-clamp-1 group-hover:text-amber-300 transition-colors">
            {track.title}
          </h4>
          <p className="mt-1 text-[11px] text-neutral-400 leading-snug">
            {formatLine}
          </p>
        </div>
      </div>

      {/* Clear BUY CTA */}
      <div className="mt-3 pt-2.5 border-t border-neutral-800/80 space-y-2">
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
