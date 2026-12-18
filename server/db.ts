import fs from 'fs';
import path from 'path';
import { Track, PaymentConfig, Order } from '../src/types';
import { INITIAL_TRACKS, INITIAL_PAYMENT_CONFIG, INITIAL_ORDERS } from '../src/data/initialData';
import {
  CREEM_CONFIG,
  getTrackCreemLink,
  getR2CoverForTrack,
  normalizeTrackTitle,
  detectStemAndBaseTitle,
  getTrackStemButtons,
  resolveTrackStemPreviewUrls,
  DEFAULT_HOW_TO_BUY_TEXT,
  resolveCreemStoreUrl,
  sanitizeCatalogSection,
} from '../src/config/creem';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface DatabaseSchema {
  tracks: Track[];
  deletedTrackIds?: string[];
  paymentConfig: PaymentConfig;
  orders: Order[];
  version: number;
}

const REMOVED_DUPLICATE_IDS = new Set([
  'track_16',
  'track_3a488fcd',
  'track_ef6e6d60',
  'track_2cb6f2f2',
]);

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      const data = JSON.parse(content);
      if (data && Array.isArray(data.tracks)) {
        let changed = false;
        const currentVersion = data.version || 1;
        const deletedIds = new Set<string>(Array.isArray(data.deletedTrackIds) ? data.deletedTrackIds : []);

        // Remove duplicate tracks and any tracks explicitly deleted by Admin
        const beforeFilterCount = data.tracks.length;
        data.tracks = data.tracks.filter((t: Track) => {
          if (REMOVED_DUPLICATE_IDS.has(t.id)) return false;
          const normTitle = normalizeTrackTitle(t.title || '');
          const { baseKey } = detectStemAndBaseTitle(t.title || '', t.category);
          if (
            deletedIds.has(t.id) ||
            (normTitle && deletedIds.has(`title:${normTitle}`)) ||
            (baseKey && deletedIds.has(`base:${baseKey}`))
          ) {
            return false;
          }
          return true;
        });
        if (data.tracks.length !== beforeFilterCount) {
          changed = true;
        }

        const catalogMap = new Map(INITIAL_TRACKS.map((t) => [t.id, t]));

        // Ensure every track has likes, plays, Creem prices, and official R2 cover defined
        for (const t of data.tracks) {
          if (t.likes === undefined || t.plays === undefined) {
            const cat = catalogMap.get(t.id);
            if (t.likes === undefined) t.likes = cat?.likes || 42;
            if (t.plays === undefined) t.plays = cat?.plays || 750;
            changed = true;
          }
          const isUnrel = t.status === 'unreleased';
          const expectedPrice = t.onlyInstrumental
            ? CREEM_CONFIG.products.instrumentalWav.price
            : isUnrel
            ? CREEM_CONFIG.products.unreleasedWav.price
            : CREEM_CONFIG.products.releasedMp3.price;
          if (!(t as any).adminModified) {
            if (t.price !== expectedPrice || t.mp3Price !== CREEM_CONFIG.products.releasedMp3.price || t.wavPrice !== CREEM_CONFIG.products.unreleasedWav.price) {
              t.price = expectedPrice;
              t.mp3Price = CREEM_CONFIG.products.releasedMp3.price;
              t.wavPrice = CREEM_CONFIG.products.unreleasedWav.price;
              changed = true;
            }
          }
          const rawCoverInput =
            !t.adminModified && typeof t.coverImage === 'string' && t.coverImage.startsWith('data:image/')
              ? ''
              : t.coverImage;
          const officialCover = getR2CoverForTrack(t.title, rawCoverInput);
          if (t.coverImage !== officialCover) {
            t.coverImage = officialCover;
            changed = true;
          }
          const resolvedLink = getTrackCreemLink(t);
          const nextUrl = resolvedLink ? resolvedLink.url : t.creemUrl;
          const nextLabel = resolvedLink ? resolvedLink.label : t.creemLabel;
          if (t.creemUrl !== nextUrl || t.creemLabel !== nextLabel) {
            t.creemUrl = nextUrl;
            t.creemLabel = nextLabel;
            changed = true;
          }
          const resolvedStems = getTrackStemButtons(t);
          const chansonStem = resolvedStems.find((s) => s.type === 'chanson');
          const instrStem = resolvedStems.find((s) => s.type === 'instrumental');
          const acapStem = resolvedStems.find((s) => s.type === 'acapella');
          if (!t.adminModified) {
            if (instrStem && t.creemInstrumentalUrl !== instrStem.url) {
              t.creemInstrumentalUrl = instrStem.url;
              changed = true;
            }
            if (acapStem && t.creemAcapellaUrl !== acapStem.url) {
              t.creemAcapellaUrl = acapStem.url;
              changed = true;
            }
            if (chansonStem && t.creemUrl !== chansonStem.url) {
              t.creemUrl = chansonStem.url;
              changed = true;
            }
          }
        }

        // Ensure Creem config, storefront texts, contact details & social links exist
        if (
          !data.paymentConfig?.creem ||
          !data.paymentConfig?.howToBuyText ||
          !data.paymentConfig?.creemStoreUrl ||
          data.paymentConfig.creemStoreUrl !== resolveCreemStoreUrl(data.paymentConfig.creemStoreUrl) ||
          data.paymentConfig.creem.unreleasedPack10Price !== CREEM_CONFIG.products.unreleasedPack10.price ||
          data.paymentConfig.creem.releasedMp3Price !== CREEM_CONFIG.products.releasedMp3.price ||
          data.paymentConfig.creem.unreleasedWavPrice !== CREEM_CONFIG.products.unreleasedWav.price ||
          (data.paymentConfig as any)?.otherMethods ||
          (data.paymentConfig as any)?.crypto
        ) {
          data.paymentConfig = {
            creem: INITIAL_PAYMENT_CONFIG.creem,
            howToBuyText:
              data.paymentConfig?.howToBuyText && data.paymentConfig.howToBuyText.trim()
                ? data.paymentConfig.howToBuyText
                : DEFAULT_HOW_TO_BUY_TEXT,
            creemStoreUrl: resolveCreemStoreUrl(data.paymentConfig?.creemStoreUrl),
            adminPasswordHash: data.paymentConfig?.adminPasswordHash || INITIAL_PAYMENT_CONFIG.adminPasswordHash,
            contactEmail: data.paymentConfig?.contactEmail || INITIAL_PAYMENT_CONFIG.contactEmail,
            contactAddress: data.paymentConfig?.contactAddress || INITIAL_PAYMENT_CONFIG.contactAddress,
            contactCity: data.paymentConfig?.contactCity || INITIAL_PAYMENT_CONFIG.contactCity,
            contactCountry: data.paymentConfig?.contactCountry || INITIAL_PAYMENT_CONFIG.contactCountry,
            contactPhone: data.paymentConfig?.contactPhone || INITIAL_PAYMENT_CONFIG.contactPhone,
            socialLinks: {
              ...INITIAL_PAYMENT_CONFIG.socialLinks,
              ...(data.paymentConfig?.socialLinks || {}),
            },
          };
          changed = true;
        }

        if (changed || currentVersion < 11) {
          data.version = 11;
          data.deletedTrackIds = Array.from(deletedIds);
          saveDatabase(data);
        }
        return data;
      }
    }
  } catch (err) {
    console.error('Failed to load db.json, re-initializing default schema:', err);
  }

  const initialDb: DatabaseSchema = {
    tracks: INITIAL_TRACKS.map(t => ({ ...t, coverImage: getR2CoverForTrack(t.title, t.coverImage) })),
    deletedTrackIds: [],
    paymentConfig: INITIAL_PAYMENT_CONFIG,
    orders: INITIAL_ORDERS,
    version: 11,
  };
  saveDatabase(initialDb);
  return initialDb;
}

