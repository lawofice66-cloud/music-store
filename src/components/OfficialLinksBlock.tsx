import React from 'react';

const InstagramIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const YouTubeIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const FacebookIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const SpotifyIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.72 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
  </svg>
);

const AppleMusicIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
    <path d="M20.5 3.1a1 1 0 0 0-.96-.06L9.54 6.2A1 1 0 0 0 8.85 7.15v9.28a3.45 3.45 0 1 0 1.7 2.97V10.6l8.75-2.75v6.58a3.45 3.45 0 1 0 1.7 2.97V4a1 1 0 0 0-.5-.9z" />
  </svg>
);

const AmazonMusicIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
    <path d="M9 18V5l10-2v13" />
    <circle cx="6.5" cy="18" r="2.5" />
    <circle cx="16.5" cy="16" r="2.5" />
    <path d="M4 21.5c4.5 2 11.5 2 16 0" />
  </svg>
);

export const OFFICIAL_SOCIAL_LINKS = [
  {
    id: 'instagram',
    label: '@fallen75officiel',
    platform: 'Instagram',
    href: 'https://www.instagram.com/fallen75officiel',
    icon: InstagramIcon,
    iconColor: 'text-pink-400',
    hoverClass: 'hover:border-pink-500/50 hover:text-pink-300',
  },
  {
    id: 'youtube',
    label: 'FALLEN75',
    platform: 'YouTube',
    href: 'https://www.youtube.com/channel/UCAROXprR9QaUS2WBRMCM2dA',
    icon: YouTubeIcon,
    iconColor: 'text-red-500',
    hoverClass: 'hover:border-red-500/50 hover:text-red-300',
  },
  {
    id: 'facebook',
    label: 'FALLEN75',
    platform: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61593821211856',
    icon: FacebookIcon,
    iconColor: 'text-blue-400',
    hoverClass: 'hover:border-blue-500/50 hover:text-blue-300',
  },
];

export const OFFICIAL_STREAMING_LINKS = [
  {
    id: 'spotify',
    label: 'Spotify',
    href: 'https://open.spotify.com/artist/5iiVHI32IvfzR5QmE9FOoh',
    icon: SpotifyIcon,
    iconColor: 'text-emerald-400',
    hoverClass: 'hover:border-emerald-500/50 hover:text-emerald-300',
  },
  {
    id: 'apple-music',
    label: 'Apple Music',
    href: 'https://music.apple.com/us/artist/fallen75/6803934242',
    icon: AppleMusicIcon,
    iconColor: 'text-rose-400',
    hoverClass: 'hover:border-rose-500/50 hover:text-rose-300',
  },
  {
    id: 'amazon-music',
    label: 'Amazon Music',
    href: 'https://amazon.com/music/player/artists/B0HG3GXKG9/fallen75',
    icon: AmazonMusicIcon,
    iconColor: 'text-sky-400',
    hoverClass: 'hover:border-sky-500/50 hover:text-sky-300',
  },
];

interface OfficialLinksBlockProps {
  compact?: boolean;
}

export const OfficialLinksBlock: React.FC<OfficialLinksBlockProps> = ({
  compact = false,
}) => {
  return (
    <div className={compact ? 'space-y-3' : 'mt-4 space-y-2.5'}>
      {/* Row 1: Official Social Media */}
      <div className="flex flex-wrap items-center gap-2">
        {OFFICIAL_SOCIAL_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${item.platform} — ${item.label}`}
              className={`inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-[#121522] px-2.5 py-1.5 text-xs font-semibold text-neutral-200 transition-colors whitespace-nowrap ${item.hoverClass}`}
            >
              <Icon className={`h-3.5 w-3.5 shrink-0 ${item.iconColor}`} />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>

      {/* Row 2: LISTEN EVERYWHERE */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-black uppercase tracking-widest text-amber-400 mr-1 whitespace-nowrap">
          LISTEN EVERYWHERE
        </span>
        {OFFICIAL_STREAMING_LINKS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.id}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Listen on ${item.label}`}
              className={`inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-[#121522] px-2.5 py-1.5 text-xs font-semibold text-neutral-200 transition-colors whitespace-nowrap ${item.hoverClass}`}
            >
              <Icon className={`h-3.5 w-3.5 shrink-0 ${item.iconColor}`} />
              <span>{item.label}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
};
