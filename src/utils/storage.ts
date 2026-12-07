import { Track, PaymentConfig, Order } from '../types';
import { INITIAL_TRACKS, INITIAL_PAYMENT_CONFIG, INITIAL_ORDERS } from '../data/initialData';
import { CREEM_CONFIG, getTrackCreemLink, getR2CoverForTrack } from '../config/creem';

const TRACKS_KEY = 'fallen75_tracks_v21';
const DELETED_IDS_KEY = 'fallen75_deleted_track_ids_v1';
const PAYMENT_CONFIG_KEY = 'fallen75_payment_config_v3';
const ORDERS_KEY = 'fallen75_orders_v1';

export const DELETED_DUPLICATE_IDS = new Set([
  'track_16',
  'track_3a488fcd',
  'track_ef6e6d60',
  'track_2cb6f2f2',
]);

export const CANONICAL_STATUS_BY_ID = new Map(
  INITIAL_TRACKS.map((t) => [
    t.id,
    {
      title: t.title,
      status: t.status,
      price: t.price,
      category: t.category,
      tags: t.tags,
      audioPreviewUrl: t.audioPreviewUrl,
    },
  ])
);

export function getDeletedTrackIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_IDS_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

export function addDeletedTrackId(id: string): void {
  try {
    const set = getDeletedTrackIds();
    set.add(id);
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
  } catch {}
}

export function normalizeTrackCatalog(rawTracks: any[]): Track[] {
  const deletedSet = getDeletedTrackIds();
  const filtered = rawTracks.filter(
    (t) => t && t.id && !DELETED_DUPLICATE_IDS.has(t.id) && !deletedSet.has(t.id)
  );
  const existingIds = new Set(filtered.map((t) => t.id));

  for (const catTrack of INITIAL_TRACKS) {
    if (!existingIds.has(catTrack.id) && !deletedSet.has(catTrack.id)) {
      filtered.push(catTrack);
      existingIds.add(catTrack.id);
    }
  }

  return filtered.map((track) => {
    const canonical = CANONICAL_STATUS_BY_ID.get(track.id);
    const isAdminModified = Boolean((track as any).adminModified);
    const effectiveTitle =
      !isAdminModified && canonical?.title ? canonical.title : track.title;
    const effectiveStatus: 'released' | 'unreleased' =
      !isAdminModified && canonical
        ? canonical.status === 'unreleased'
          ? 'unreleased'
          : 'released'
        : track.status === 'unreleased'
        ? 'unreleased'
        : 'released';
    const isUnreleased = effectiveStatus === 'unreleased';
    const effectiveCategory =
      !isAdminModified && canonical?.category ? canonical.category : track.category;
    const effectiveTags =
      !isAdminModified && canonical?.tags && canonical.tags.length > 0
        ? canonical.tags
        : Array.isArray(track.tags) && track.tags.length > 0
        ? track.tags
        : [effectiveCategory || 'Beat', 'Studio Master'];

    const normalizedForLink = {
      ...track,
      title: effectiveTitle,
      status: effectiveStatus,
      category: effectiveCategory,
      adminModified: isAdminModified,
    };
    const creemLink = getTrackCreemLink(normalizedForLink);
    const officialCover = getR2CoverForTrack(
      effectiveTitle,
      track.coverImage || (track as any).cover
    );

    const rawAudio = (track.audioPreviewUrl || '').trim();
    const hasCustomAdminAudio =
      rawAudio.startsWith('/api/media/') ||
      rawAudio.startsWith('/uploads/') ||
      (isAdminModified && rawAudio.startsWith('http'));
    const effectiveAudioUrl = hasCustomAdminAudio
      ? rawAudio
      : canonical?.audioPreviewUrl || rawAudio;

    return {
      ...track,
      title: effectiveTitle,
      price: isUnreleased
        ? CREEM_CONFIG.products.unreleasedWav.price
        : CREEM_CONFIG.products.releasedMp3.price,
      mp3Price: CREEM_CONFIG.products.releasedMp3.price,
      wavPrice: CREEM_CONFIG.products.unreleasedWav.price,
      currency: '$',
      status: effectiveStatus,
      category: effectiveCategory,
      creemUrl: creemLink ? creemLink.url : undefined,
      creemLabel: creemLink ? creemLink.label : undefined,
      tags: effectiveTags,
      bpm: track.bpm || 120,
      key: track.key || 'Am',
      coverImage: officialCover,
      audioPreviewUrl: effectiveAudioUrl,
    };
  });
}

export function getStoredTracks(): Track[] {
  try {
    const raw = localStorage.getItem(TRACKS_KEY);
    if (!raw) {
      const initial = normalizeTrackCatalog(INITIAL_TRACKS);
      saveStoredTracks(initial);
      return initial;
    }
    const parsed: Track[] = JSON.parse(raw);
    const normalized = normalizeTrackCatalog(parsed);
    saveStoredTracks(normalized);
    return normalized;
  } catch (e) {
    console.error('Error reading tracks from storage', e);
    return normalizeTrackCatalog(INITIAL_TRACKS);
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
