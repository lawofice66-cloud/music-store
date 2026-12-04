import { Track, PaymentConfig, Order } from '../types';
import { INITIAL_TRACKS, INITIAL_PAYMENT_CONFIG, INITIAL_ORDERS } from '../data/initialData';
import { GLOBAL_TRACKS_CATALOG } from '../data/tracksData';
import { CREEM_CONFIG, getTrackCreemLink } from '../config/creem';

const TRACKS_KEY = 'fallen75_tracks_v10';
const PAYMENT_CONFIG_KEY = 'fallen75_payment_config_v2';
const ORDERS_KEY = 'fallen75_orders_v1';

const R2_COVER_MAP: Record<string, string> = {
  'after the last dance': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_150715.jpg',
  'after the storm': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_155551.jpg',
  'ashes on the highway': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_163306.jpg',
  'back to the fire': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_164614.jpg',
  'best part of my day': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_165254.jpg',
  'beyond the city': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_170733.jpg',
  'c\'est plus fort': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180804.jpg',
  'chasing the horizon': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_181650.jpg',
  'city after dark': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_141826.jpg',
  'dancing into your heart': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_142900.jpg',
  'dance avec moi': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_144109.jpg',
  'drive me home': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_152043.jpg',
  'electric hearts': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_153709.jpg',
  'electric tonight': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_154625.jpg',
  'etoile de paris': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_160239.jpg',
  'every little thing': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_160944.jpg',
  'feel so good': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_162459.jpg',
  'fire in the night': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_163043.jpg',
  'golden hour': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_164255.jpg',
  'golden skies': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_165357.jpg',
  'hearth beat': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_170828.jpg',
  'i can feel it': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_171417.jpg',
  'the world is still awake': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_172153.jpg',
  'where the dust': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_174153.jpg',
  'into the wild': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_175850.jpg',
  'light up the room': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_181639.jpg',
  'living on a prayer': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_182432.jpg',
  'lost in the lights': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_183155.jpg',
  'love found us': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_184537.jpg',
  'love looks good': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_190352.jpg',
  'make our own sunshine': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_191805.jpg',
  'midnight radio': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_193539.jpg',
  'mon amour': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_195006.jpg',
  'monday feels': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_201236.jpg',
  'neon hearts': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_204656.jpg',
  'no sleep tonight': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_151808.jpg',
  'no way back': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_164548.jpg',
  'nos levres': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_165255.jpg',
  'nothing can stop us': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_170358.jpg',
  'now you came back': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_174402.jpg',
  'on s\'est aimè': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_175032.jpg',
  'one more song': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_180026.jpg',
  'reine de mon coeur': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_182058.jpg',
  'rich girl': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_183400.jpg',
  'run until the morning': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_190236.jpg',
  'where love leads': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_142948.jpg',
  'you turned my world around': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_144558.jpg',
  'ya waldin fhem': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_150111.jpg',
  'when the lights go down': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_152136.jpg',
  'where the road ends': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_152958.jpg',
  'tonight we run': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_154708.jpg',
  'tiens bon': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_160000.jpg',
  'the last man standing': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_161123.jpg',
  'somewhere we belong': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_161612.jpg',
  'sous les ponts': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_164159.jpg',
  'runaway lights': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_165048.jpg',
  'nos deux': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_170036.jpg',
  'tu es ma chanson': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_181137.jpg',
  'your name in the wall': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_182322.jpg',
  'we have the sun': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_184153.jpg',
  'valerie my love': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_185247.jpg',
  'un amour de nuit': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_190301.jpg',
  'dust on my boots': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/ChatGPT%20Image%201%20sept.%202026%2C%2013_17_31.png',
  'velvet signals': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/Velvet_Signals_3000x3000.jpg',
};

function getR2CoverForTrack(title: string, currentCover?: string): string {
  const lowerTitle = title.toLowerCase().trim();
  for (const [key, url] of Object.entries(R2_COVER_MAP)) {
    if (lowerTitle.includes(key)) {
      return url;
    }
  }
  return currentCover && currentCover.startsWith('https://') && !currentCover.includes('unsplash')
    ? currentCover
    : 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180225.jpg';
}

const CANONICAL_STATUS_BY_ID = new Map<string, 'released' | 'unreleased'>(
  GLOBAL_TRACKS_CATALOG.map((t) => [t.id, t.status === 'released' ? 'released' : 'unreleased'])
);

