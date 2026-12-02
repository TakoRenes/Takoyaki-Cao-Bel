import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { initializeApp as initializeFirebaseApp } from 'firebase/app';
import {
  getFirestore as getFirebaseFirestore,
  collection as fbCollection,
  getDocs as fbGetDocs,
  doc as fbDoc,
  setDoc as fbSetDoc,
  deleteDoc as fbDeleteDoc,
} from 'firebase/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Helper lưu ảnh upload
const saveUploadedFile = (buffer: Buffer, originalName: string) => {
  const dir = path.join(__dirname, 'public', 'uploads', 'characters');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const safeExt = path.extname(originalName || '').replace(/[^a-zA-Z0-9.]/g, '') || '.jpg';
  const safeBase = path
    .basename(originalName || 'image', path.extname(originalName || ''))
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40) || 'image';
  const filename = `${Date.now()}-${safeBase}${safeExt}`;
  const filePath = path.join(dir, filename);
  fs.writeFileSync(filePath, buffer);
  return `/uploads/characters/${filename}`;
};

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'characters.json');
const SPICY_WHITELIST_FILE = path.join(DATA_DIR, 'spicy_whitelist.json');
const FEEDBACKS_FILE = path.join(DATA_DIR, 'feedbacks.json');
const BOARD_NOTES_FILE = path.join(DATA_DIR, 'board_notes.json');
const SPECIAL_TRAYS_FILE = path.join(DATA_DIR, 'special_trays.json');
const SITE_ASSETS_FILE = path.join(DATA_DIR, 'site_assets.json');
const NOTIFICATION_SETTINGS_FILE = path.join(DATA_DIR, 'notification_settings.json');
const PUBLIC_AISTUDIO_DIR = path.join(__dirname, 'public', 'assets', 'aistudio');
const CREATOR_EMAIL = 'hoangyendo1212@gmail.com';

// Initialize Firebase
const firebaseConfigRaw = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'firebase-applet-config.json'), 'utf-8')
);
const serverFirebaseApp = initializeFirebaseApp(firebaseConfigRaw, 'server-sync');
const serverFirestore = getFirebaseFirestore(
  serverFirebaseApp,
  firebaseConfigRaw.firestoreDatabaseId
);

interface StoredCharacter {
  id: string;
  name: string;
  artwork: string;
  avatar: string;
  coverImage: string;
  shortDescription: string;
  plot: string;
  personality: string;
  scenario: string;
  openingScene?: string;
  setting: string;
  relationship: string;
  genre: string;
  tags: string[];
  contentWarning: string;
  creator: string;
  playUrl: string;
  is_spicy: boolean;
  allowsMale?: boolean;
  allowsFemale?: boolean;
  playCount: number;
  viewCount: number;
  favoriteCount: number;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'published';
  imagePosition?: string;
}

interface StoredFeedback {
  id: string;
  authorName: string;
  authorAvatar?: string;
  isAnonymous: boolean;
  rating: number;
  comment: string;
  photos: string[];
  helpfulCount: number;
  createdAt: string;
}

interface StoredBoardNote {
  id: string;
  recipient?: string;
  content: string;
  paperStyle: string;
  pinStyle: string;
  fontStyle?: string;
  rotation: number;
  heartCount: number;
  createdAt: string;
}

