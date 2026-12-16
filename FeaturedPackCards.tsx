import React from 'react';
import {
  ShoppingCart,
  Sparkles,
  ExternalLink,
  FileText,
  Store,
  HelpCircle,
} from 'lucide-react';
import {
  CREEM_CONFIG,
  DEFAULT_HOW_TO_BUY_TEXT,
  resolveCreemStoreUrl,
} from '../config/creem';
import { PaymentConfig } from '../types';

interface FeaturedPackCardsProps {
  paymentConfig?: PaymentConfig;
  onOpenPdf?: () => void;
}

interface PackCardItem {
  id: string;
  title: string;
  subtitle: string;
  shortDesc: string;
  priceFormatted: string;
  badgeText: string;
  badgeClassName: string;
  coverImage: string;
  coverAlt: string;
  buttonText: string;
  buttonLink: string;
  footerLabel: string;
}

const FEATURED_PACK_CARDS: PackCardItem[] = [
  {
    id: 'pack-10-unreleased-fallen75',
    title: '10-Item Pack - UNRELEASED',
    subtitle: '10 Pre-Selected Unreleased Beats • WAV 24-bit',
    shortDesc: 'Instant Creem download right after payment + License PDF included.',
    priceFormatted: '$60.00',
    badgeText: 'PACK OF 10 • $60',
    badgeClassName:
      'rounded bg-emerald-500 text-black px-1.5 py-0.5 text-[10px] font-black tracking-wide',
    coverImage:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180225.jpg',
    coverAlt: '10-Item Pack - UNRELEASED - FALLEN75',
    buttonText: 'Buy Pack of 10 - $60.00',
    buttonLink: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg',
    footerLabel: '10 Unreleased WAVs • Instant Delivery',
  },
  {
    id: 'lifetime-license-1-unreleased-beat',
    title: 'Lifetime License (1 Unreleased Beat)',
    subtitle: 'UNLIMITED Streams, Videos, Live, Sync & Radio • WAV 24-bit',
    shortDesc:
      'Send title + email + Creem Order ID to contact@fallen75.com (Exclusive 24h removal: $500).',
    priceFormatted: '$100.00',
    badgeText: 'LIFETIME • $100',
    badgeClassName:
      'rounded bg-amber-400 text-black px-1.5 py-0.5 text-[10px] font-black tracking-wide',
    coverImage:
      'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180221.jpg',
    coverAlt: 'Lifetime License for 1 Unreleased Beat',
    buttonText: 'Buy Lifetime - $100.00',
    buttonLink: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl',
    footerLabel: 'Lifetime Unlimited License • $100.00',
  },
];