function saveDatabase(data: DatabaseSchema) {
  try {
    const tempFile = `${DB_FILE}.tmp`;
    fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (err) {
    console.error('Failed to save db.json:', err);
  }
}

// Track operations
export function getTracks(): Track[] {
  const db = loadDatabase();
  return db.tracks.map((t) => {
    const creemLink = getTrackCreemLink(t);
    const cover = getR2CoverForTrack(t.title, t.coverImage);
    const stemPreviews = resolveTrackStemPreviewUrls(t);
    const stems = getTrackStemButtons({
      ...t,
      instrumentalPreviewUrl: stemPreviews.instrumental,
      acapellaPreviewUrl: stemPreviews.acapella,
    });
    const chansonStem = stems.find((s) => s.type === 'chanson');
    const instrStem = stems.find((s) => s.type === 'instrumental');
    const acapStem = stems.find((s) => s.type === 'acapella');
    return {
      ...t,
      coverImage: cover,
      instrumentalPreviewUrl: stemPreviews.instrumental,
      acapellaPreviewUrl: stemPreviews.acapella,
      creemUrl: chansonStem?.url || (creemLink ? creemLink.url : undefined),
      creemInstrumentalUrl: instrStem?.url,
      creemAcapellaUrl: acapStem?.url,
      creemStemsMidiUrl:
        t.creemStemsMidiUrl && t.creemStemsMidiUrl.trim().startsWith('https://')
          ? t.creemStemsMidiUrl.trim()
          : undefined,
      creemLabel: creemLink ? creemLink.label : t.creemLabel,
      stems,
    };
  });
}

export function getTrackById(id: string): Track | undefined {
  const db = loadDatabase();
  const t = db.tracks.find((track) => track.id === id);
  if (!t) return undefined;
  const creemLink = getTrackCreemLink(t);
  return {
    ...t,
    creemUrl: creemLink ? creemLink.url : t.creemUrl,
    creemLabel: creemLink ? creemLink.label : t.creemLabel,
  };
}

export function createTrack(trackData: Omit<Track, 'id'> & { id?: string }): Track {
  const db = loadDatabase();
  const id = trackData.id || `track_${Date.now()}`;
  const defaultMp3 = CREEM_CONFIG.products.releasedMp3.price;
  const defaultWav = CREEM_CONFIG.products.unreleasedWav.price;
  const numPrice = trackData.price !== undefined && !Number.isNaN(Number(trackData.price)) ? Number(trackData.price) : defaultMp3;
  const autoStatus: 'released' | 'unreleased' =
    trackData.status === 'unreleased' ? 'unreleased' : trackData.status === 'released' ? 'released' : (numPrice >= defaultWav ? 'unreleased' : 'released');
  const validCategories = new Set(['francais', 'anglais', 'instrumentale', 'accapella']);
  const autoCategory =
    trackData.category && validCategories.has(trackData.category) ? trackData.category : 'anglais';

  const cleanSection = sanitizeCatalogSection(trackData.catalogSection);
  const newTrack: Track = {
    ...trackData,
    id,
    status: autoStatus,
    category: autoCategory,
    price: numPrice,
    mp3Price: trackData.mp3Price !== undefined ? Number(trackData.mp3Price) : defaultMp3,
    wavPrice: trackData.wavPrice !== undefined ? Number(trackData.wavPrice) : defaultWav,
    tags: Array.isArray(trackData.tags) ? trackData.tags : ['Beat', 'Trap'],
    currency: trackData.currency || '$',
    adminModified: true,
    ...(cleanSection ? { catalogSection: cleanSection } : {}),
  };
  if (!cleanSection) delete newTrack.catalogSection;
  newTrack.stems = getTrackStemButtons(newTrack);

  // Remove from deletedIds if re-created
  if (Array.isArray(db.deletedTrackIds)) {
    const normTitle = normalizeTrackTitle(newTrack.title || '');
    const { baseKey } = detectStemAndBaseTitle(newTrack.title || '', newTrack.category);
    db.deletedTrackIds = db.deletedTrackIds.filter(
      (d) =>
        d !== id &&
        (!normTitle || d !== `title:${normTitle}`) &&
        (!baseKey || d !== `base:${baseKey}`)
    );
  }

  db.tracks = [newTrack, ...db.tracks.filter((t) => t.id !== id)];
  saveDatabase(db);
  return newTrack;
}

export function updateTrack(id: string, updates: Partial<Track>): Track | null {
  const db = loadDatabase();
  const index = db.tracks.findIndex((t) => t.id === id);
  if (index === -1) return null;

  const prev = db.tracks[index];
  const defaultMp3 = CREEM_CONFIG.products.releasedMp3.price;
  const defaultWav = CREEM_CONFIG.products.unreleasedWav.price;
  const newPrice = updates.price !== undefined && !Number.isNaN(Number(updates.price)) ? Number(updates.price) : prev.price;
  const newStatus: 'released' | 'unreleased' =
    updates.status === 'unreleased'
      ? 'unreleased'
      : updates.status === 'released'
      ? 'released'
      : prev.status || (newPrice >= defaultWav ? 'unreleased' : 'released');
  const validCategories = new Set(['francais', 'anglais', 'instrumentale', 'accapella']);
  const newCategory =
    updates.category && validCategories.has(updates.category)
      ? updates.category
      : prev.category && validCategories.has(prev.category)
      ? prev.category
      : 'anglais';

  const nextSection =
    updates.catalogSection !== undefined
      ? sanitizeCatalogSection(updates.catalogSection)
      : sanitizeCatalogSection(prev.catalogSection);

  const updated: Track = {
    ...prev,
    ...updates,
    id, // protect id
    status: newStatus,
    category: newCategory,
    price: newPrice,
    mp3Price: updates.mp3Price !== undefined ? Number(updates.mp3Price) : (prev.mp3Price ?? defaultMp3),
    wavPrice: updates.wavPrice !== undefined ? Number(updates.wavPrice) : (prev.wavPrice ?? defaultWav),
    adminModified: true,
  } as Track;
  if (nextSection) {
    updated.catalogSection = nextSection;
  } else {
    delete updated.catalogSection;
  }
  updated.stems = getTrackStemButtons(updated);

  db.tracks[index] = updated;
  saveDatabase(db);
  return db.tracks[index];
}

export function deleteTrack(id: string): boolean {
  const db = loadDatabase();
  const target = db.tracks.find((t) => t.id === id);
  const initialLength = db.tracks.length;
  const targetBaseKey = target?.title
    ? detectStemAndBaseTitle(target.title, target.category).baseKey
    : '';
  db.tracks = db.tracks.filter((t) => {
    if (t.id === id) return false;
    if (targetBaseKey && detectStemAndBaseTitle(t.title, t.category).baseKey === targetBaseKey) {
      return false;
    }
    return true;
  });
  const deletedSet = new Set<string>(Array.isArray(db.deletedTrackIds) ? db.deletedTrackIds : []);
  deletedSet.add(id);
  if (target?.title) {
    const normTitle = normalizeTrackTitle(target.title);
    if (normTitle) deletedSet.add(`title:${normTitle}`);
    if (targetBaseKey) deletedSet.add(`base:${targetBaseKey}`);
  }
  db.deletedTrackIds = Array.from(deletedSet);
  saveDatabase(db);
  return db.tracks.length !== initialLength || true;
}

export function likeTrack(id: string, delta = 1): Track | null {
  const db = loadDatabase();
  const track = db.tracks.find((t) => t.id === id);
  if (!track) return null;
  track.likes = Math.max(0, (track.likes || 0) + delta);
  saveDatabase(db);
  return track;
}

export function recordTrackPlay(id: string): Track | null {
  const db = loadDatabase();
  const track = db.tracks.find((t) => t.id === id);
  if (!track) return null;
  track.plays = (track.plays || 0) + 1;
  saveDatabase(db);
  return track;
}
export function getPaymentConfig(): PaymentConfig {
  const db = loadDatabase();
  return db.paymentConfig;
}

export function updatePaymentConfig(newConfig: PaymentConfig): PaymentConfig {
  const db = loadDatabase();
  db.paymentConfig = newConfig;
  saveDatabase(db);
  return db.paymentConfig;
}

// Order operations
export function getOrders(): Order[] {
  const db = loadDatabase();
  return db.orders;
}

export function createOrder(order: Order): Order {
  const db = loadDatabase();
  db.orders = [order, ...db.orders];
  saveDatabase(db);
  return order;
}

export function updateOrderStatus(
  orderId: string,
  status: 'pending' | 'confirmed' | 'rejected',
  notes?: string
): Order | null {
  const db = loadDatabase();
  const index = db.orders.findIndex((o) => o.id === orderId);
  if (index === -1) return null;

  db.orders[index] = {
    ...db.orders[index],
    status,
    confirmedAt: status === 'confirmed' ? new Date().toISOString() : db.orders[index].confirmedAt,
    clientNotes: notes !== undefined ? notes : db.orders[index].clientNotes,
  };

  saveDatabase(db);
  return db.orders[index];
}