interface StoredSpecialTray {
  id: string;
  name: string;
  description?: string;
  colorTheme: string;
  characterIds: string[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

interface StoredVerification {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  userPhoto?: string;
  documentImage: string;
  documentName?: string;
  note?: string;
  status: 'pending' | 'verified' | 'rejected';
  rejectionReason?: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface WhitelistItem {
  email: string;
  addedAt: string;
  note?: string;
}

interface DatabaseSchema {
  characters: StoredCharacter[];
  feedbacks?: StoredFeedback[];
  userBoxes?: Record<string, string[]>;
  userPlays?: Record<string, string[]>;
  verifications?: StoredVerification[];
  spicyWhitelist?: WhitelistItem[];
}

const FAKE_FEEDBACK_IDS = new Set([
  'fb_1793205805208_1',
  'fb_1793205805209_2',
  'fb_1793205805209_3',
  'fb_real_thanh_hoai_20261028',
]);

function isLegacyFakeMetric(playCount: number, favoriteCount: number): boolean {
  return (
    (playCount === 128 && favoriteCount === 95) ||
    (playCount === 86 && favoriteCount === 54) ||
    (playCount === 65 && favoriteCount === 42)
  );
}

function loadWhitelistFromFile(): WhitelistItem[] {
  try {
    if (fs.existsSync(SPICY_WHITELIST_FILE)) {
      const raw = fs.readFileSync(SPICY_WHITELIST_FILE, 'utf-8');
      const list = JSON.parse(raw);
      if (Array.isArray(list)) return list;
    }
  } catch (err) {
    console.error('Failed to read spicy_whitelist.json:', err);
  }
  return [];
}

function saveWhitelistToFile(list: WhitelistItem[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const serialized = JSON.stringify(list, null, 2);
    fs.writeFileSync(SPICY_WHITELIST_FILE, serialized, 'utf-8');

    const publicDataDir = path.join(__dirname, 'public', 'data');
    if (!fs.existsSync(publicDataDir)) {
      fs.mkdirSync(publicDataDir, { recursive: true });
    }
    fs.writeFileSync(path.join(publicDataDir, 'spicy_whitelist.json'), serialized, 'utf-8');
  } catch (err) {
    console.error('Failed to write spicy_whitelist.json:', err);
  }
}

function loadFeedbacksFromFile(): StoredFeedback[] {
  try {
    if (fs.existsSync(FEEDBACKS_FILE)) {
      const raw = fs.readFileSync(FEEDBACKS_FILE, 'utf-8');
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        return list.filter((f) => f && !FAKE_FEEDBACK_IDS.has(f.id));
      }
    }
  } catch (err) {
    console.error('Failed to read feedbacks.json:', err);
  }
  return [];
}

function saveFeedbacksToFile(list: StoredFeedback[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const clean = list.filter((f) => f && !FAKE_FEEDBACK_IDS.has(f.id));
    fs.writeFileSync(FEEDBACKS_FILE, JSON.stringify(clean, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write feedbacks.json:', err);
  }
}

function loadBoardNotesFromFile(): StoredBoardNote[] {
  try {
    if (fs.existsSync(BOARD_NOTES_FILE)) {
      const raw = fs.readFileSync(BOARD_NOTES_FILE, 'utf-8');
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        return list.filter((n) => n && typeof n.id === 'string' && typeof n.content === 'string');
      }
    }
  } catch (err) {
    console.error('Failed to read board_notes.json:', err);
  }
  return [];
}

function saveBoardNotesToFile(list: StoredBoardNote[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const serialized = JSON.stringify(list, null, 2);
    fs.writeFileSync(BOARD_NOTES_FILE, serialized, 'utf-8');

    const publicDataDir = path.join(__dirname, 'public', 'data');
    if (!fs.existsSync(publicDataDir)) {
      fs.mkdirSync(publicDataDir, { recursive: true });
    }
    fs.writeFileSync(path.join(publicDataDir, 'board_notes.json'), serialized, 'utf-8');
  } catch (err) {
    console.error('Failed to write board_notes.json:', err);
  }
}

function loadSpecialTraysFromFile(): StoredSpecialTray[] {
  try {
    if (fs.existsSync(SPECIAL_TRAYS_FILE)) {
      const raw = fs.readFileSync(SPECIAL_TRAYS_FILE, 'utf-8');
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        return list
          .filter((t) => t && typeof t.id === 'string' && typeof t.name === 'string')
          .sort((a, b) => {
            if ((a.order ?? 0) !== (b.order ?? 0)) return (a.order ?? 0) - (b.order ?? 0);
            return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
          });
      }
    }
  } catch (err) {
    console.error('Failed to read special_trays.json:', err);
  }
  return [];
}

function saveSpecialTraysToFile(list: StoredSpecialTray[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const sorted = [...list].sort((a, b) => {
      if ((a.order ?? 0) !== (b.order ?? 0)) return (a.order ?? 0) - (b.order ?? 0);
      return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    });
    const serialized = JSON.stringify(sorted, null, 2);
    fs.writeFileSync(SPECIAL_TRAYS_FILE, serialized, 'utf-8');

    const publicDataDir = path.join(__dirname, 'public', 'data');
    if (!fs.existsSync(publicDataDir)) {
      fs.mkdirSync(publicDataDir, { recursive: true });
    }
    fs.writeFileSync(path.join(publicDataDir, 'special_trays.json'), serialized, 'utf-8');
  } catch (err) {
    console.error('Failed to write special_trays.json:', err);
  }
}

function ensureDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  let fileWhitelist = loadWhitelistFromFile();
  if (!fileWhitelist.some((w) => w.email.toLowerCase() === CREATOR_EMAIL.toLowerCase())) {
    fileWhitelist.unshift({
      email: CREATOR_EMAIL,
      addedAt: new Date().toISOString(),
      note: 'Chủ tiệm Cáo Bel (Creator / Admin)',
    });
    saveWhitelistToFile(fileWhitelist);
  }

  const fileFeedbacks = loadFeedbacksFromFile();

  if (!fs.existsSync(DB_FILE)) {
    const initialData: DatabaseSchema = {
      characters: [],
      feedbacks: fileFeedbacks,
      userBoxes: {},
      userPlays: {},
      verifications: [],
      spicyWhitelist: fileWhitelist,
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
    return initialData;
  }

  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    const characters = Array.isArray(parsed.characters)
      ? parsed.characters.map((c) => ({
          ...c,
          artwork: c.artwork || '',
          avatar: c.avatar || c.artwork || '',
          coverImage: c.coverImage || c.artwork || '',
          is_spicy: Boolean(c.is_spicy),
          allowsMale: Boolean(c.allowsMale),
          allowsFemale: Boolean(c.allowsFemale),
          imagePosition: c.imagePosition || 'center',
        }))
      : [];

    const fbMap = new Map<string, StoredFeedback>();
    for (const f of fileFeedbacks) {
      if (f && f.id && !FAKE_FEEDBACK_IDS.has(f.id)) fbMap.set(f.id, f);
    }
    if (Array.isArray(parsed.feedbacks)) {
      for (const f of parsed.feedbacks) {
        if (f && f.id && !FAKE_FEEDBACK_IDS.has(f.id)) {
          const existing = fbMap.get(f.id);
          fbMap.set(f.id, {
            ...f,
            helpfulCount: Math.max(existing?.helpfulCount || 0, f.helpfulCount || 0),
          });
        }
      }
    }
    const feedbacks = Array.from(fbMap.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    const userBoxes =
      parsed.userBoxes && typeof parsed.userBoxes === 'object' ? parsed.userBoxes : {};
    const userPlays =
      parsed.userPlays && typeof parsed.userPlays === 'object' ? parsed.userPlays : {};
    const verifications = Array.isArray(parsed.verifications) ? parsed.verifications : [];

    const map = new Map<string, WhitelistItem>();
    for (const item of fileWhitelist) {
      if (item && item.email) map.set(item.email.toLowerCase().trim(), item);
    }
    if (Array.isArray(parsed.spicyWhitelist)) {
      for (const item of parsed.spicyWhitelist) {
        if (item && item.email) {
          const key = item.email.toLowerCase().trim();
          if (!map.has(key)) map.set(key, item);
        }
      }
    }
    const spicyWhitelist = Array.from(map.values());

    return {
      characters,
      feedbacks,
      userBoxes,
      userPlays,
      verifications,
      spicyWhitelist,
    };
  } catch {
    return {
      characters: [],
      feedbacks: fileFeedbacks,
      userBoxes: {},
      userPlays: {},
      verifications: [],
      spicyWhitelist: fileWhitelist,
    };
  }
}

function saveDatabase(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (Array.isArray(data.spicyWhitelist)) {
    saveWhitelistToFile(data.spicyWhitelist);
  }
  const cleanFeedbacks = (data.feedbacks || []).filter(
    (f) => f && !FAKE_FEEDBACK_IDS.has(f.id)
  );
  saveFeedbacksToFile(cleanFeedbacks);
  const compactData: DatabaseSchema = {
    ...data,
    feedbacks: cleanFeedbacks,
    characters: (data.characters || []).map((c) => {
      const artwork = c.artwork || '';
      return {
        ...c,
        artwork,
        avatar: c.avatar && c.avatar !== artwork ? c.avatar : '',
        coverImage: c.coverImage && c.coverImage !== artwork ? c.coverImage : '',
        imagePosition: c.imagePosition,
      };
    }),
  };
  fs.writeFileSync(DB_FILE, JSON.stringify(compactData, null, 2), 'utf-8');
}

async function hydrateFromFirestoreOnStartup(): Promise<void> {
  try {
    const db = ensureDatabase();
    let changed = false;
    try {
      const fbSnap = await fbGetDocs(fbCollection(serverFirestore, 'feedbacks'));
      const byId = new Map<string, StoredFeedback>();
      for (const f of db.feedbacks || []) byId.set(f.id, f);
      fbSnap.forEach((d) => {
        if (FAKE_FEEDBACK_IDS.has(d.id)) return;
        const data = d.data();
        if (data && typeof data.authorName === 'string') {
          const existing = byId.get(d.id);
          byId.set(d.id, {
            id: d.id,
            authorName: data.authorName,
            authorAvatar: data.authorAvatar || '',
            isAnonymous: Boolean(data.isAnonymous),
            rating: Number(data.rating) || 5,
            comment: data.comment || '',
            photos: Array.isArray(data.photos) ? data.photos : [],
            helpfulCount: Math.max(existing?.helpfulCount || 0, Number(data.helpfulCount) || 0),
            createdAt: data.createdAt || new Date().toISOString(),
          });
          changed = true;
        }
      });
      db.feedbacks = Array.from(byId.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch {}
    try {
      const wlSnap = await fbGetDocs(fbCollection(serverFirestore, 'spicyWhitelist'));
      const wlMap = new Map<string, WhitelistItem>();
      for (const w of db.spicyWhitelist || []) wlMap.set(w.email.toLowerCase().trim(), w);
      wlSnap.forEach((d) => {
        const data = d.data();
        if (data && typeof data.email === 'string') {
          const key = data.email.toLowerCase().trim();
          if (!wlMap.has(key)) {
            wlMap.set(key, {
              email: key,
              addedAt: data.addedAt || new Date().toISOString(),
              note: data.note || undefined,
            });
            changed = true;
          }
        }
      });
      db.spicyWhitelist = Array.from(wlMap.values());
    } catch {}
    if (changed) saveDatabase(db);

    // Also hydrate & bidirectionally sync boardNotes between Firestore and local file
    try {
      const localNotes = loadBoardNotesFromFile();
      const noteMap = new Map<string, StoredBoardNote>();
      for (const n of localNotes) {
        if (n && n.id) noteMap.set(n.id, n);
      }
      const cloudIds = new Set<string>();
      const bnSnap = await fbGetDocs(fbCollection(serverFirestore, 'boardNotes'));
      let notesChanged = false;
      bnSnap.forEach((d) => {
        const data = d.data();
        if (data && typeof data.content === 'string' && data.content.trim()) {
          cloudIds.add(d.id);
          const existing = noteMap.get(d.id);
          noteMap.set(d.id, {
            id: d.id,
            recipient: typeof data.recipient === 'string' ? data.recipient : existing?.recipient || '',
            content: data.content,
            paperStyle: typeof data.paperStyle === 'string' ? data.paperStyle : existing?.paperStyle || 'kraft',
            pinStyle: typeof data.pinStyle === 'string' ? data.pinStyle : existing?.pinStyle || 'fox-stamp',
            fontStyle: typeof data.fontStyle === 'string' ? data.fontStyle : existing?.fontStyle || 'sans',
            rotation: Number(data.rotation) || existing?.rotation || 0,
            heartCount: Math.max(existing?.heartCount || 0, Number(data.heartCount) || 0),
            createdAt: data.createdAt || existing?.createdAt || new Date().toISOString(),
          });
          notesChanged = true;
        }
      });

      const mergedNotes = Array.from(noteMap.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      if (notesChanged || mergedNotes.length > 0) {
        saveBoardNotesToFile(mergedNotes);
      }
      // Push any local-only notes to Firestore so all servers see them
      for (const note of mergedNotes) {
        if (!cloudIds.has(note.id)) {
          void fbSetDoc(fbDoc(serverFirestore, 'boardNotes', note.id), note).catch(() => {});
        }
      }
    } catch {}

    // Hydrate & bidirectionally sync specialTrays between Firestore and local file
    try {
      const localTrays = loadSpecialTraysFromFile();
      const trayMap = new Map<string, StoredSpecialTray>();
      for (const t of localTrays) {
        if (t && t.id) trayMap.set(t.id, t);
      }
      const cloudTrayIds = new Set<string>();
      const stSnap = await fbGetDocs(fbCollection(serverFirestore, 'specialTrays'));
      let traysChanged = false;
      stSnap.forEach((d) => {
        const data = d.data();
        if (data && typeof data.name === 'string' && data.name.trim()) {
          cloudTrayIds.add(d.id);
          const existing = trayMap.get(d.id);
          const cloudUpdated = new Date(data.updatedAt || data.createdAt || 0).getTime();
          const localUpdated = existing
            ? new Date(existing.updatedAt || existing.createdAt || 0).getTime()
            : -1;
          if (!existing || cloudUpdated >= localUpdated) {
            trayMap.set(d.id, {
              id: d.id,
              name: data.name.trim().slice(0, 160),
              description:
                typeof data.description === 'string'
                  ? data.description.trim().slice(0, 500)
                  : existing?.description || '',
              colorTheme:
                typeof data.colorTheme === 'string'
                  ? data.colorTheme
                  : existing?.colorTheme || 'hinoki',
              characterIds: Array.isArray(data.characterIds)
                ? data.characterIds.filter((x: unknown): x is string => typeof x === 'string')
                : existing?.characterIds || [],
              order: typeof data.order === 'number' ? data.order : existing?.order ?? 0,
              createdAt:
                data.createdAt || existing?.createdAt || new Date().toISOString(),
              updatedAt:
                data.updatedAt || existing?.updatedAt || new Date().toISOString(),
            });
            traysChanged = true;
          }
        }
      });

      const mergedTrays = Array.from(trayMap.values());
      if (traysChanged || mergedTrays.length > 0) {
        saveSpecialTraysToFile(mergedTrays);
      }
      for (const tray of mergedTrays) {
        if (!cloudTrayIds.has(tray.id)) {
          void fbSetDoc(fbDoc(serverFirestore, 'specialTrays', tray.id), tray).catch(() => {});
        }
      }
    } catch {}
  } catch {}
}

async function startServer() {
  let port = 3000;
  if (process.env.PORT) {
    const envPort = parseInt(process.env.PORT, 10);
    if (!isNaN(envPort)) port = envPort;
  }
  const portArgIdx = process.argv.indexOf('--port');
  if (portArgIdx !== -1 && process.argv[portArgIdx + 1]) {
    const argPort = parseInt(process.argv[portArgIdx + 1], 10);
    if (!isNaN(argPort)) port = argPort;
  }
  const PORT = port;
  const app = express();

  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  ensureDatabase();
  void hydrateFromFirestoreOnStartup();

  app.post('/api/characters/upload', (req, res) => {
    try {
      const { dataUrl, filename } = req.body || {};
      if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
        res.status(400).json({ error: 'Valid image dataUrl is required.' });
        return;
      }
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx === -1) {
        res.status(400).json({ error: 'Malformed dataUrl.' });
        return;
      }
      const base64Data = dataUrl.slice(commaIdx + 1);
      const buffer = Buffer.from(base64Data, 'base64');
      const imageUrl = saveUploadedFile(buffer, typeof filename === 'string' ? filename : 'image.jpg');
      res.json({ imageUrl });
    } catch (err) {
      console.error('Character image upload error:', err);
      res.status(500).json({ error: 'Failed to save uploaded image.' });
    }
  });

  app.get('/api/characters', (_req, res) => {
    const db = ensureDatabase();
    res.json({ characters: db.characters });
  });

  app.post('/api/characters/sync', (req, res) => {
    const db = ensureDatabase();
    const incoming = Array.isArray(req.body?.characters) ? req.body.characters : [];
    if (incoming.length === 0) {
      res.json({ characters: db.characters });
      return;
    }

    let changed = false;
    const now = new Date().toISOString();

    for (const rawChar of incoming) {
      if (!rawChar || typeof rawChar.name !== 'string' || !rawChar.name.trim()) continue;
      const incomingId =
        typeof rawChar.id === 'string' && rawChar.id.trim()
          ? rawChar.id.trim()
          : `tako_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
      const trimmedName = rawChar.name.trim().slice(0, 100);

      const existingIdx = db.characters.findIndex(
        (c) => c.id === incomingId || c.name.trim().toLowerCase() === trimmedName.toLowerCase()
      );

      const artwork = typeof rawChar.artwork === 'string' ? rawChar.artwork : '';
      const normalized: StoredCharacter = {
        id: incomingId,
        name: trimmedName,
        artwork,
        avatar: typeof rawChar.avatar === 'string' && rawChar.avatar ? rawChar.avatar : artwork,
        coverImage: typeof rawChar.coverImage === 'string' && rawChar.coverImage ? rawChar.coverImage : artwork,
        shortDescription: typeof rawChar.shortDescription === 'string' ? rawChar.shortDescription.trim().slice(0, 300) : '',
        plot: typeof rawChar.plot === 'string' ? rawChar.plot.trim().slice(0, 5000) : '',
        personality: typeof rawChar.personality === 'string' ? rawChar.personality.trim().slice(0, 4000) : '',
        scenario: typeof rawChar.scenario === 'string' ? rawChar.scenario.trim().slice(0, 4000) : '',
        openingScene: typeof rawChar.openingScene === 'string' ? rawChar.openingScene.trim().slice(0, 5000) : '',
        setting: typeof rawChar.setting === 'string' ? rawChar.setting.trim().slice(0, 1000) : '',
        relationship: typeof rawChar.relationship === 'string' ? rawChar.relationship.trim().slice(0, 500) : '',
        genre: typeof rawChar.genre === 'string' && rawChar.genre ? rawChar.genre : 'Slice of Life',
        tags: Array.isArray(rawChar.tags) ? rawChar.tags.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 12) : [],
        contentWarning: typeof rawChar.contentWarning === 'string' ? rawChar.contentWarning.trim().slice(0, 500) : '',
        creator: typeof rawChar.creator === 'string' && rawChar.creator.trim() && rawChar.creator.trim() !== 'Stall Master' ? rawChar.creator.trim().slice(0, 80) : 'Cáo Bel',
        playUrl: typeof rawChar.playUrl === 'string' ? rawChar.playUrl.trim().slice(0, 1000) : '',
        is_spicy: Boolean(rawChar.is_spicy),
        allowsMale: Boolean(rawChar.allowsMale),
        allowsFemale: Boolean(rawChar.allowsFemale),
        playCount: isLegacyFakeMetric(Number(rawChar.playCount) || 0, Number(rawChar.favoriteCount) || 0) ? 0 : Math.max(0, Number(rawChar.playCount) || 0),
        viewCount: isLegacyFakeMetric(Number(rawChar.playCount) || 0, Number(rawChar.favoriteCount) || 0) ? 0 : Math.max(0, Number(rawChar.viewCount) || 0),
        favoriteCount: isLegacyFakeMetric(Number(rawChar.playCount) || 0, Number(rawChar.favoriteCount) || 0) ? 0 : Math.max(0, Number(rawChar.favoriteCount) || 0),
        createdAt: typeof rawChar.createdAt === 'string' && rawChar.createdAt ? rawChar.createdAt : now,
        updatedAt: typeof rawChar.updatedAt === 'string' && rawChar.updatedAt ? rawChar.updatedAt : now,
        status: rawChar.status === 'draft' ? 'draft' : 'published',
        imagePosition:
          typeof rawChar.imagePosition === 'string' && rawChar.imagePosition
            ? rawChar.imagePosition
            : undefined,
      };

      if (existingIdx === -1) {
        db.characters.push({
          ...normalized,
          imagePosition: normalized.imagePosition || 'center',
        });
        changed = true;
      } else {
        const existing = db.characters[existingIdx];
        const existingTime = existing.updatedAt ? new Date(existing.updatedAt).getTime() : 0;
        const incomingTime = normalized.updatedAt ? new Date(normalized.updatedAt).getTime() : 0;
        const isExistingNewer = existingTime > incomingTime;

        const merged: StoredCharacter = isExistingNewer
          ? {
              ...normalized,
              ...existing,
              artwork: existing.artwork || normalized.artwork,
              avatar: existing.avatar || existing.artwork || normalized.avatar || normalized.artwork,
              coverImage: existing.coverImage || existing.artwork || normalized.coverImage || normalized.artwork,
              imagePosition: existing.imagePosition || normalized.imagePosition || 'center',
              playCount: Math.max(existing.playCount || 0, normalized.playCount || 0),
              viewCount: Math.max(existing.viewCount || 0, normalized.viewCount || 0),
              favoriteCount: Math.max(existing.favoriteCount || 0, normalized.favoriteCount || 0),
            }
          : {
              ...existing,
              ...normalized,
              artwork: normalized.artwork || existing.artwork,
              avatar: normalized.avatar || existing.avatar || normalized.artwork || existing.artwork,
              coverImage: normalized.coverImage || existing.coverImage || normalized.artwork || existing.artwork,
              imagePosition: normalized.imagePosition || existing.imagePosition || 'center',
              playCount: Math.max(existing.playCount || 0, normalized.playCount || 0),
              viewCount: Math.max(existing.viewCount || 0, normalized.viewCount || 0),
              favoriteCount: Math.max(existing.favoriteCount || 0, normalized.favoriteCount || 0),
            };
        db.characters[existingIdx] = merged;
        changed = true;
      }
    }

    if (changed) {
      db.characters.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      saveDatabase(db);
    }
    res.json({ characters: ensureDatabase().characters });
  });

  app.post('/api/characters', (req, res) => {
    const db = ensureDatabase();
    const body = req.body;

    if (!body || typeof body.name !== 'string' || !body.name.trim()) {
      res.status(400).json({ error: 'Character name is required.' });
      return;
    }

    const now = new Date().toISOString();
    const id = typeof body.id === 'string' && body.id.trim() ? body.id.trim().slice(0, 128) : `tako_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;

    const newChar: StoredCharacter = {
      id,
      name: body.name.trim().slice(0, 100),
      artwork: typeof body.artwork === 'string' ? body.artwork : '',
      avatar: typeof body.avatar === 'string' && body.avatar ? body.avatar : (typeof body.artwork === 'string' ? body.artwork : ''),
      coverImage: typeof body.coverImage === 'string' && body.coverImage ? body.coverImage : (typeof body.artwork === 'string' ? body.artwork : ''),
      shortDescription: typeof body.shortDescription === 'string' ? body.shortDescription.trim().slice(0, 300) : '',
      plot: typeof body.plot === 'string' ? body.plot.trim().slice(0, 5000) : '',
      personality: typeof body.personality === 'string' ? body.personality.trim().slice(0, 4000) : '',
      scenario: typeof body.scenario === 'string' ? body.scenario.trim().slice(0, 4000) : '',
      openingScene: typeof body.openingScene === 'string' ? body.openingScene.trim().slice(0, 5000) : '',
      setting: typeof body.setting === 'string' ? body.setting.trim().slice(0, 1000) : '',
      relationship: typeof body.relationship === 'string' ? body.relationship.trim().slice(0, 500) : '',
      genre: typeof body.genre === 'string' && body.genre ? body.genre : 'Slice of Life',
      tags: Array.isArray(body.tags) ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 12) : [],
      contentWarning: typeof body.contentWarning === 'string' ? body.contentWarning.trim().slice(0, 500) : '',
      creator: typeof body.creator === 'string' && body.creator.trim() && body.creator.trim() !== 'Stall Master' ? body.creator.trim().slice(0, 80) : 'Cáo Bel',
      playUrl: typeof body.playUrl === 'string' ? body.playUrl.trim().slice(0, 1000) : '',
      is_spicy: Boolean(body.is_spicy),
      allowsMale: Boolean(body.allowsMale),
      allowsFemale: Boolean(body.allowsFemale),
      playCount: Math.max(0, Number(body.playCount) || 0),
      viewCount: Math.max(0, Number(body.viewCount) || 0),
      favoriteCount: Math.max(0, Number(body.favoriteCount) || 0),
      createdAt: typeof body.createdAt === 'string' && body.createdAt ? body.createdAt : now,
      updatedAt: now,
      status: body.status === 'published' ? 'published' : 'draft',
      imagePosition: typeof body.imagePosition === 'string' ? body.imagePosition : 'center',
    };

    const existingIdx = db.characters.findIndex((c) => c.id === id);
    if (existingIdx !== -1) {
      db.characters[existingIdx] = newChar;
    } else {
      db.characters.unshift(newChar);
    }
    saveDatabase(db);
    res.status(201).json({ character: newChar });
  });

  // PUT UPDATE CÓ CƠ CHẾ ĐÀO THẢI ẢNH CŨ VÀ BUST CACHE
  app.put('/api/characters/:id', (req, res) => {
    const db = ensureDatabase();
    const { id } = req.params;
    const body = req.body || {};
    const now = new Date().toISOString();
    let idx = db.characters.findIndex((c) => c.id === id);

    if (idx === -1 && typeof body.name === 'string' && body.name.trim()) {
      const targetName = body.name.trim().toLowerCase();
      idx = db.characters.findIndex((c) => c.name.trim().toLowerCase() === targetName);
    }

    if (idx === -1) {
      res.status(404).json({ error: 'Không tìm thấy nhân vật để update.' });
      return;
    }

    const existing = db.characters[idx];

    // CƠ CHẾ 1: ĐÀO THẢI ẢNH CŨ
    const deleteOldFile = (oldUrl: string, newUrl: string) => {
      if (oldUrl && oldUrl.includes('/uploads/') && oldUrl.split('?')[0] !== newUrl.split('?')[0]) {
        try {
          const cleanOldUrl = oldUrl.split('?')[0]; 
          const oldPath = path.join(__dirname, 'public', cleanOldUrl);
          if (fs.existsSync(oldPath)) {
            fs.unlinkSync(oldPath);
            console.log('✅ Đã đào thải ảnh cũ:', oldPath);
          }
        } catch (err) {
          console.error('❌ Lỗi đào thải ảnh cũ:', err);
        }
      }
    };

    const incomingArtwork = typeof body.artwork === 'string' ? body.artwork : existing.artwork;
    const incomingAvatar = typeof body.avatar === 'string' ? body.avatar : existing.avatar;
    const incomingCover = typeof body.coverImage === 'string' ? body.coverImage : existing.coverImage;

    deleteOldFile(existing.artwork, incomingArtwork);
    deleteOldFile(existing.avatar, incomingAvatar);
    deleteOldFile(existing.coverImage, incomingCover);

    // CƠ CHẾ 2: BUST CACHE TRÌNH DUYỆT
    const bustCache = (url: string, oldUrl: string) => {
      if (!url || url.startsWith('data:image') || url === oldUrl) return url;
      return url.split('?')[0] + `?v=${Date.now()}`;
    };

    const updated: StoredCharacter = {
      ...existing,
      id,
      name: typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 100) : existing.name,
      artwork: bustCache(incomingArtwork, existing.artwork),
      avatar: bustCache(incomingAvatar, existing.avatar),
      coverImage: bustCache(incomingCover, existing.coverImage),
      shortDescription: typeof body.shortDescription === 'string' ? body.shortDescription.trim().slice(0, 300) : existing.shortDescription,
      plot: typeof body.plot === 'string' ? body.plot.trim().slice(0, 5000) : existing.plot,
      personality: typeof body.personality === 'string' ? body.personality.trim().slice(0, 4000) : existing.personality,
      scenario: typeof body.scenario === 'string' ? body.scenario.trim().slice(0, 4000) : existing.scenario,
      openingScene: typeof body.openingScene === 'string' ? body.openingScene.trim().slice(0, 5000) : existing.openingScene || '',
      setting: typeof body.setting === 'string' ? body.setting.trim().slice(0, 1000) : existing.setting,
      relationship: typeof body.relationship === 'string' ? body.relationship.trim().slice(0, 500) : existing.relationship,
      genre: typeof body.genre === 'string' ? body.genre : existing.genre,
      tags: Array.isArray(body.tags) ? body.tags.map((t: unknown) => String(t).trim()).filter(Boolean).slice(0, 12) : existing.tags,
      contentWarning: typeof body.contentWarning === 'string' ? body.contentWarning.trim().slice(0, 500) : existing.contentWarning,
      creator: typeof body.creator === 'string' && body.creator.trim() ? body.creator.trim().slice(0, 80) : existing.creator,
      playUrl: typeof body.playUrl === 'string' ? body.playUrl.trim().slice(0, 1000) : existing.playUrl,
      is_spicy: typeof body.is_spicy === 'boolean' ? body.is_spicy : Boolean(existing.is_spicy),
      allowsMale: typeof body.allowsMale === 'boolean' ? body.allowsMale : Boolean(existing.allowsMale),
      allowsFemale: typeof body.allowsFemale === 'boolean' ? body.allowsFemale : Boolean(existing.allowsFemale),
      status: body.status === 'published' || body.status === 'draft' ? body.status : existing.status,
      updatedAt: now,
      imagePosition: typeof body.imagePosition === 'string' ? body.imagePosition : existing.imagePosition,
    };

    db.characters[idx] = updated;
    saveDatabase(db);
    res.json({ character: updated });
  });

  app.delete('/api/characters/:id', (req, res) => {
    const db = ensureDatabase();
    const { id } = req.params;
    const initialLen = db.characters.length;
    db.characters = db.characters.filter((c) => c.id !== id);

    if (db.characters.length === initialLen) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }
    saveDatabase(db);
    res.json({ success: true });
  });

  app.post('/api/characters/:id/metrics', (req, res) => {
    const db = ensureDatabase();
    const { id } = req.params;
    const { action, userId } = req.body as { action?: 'play' | 'view' | 'favorite' | 'unfavorite'; userId?: string; };

    const character = db.characters.find((c) => c.id === id);
    if (!character) {
      res.status(404).json({ error: 'Character not found.' });
      return;
    }

    if (!db.userBoxes || typeof db.userBoxes !== 'object') db.userBoxes = {};
    if (!db.userPlays || typeof db.userPlays !== 'object') db.userPlays = {};

    const cleanUserId = typeof userId === 'string' ? userId.trim() : '';

    if (action === 'play') {
      if (cleanUserId) {
        const playList = Array.isArray(db.userPlays[cleanUserId]) ? db.userPlays[cleanUserId] : [];
        if (!playList.includes(id)) {
          db.userPlays[cleanUserId] = [...playList, id];
          character.playCount = (character.playCount || 0) + 1;
        }
      } else {
        character.playCount = (character.playCount || 0) + 1;
      }
    } else if (action === 'view') {
      character.viewCount = (character.viewCount || 0) + 1;
    } else if (action === 'favorite') {
      if (cleanUserId) {
        const userList = Array.isArray(db.userBoxes[cleanUserId]) ? db.userBoxes[cleanUserId] : [];
        if (!userList.includes(id)) {
          db.userBoxes[cleanUserId] = [...userList, id];
          character.favoriteCount = (character.favoriteCount || 0) + 1;
        }
      } else {
        character.favoriteCount = (character.favoriteCount || 0) + 1;
      }
    } else if (action === 'unfavorite') {
      if (cleanUserId) {
        const userList = Array.isArray(db.userBoxes[cleanUserId]) ? db.userBoxes[cleanUserId] : [];
        if (userList.includes(id)) {
          db.userBoxes[cleanUserId] = userList.filter((itemId) => itemId !== id);
          character.favoriteCount = Math.max(0, (character.favoriteCount || 0) - 1);
        }
      } else {
        character.favoriteCount = Math.max(0, (character.favoriteCount || 0) - 1);
      }
    }

    saveDatabase(db);
    res.json({ character, favorites: cleanUserId ? db.userBoxes[cleanUserId] : undefined });
  });

  app.get('/api/feedbacks', (_req, res) => {
    const db = ensureDatabase();
    res.json({ feedbacks: db.feedbacks || [] });
  });

  app.post('/api/feedbacks/sync', (req, res) => {
    const db = ensureDatabase();
    const incoming = Array.isArray(req.body?.feedbacks) ? req.body.feedbacks : [];
    if (!Array.isArray(db.feedbacks)) db.feedbacks = [];
    if (incoming.length === 0) {
      res.json({ feedbacks: db.feedbacks });
      return;
    }

    let changed = false;
    for (const rawFb of incoming) {
      if (!rawFb || typeof rawFb.id !== 'string' || !rawFb.id.trim()) continue;
      if (FAKE_FEEDBACK_IDS.has(rawFb.id.trim())) continue;
      const idx = db.feedbacks.findIndex((f) => f.id === rawFb.id);
      const normalized: StoredFeedback = {
        id: rawFb.id.trim(),
        authorName: typeof rawFb.authorName === 'string' && rawFb.authorName.trim() ? rawFb.authorName.trim() : 'Thực khách',
        authorAvatar: typeof rawFb.authorAvatar === 'string' ? rawFb.authorAvatar : '',
        isAnonymous: Boolean(rawFb.isAnonymous),
        rating: Math.min(5, Math.max(1, Number(rawFb.rating) || 5)),
        comment: typeof rawFb.comment === 'string' ? rawFb.comment : '',
        photos: Array.isArray(rawFb.photos) ? rawFb.photos : [],
        helpfulCount: Math.max(0, Number(rawFb.helpfulCount) || 0),
        createdAt: typeof rawFb.createdAt === 'string' && rawFb.createdAt ? rawFb.createdAt : new Date().toISOString(),
      };
      if (idx === -1) {
        db.feedbacks.push(normalized);
        changed = true;
      } else {
        const existing = db.feedbacks[idx];
        db.feedbacks[idx] = { ...existing, ...normalized, helpfulCount: Math.max(existing.helpfulCount || 0, normalized.helpfulCount || 0) };
        changed = true;
      }
    }

    if (changed) {
      db.feedbacks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      saveDatabase(db);
    }
    res.json({ feedbacks: db.feedbacks });
  });

  app.post('/api/feedbacks', (req, res) => {
    const db = ensureDatabase();
    const body = req.body;

    const ratingNum = Number(body?.rating);
    if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
      res.status(400).json({ error: 'Rating between 1 and 5 is required.' });
      return;
    }

    const isAnonymous = Boolean(body?.isAnonymous);
    const rawName = typeof body?.authorName === 'string' ? body.authorName.trim() : '';
    const authorName = isAnonymous ? 'Thực khách ẩn danh' : rawName.slice(0, 80) || 'Khách ghé quầy';
    const comment = typeof body?.comment === 'string' ? body.comment.trim().slice(0, 3000) : '';
    const photos = Array.isArray(body?.photos) ? body.photos.filter((p: unknown) => typeof p === 'string' && p.trim().length > 0).slice(0, 6) : [];

    const newFeedback: StoredFeedback = {
      id: typeof body?.id === 'string' && body.id ? body.id : `fb_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      authorName,
      authorAvatar: !isAnonymous && typeof body?.authorAvatar === 'string' ? body.authorAvatar : '',
      isAnonymous,
      rating: Math.round(ratingNum),
      comment,
      photos,
      helpfulCount: 0,
      createdAt: new Date().toISOString(),
    };

    if (!Array.isArray(db.feedbacks)) db.feedbacks = [];
    db.feedbacks.unshift(newFeedback);
    saveDatabase(db);

    void fbSetDoc(fbDoc(serverFirestore, 'feedbacks', newFeedback.id), newFeedback).catch(() => {});
    res.status(201).json({ feedback: newFeedback });
  });

  app.post('/api/feedbacks/:id/helpful', (req, res) => {
    const db = ensureDatabase();
    const { id } = req.params;
    const feedbacks = db.feedbacks || [];
    const item = feedbacks.find((f) => f.id === id);
    if (!item) {
      res.status(404).json({ error: 'Feedback not found.' });
      return;
    }
    item.helpfulCount = (item.helpfulCount || 0) + 1;
    saveDatabase(db);
    res.json({ feedback: item });
  });

  app.delete('/api/feedbacks/:id', (req, res) => {
    const db = ensureDatabase();
    const { id } = req.params;
    db.feedbacks = (db.feedbacks || []).filter((f) => f.id !== id);
    saveDatabase(db);
    res.json({ success: true });
  });

  app.get('/api/board-notes', (_req, res) => {
    const notes = loadBoardNotesFromFile();
    res.json({ notes });
  });

  app.post('/api/board-notes/sync', (req, res) => {
    const incoming = Array.isArray(req.body?.notes) ? req.body.notes : [];
    const current = loadBoardNotesFromFile();
    if (incoming.length === 0) {
      res.json({ notes: current });
      return;
    }

    const map = new Map<string, StoredBoardNote>();
    for (const item of current) {
      if (item && item.id) map.set(item.id, item);
    }
    let changed = false;
    for (const rawNote of incoming) {
      if (!rawNote || typeof rawNote.id !== 'string' || !rawNote.id.trim()) continue;
      if (typeof rawNote.content !== 'string' || !rawNote.content.trim()) continue;
      const id = rawNote.id.trim();
      const existing = map.get(id);
      const normalized: StoredBoardNote = {
        id,
        recipient:
          typeof rawNote.recipient === 'string'
            ? rawNote.recipient.trim().slice(0, 120)
            : existing?.recipient || '',
        content: rawNote.content.trim().slice(0, 2000),
        paperStyle: typeof rawNote.paperStyle === 'string' ? rawNote.paperStyle : 'kraft',
        pinStyle: typeof rawNote.pinStyle === 'string' ? rawNote.pinStyle : 'washi-gold',
        fontStyle:
          typeof rawNote.fontStyle === 'string'
            ? rawNote.fontStyle
            : existing?.fontStyle || 'sans',
        rotation: Number(rawNote.rotation) || 0,
        heartCount: Math.max(existing?.heartCount || 0, Number(rawNote.heartCount) || 0),
        createdAt:
          typeof rawNote.createdAt === 'string' && rawNote.createdAt
            ? rawNote.createdAt
            : existing?.createdAt || new Date().toISOString(),
      };
      map.set(id, normalized);
      changed = true;
    }

    const merged = Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (changed) {
      saveBoardNotesToFile(merged);
      for (const note of merged) {
        void fbSetDoc(fbDoc(serverFirestore, 'boardNotes', note.id), note).catch(() => {});
      }
    }
    res.json({ notes: merged });
  });

  app.post('/api/board-notes', (req, res) => {
    const body = req.body || {};
    const content = typeof body.content === 'string' ? body.content.trim().slice(0, 2000) : '';
    if (!content) {
      res.status(400).json({ error: 'Nội dung giấy nhớ không được để trống.' });
      return;
    }

    const newNote: StoredBoardNote = {
      id:
        typeof body.id === 'string' && body.id.trim()
          ? body.id.trim()
          : `note_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      recipient: typeof body.recipient === 'string' ? body.recipient.trim().slice(0, 120) : '',
      content,
      paperStyle: typeof body.paperStyle === 'string' ? body.paperStyle : 'kraft',
      pinStyle: typeof body.pinStyle === 'string' ? body.pinStyle : 'washi-gold',
      fontStyle: typeof body.fontStyle === 'string' ? body.fontStyle : 'sans',
      rotation:
        typeof body.rotation === 'number'
          ? body.rotation
          : Number(((Math.random() - 0.5) * 4).toFixed(2)),
      heartCount: 0,
      createdAt:
        typeof body.createdAt === 'string' && body.createdAt
          ? body.createdAt
          : new Date().toISOString(),
    };

    const list = loadBoardNotesFromFile();
    const filtered = list.filter((n) => n.id !== newNote.id);
    filtered.unshift(newNote);
    saveBoardNotesToFile(filtered);

    void fbSetDoc(fbDoc(serverFirestore, 'boardNotes', newNote.id), newNote).catch(() => {});
    res.status(201).json({ note: newNote });
  });

