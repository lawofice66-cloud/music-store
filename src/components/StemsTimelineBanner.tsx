import React, { useEffect, useRef, useState } from 'react';

const STEMS_BANNER_VIDEO_URL =
  'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/banniere.mp4';
const STEMS_BANNER_POSTER_URL = '/stems-timeline-poster.webp';

export const StemsTimelineBanner: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true);
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          setShouldLoad(true);
          setIsNearViewport(true);
        } else {
          setIsNearViewport(false);
        }
      },
      { rootMargin: '350px 0px', threshold: 0.01 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !shouldLoad) return;

    video.muted = true;
    video.defaultMuted = true;

    if (isNearViewport) {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } else if (!video.paused) {
      video.pause();
    }
  }, [shouldLoad, isNearViewport]);

  return (
    <div ref={containerRef} className="w-full space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs sm:text-sm font-black uppercase tracking-[0.16em] text-amber-400">
          STEMS + MIDI - MIX YOUR TRACKS
        </p>
      </div>

      <div className="relative w-full h-40 sm:h-52 md:h-60 lg:h-64 overflow-hidden rounded-2xl border border-neutral-800/90 bg-[#0d0f18]">
        <video
          ref={videoRef}
          src={shouldLoad ? STEMS_BANNER_VIDEO_URL : undefined}
          poster={STEMS_BANNER_POSTER_URL}
          autoPlay={shouldLoad}
          muted
          loop
          playsInline
          preload="none"
          aria-label="STEMS + MIDI - MIX YOUR TRACKS"
          className="h-full w-full object-cover block pointer-events-none select-none"
        />
      </div>
    </div>
  );
};
