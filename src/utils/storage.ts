import { Track, PaymentConfig, Order } from '../types';
import { INITIAL_TRACKS, INITIAL_PAYMENT_CONFIG, INITIAL_ORDERS } from '../data/initialData';
import { CREEM_CONFIG, getTrackCreemLink, getR2CoverForTrack, normalizeTrackTitle } from '../config/creem';

const TRACKS_KEY = 'fallen75_tracks_v23';
const ADMIN_OVERRIDES_KEY = 'fallen75_admin_overrides_v1';
const DELETED_IDS_KEY = 'fallen75_deleted_track_ids_v2';
const PAYMENT_CONFIG_KEY = 'fallen75_payment_config_v3';
const ORDERS_KEY = 'fallen75_orders_v1';

// Clean up legacy track storage keys so localStorage never hits QuotaExceededError
function cleanLegacyStorageKeys(): void {
  try {
    for (let i = 1; i <= 22; i++) {
      localStorage.removeItem(`fallen75_tracks_v${i}`);
    }
    localStorage.removeItem('fallen75_deleted_track_ids_v1');
  } catch {}
}
cleanLegacyStorageKeys();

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

export function getAdminTrackOverrides(): Record<string, Partial<Track>> {
  try {
    const raw = localStorage.getItem(ADMIN_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveAdminTrackOverride(track: Partial<Track> & { id: string }): void {
  if (!track || !track.id) return;
  try {
    const overrides = getAdminTrackOverrides();
    const cleanCover =
      track.coverImage && !track.coverImage.startsWith('blob:')
        ? track.coverImage
        : undefined;
    const entry: Partial<Track> = {
      ...(overrides[track.id] || {}),
      id: track.id,
      title: track.title,
      description: track.description,
      status: track.status,
      category: track.category,
      price: track.price,
      mp3Price: track.mp3Price,
      wavPrice: track.wavPrice,
      currency: track.currency || '$',
      bpm: track.bpm,
      key: track.key,
      tags: track.tags,
      creemUrl: track.creemUrl,
      creemLabel: track.creemLabel,
      downloadFileName: track.downloadFileName,
      featured: track.featured,
      likes: track.likes,
      plays: track.plays,
      adminModified: true,
    };
    if (cleanCover) {
      entry.coverImage = cleanCover;
    }
    if (track.audioPreviewUrl && !track.audioPreviewUrl.startsWith('blob:')) {
      entry.audioPreviewUrl = track.audioPreviewUrl;
    }
    overrides[track.id] = entry;
    const normTitle = normalizeTrackTitle(track.title);
    if (normTitle) {
      overrides[`title:${normTitle}`] = entry;
    }
    localStorage.setItem(ADMIN_OVERRIDES_KEY, JSON.stringify(overrides));

    // If this track was previously in deleted IDs, un-delete it upon save
    const delSet = getDeletedTrackIds();
    let delChanged = false;
    if (delSet.has(track.id)) {
      delSet.delete(track.id);
      delChanged = true;
    }
    if (normTitle && delSet.has(`title:${normTitle}`)) {
      delSet.delete(`title:${normTitle}`);
      delChanged = true;
    }
    if (delChanged) {
      localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(delSet)));
    }
  } catch (e) {
    console.warn('Could not save admin override:', e);
  }
}

export function removeAdminTrackOverride(id: string, title?: string): void {
  try {
    const overrides = getAdminTrackOverrides();
    const existing = overrides[id];
    const normTitle = normalizeTrackTitle(title || existing?.title);
    delete overrides[id];
    if (normTitle) {
      delete overrides[`title:${normTitle}`];
    }
    localStorage.setItem(ADMIN_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {}
}

export function getDeletedTrackIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_IDS_KEY);
    if (!raw) return new Set();
    const arr: string[] = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function addDeletedTrackId(id: string, title?: string): void {
  try {
    const set = getDeletedTrackIds();
    set.add(id);
    const canonicalTitle = CANONICAL_STATUS_BY_ID.get(id)?.title;
    const norm = normalizeTrackTitle(title || canonicalTitle);
    if (norm) {
      set.add(`title:${norm}`);
    }
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
    removeAdminTrackOverride(id, title || canonicalTitle);
  } catch {}
}

export function normalizeTrackCatalog(rawTracks: any[]): Track[] {
  const deletedSet = getDeletedTrackIds();
  const overrides = getAdminTrackOverrides();

  // Persist any adminModified tracks present in rawTracks into overrides
  try {
    for (const t of rawTracks) {
      if (t && t.id && Boolean(t.adminModified)) {
        const normT = normalizeTrackTitle(t.title);
        if (!deletedSet.has(t.id) && (!normT || !deletedSet.has(`title:${normT}`))) {
          saveAdminTrackOverride(t);
        }
      }
    }
  } catch {}

  const isTrackDeleted = (t: any): boolean => {
    if (!t || !t.id) return true;
    if (DELETED_DUPLICATE_IDS.has(t.id) || deletedSet.has(t.id)) return true;
    const norm = normalizeTrackTitle(t.title);
    if (norm && deletedSet.has(`title:${norm}`)) return true;
    return false;
  };

  const filtered: any[] = rawTracks.filter((t) => !isTrackDeleted(t));
  const existingIds = new Set(filtered.map((t) => t.id));
  const existingNormTitles = new Set(
    filtered.map((t) => normalizeTrackTitle(t.title)).filter(Boolean)
  );

  // Prepend any newly created tracks from Admin overrides that aren't in rawTracks yet
  const customNewTracks: any[] = [];
  for (const [key, ov] of Object.entries(overrides)) {
    if (key.startsWith('title:')) continue;
    if (!ov || !ov.id || !ov.title) continue;
    if (isTrackDeleted(ov)) continue;
    const normOv = normalizeTrackTitle(ov.title);
    if (!existingIds.has(ov.id) && (!normOv || !existingNormTitles.has(normOv))) {
      customNewTracks.push(ov);
      existingIds.add(ov.id);
      if (normOv) existingNormTitles.add(normOv);
    }
  }

  const combinedList = [...customNewTracks, ...filtered];

  // NOTE: Do NOT re-inject INITIAL_TRACKS when rawTracks is already populated,
  // so deleted tracks NEVER come back after Refresh or exiting Edition.

  return combinedList.map((rawTrack) => {
    const canonical = CANONICAL_STATUS_BY_ID.get(rawTrack.id);
    const normRawTitle = normalizeTrackTitle(rawTrack.title || canonical?.title);
    const override =
      overrides[rawTrack.id] ||
      (normRawTitle ? overrides[`title:${normRawTitle}`] : undefined);

    const track = override
      ? {
          ...rawTrack,
          ...override,
          id: rawTrack.id,
          coverImage: override.coverImage || rawTrack.coverImage || (rawTrack as any).cover,
          creemUrl: override.creemUrl !== undefined ? override.creemUrl : rawTrack.creemUrl,
          audioPreviewUrl:
            override.audioPreviewUrl && !override.audioPreviewUrl.startsWith('blob:')
              ? override.audioPreviewUrl
              : rawTrack.audioPreviewUrl,
          adminModified: true,
        }
      : rawTrack;

    const isAdminModified = Boolean((track as any).adminModified || override || !canonical);
    const effectiveTitle =
      isAdminModified && track.title
        ? track.title
        : canonical?.title || track.title || 'Untitled Track';
    const effectiveStatus: 'released' | 'unreleased' =
      isAdminModified && (track.status === 'released' || track.status === 'unreleased')
        ? track.status
        : canonical
        ? canonical.status === 'unreleased'
          ? 'unreleased'
          : 'released'
        : track.status === 'unreleased'
        ? 'unreleased'
        : 'released';
    const isUnreleased = effectiveStatus === 'unreleased';
    const effectiveCategory =
      isAdminModified && track.category
        ? track.category
        : canonical?.category || track.category || 'anglais';
    const effectiveTags =
      isAdminModified && Array.isArray(track.tags) && track.tags.length > 0
        ? track.tags
        : canonical?.tags && canonical.tags.length > 0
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
    const candidateCover =
      (override?.coverImage && !override.coverImage.startsWith('blob:') ? override.coverImage : '') ||
      track.coverImage ||
      (track as any).cover;
    const officialCover = getR2CoverForTrack(effectiveTitle, candidateCover);

    const rawAudio = (track.audioPreviewUrl || '').trim();
    const hasValidAudio =
      rawAudio.startsWith('/api/media/') ||
      rawAudio.startsWith('/uploads/') ||
      rawAudio.startsWith('http') ||
      rawAudio.startsWith('data:');
    const effectiveAudioUrl =
      isAdminModified && hasValidAudio
        ? rawAudio
        : canonical?.audioPreviewUrl || (hasValidAudio ? rawAudio : '');

    const parsedTrackPrice = Number(track.price);
    const effectivePrice =
      isAdminModified && !isNaN(parsedTrackPrice) && parsedTrackPrice > 0
        ? parsedTrackPrice
        : isUnreleased
        ? CREEM_CONFIG.products.unreleasedWav.price
        : CREEM_CONFIG.products.releasedMp3.price;

    return {
      ...track,
      title: effectiveTitle,
      description: track.description || 'HQ Studio Master • 320kbps',
      price: effectivePrice,
      mp3Price: CREEM_CONFIG.products.releasedMp3.price,
      wavPrice: CREEM_CONFIG.products.unreleasedWav.price,
      currency: track.currency || '$',
      status: effectiveStatus,
      category: effectiveCategory,
      creemUrl: creemLink ? creemLink.url : track.creemUrl || undefined,
      creemLabel: creemLink ? creemLink.label : track.creemLabel || (isUnreleased ? 'WAV License' : 'MP3 License'),
      tags: effectiveTags,
      bpm: Number(track.bpm) || 120,
      key: track.key || 'Am',
      coverImage: officialCover,
      audioPreviewUrl: effectiveAudioUrl,
      likes: typeof track.likes === 'number' ? track.likes : 42,
      plays: typeof track.plays === 'number' ? track.plays : 750,
      adminModified: isAdminModified,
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
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const initial = normalizeTrackCatalog(INITIAL_TRACKS);
      saveStoredTracks(initial);
      return initial;
    }
    const normalized = normalizeTrackCatalog(parsed);
    return normalized;
  } catch (e) {
    console.error('Error reading tracks from storage', e);
    return normalizeTrackCatalog(INITIAL_TRACKS);
  }
}

export function saveStoredTracks(tracks: Track[]): void {
  try {
    for (const t of tracks) {
      if (t && t.id && Boolean(t.adminModified)) {
        saveAdminTrackOverride(t);
      }
    }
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
