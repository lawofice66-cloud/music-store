import { Track, TrackStemVersion, PaymentConfig, Order } from '../types';
import { INITIAL_TRACKS, INITIAL_PAYMENT_CONFIG, INITIAL_ORDERS } from '../data/initialData';
import {
  CREEM_CONFIG,
  getTrackCreemLink,
  getR2CoverForTrack,
  normalizeTrackTitle,
  detectStemAndBaseTitle,
  getTrackStemButtons,
  isLeakedCrossSongUrl,
  isOnGuetteLHorizonTitle,
  ON_GUETTE_LHORIZON_STEM_LINKS,
  CANONICAL_STEMS_MIDI_LINKS,
  resolveTrackStemPreviewUrls,
  DEFAULT_HOW_TO_BUY_TEXT,
  upgradeHowToBuyText,
  resolveCreemStoreUrl,
  sanitizeCatalogSection,
} from '../config/creem';

const TRACKS_KEY = 'fallen75_tracks_v53';
const ADMIN_OVERRIDES_KEY = 'fallen75_admin_overrides_v1';
const DELETED_IDS_KEY = 'fallen75_deleted_track_ids_v2';
const PAYMENT_CONFIG_KEY = 'fallen75_payment_config_v4';
const ORDERS_KEY = 'fallen75_orders_v1';

// Clean up legacy track storage keys so localStorage never hits QuotaExceededError or serves stale links/prices
function cleanLegacyStorageKeys(): void {
  try {
    for (let i = 1; i <= 52; i++) {
      localStorage.removeItem(`fallen75_tracks_v${i}`);
    }
    localStorage.removeItem('fallen75_deleted_track_ids_v1');
    localStorage.removeItem('fallen75_payment_config_v3');
  } catch {}
}
cleanLegacyStorageKeys();

/**
 * Automatically upgrades legacy prices (before priceVersion 25) to the new 2026 pricing:
 * - Released MP3: $1.00 -> $2.00
 * - Unreleased WAV: $2.45 -> $15.00
 * - Pack of 10: $20/$30 -> $60.00
 * - Lifetime: $49 -> $100.00
 * Custom prices saved after priceVersion >= 25 are always preserved as-is.
 */
function resolveMigratedPrice(rawPrice: number, isUnreleased: boolean, priceVersion?: number): number {
  const num = Number(rawPrice);
  const fallback = isUnreleased ? 15.00 : 2.00;
  if (!Number.isFinite(num) || num <= 0) return fallback;
  if (Number(priceVersion || 0) >= 25) return num;
  if (num === 1 || num === 0.99) return 2.00;
  if (num === 2.45 || num === 2.49) return 15.00;
  if (num === 20 || num === 30) return 60.00;
  if (num === 49) return 100.00;
  return num;
}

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
      coverImage: t.coverImage,
    },
  ])
);