  app.post('/api/board-notes/:id/heart', (req, res) => {
    const { id } = req.params;
    const list = loadBoardNotesFromFile();
    const item = list.find((n) => n.id === id);
    if (!item) {
      res.status(404).json({ error: 'Note not found.' });
      return;
    }
    item.heartCount = (item.heartCount || 0) + 1;
    saveBoardNotesToFile(list);
    void fbSetDoc(fbDoc(serverFirestore, 'boardNotes', item.id), item).catch(() => {});
    res.json({ note: item });
  });

  app.delete('/api/board-notes/:id', (req, res) => {
    const { id } = req.params;
    const list = loadBoardNotesFromFile().filter((n) => n.id !== id);
    saveBoardNotesToFile(list);
    res.json({ success: true });
  });

  app.get('/api/special-trays', (_req, res) => {
    const trays = loadSpecialTraysFromFile();
    res.json({ trays });
  });

  app.post('/api/special-trays/sync', (req, res) => {
    const incoming = Array.isArray(req.body?.trays) ? req.body.trays : [];
    const current = loadSpecialTraysFromFile();
    if (incoming.length === 0) {
      res.json({ trays: current });
      return;
    }

    const map = new Map<string, StoredSpecialTray>();
    for (const item of current) {
      if (item && item.id) map.set(item.id, item);
    }
    let changed = false;
    for (const rawTray of incoming) {
      if (!rawTray || typeof rawTray.id !== 'string' || !rawTray.id.trim()) continue;
      if (typeof rawTray.name !== 'string' || !rawTray.name.trim()) continue;
      const id = rawTray.id.trim();
      const existing = map.get(id);
      const incomingTime = new Date(rawTray.updatedAt || rawTray.createdAt || 0).getTime();
      const existingTime = existing
        ? new Date(existing.updatedAt || existing.createdAt || 0).getTime()
        : -1;

      if (!existing || incomingTime >= existingTime) {
        const normalized: StoredSpecialTray = {
          id,
          name: rawTray.name.trim().slice(0, 160),
          description:
            typeof rawTray.description === 'string'
              ? rawTray.description.trim().slice(0, 500)
              : existing?.description || '',
          colorTheme:
            typeof rawTray.colorTheme === 'string'
              ? rawTray.colorTheme
              : existing?.colorTheme || 'hinoki',
          characterIds: Array.isArray(rawTray.characterIds)
            ? rawTray.characterIds.filter((x: unknown): x is string => typeof x === 'string')
            : existing?.characterIds || [],
          order:
            typeof rawTray.order === 'number'
              ? rawTray.order
              : existing?.order ?? map.size,
          createdAt:
            typeof rawTray.createdAt === 'string' && rawTray.createdAt
              ? rawTray.createdAt
              : existing?.createdAt || new Date().toISOString(),
          updatedAt:
            typeof rawTray.updatedAt === 'string' && rawTray.updatedAt
              ? rawTray.updatedAt
              : new Date().toISOString(),
        };
        map.set(id, normalized);
        changed = true;
      }
    }

    const merged = Array.from(map.values()).sort((a, b) => {
      if ((a.order ?? 0) !== (b.order ?? 0)) return (a.order ?? 0) - (b.order ?? 0);
      return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
    });
    if (changed) {
      saveSpecialTraysToFile(merged);
      for (const tray of merged) {
        void fbSetDoc(fbDoc(serverFirestore, 'specialTrays', tray.id), tray).catch(() => {});
      }
    }
    res.json({ trays: merged });
  });

