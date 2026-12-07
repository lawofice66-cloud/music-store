import fs from 'fs';
import path from 'path';
import { Track, PaymentConfig, Order } from '../src/types';
import { INITIAL_TRACKS, INITIAL_PAYMENT_CONFIG, INITIAL_ORDERS } from '../src/data/initialData';
import { CREEM_CONFIG, getTrackCreemLink, getR2CoverForTrack } from '../src/config/creem';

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

        // Remove the 4 duplicate tracks if still present
        const beforeFilterCount = data.tracks.length;
        data.tracks = data.tracks.filter((t: Track) => !REMOVED_DUPLICATE_IDS.has(t.id));
        if (data.tracks.length !== beforeFilterCount) {
          changed = true;
        }

        const catalogMap = new Map(INITIAL_TRACKS.map((t) => [t.id, t]));

        // On schema upgrade to v8, sync canonical status, category, tags, titles, and newly added tracks
        if (currentVersion < 8) {
          const existingIds = new Set(data.tracks.map((t: Track) => t.id));
          for (const catalogTrack of INITIAL_TRACKS) {
            if (!existingIds.has(catalogTrack.id) && !deletedIds.has(catalogTrack.id)) {
              data.tracks.push(catalogTrack);
              changed = true;
            }
          }
          for (const t of data.tracks) {
            const cat = catalogMap.get(t.id);
            if (cat) {
              if (!(t as any).adminModified && t.title !== cat.title) {
                t.title = cat.title;
                changed = true;
              }
              if (!(t as any).adminModified) {
                if (t.status !== cat.status) {
                  t.status = cat.status;
                  changed = true;
                }
                if (t.category !== cat.category) {
                  t.category = cat.category;
                  changed = true;
                }
                if (Array.isArray(cat.tags) && cat.tags.length > 0) {
                  t.tags = cat.tags;
                  changed = true;
                }
              }
              if (t.id === 'track_a7836fe7' && !(t as any).adminModified) {
                t.coverImage = cat.coverImage;
                changed = true;
              }
            }
          }
        }

        // Ensure every track has likes, plays, Creem prices, and official R2 cover defined
        for (const t of data.tracks) {
          if (t.likes === undefined || t.plays === undefined) {
            const cat = catalogMap.get(t.id);
            if (t.likes === undefined) t.likes = cat?.likes || 42;
            if (t.plays === undefined) t.plays = cat?.plays || 750;
            changed = true;
          }
          const isUnrel = t.status === 'unreleased';
          const expectedPrice = isUnrel ? CREEM_CONFIG.products.unreleasedWav.price : CREEM_CONFIG.products.releasedMp3.price;
          if (!(t as any).adminModified) {
            if (t.price !== expectedPrice || t.mp3Price !== CREEM_CONFIG.products.releasedMp3.price || t.wavPrice !== CREEM_CONFIG.products.unreleasedWav.price) {
              t.price = expectedPrice;
              t.mp3Price = CREEM_CONFIG.products.releasedMp3.price;
              t.wavPrice = CREEM_CONFIG.products.unreleasedWav.price;
              changed = true;
            }
          }
          const officialCover = getR2CoverForTrack(t.title, t.coverImage);
          if (t.coverImage !== officialCover) {
            t.coverImage = officialCover;
            changed = true;
          }
          const resolvedLink = getTrackCreemLink(t);
          const nextUrl = resolvedLink ? resolvedLink.url : undefined;
          const nextLabel = resolvedLink ? resolvedLink.label : undefined;
          if (t.creemUrl !== nextUrl || t.creemLabel !== nextLabel) {
            t.creemUrl = nextUrl;
            t.creemLabel = nextLabel;
            changed = true;
          }
        }

        // Ensure Creem config, contact details & social links exist (and pack price is synced to $20.00)
        if (
          !data.paymentConfig?.creem ||
          data.paymentConfig.creem.unreleasedPack10Price !== CREEM_CONFIG.products.unreleasedPack10.price ||
          (data.paymentConfig as any)?.otherMethods ||
          (data.paymentConfig as any)?.crypto
        ) {
          data.paymentConfig = {
            creem: INITIAL_PAYMENT_CONFIG.creem,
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

        if (changed || currentVersion < 8) {
          data.version = 8;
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
    version: 8,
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
    return {
      ...t,
      coverImage: cover,
      creemUrl: creemLink ? creemLink.url : undefined,
      creemLabel: creemLink ? creemLink.label : undefined,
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
    creemUrl: creemLink ? creemLink.url : undefined,
    creemLabel: creemLink ? creemLink.label : undefined,
  };
}

export function createTrack(trackData: Omit<Track, 'id'> & { id?: string }): Track {
  const db = loadDatabase();
  const id = trackData.id || `track-${Date.now()}`;
  const defaultMp3 = CREEM_CONFIG.products.releasedMp3.price;
  const defaultWav = CREEM_CONFIG.products.unreleasedWav.price;
  const numPrice = trackData.price !== undefined ? Number(trackData.price) : defaultMp3;
  const autoStatus: 'released' | 'unreleased' =
    trackData.status === 'unreleased' || numPrice >= defaultWav ? 'unreleased' : 'released';
  const validCategories = new Set(['francais', 'anglais', 'instrumentale', 'accapella']);
  const autoCategory =
    trackData.category && validCategories.has(trackData.category) ? trackData.category : 'anglais';

  const newTrack: Track = {
    ...trackData,
    id,
    status: autoStatus,
    category: autoCategory,
    price: autoStatus === 'unreleased' ? defaultWav : defaultMp3,
    mp3Price: defaultMp3,
    wavPrice: defaultWav,
    tags: Array.isArray(trackData.tags) ? trackData.tags : ['Beat', 'Trap'],
    currency: trackData.currency || '$',
  };

  db.tracks = [newTrack, ...db.tracks];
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
  const newPrice = updates.price !== undefined ? Number(updates.price) : prev.price;
  const newStatus: 'released' | 'unreleased' =
    updates.status ? updates.status : (newPrice >= defaultWav ? 'unreleased' : 'released');
  const validCategories = new Set(['francais', 'anglais', 'instrumentale', 'accapella']);
  const newCategory =
    updates.category && validCategories.has(updates.category)
      ? updates.category
      : prev.category && validCategories.has(prev.category)
      ? prev.category
      : 'anglais';

  db.tracks[index] = {
    ...prev,
    ...updates,
    id, // protect id
    status: newStatus,
    category: newCategory,
    price: newPrice,
    mp3Price: updates.mp3Price !== undefined ? Number(updates.mp3Price) : defaultMp3,
    wavPrice: updates.wavPrice !== undefined ? Number(updates.wavPrice) : defaultWav,
    adminModified: true,
  } as Track;
  saveDatabase(db);
  return db.tracks[index];
}

export function deleteTrack(id: string): boolean {
  const db = loadDatabase();
  const initialLength = db.tracks.length;
  db.tracks = db.tracks.filter((t) => t.id !== id);
  if (db.tracks.length !== initialLength) {
    const deletedSet = new Set<string>(Array.isArray(db.deletedTrackIds) ? db.deletedTrackIds : []);
    deletedSet.add(id);
    db.deletedTrackIds = Array.from(deletedSet);
    saveDatabase(db);
    return true;
  }
  return false;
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