export const FeaturedPackCards: React.FC<FeaturedPackCardsProps> = ({
  paymentConfig,
}) => {
  const rawHowToBuy = (paymentConfig?.howToBuyText || DEFAULT_HOW_TO_BUY_TEXT).trim();
  const lines = rawHowToBuy
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const headingLine = lines[0] || 'HOW TO BUY';
  const stepLines = lines.slice(1);

  const creemStoreUrl = resolveCreemStoreUrl(paymentConfig?.creemStoreUrl);

  return (
    <div className="space-y-4 mb-8">
      {/* Compact Side-by-Side Top 2 Cards: Pack of 10 ($60) & Lifetime ($100) */}
      <div
        id="featured-packs-grid"
        className="grid grid-cols-1 md:grid-cols-2 gap-3.5"
      >
        {FEATURED_PACK_CARDS.map((card) => (
          <div
            key={card.id}
            id={`track-card-${card.id}`}
            className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-800/90 bg-gradient-to-br from-[#131622] to-[#0b0d14] p-3.5 shadow-lg transition-all duration-200 hover:border-amber-500/50"
          >
            <div className="flex items-start gap-3">
              {/* Compact Square Cover Thumbnail */}
              <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 overflow-hidden rounded-lg bg-neutral-900 border border-neutral-800">
                <img
                  src={card.coverImage}
                  alt={card.coverAlt}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute top-1 right-1 flex items-center gap-0.5 rounded bg-amber-500/95 px-1 py-0.5 text-[9px] font-black text-black shadow">
                  <Sparkles className="h-2.5 w-2.5" />
                  HOT
                </div>
              </div>

              {/* Compact Info */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className={card.badgeClassName}>{card.badgeText}</span>
                  <span className="text-sm sm:text-base font-mono font-black text-amber-300">
                    {card.priceFormatted}
                  </span>
                </div>

                <h3 className="mt-1 text-sm sm:text-base font-black text-white group-hover:text-amber-400 transition-colors leading-snug">
                  {card.title}
                </h3>

                <p className="mt-0.5 text-[11px] font-semibold text-amber-400/90 leading-snug">
                  {card.subtitle}
                </p>

                <p className="mt-1 text-[11px] text-neutral-400 leading-snug line-clamp-2">
                  {card.shortDesc}
                </p>
              </div>
            </div>

            {/* Compact Buy Action Row */}
            <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex items-center justify-between gap-2.5 flex-wrap">
              <a
                href={card.buttonLink}
                target="_blank"
                rel="noopener noreferrer"
                id={`buy-track-btn-${card.id}`}
                className="flex-1 min-w-[175px] flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 px-3 py-2 text-xs font-black text-black shadow-md shadow-amber-500/15 active:scale-[0.98] transition-all cursor-pointer"
              >
                <ShoppingCart className="h-3.5 w-3.5 fill-black/20 shrink-0" />
                <span>{card.buttonText}</span>
                <ExternalLink className="h-3 w-3 shrink-0" />
              </a>

              <a
                href="/?view=licenses"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-mono text-amber-400 hover:text-amber-300 underline flex items-center gap-1 shrink-0"
              >
                <FileText className="h-3 w-3" />
                <span>PDF Terms</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* HOW TO BUY Text Block + Big SEE FULL STORE ON CREEM Button */}
      <div
        id="how-to-buy-section"
        className="rounded-2xl border border-amber-500/35 bg-gradient-to-b from-[#131624] to-[#0b0d14] p-4 sm:p-5 shadow-xl"
      >
        <div className="flex items-center gap-2 mb-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0">
            <HelpCircle className="h-4 w-4" />
          </div>
          <h3 className="text-sm sm:text-base font-black uppercase tracking-wider text-amber-400">
            {headingLine}
          </h3>
          <span className="ml-auto text-[10px] font-mono uppercase tracking-widest text-neutral-400 hidden sm:inline">
            {CREEM_CONFIG.brandName} • Instant WAV + License PDF
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-[13px] text-neutral-200 leading-relaxed">
          {stepLines.length > 0 ? (
            stepLines.map((line, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-neutral-800/90 bg-black/40 px-3 py-2 font-medium text-neutral-100"
              >
                {line}
              </div>
            ))
          ) : (
            <p className="whitespace-pre-line text-neutral-200 sm:col-span-2">{rawHowToBuy}</p>
          )}
        </div>

        {/* Big Prominent SEE FULL STORE ON CREEM Button Directly Below HOW TO BUY */}
        <div className="mt-4">
          <a
            href={creemStoreUrl}
            target="_blank"
            rel="noopener noreferrer"
            id="see-full-creem-store-btn"
            className="w-full flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 hover:from-amber-400 hover:via-yellow-300 hover:to-amber-400 px-5 py-3.5 text-sm sm:text-base font-black uppercase tracking-wide text-black shadow-xl shadow-amber-500/25 active:scale-[0.99] transition-all cursor-pointer"
          >
            <Store className="h-5 w-5 shrink-0" />
            <span className="text-center">
              SEE FULL STORE ON CREEM - VOIR TOUTE LA BOUTIQUE
            </span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
};