  app.post('/api/special-trays', (req, res) => {
    const body = req.body || {};
    const name = typeof body.name === 'string' ? body.name.trim().slice(0, 160) : '';
    if (!name) {
      res.status(400).json({ error: 'Tên khay không được để trống.' });
      return;
    }

    const now = new Date().toISOString();
    const list = loadSpecialTraysFromFile();
    const id =
      typeof body.id === 'string' && body.id.trim()
        ? body.id.trim()
        : `tray_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    const existing = list.find((t) => t.id === id);

    const tray: StoredSpecialTray = {
      id,
      name,
      description:
        typeof body.description === 'string'
          ? body.description.trim().slice(0, 500)
          : existing?.description || '',
      colorTheme:
        typeof body.colorTheme === 'string'
          ? body.colorTheme
          : existing?.colorTheme || 'hinoki',
      characterIds: Array.isArray(body.characterIds)
        ? body.characterIds.filter((x: unknown): x is string => typeof x === 'string')
        : existing?.characterIds || [],
      order:
        typeof body.order === 'number'
          ? body.order
          : existing?.order ?? list.length,
      createdAt:
        (typeof body.createdAt === 'string' && body.createdAt) ||
        existing?.createdAt ||
        now,
      updatedAt:
        (typeof body.updatedAt === 'string' && body.updatedAt) || now,
    };

    const nextList = list.some((t) => t.id === id)
      ? list.map((t) => (t.id === id ? tray : t))
      : [...list, tray];
    saveSpecialTraysToFile(nextList);

    void fbSetDoc(fbDoc(serverFirestore, 'specialTrays', tray.id), tray).catch(() => {});
    res.status(201).json({ tray, trays: loadSpecialTraysFromFile() });
  });

  app.delete('/api/special-trays/:id', (req, res) => {
    const { id } = req.params;
    const list = loadSpecialTraysFromFile().filter((t) => t.id !== id);
    saveSpecialTraysToFile(list);
    void fbDeleteDoc(fbDoc(serverFirestore, 'specialTrays', id)).catch(() => {});
    res.json({ success: true, trays: list });
  });

  app.get('/api/user-box/:uid', (req, res) => {
    const db = ensureDatabase();
    const uid = String(req.params.uid || '').trim();
    if (!uid) {
      res.status(400).json({ error: 'User UID is required.' });
      return;
    }
    const list = db.userBoxes && Array.isArray(db.userBoxes[uid]) ? db.userBoxes[uid] : [];
    res.json({ favorites: list });
  });

  app.post('/api/user-box/:uid/toggle', (req, res) => {
    const db = ensureDatabase();
    const uid = String(req.params.uid || '').trim();
    const { characterId, action } = req.body as { characterId?: string; action?: 'add' | 'remove'; };

    if (!uid || !characterId) {
      res.status(400).json({ error: 'uid and characterId are required.' });
      return;
    }
    if (!db.userBoxes || typeof db.userBoxes !== 'object') db.userBoxes = {};

    const currentList = Array.isArray(db.userBoxes[uid]) ? db.userBoxes[uid] : [];
    const exists = currentList.includes(characterId);
    const character = db.characters.find((c) => c.id === characterId);

    let nextList = currentList;
    if (action === 'add' || (!action && !exists)) {
      if (!exists) {
        nextList = [...currentList, characterId];
        if (character) character.favoriteCount = (character.favoriteCount || 0) + 1;
      }
    } else if (action === 'remove' || (!action && exists)) {
      if (exists) {
        nextList = currentList.filter((id) => id !== characterId);
        if (character) character.favoriteCount = Math.max(0, (character.favoriteCount || 0) - 1);
      }
    }

    db.userBoxes[uid] = nextList;
    saveDatabase(db);
    res.json({ favorites: nextList, character });
  });

  app.post('/api/user-box/:uid/reorder', (req, res) => {
    const db = ensureDatabase();
    const uid = String(req.params.uid || '').trim();
    const { favorites } = req.body as { favorites?: string[] };

    if (!uid || !Array.isArray(favorites)) {
      res.status(400).json({ error: 'uid and favorites array are required.' });
      return;
    }
    if (!db.userBoxes || typeof db.userBoxes !== 'object') db.userBoxes = {};

    const cleanOrder = Array.from(
      new Set(
        favorites
          .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
          .map((id) => id.trim())
      )
    );
    db.userBoxes[uid] = cleanOrder;
    saveDatabase(db);
    res.json({ favorites: cleanOrder });
  });

  app.get('/api/verifications', (_req, res) => {
    const db = ensureDatabase();
    res.json({ verifications: db.verifications || [] });
  });

  app.get('/api/verifications/user/:userId', (req, res) => {
    const db = ensureDatabase();
    const userId = req.params.userId;
    const item = (db.verifications || []).find((v) => v.userId === userId) || null;
    res.json({ verification: item });
  });

  app.post('/api/verifications', (req, res) => {
    const db = ensureDatabase();
    const body = req.body as Partial<StoredVerification>;

    if (!body || !body.userId || !body.userEmail) {
      res.status(400).json({ error: 'userId and userEmail are required.' });
      return;
    }
    if (!Array.isArray(db.verifications)) db.verifications = [];

    const now = new Date().toISOString();
    const existingIdx = db.verifications.findIndex((v) => v.userId === body.userId);
    const record: StoredVerification = {
      id: (typeof body.id === 'string' && body.id.trim()) || (existingIdx !== -1 ? db.verifications[existingIdx].id : `verify_${body.userId}`),
      userId: body.userId,
      userEmail: String(body.userEmail).trim().toLowerCase(),
      userName: String(body.userName || body.userEmail).trim(),
      userPhoto: typeof body.userPhoto === 'string' ? body.userPhoto : undefined,
      documentImage: typeof body.documentImage === 'string' ? body.documentImage : '',
      documentName: typeof body.documentName === 'string' ? body.documentName : undefined,
      note: typeof body.note === 'string' ? body.note.trim().slice(0, 1000) : undefined,
      status: 'pending',
      submittedAt: now,
      reviewedAt: undefined,
      reviewedBy: undefined,
    };

    if (existingIdx !== -1) {
      db.verifications[existingIdx] = record;
    } else {
      db.verifications.unshift(record);
    }
    saveDatabase(db);
    res.status(201).json({ verification: record });
  });

  app.patch('/api/verifications/:id/status', (req, res) => {
    const db = ensureDatabase();
    const { id } = req.params;
    const { status, reviewedBy, rejectionReason } = req.body as { status?: 'verified' | 'rejected' | 'pending'; reviewedBy?: string; rejectionReason?: string; };

    if (!status || !['verified', 'rejected', 'pending'].includes(status)) {
      res.status(400).json({ error: 'Invalid status. Must be verified, rejected, or pending.' });
      return;
    }
    if (!Array.isArray(db.verifications)) db.verifications = [];

    const idx = db.verifications.findIndex((v) => v.id === id || `verify_${v.userId}` === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Verification request not found.' });
      return;
    }

    const now = new Date().toISOString();
    const updated: StoredVerification = {
      ...db.verifications[idx],
      status,
      reviewedAt: now,
      reviewedBy: reviewedBy || 'Admin CRT',
      rejectionReason: rejectionReason || undefined,
    };
    db.verifications[idx] = updated;

    if (status === 'verified' && updated.userEmail) {
      const cleanEmail = updated.userEmail.trim().toLowerCase();
      if (!Array.isArray(db.spicyWhitelist)) db.spicyWhitelist = [];
      const alreadyInWhitelist = db.spicyWhitelist.some((w) => w.email.trim().toLowerCase() === cleanEmail);
      if (!alreadyInWhitelist) {
        db.spicyWhitelist.unshift({
          email: cleanEmail,
          addedAt: now,
          note: `Duyệt ảnh 18+ (${updated.userName || cleanEmail})`,
        });
      }
    } else if (status === 'rejected' && updated.userEmail) {
      const cleanEmail = updated.userEmail.trim().toLowerCase();
      if (cleanEmail !== CREATOR_EMAIL.toLowerCase() && Array.isArray(db.spicyWhitelist)) {
        db.spicyWhitelist = db.spicyWhitelist.filter(
          (w) => w.email.trim().toLowerCase() !== cleanEmail
        );
      }
    }
    saveDatabase(db);
    res.json({ verification: updated, whitelist: db.spicyWhitelist });
  });

  app.delete('/api/verifications/:id', (req, res) => {
    const db = ensureDatabase();
    const { id } = req.params;
    if (!Array.isArray(db.verifications)) db.verifications = [];
    db.verifications = db.verifications.filter((v) => v.id !== id && `verify_${v.userId}` !== id);
    saveDatabase(db);
    res.json({ success: true });
  });

  app.get('/api/spicy-whitelist', (_req, res) => {
    const db = ensureDatabase();
    res.json({ whitelist: db.spicyWhitelist || [] });
  });

  app.get('/api/spicy-access/check', (req, res) => {
    const db = ensureDatabase();
    const rawEmail = String(req.query.email || '').trim().toLowerCase();
    if (!rawEmail) {
      res.json({ allowed: false, email: '' });
      return;
    }
    if (rawEmail === CREATOR_EMAIL.toLowerCase()) {
      res.json({ allowed: true, isCreator: true, email: rawEmail });
      return;
    }
    const list = db.spicyWhitelist || [];
    const inWhitelist = list.some((item) => item.email.toLowerCase().trim() === rawEmail);
    res.json({ allowed: inWhitelist, email: rawEmail });
  });

  app.post('/api/spicy-whitelist', (req, res) => {
    const db = ensureDatabase();
    const body = req.body || {};
    const rawEmail = String(body.email || '').trim().toLowerCase();
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) : '';

    if (!rawEmail || !rawEmail.includes('@') || !rawEmail.includes('.')) {
      res.status(400).json({ error: 'Địa chỉ email không hợp lệ.' });
      return;
    }
    if (!Array.isArray(db.spicyWhitelist)) db.spicyWhitelist = [];
    const existingIdx = db.spicyWhitelist.findIndex((w) => w.email.toLowerCase().trim() === rawEmail);
    const now = new Date().toISOString();
    const item: WhitelistItem = { email: rawEmail, addedAt: now, note: note || undefined };

    if (existingIdx !== -1) {
      db.spicyWhitelist[existingIdx] = { ...db.spicyWhitelist[existingIdx], note: note || db.spicyWhitelist[existingIdx].note };
    } else {
      db.spicyWhitelist.unshift(item);
    }
    saveDatabase(db);
    res.status(201).json({ success: true, item, whitelist: db.spicyWhitelist });
  });

  app.delete('/api/spicy-whitelist/:email', (req, res) => {
    const db = ensureDatabase();
    const targetEmail = decodeURIComponent(req.params.email || '').trim().toLowerCase();
    if (!targetEmail) {
      res.status(400).json({ error: 'Email không được để trống.' });
      return;
    }
    if (targetEmail === CREATOR_EMAIL.toLowerCase()) {
      res.status(400).json({ error: 'Không thể xóa quyền của tài khoản Creator chính.' });
      return;
    }
    if (Array.isArray(db.spicyWhitelist)) {
      db.spicyWhitelist = db.spicyWhitelist.filter((w) => w.email.toLowerCase().trim() !== targetEmail);
    }
    if (Array.isArray(db.verifications)) {
      db.verifications = db.verifications.filter(
        (v) => (v.userEmail || '').toLowerCase().trim() !== targetEmail
      );
    }
    saveDatabase(db);

    const docId = targetEmail.replace(/[^a-z0-9@._-]/g, '_').slice(0, 120);
    if (docId) {
      void fbDeleteDoc(fbDoc(serverFirestore, 'spicyWhitelist', docId)).catch(() => {});
    }

    res.json({ success: true, whitelist: db.spicyWhitelist || [] });
  });

  app.post('/api/spicy-whitelist/bulk', (req, res) => {
    const db = ensureDatabase();
    const body = req.body || {};
    const emails = Array.isArray(body.emails) ? body.emails : [];
    const note = typeof body.note === 'string' ? body.note.trim() : '';

    if (!Array.isArray(db.spicyWhitelist)) db.spicyWhitelist = [];
    let addedCount = 0;
    const now = new Date().toISOString();

    for (const raw of emails) {
      const email = String(raw || '').trim().toLowerCase();
      if (!email || !email.includes('@') || !email.includes('.')) continue;
      const exists = db.spicyWhitelist.some((w) => w.email.toLowerCase().trim() === email);
      if (!exists) {
        db.spicyWhitelist.unshift({ email, addedAt: now, note: note || undefined });
        addedCount++;
      }
    }
    if (addedCount > 0) saveDatabase(db);
    res.json({ success: true, addedCount, whitelist: db.spicyWhitelist });
  });

  app.get('/api/notification-settings', (_req, res) => {
    try {
      if (fs.existsSync(NOTIFICATION_SETTINGS_FILE)) {
        const raw = fs.readFileSync(NOTIFICATION_SETTINGS_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        res.json({ settings: parsed });
        return;
      }
    } catch (err) {
      console.error('Failed to read notification_settings.json:', err);
    }
    res.json({
      settings: {
        emailEnabled: true,
        discordWebhookUrl: '',
        spicyVerificationEnabled: true,
      },
    });
  });

  app.post('/api/notification-settings', (req, res) => {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const body = req.body || {};
      const payload = {
        emailEnabled: body.emailEnabled !== false,
        discordWebhookUrl: String(body.discordWebhookUrl || '').trim(),
        spicyVerificationEnabled: body.spicyVerificationEnabled !== false,
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(
        NOTIFICATION_SETTINGS_FILE,
        JSON.stringify(payload, null, 2),
        'utf-8'
      );
      void fbSetDoc(
        fbDoc(serverFirestore, 'spicyWhitelist', 'admin_notification_config'),
        payload
      ).catch(() => {});
      res.json({ success: true, settings: payload });
    } catch (err) {
      console.error('Failed to save notification_settings.json:', err);
      res.status(500).json({ error: 'Failed to save notification settings.' });
    }
  });

  app.post('/api/notify-discord', async (req, res) => {
    try {
      const body = req.body || {};
      let webhookUrl = String(body.webhookUrl || '').trim();
      if (!webhookUrl && fs.existsSync(NOTIFICATION_SETTINGS_FILE)) {
        try {
          const saved = JSON.parse(
            fs.readFileSync(NOTIFICATION_SETTINGS_FILE, 'utf-8')
          );
          if (saved && typeof saved.discordWebhookUrl === 'string') {
            webhookUrl = saved.discordWebhookUrl.trim();
          }
        } catch {
          // Ignore
        }
      }

      if (!webhookUrl || !webhookUrl.startsWith('https://discord')) {
        res.json({ discordSent: false, reason: 'No webhook URL configured' });
        return;
      }

      const discordPayload = body.discordPayload;
      if (!discordPayload || typeof discordPayload !== 'object') {
        res.status(400).json({ discordSent: false, error: 'Missing discordPayload' });
        return;
      }

      const discordRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(discordPayload),
      });

      res.json({ discordSent: discordRes.ok, status: discordRes.status });
    } catch (err) {
      console.error('Server Discord webhook relay error:', err);
      res.json({ discordSent: false });
    }
  });

  try {
    const srcImagesDir = path.join(__dirname, 'src', 'assets', 'images');
    if (!fs.existsSync(PUBLIC_AISTUDIO_DIR)) fs.mkdirSync(PUBLIC_AISTUDIO_DIR, { recursive: true });
    if (!fs.existsSync(srcImagesDir)) fs.mkdirSync(srcImagesDir, { recursive: true });

    const lockedPairs = [
      { key: 'heroCover', srcFile: path.join(srcImagesDir, 'caobel_hero_cover_locked.png'), pubFile: path.join(PUBLIC_AISTUDIO_DIR, 'image_5644bac5.png') },
      { key: 'foxLogo', srcFile: path.join(srcImagesDir, 'caobel_fox_logo_locked.png'), pubFile: path.join(PUBLIC_AISTUDIO_DIR, 'download__1__a6655be3.png') },
      { key: 'foxChef', srcFile: path.join(srcImagesDir, 'caobel_fox_chef_locked.png'), pubFile: path.join(PUBLIC_AISTUDIO_DIR, 'download__2__a08e50a0.png') },
    ];

    let jsonBackup: Record<string, string> = {};
    if (fs.existsSync(SITE_ASSETS_FILE)) {
      try {
        jsonBackup = JSON.parse(fs.readFileSync(SITE_ASSETS_FILE, 'utf-8'));
      } catch {
        jsonBackup = {};
      }
    }

    let jsonUpdated = false;
    for (const item of lockedPairs) {
      if (fs.existsSync(item.srcFile) && !fs.existsSync(item.pubFile)) {
        fs.copyFileSync(item.srcFile, item.pubFile);
      } else if (fs.existsSync(item.pubFile) && !fs.existsSync(item.srcFile)) {
        fs.copyFileSync(item.pubFile, item.srcFile);
      } else if (!fs.existsSync(item.srcFile) && !fs.existsSync(item.pubFile) && jsonBackup[item.key]) {
        const match = jsonBackup[item.key].match(/^data:image\/[a-zA-Z0-9+.-]+;base64,(.+)$/);
        if (match && match[1]) {
          const buf = Buffer.from(match[1], 'base64');
          fs.writeFileSync(item.srcFile, buf);
          fs.writeFileSync(item.pubFile, buf);
        }
      }

      if (!jsonBackup[item.key] && fs.existsSync(item.srcFile)) {
        const buf = fs.readFileSync(item.srcFile);
        jsonBackup[item.key] = `data:image/png;base64,${buf.toString('base64')}`;
        jsonUpdated = true;
      }
    }
    if (jsonUpdated) fs.writeFileSync(SITE_ASSETS_FILE, JSON.stringify(jsonBackup, null, 2), 'utf-8');
  } catch {}

  app.get('/api/site-assets', (_req, res) => {
    try {
      if (fs.existsSync(SITE_ASSETS_FILE)) {
        const raw = fs.readFileSync(SITE_ASSETS_FILE, 'utf-8');
        res.json({ assets: JSON.parse(raw) });
        return;
      }
    } catch {}
    res.json({ assets: {} });
  });

  app.use('/data', express.static(DATA_DIR));
  app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Takoyaki Story Stall server running on http://localhost:${PORT}`);
  });
}

startServer();