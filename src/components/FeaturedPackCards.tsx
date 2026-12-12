import React from 'react';
import {
  ShoppingCart,
  Disc,
  Sparkles,
  Headphones,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { CREEM_CONFIG } from '../config/creem';

interface FeaturedPackCardsProps {
  onOpenPdf?: () => void;
}

interface PackCardItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  priceFormatted: string;
  badgeText: string;
  badgeClassName: string;
  coverImage: string;
  coverAlt: string;
  buttonText: string;
  buttonLink: string;
  tags: string[];
  footerLabel: string;
}

const FEATURED_PACK_CARDS: PackCardItem[] = [
  {
    id: 'pack-10-unreleased-fallen75',
    title: '10-Item Pack - UNRELEASED - FALLEN75',
    subtitle: '10 Unreleased Beats - WAV 24-bit',
    description:
      'How it works: We have pre-selected these 10 titles for you, because we cannot know your choices.\nDelivery: Instant download by Creem. You get your download link immediately after payment, no waiting, no manual email.',
    priceFormatted: '$60.00',
    badgeText: 'UNRELEASED ($60.00)',
    badgeClassName:
      'rounded-md bg-emerald-500 text-black px-2 py-0.5 text-[11px] font-black tracking-wide shadow-md flex items-center gap-1',
    coverImage: 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180225.jpg',
    coverAlt: '10-Item Pack - UNRELEASED - FALLEN75',
    buttonText: 'Buy in Creem - $60.00',
    buttonLink: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg',
    tags: ['Unreleased', '10-Item Pack', 'WAV 24-bit'],
    footerLabel: '10 Unreleased Beats • $60.00',
  },
  {
    id: 'lifetime-license-1-unreleased-beat',
    title: 'Lifetime License for 1 Unreleased Beat',
    subtitle: 'LIFETIME LICENSE $100 - SANS RESTRICTION - WAV 24-bit',
    description:
      'LIFETIME LICENSE $100 - SANS RESTRICTION - Unlimited streams, unlimited videos, unlimited live shows, unlimited commercial sync, unlimited radio. After purchase, the title is removed from fallen75.com and no longer sold. Send your exact title + email + Creem Order ID to contact@fallen75.com to receive MP3 + WAV + Lyrics.',
    priceFormatted: '$100.00',
    badgeText: 'LIFETIME ($100.00)',
    badgeClassName:
      'rounded-md bg-amber-400 text-black px-2 py-0.5 text-[11px] font-black tracking-wide shadow-md flex items-center gap-1',
    coverImage: 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180221.jpg',
    coverAlt: 'Lifetime License for 1 Unreleased Beat',
    buttonText: 'Buy in Creem - $100.00',
    buttonLink: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl',
    tags: ['Lifetime', 'Sans Restriction', 'WAV 24-bit'],
    footerLabel: 'Lifetime License • $100.00',
  },
];

export const FeaturedPackCards: React.FC<FeaturedPackCardsProps> = ({
  onOpenPdf,
}) => {
  return (
    <div
      id="featured-packs-grid"
      className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10"
    >
      {FEATURED_PACK_CARDS.map((card) => (
        <div
          key={card.id}
          id={`track-card-${card.id}`}
          className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-neutral-800/80 bg-gradient-to-b from-[#12141d] to-[#0c0d14] p-5 shadow-xl transition-all duration-300 hover:border-amber-500/40 hover:shadow-amber-500/5 hover:-translate-y-1"
        >
          <div>
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-neutral-900 border border-neutral-800">
              <img
                src={card.coverImage}
                alt={card.coverAlt}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                <span className={card.badgeClassName}>
                  <span className="h-1.5 w-1.5 rounded-full bg-black animate-pulse" />
                  {card.badgeText}
                </span>
                <span className="rounded-md bg-black/75 backdrop-blur-md px-2 py-0.5 text-xs font-mono font-bold text-amber-400 border border-amber-500/30">
                  WAV 24-bit
                </span>
              </div>

              <div className="absolute top-3 right-3 flex items-center gap-1.5 z-20">
                <div className="flex items-center gap-1 rounded-md bg-amber-500/90 backdrop-blur-md px-2 py-0.5 text-[11px] font-bold text-black shadow-md">
                  <Sparkles className="h-3 w-3" />
                  HOT
                </div>
              </div>

              <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-md bg-black/80 backdrop-blur-md px-2 py-0.5 text-[11px] font-mono text-neutral-300 border border-neutral-700/80">
                <Headphones className="h-3 w-3 text-amber-400" />
                <span>{CREEM_CONFIG.brandName}</span>
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-bold text-white group-hover:text-amber-400 transition-colors tracking-wide">
                  {card.title}
                </h3>
                <span className="text-xs font-mono text-neutral-400 shrink-0">
                  {CREEM_CONFIG.brandName}
                </span>
              </div>

              <p className="mt-0.5 text-xs font-semibold text-amber-400/90">
                {card.subtitle}
              </p>

              <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed whitespace-pre-line">
                {card.description}
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {card.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="rounded bg-neutral-800/80 px-2 py-0.5 text-[11px] font-medium text-neutral-300 border border-neutral-700/60"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Audio Preview Area (No Preview - Pack / License) & Buy in Creem Button */}
          <div className="mt-5 space-y-3 pt-3 border-t border-neutral-800/80">
            <div className="rounded-xl bg-[#090a0f] p-2.5 border border-neutral-800">
              <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 mb-1.5">
                <span className="flex items-center gap-1 text-amber-400/90 font-semibold">
                  <Disc className="h-3 w-3" />
                  Audio Preview
                </span>
                <span>No Preview - Pack / License</span>
              </div>

              <div className="relative h-2 w-full overflow-hidden rounded-full bg-neutral-800">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-300"
                  style={{ width: '0%' }}
                />
              </div>
            </div>

            <a
              href={card.buttonLink}
              target="_blank"
              rel="noopener noreferrer"
              id={`buy-track-btn-${card.id}`}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 px-4 py-2.5 text-xs font-black text-black shadow-lg shadow-amber-500/20 active:scale-95 transition-all cursor-pointer"
            >
              <ShoppingCart className="h-4 w-4 fill-black/20" />
              <span>{card.buttonText}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {/* Quick Footer Link */}
            <div className="flex items-center justify-between gap-2 text-[10px] pt-1 border-t border-neutral-800/60 font-mono">
              <span className="text-emerald-400/90 font-semibold">
                {card.footerLabel}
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
      ))}
    </div>
  );
};
