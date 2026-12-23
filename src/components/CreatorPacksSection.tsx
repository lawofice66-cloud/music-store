import React, { useEffect, useRef, useState } from 'react';
import {
  Disc3,
  ExternalLink,
  FileText,
  Pause,
  Play,
  ShoppingCart,
} from 'lucide-react';
import {
  CREATOR_PACKS,
  CreatorPack,
  CreatorPackTrack,
} from '../data/creatorPacks';

interface ActivePreviewState {
  packId: string;
  trackId: string;
  title: string;
  previewUrl: string;
  isPlaying: boolean;
}

const PackCard: React.FC<{
  pack: CreatorPack;
  activePreview: ActivePreviewState | null;
  onSelectTrack: (pack: CreatorPack, track: CreatorPackTrack) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  onAudioPlay: () => void;
  onAudioPause: () => void;
  onAudioEnded: () => void;
}> = ({
  pack,
  activePreview,
  onSelectTrack,
  audioRef,
  onAudioPlay,
  onAudioPause,
  onAudioEnded,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const isCardActive = activePreview?.packId === pack.id;

  return (
    <article
      id={`creator-pack-${pack.id}`}
      className="group flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-800/90 bg-[#11131d] p-4 transition-colors duration-200 hover:border-amber-500/45"
    >
      <div>
        {/* Full Uncropped 1:1 Square Pack Cover Artwork (top title always 100% visible) */}
        <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-[#0b0d14] border border-neutral-800/80">
          {!imgFailed ? (
            <img
              src={pack.coverUrl}
              alt={`${pack.name} — Content Creator Music Pack`}
              width={600}
              height={600}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain block"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-neutral-900 via-[#161926] to-neutral-950 p-4 text-center">
              <Disc3 className="h-9 w-9 text-amber-400/70 mb-2" />
              <span className="text-sm font-bold text-neutral-200">
                {pack.name}
              </span>
            </div>
          )}
        </div>

        {/* Pack Title + Tabular Price */}
        <div className="mt-3.5 flex items-baseline justify-between gap-3">
          <h3 className="text-base sm:text-lg font-black tracking-tight text-white uppercase group-hover:text-amber-300 transition-colors">
            {pack.name}
          </h3>
          <span className="shrink-0 font-mono text-lg font-black text-amber-400 tabular-nums">
            ${pack.price}
          </span>
        </div>

        {/* Required English Subtitle */}
        <p className="mt-1 text-[11px] font-semibold tracking-wide text-neutral-400 leading-snug">
          {pack.subtitle}
        </p>

        {/* Original Tracklist with Exact Per-Track Preview Button */}
        <ul
          aria-label={`${pack.name} tracklist`}
          className="mt-3.5 divide-y divide-neutral-800/70 border-t border-b border-neutral-800/70"
        >
          {pack.tracks.map((track, idx) => {
            const isThisTrackSelected =
              activePreview?.packId === pack.id &&
              activePreview?.trackId === track.id;
            const isThisTrackPlaying =
              isThisTrackSelected && activePreview.isPlaying;

            return (
              <li
                key={track.id}
                className="flex items-center justify-between gap-2 py-2"
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span className="font-mono text-[11px] text-neutral-500 tabular-nums shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`truncate text-xs font-medium ${
                      isThisTrackSelected ? 'text-amber-300' : 'text-neutral-200'
                    }`}
                    title={track.title}
                  >
                    {track.title}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTrack(pack, track)}
                  aria-label={
                    isThisTrackPlaying
                      ? `Pause preview for ${track.title}`
                      : `Play preview for ${track.title}`
                  }
                  className={`shrink-0 inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                    isThisTrackPlaying
                      ? 'bg-amber-500 text-black'
                      : 'border border-neutral-700/90 bg-[#171a29] text-neutral-200 hover:border-amber-400/70 hover:text-amber-300'
                  }`}
                >
                  {isThisTrackPlaying ? (
                    <>
                      <Pause className="h-3 w-3 shrink-0 fill-current" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 shrink-0 fill-current" />
                      <span>Preview</span>
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        {/* Native Audio Controls Mounted On-Demand for Active Track Only (Zero Preload on Page Load) */}
        {isCardActive && activePreview && (
          <div className="mt-3 space-y-1">
            <p className="truncate text-[11px] font-medium text-amber-300">
              Preview: {activePreview.title}
            </p>
            <audio
              ref={audioRef}
              key={activePreview.trackId}
              controls
              autoPlay
              preload="none"
              src={activePreview.previewUrl}
              onPlay={onAudioPlay}
              onPause={onAudioPause}
              onEnded={onAudioEnded}
              className="w-full block [color-scheme:dark]"
            />
          </div>
        )}
      </div>

      {/* BUY PACK CTA */}
      <div className="mt-4 pt-3 border-t border-neutral-800/80 space-y-2">
        <a
          href={pack.creemUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 px-4 py-2.5 text-xs font-black tracking-wide text-black transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
          <span>BUY PACK — ${pack.price}</span>
          <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
        </a>

        <div className="flex items-center justify-between text-[10px] text-neutral-500 pt-0.5">
          <span>
            {pack.tracks.length} tracks · YouTube · TikTok · Reels
          </span>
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

const CREATOR_PASS_COVER_URL =
  'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/creator%20pass.jpg';
const CREATOR_PASS_CREEM_URL =
  'https://www.creem.io/product/prod_5ArTiiXEcwZDQraxTXSO3H';

const CreatorPassCard: React.FC = () => {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article
      id="creator-pass-card"
      aria-labelledby="creator-pass-title"
      className="mb-8 overflow-hidden rounded-2xl border border-amber-500/45 bg-gradient-to-br from-[#141724] via-[#0e1019] to-[#0a0b11] p-5 sm:p-7 transition-colors duration-200 hover:border-amber-400/75"
    >
      <div className="grid grid-cols-1 md:grid-cols-[270px_1fr] lg:grid-cols-[310px_1fr] gap-6 lg:gap-8 items-center">
        {/* Full Uncropped 1:1 Black & Gold CREATOR PASS Artwork */}
        <div className="relative aspect-square w-full max-w-[310px] mx-auto md:mx-0 overflow-hidden rounded-xl bg-[#090a0f] border border-amber-500/30">
          {!imgFailed ? (
            <img
              src={CREATOR_PASS_COVER_URL}
              alt="FALLEN75 CREATOR PASS — Monthly Instrumental WAV Subscription"
              width={620}
              height={620}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-contain block"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#15130d] via-[#0d0e14] to-black p-6 text-center">
              <Disc3 className="h-10 w-10 text-amber-400 mb-3" />
              <span className="text-xs font-bold tracking-[0.22em] text-amber-400 uppercase">
                FALLEN75
              </span>
              <span className="mt-1 text-lg font-black tracking-wide text-white uppercase">
                CREATOR PASS
              </span>
            </div>
          )}
        </div>

        {/* Subscription Details & Exact Copy */}
        <div className="flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div>
              <p className="text-xs font-bold tracking-[0.24em] text-amber-400 uppercase">
                FALLEN75
              </p>
              <h3
                id="creator-pass-title"
                className="mt-1 text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white uppercase [text-wrap:balance]"
              >
                CREATOR PASS
              </h3>
              <p className="mt-2 text-sm sm:text-base font-semibold text-neutral-200 leading-snug">
                Get 1 new instrumental WAV track every month
              </p>
            </div>

            <div className="pt-1 pb-2 border-b border-amber-500/20">
              <p className="font-mono text-2xl sm:text-3xl font-black tracking-tight text-amber-400 tabular-nums">
                $9.99 / MONTH
              </p>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm text-neutral-300 leading-relaxed">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
                <span>For TikTok, YouTube, Instagram</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
                <span>No copyright blocks - unreleased instrumental only</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" aria-hidden="true" />
                <span>Cancel anytime</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
            <a
              id="creator-pass-subscribe-btn"
              href={CREATOR_PASS_CREEM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] sm:min-w-[220px] items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-400 px-7 py-3 text-sm font-black tracking-wide text-black transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Subscribe</span>
              <ExternalLink className="h-4 w-4 shrink-0 opacity-80" />
            </a>

            <a
              href="/?view=licenses"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center sm:justify-start gap-1.5 px-2 py-2 text-xs font-medium text-neutral-400 hover:text-amber-300 transition-colors underline underline-offset-4 whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" />
              <span>License PDF</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};

export const CreatorPacksSection: React.FC = () => {
  const [activePreview, setActivePreview] = useState<ActivePreviewState | null>(
    null
  );
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);

  // Sync button state if any catalog <audio> element below starts playing
  useEffect(() => {
    const handleGlobalPlay = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (!target || target.tagName !== 'AUDIO') return;
      if (activeAudioRef.current && target !== activeAudioRef.current) {
        setActivePreview((prev) =>
          prev ? { ...prev, isPlaying: false } : null
        );
      }
    };
    document.addEventListener('play', handleGlobalPlay, true);
    return () => document.removeEventListener('play', handleGlobalPlay, true);
  }, []);

  const handleSelectTrack = (pack: CreatorPack, track: CreatorPackTrack) => {
    // Pause any other <audio> elements currently playing anywhere on the site
    const allAudios = document.getElementsByTagName('audio');
    for (let i = 0; i < allAudios.length; i++) {
      if (allAudios[i] !== activeAudioRef.current && !allAudios[i].paused) {
        allAudios[i].pause();
      }
    }

    // Toggle Play / Pause if clicking the currently active track
    if (
      activePreview &&
      activePreview.packId === pack.id &&
      activePreview.trackId === track.id
    ) {
      const audioEl = activeAudioRef.current;
      if (audioEl) {
        if (audioEl.paused) {
          audioEl.play().catch(() => {});
          setActivePreview({ ...activePreview, isPlaying: true });
        } else {
          audioEl.pause();
          setActivePreview({ ...activePreview, isPlaying: false });
        }
      }
      return;
    }

    // Switch cleanly to the exact clicked track
    setActivePreview({
      packId: pack.id,
      trackId: track.id,
      title: track.title,
      previewUrl: track.previewUrl,
      isPlaying: true,
    });
  };

  return (
    <section
      id="section-creator-packs"
      aria-labelledby="creator-packs-heading"
      className="mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-6 scroll-mt-32"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 mb-6 border-b border-amber-500/30">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-widest text-amber-400 uppercase">
            For Content Creators · YouTube · TikTok · Reels · Films · Podcasts
          </p>
          <div className="mt-1 flex items-baseline gap-3 flex-wrap">
            <h2
              id="creator-packs-heading"
              className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase [text-wrap:balance]"
            >
              PACKS FOR CONTENT CREATORS
            </h2>
            <span className="text-xs font-mono text-neutral-400 tabular-nums">
              Creator Pass + {CREATOR_PACKS.length} packs · 49 tracks
            </span>
          </div>
          <p className="mt-1.5 text-xs sm:text-sm text-neutral-400">
            Exclusive royalty-free music bundles created for video editors and
            content creators. High-resolution WAV files with instant download.
          </p>
        </div>
      </div>

      {/* Single Large Featured Subscription Card at Top of PACKS */}
      <CreatorPassCard />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {CREATOR_PACKS.map((pack) => (
          <PackCard
            key={pack.id}
            pack={pack}
            activePreview={activePreview}
            onSelectTrack={handleSelectTrack}
            audioRef={activeAudioRef}
            onAudioPlay={() =>
              setActivePreview((prev) =>
                prev ? { ...prev, isPlaying: true } : null
              )
            }
            onAudioPause={() =>
              setActivePreview((prev) =>
                prev ? { ...prev, isPlaying: false } : null
              )
            }
            onAudioEnded={() =>
              setActivePreview((prev) =>
                prev ? { ...prev, isPlaying: false } : null
              )
            }
          />
        ))}
      </div>
    </section>
  );
};