export function getAdminTrackOverrides(): Record<string, Partial<Track>> {
  try {
    const raw = localStorage.getItem(ADMIN_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};

    // Sanitize any stale cross-song link leaks (e.g. Chasing the horizon leaked onto On guette l'horizon)
    let dirty = false;
    const cleaned: Record<string, Partial<Track>> = {};
    for (const [key, entry] of Object.entries(parsed as Record<string, Partial<Track>>)) {
      if (!entry || typeof entry !== 'object') continue;
      // Drop mis-keyed old alias where On guette l'horizon was stored under base:chasing the horizon
      if (key === 'base:chasing the horizon' && isOnGuetteLHorizonTitle(entry.title)) {
        dirty = true;
        continue;
      }
      const next: Partial<Track> = { ...entry };
      if (isLeakedCrossSongUrl(next.title, next.creemUrl)) {
        delete next.creemUrl;
        dirty = true;
      }
      if (isLeakedCrossSongUrl(next.title, next.creemInstrumentalUrl)) {
        delete next.creemInstrumentalUrl;
        dirty = true;
      }
      if (isLeakedCrossSongUrl(next.title, next.creemAcapellaUrl)) {
        delete next.creemAcapellaUrl;
        dirty = true;
      }
      if (Array.isArray(next.stems)) {
        const filteredStems = next.stems.filter((s) => !isLeakedCrossSongUrl(next.title, s?.url));
        if (filteredStems.length !== next.stems.length) {
          next.stems = filteredStems;
          dirty = true;
        }
      }
      cleaned[key] = next;
    }
    if (dirty) {
      try {
        localStorage.setItem(ADMIN_OVERRIDES_KEY, JSON.stringify(cleaned));
      } catch {}
    }
    return cleaned;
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
    const { baseKey } = detectStemAndBaseTitle(track.title, track.category);
    const existing =
      overrides[track.id] ||
      (baseKey ? overrides[`base:${baseKey}`] : undefined) ||
      {};
    const entry: Partial<Track> = {
      ...existing,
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
      creemInstrumentalUrl: track.creemInstrumentalUrl,
      creemAcapellaUrl: track.creemAcapellaUrl,
      creemStemsMidiUrl: track.creemStemsMidiUrl,
      creemLabel: track.creemLabel,
      stems: track.stems,
      stemTrackIds: track.stemTrackIds,
      downloadFileName: track.downloadFileName,
      featured: track.featured,
      likes: track.likes,
      plays: track.plays,
      adminModified: true,
      priceVersion: track.priceVersion ?? existing.priceVersion,
      catalogSection:
        track.catalogSection !== undefined
          ? sanitizeCatalogSection(track.catalogSection)
          : sanitizeCatalogSection(existing.catalogSection),
      updatedAt: track.updatedAt || new Date().toISOString(),
    };
    if (cleanCover) {
      entry.coverImage = cleanCover;
    }
    if (track.audioPreviewUrl !== undefined && !track.audioPreviewUrl.startsWith('blob:')) {
      entry.audioPreviewUrl = track.audioPreviewUrl;
    }
    if (track.instrumentalPreviewUrl !== undefined && !track.instrumentalPreviewUrl.startsWith('blob:')) {
      entry.instrumentalPreviewUrl = track.instrumentalPreviewUrl;
    }
    if (track.acapellaPreviewUrl !== undefined && !track.acapellaPreviewUrl.startsWith('blob:')) {
      entry.acapellaPreviewUrl = track.acapellaPreviewUrl;
    }
    if (track.releasedPreviewUrl !== undefined && !track.releasedPreviewUrl.startsWith('blob:')) {
      entry.releasedPreviewUrl = track.releasedPreviewUrl;
    }
    if (track.onlyInstrumental !== undefined) {
      entry.onlyInstrumental = Boolean(track.onlyInstrumental);
    }
    overrides[track.id] = entry;
    const normTitle = normalizeTrackTitle(track.title);
    if (normTitle) {
      overrides[`title:${normTitle}`] = entry;
    }
    if (baseKey) {
      overrides[`base:${baseKey}`] = entry;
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
    if (baseKey && delSet.has(`base:${baseKey}`)) {
      delSet.delete(`base:${baseKey}`);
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
    const { baseKey } = detectStemAndBaseTitle(title || existing?.title);
    delete overrides[id];
    if (normTitle) {
      delete overrides[`title:${normTitle}`];
    }
    if (baseKey) {
      delete overrides[`base:${baseKey}`];
    }
    localStorage.setItem(ADMIN_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {}
}

export function getDeletedTrackIds(): Set<string> {
  try {
    const raw = localStorage.getItem(DELETED_IDS_KEY);
    if (!raw) return new Set();
    const arr: string[] = JSON.parse(raw);
    const set = new Set(Array.isArray(arr) ? arr : []);
    // Protect Chasing the horizon from accidental duplicate-cleanup deletion
    let cleaned = false;
    for (const protectedKey of [
      'd8671a4f-0327-48fd-a9ff-c826f6fa2982',
      'title:chasing the horizon',
      'base:chasing the horizon',
    ]) {
      if (set.has(protectedKey)) {
        set.delete(protectedKey);
        cleaned = true;
      }
    }
    if (cleaned) {
      try {
        localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
      } catch {}
    }
    return set;
  } catch {
    return new Set();
  }
}

export function addDeletedTrackId(id: string, title?: string): void {
  try {
    const set = getDeletedTrackIds();
    set.add(id);
    const canonicalTitle = CANONICAL_STATUS_BY_ID.get(id)?.title;
    const targetTitle = title || canonicalTitle;
    const norm = normalizeTrackTitle(targetTitle);
    const { baseKey } = detectStemAndBaseTitle(targetTitle);
    if (norm) {
      set.add(`title:${norm}`);
    }
    if (baseKey) {
      set.add(`base:${baseKey}`);
    }
    localStorage.setItem(DELETED_IDS_KEY, JSON.stringify(Array.from(set)));
    removeAdminTrackOverride(id, targetTitle);
  } catch {}
}

export function normalizeTrackCatalog(rawTracks: any[]): Track[] {
  const deletedSet = getDeletedTrackIds();
  const overrides = getAdminTrackOverrides();

  const isTrackDeleted = (t: any): boolean => {
    if (!t || !t.id) return true;
    if (DELETED_DUPLICATE_IDS.has(t.id) || deletedSet.has(t.id)) return true;
    const norm = normalizeTrackTitle(t.title);
    if (norm && deletedSet.has(`title:${norm}`)) return true;
    const { baseKey } = detectStemAndBaseTitle(t.title, t.category);
    if (baseKey && deletedSet.has(`base:${baseKey}`)) return true;
    return false;
  };

  const filtered: any[] = rawTracks
    .filter((t) => !isTrackDeleted(t))
    .reduce<any[]>((acc, t) => {
      const status = String(t.status || '').toLowerCase();
      const onlyInstr = Boolean(t.onlyInstrumental);
      if (status !== 'unreleased' && !onlyInstr) {
        const hasOtherProduct =
          Boolean(t.creemInstrumentalUrl) ||
          Boolean(t.creemAcapellaUrl) ||
          Boolean(t.creemStemsMidiUrl) ||
          Boolean(
            Array.isArray(t.stems) &&
              t.stems.some((s: any) => s && (s.type === 'instrumental' || s.type === 'acapella'))
          );
        if (hasOtherProduct) {
          acc.push({
            ...t,
            status: 'unreleased',
            onlyInstrumental: true,
            price: 30,
            creemLabel: 'WAV License',
            audioPreviewUrl: '',
            releasedPreviewUrl: undefined,
            tags: Array.isArray(t.tags)
              ? t.tags.filter((tg: string) => String(tg).toLowerCase() !== 'released')
              : ['Instrumental', 'Studio Master'],
            stems: Array.isArray(t.stems)
              ? t.stems.filter((s: any) => s && s.type !== 'chanson')
              : undefined,
          });
        }
        return acc;
      }
      acc.push(t);
      return acc;
    }, []);
  const existingIds = new Set(filtered.map((t) => t.id));
  const existingBaseKeys = new Set(
    filtered.map((t) => detectStemAndBaseTitle(t.title, t.category).baseKey).filter(Boolean)
  );

  // Prepend any newly created tracks from Admin overrides that aren't in rawTracks yet
  const customNewTracks: any[] = [];
  for (const [key, ov] of Object.entries(overrides)) {
    if (key.startsWith('title:') || key.startsWith('base:')) continue;
    if (!ov || !ov.id || !ov.title) continue;
    if (isTrackDeleted(ov)) continue;
    const { baseKey: ovBaseKey } = detectStemAndBaseTitle(ov.title, ov.category);
    if (!existingIds.has(ov.id) && (!ovBaseKey || !existingBaseKeys.has(ovBaseKey))) {
      customNewTracks.push(ov);
      existingIds.add(ov.id);
      if (ovBaseKey) existingBaseKeys.add(ovBaseKey);
    }
  }

  const combinedList = [...customNewTracks, ...filtered];

  // 1. Normalize each individual record
  const normalizedRecords: Track[] = combinedList.map((rawTrack) => {
    const canonical = CANONICAL_STATUS_BY_ID.get(rawTrack.id);
    const normRawTitle = normalizeTrackTitle(rawTrack.title || canonical?.title);
    const { baseKey } = detectStemAndBaseTitle(
      rawTrack.title || canonical?.title,
      rawTrack.category || canonical?.category
    );
    const override =
      overrides[rawTrack.id] ||
      (normRawTitle ? overrides[`title:${normRawTitle}`] : undefined) ||
      (baseKey ? overrides[`base:${baseKey}`] : undefined);

    const track = override
      ? {
          ...rawTrack,
          ...override,
          id: rawTrack.id,
          coverImage: override.coverImage || rawTrack.coverImage || (rawTrack as any).cover,
          creemUrl: override.creemUrl !== undefined ? override.creemUrl : rawTrack.creemUrl,
          creemInstrumentalUrl:
            override.creemInstrumentalUrl !== undefined
              ? override.creemInstrumentalUrl
              : rawTrack.creemInstrumentalUrl,
          creemAcapellaUrl:
            override.creemAcapellaUrl !== undefined
              ? override.creemAcapellaUrl
              : rawTrack.creemAcapellaUrl,
          creemStemsMidiUrl:
            override.creemStemsMidiUrl !== undefined
              ? override.creemStemsMidiUrl
              : rawTrack.creemStemsMidiUrl,
          audioPreviewUrl:
            override.audioPreviewUrl !== undefined && !override.audioPreviewUrl.startsWith('blob:')
              ? override.audioPreviewUrl
              : rawTrack.audioPreviewUrl,
          instrumentalPreviewUrl:
            override.instrumentalPreviewUrl !== undefined &&
            !override.instrumentalPreviewUrl.startsWith('blob:')
              ? override.instrumentalPreviewUrl
              : rawTrack.instrumentalPreviewUrl,
          acapellaPreviewUrl:
            override.acapellaPreviewUrl !== undefined &&
            !override.acapellaPreviewUrl.startsWith('blob:')
              ? override.acapellaPreviewUrl
              : rawTrack.acapellaPreviewUrl,
          releasedPreviewUrl:
            override.releasedPreviewUrl !== undefined &&
            !override.releasedPreviewUrl.startsWith('blob:')
              ? override.releasedPreviewUrl
              : rawTrack.releasedPreviewUrl,
          onlyInstrumental:
            override.onlyInstrumental !== undefined
              ? Boolean(override.onlyInstrumental)
              : Boolean(rawTrack.onlyInstrumental),
          adminModified: true,
          priceVersion: override.priceVersion ?? rawTrack.priceVersion,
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
      (track as any).cover ||
      canonical?.coverImage;
    const officialCover = getR2CoverForTrack(effectiveTitle, candidateCover);

    const rawAudio = (track.audioPreviewUrl || '').trim();
    const isPersistentRemoteAudio =
      rawAudio.startsWith('http://') ||
      rawAudio.startsWith('https://') ||
      rawAudio.startsWith('data:');
    const hasValidAudio =
      isPersistentRemoteAudio ||
      rawAudio.startsWith('/api/media/') ||
      rawAudio.startsWith('/uploads/');
    const effectiveAudioUrl =
      isAdminModified && isPersistentRemoteAudio
        ? rawAudio
        : canonical?.audioPreviewUrl || (hasValidAudio ? rawAudio : '');

    const parsedTrackPrice = Number(track.price);
    const effectivePrice = isAdminModified
      ? resolveMigratedPrice(parsedTrackPrice, isUnreleased, (track as any).priceVersion)
      : isUnreleased
      ? CREEM_CONFIG.products.unreleasedWav.price
      : CREEM_CONFIG.products.releasedMp3.price;

    const rawCleanCreemUrl = isLeakedCrossSongUrl(effectiveTitle, track.creemUrl)
      ? undefined
      : track.creemUrl || undefined;
    const rawCleanInstrUrl = isLeakedCrossSongUrl(effectiveTitle, track.creemInstrumentalUrl)
      ? undefined
      : track.creemInstrumentalUrl || undefined;
    const rawCleanAcapUrl = isLeakedCrossSongUrl(effectiveTitle, track.creemAcapellaUrl)
      ? undefined
      : track.creemAcapellaUrl || undefined;
    const rawCleanStemsMidiUrl =
      track.creemStemsMidiUrl && String(track.creemStemsMidiUrl).trim().startsWith('https://')
        ? String(track.creemStemsMidiUrl).trim()
        : CANONICAL_STEMS_MIDI_LINKS[baseKey] || undefined;
    const isGuette = isOnGuetteLHorizonTitle(effectiveTitle);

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
      creemUrl: creemLink ? creemLink.url : rawCleanCreemUrl,
      creemInstrumentalUrl: isGuette
        ? rawCleanInstrUrl || ON_GUETTE_LHORIZON_STEM_LINKS.instrumental
        : rawCleanInstrUrl,
      creemAcapellaUrl: isGuette
        ? rawCleanAcapUrl || ON_GUETTE_LHORIZON_STEM_LINKS.acapella
        : rawCleanAcapUrl,
      creemStemsMidiUrl: rawCleanStemsMidiUrl,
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

  // 2. Group multi-stem versions (Chanson + Instrumental + Acapella) of the same song into 1 single card
  const groupedOrder: string[] = [];
  const groupsByBaseKey = new Map<
    string,
    Array<{
      track: Track;
      cleanTitle: string;
      stemType: 'chanson' | 'instrumental' | 'acapella';
      stemLabel: 'Song' | 'Instrumental' | 'Acapella';
    }>
  >();

  for (const rec of normalizedRecords) {
    const info = detectStemAndBaseTitle(rec.title, rec.category);
    const key = info.baseKey || rec.id;
    if (!groupsByBaseKey.has(key)) {
      groupedOrder.push(key);
      groupsByBaseKey.set(key, []);
    }
    groupsByBaseKey.get(key)!.push({
      track: rec,
      cleanTitle: info.cleanTitle,
      stemType: info.stemType,
      stemLabel: info.stemLabel,
    });
  }

  const unifiedCatalog: Track[] = [];

  for (const key of groupedOrder) {
    const items = groupsByBaseKey.get(key) || [];
    if (items.length === 0) continue;

    // Pick primary record: prefer 'chanson', then 'instrumental', then 'acapella'
    const chansonItem = items.find((x) => x.stemType === 'chanson');
    const instrumentalItem = items.find((x) => x.stemType === 'instrumental');
    const acapellaItem = items.find((x) => x.stemType === 'acapella');
    const primaryItem = chansonItem || instrumentalItem || acapellaItem || items[0];
    const baseOverride = overrides[`base:${key}`] || overrides[primaryItem.track.id];

    const stemMap: Partial<
      Record<'chanson' | 'instrumental' | 'acapella', TrackStemVersion>
    > = {};

    for (const item of items) {
      const linkUrl = item.track.creemUrl || getTrackCreemLink(item.track)?.url || '';
      if (
        linkUrl &&
        linkUrl.startsWith('https://') &&
        !isLeakedCrossSongUrl(item.track.title, linkUrl)
      ) {
        stemMap[item.stemType] = {
          type: item.stemType,
          label: item.stemLabel,
          url: linkUrl,
          price: item.track.price,
          status: item.track.status === 'unreleased' ? 'unreleased' : 'released',
          trackId: item.track.id,
          audioPreviewUrl: item.track.audioPreviewUrl,
        };
      }
      // Also preserve any pre-populated stems array on already-grouped records (blocking cross-song leaks)
      if (Array.isArray(item.track.stems)) {
        for (const s of item.track.stems) {
          if (
            s &&
            s.type &&
            s.url &&
            s.url.startsWith('https://') &&
            !isLeakedCrossSongUrl(item.track.title, s.url)
          ) {
            stemMap[s.type] = {
              ...s,
              label:
                s.type === 'chanson'
                  ? 'Song'
                  : s.type === 'instrumental'
                  ? 'Instrumental'
                  : 'Acapella',
            };
          }
        }
      }
    }

    const candidateUnified: Track = {
      ...primaryItem.track,
      title:
        baseOverride?.title && !/\b(instrumental|intrumental|acapella|acapulca|acapila)\b/i.test(baseOverride.title)
          ? baseOverride.title
          : chansonItem?.cleanTitle || primaryItem.cleanTitle,
      audioPreviewUrl:
        chansonItem?.track.audioPreviewUrl ?? primaryItem.track.audioPreviewUrl,
      instrumentalPreviewUrl:
        baseOverride?.instrumentalPreviewUrl !== undefined
          ? baseOverride.instrumentalPreviewUrl
          : primaryItem.track.instrumentalPreviewUrl !== undefined
          ? primaryItem.track.instrumentalPreviewUrl
          : instrumentalItem?.track.audioPreviewUrl,
      acapellaPreviewUrl:
        baseOverride?.acapellaPreviewUrl !== undefined
          ? baseOverride.acapellaPreviewUrl
          : primaryItem.track.acapellaPreviewUrl !== undefined
          ? primaryItem.track.acapellaPreviewUrl
          : acapellaItem?.track.audioPreviewUrl,
      releasedPreviewUrl:
        baseOverride?.releasedPreviewUrl !== undefined
          ? baseOverride.releasedPreviewUrl
          : primaryItem.track.releasedPreviewUrl !== undefined
          ? primaryItem.track.releasedPreviewUrl
          : primaryItem.track.status !== 'unreleased'
          ? primaryItem.track.audioPreviewUrl
          : undefined,
      onlyInstrumental: Boolean(
        baseOverride?.onlyInstrumental !== undefined
          ? baseOverride.onlyInstrumental
          : primaryItem.track.onlyInstrumental
      ),
      creemUrl:
        baseOverride?.creemUrl !== undefined
          ? baseOverride.creemUrl
          : stemMap.chanson?.url || primaryItem.track.creemUrl,
      creemInstrumentalUrl:
        baseOverride?.creemInstrumentalUrl !== undefined
          ? baseOverride.creemInstrumentalUrl
          : stemMap.instrumental?.url || primaryItem.track.creemInstrumentalUrl,
      creemAcapellaUrl:
        baseOverride?.creemAcapellaUrl !== undefined
          ? baseOverride.creemAcapellaUrl
          : stemMap.acapella?.url || primaryItem.track.creemAcapellaUrl,
      creemStemsMidiUrl:
        (baseOverride?.creemStemsMidiUrl && baseOverride.creemStemsMidiUrl.trim().startsWith('https://')
          ? baseOverride.creemStemsMidiUrl.trim()
          : undefined) ||
        items.find((x) => x.track.creemStemsMidiUrl)?.track.creemStemsMidiUrl ||
        primaryItem.track.creemStemsMidiUrl ||
        CANONICAL_STEMS_MIDI_LINKS[key],
      stems: Object.values(stemMap).filter(Boolean) as TrackStemVersion[],
      stemTrackIds: Array.from(new Set(items.map((x) => x.track.id))),
      catalogSection:
        baseOverride && 'catalogSection' in baseOverride
          ? sanitizeCatalogSection(baseOverride.catalogSection)
          : sanitizeCatalogSection(primaryItem.track.catalogSection),
    };

    const resolvedPreviews = resolveTrackStemPreviewUrls(candidateUnified);
    const resolvedButtons = getTrackStemButtons({
      ...candidateUnified,
      instrumentalPreviewUrl: resolvedPreviews.instrumental,
      acapellaPreviewUrl: resolvedPreviews.acapella,
    });
    const finalStems: TrackStemVersion[] = resolvedButtons.map((b) => ({
      type: b.type,
      label: b.label,
      url: b.url,
      price: b.price,
      status: b.status,
      trackId: stemMap[b.type]?.trackId || candidateUnified.id,
      audioPreviewUrl:
        b.type === 'chanson' ? candidateUnified.audioPreviewUrl : b.audioPreviewUrl,
    }));

    const hasChanson = finalStems.find((s) => s.type === 'chanson');
    const hasInstrumental = finalStems.find((s) => s.type === 'instrumental');
    const hasAcapella = finalStems.find((s) => s.type === 'acapella');

    // Merge tags so category filters (Instrumentale / Acapella / Français / Anglais) find this card
    const tagSet = new Set<string>(candidateUnified.tags || []);
    if (hasInstrumental) tagSet.add('Instrumental');
    if (hasAcapella) tagSet.add('Acapella');

    // Prefer 'anglais' or 'francais' as primary category when Chanson exists
    const primaryCategory =
      chansonItem?.track.category ||
      candidateUnified.category ||
      'anglais';

    unifiedCatalog.push({
      ...candidateUnified,
      category: primaryCategory,
      tags: Array.from(tagSet),
      instrumentalPreviewUrl: resolvedPreviews.instrumental,
      acapellaPreviewUrl: resolvedPreviews.acapella,
      creemUrl: hasChanson?.url || (finalStems.length === 1 ? finalStems[0].url : undefined),
      creemInstrumentalUrl: hasInstrumental?.url,
      creemAcapellaUrl: hasAcapella?.url,
      creemStemsMidiUrl:
        candidateUnified.creemStemsMidiUrl &&
        candidateUnified.creemStemsMidiUrl.trim().startsWith('https://')
          ? candidateUnified.creemStemsMidiUrl.trim()
          : undefined,
      stems: finalStems,
    });
  }

  return unifiedCatalog.filter(
    (t) => (t.status || '').toLowerCase() === 'unreleased' || Boolean(t.onlyInstrumental)
  );
}

export function getStoredTracks(): Track[] {
  try {
    const raw = localStorage.getItem(TRACKS_KEY);
    if (!raw) {
      return normalizeTrackCatalog(INITIAL_TRACKS);
    }
    const parsed: Track[] = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return normalizeTrackCatalog(INITIAL_TRACKS);
    }
    return normalizeTrackCatalog(parsed);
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
      howToBuyText:
        config.howToBuyText && config.howToBuyText.trim()
          ? upgradeHowToBuyText(config.howToBuyText)
          : DEFAULT_HOW_TO_BUY_TEXT,
      creemStoreUrl: resolveCreemStoreUrl(config.creemStoreUrl),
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