export function getStoredTracks(): Track[] {
  try {
    const raw = localStorage.getItem(TRACKS_KEY);
    if (!raw) {
      saveStoredTracks(INITIAL_TRACKS);
      return INITIAL_TRACKS;
    }
    let parsed: Track[] = JSON.parse(raw);
    parsed = parsed.map((track) => {
      const canonicalStatus = CANONICAL_STATUS_BY_ID.get(track.id);
      const effectiveStatus = canonicalStatus ?? (track.status === 'unreleased' ? 'unreleased' : 'released');
      const isUnreleased = effectiveStatus === 'unreleased';
      const creemLink = getTrackCreemLink(track);
      const officialCover = getR2CoverForTrack(track.title, track.coverImage || (track as any).cover);
      return {
        ...track,
        price: isUnreleased
          ? CREEM_CONFIG.products.unreleasedWav.price
          : CREEM_CONFIG.products.releasedMp3.price,
        mp3Price: CREEM_CONFIG.products.releasedMp3.price,
        wavPrice: CREEM_CONFIG.products.unreleasedWav.price,
        currency: '$',
        status: effectiveStatus,
        creemUrl: creemLink ? creemLink.url : track.creemUrl,
        creemLabel: creemLink ? creemLink.label : track.creemLabel,
        tags:
          Array.isArray(track.tags) && track.tags.length > 0
            ? track.tags
            : [track.category || 'Beat', 'Studio Master'],
        bpm: track.bpm || 120,
        key: track.key || 'Am',
        coverImage: officialCover,
      };
    });
    if (parsed.length < INITIAL_TRACKS.length) {
      const existingIds = new Set(parsed.map((t) => t.id));
      const existingTitles = new Set(parsed.map((t) => t.title.toLowerCase().trim()));
      const merged = [...parsed];
      for (const track of INITIAL_TRACKS) {
        if (!existingIds.has(track.id) && !existingTitles.has(track.title.toLowerCase().trim())) {
          merged.push(track);
        }
      }
      saveStoredTracks(merged);
      return merged;
    }
    saveStoredTracks(parsed);
    return parsed;
  } catch (e) {
    console.error('Error reading tracks from storage', e);
    return INITIAL_TRACKS;
  }
}

export function saveStoredTracks(tracks: Track[]): void {
  try {
    localStorage.setItem(TRACKS_KEY, JSON.stringify(tracks));
  } catch (e) {
    console.error('Error saving tracks to storage', e);
  }
}

export function getStoredPaymentConfig(): PaymentConfig {
  try {
    const raw = localStorage.getItem(PAYMENT_CONFIG_KEY);
    if (!raw) {
      saveStoredPaymentConfig(INITIAL_PAYMENT_CONFIG);
      return INITIAL_PAYMENT_CONFIG;
    }
    const config: PaymentConfig = JSON.parse(raw);
    const merged: PaymentConfig = {
      ...INITIAL_PAYMENT_CONFIG,
      ...config,
      creem: {
        ...INITIAL_PAYMENT_CONFIG.creem!,
        ...(config.creem || {}),
      },
      socialLinks: {
        ...INITIAL_PAYMENT_CONFIG.socialLinks!,
        ...(config.socialLinks || {}),
      },
    };
    return merged;
  } catch (e) {
    console.error('Error reading payment config from storage', e);
    return INITIAL_PAYMENT_CONFIG;
  }
}

export function saveStoredPaymentConfig(config: PaymentConfig): void {
  try {
    localStorage.setItem(PAYMENT_CONFIG_KEY, JSON.stringify(config));
  } catch (e) {
    console.error('Error saving payment config to storage', e);
  }
}

export function getStoredOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      saveStoredOrders(INITIAL_ORDERS);
      return INITIAL_ORDERS;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading orders from storage', e);
    return INITIAL_ORDERS;
  }
}

export function saveStoredOrders(orders: Order[]): void {
  try {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error('Error saving orders to storage', e);
  }
}

export function exportBackupJson(): string {
  const data = {
    app: 'FALLEN75',
    domain: 'fallen75.com',
    exportedAt: new Date().toISOString(),
    tracks: getStoredTracks(),
    paymentConfig: getStoredPaymentConfig(),
    orders: getStoredOrders(),
  };
  return JSON.stringify(data, null, 2);
}

export function importBackupJson(jsonStr: string): boolean {
  try {
    const data = JSON.parse(jsonStr);
    if (data.tracks && Array.isArray(data.tracks)) {
      saveStoredTracks(data.tracks);
    }
    if (data.paymentConfig) {
      saveStoredPaymentConfig(data.paymentConfig);
    }
    if (data.orders && Array.isArray(data.orders)) {
      saveStoredOrders(data.orders);
    }
    return true;
  } catch (e) {
    console.error('Invalid backup JSON format', e);
    return false;
  }
}

export function resetAllData(): void {
  saveStoredTracks(INITIAL_TRACKS);
  saveStoredPaymentConfig(INITIAL_PAYMENT_CONFIG);
  saveStoredOrders(INITIAL_ORDERS);
}
