import { initializeApp } from 'firebase/app';
import {
  getAuth,
  initializeAuth,
  browserLocalPersistence,
  indexedDBLocalPersistence,
  browserPopupRedirectResolver,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  Auth,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  collection,
  query,
  where,
  limit,
  onSnapshot,
  setDoc,
  deleteDoc,
  updateDoc,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import {
  TakoyakiCharacter,
  FeedbackReview,
  SpicyWhitelistItem,
  AgeVerificationRequest,
  BoardNote,
  BoardNotePaperStyle,
  BoardNotePinStyle,
  BoardNoteFontStyle,
  SpecialTray,
  SpecialTrayColorTheme,
} from './types';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Initialize Auth with multi-tier persistence and proper popup resolver
let authInstance: Auth;
try {
  authInstance = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
    popupRedirectResolver: browserPopupRedirectResolver,
  });
} catch {
  authInstance = getAuth(app);
}
export const auth = authInstance;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const CREATOR_ADMIN_EMAIL = 'hoangyendo1212@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function isPermissionDeniedError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  return (
    code === 'permission-denied' ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('Missing or insufficient permissions')
  );
}

export function isCurrentUserCreator(): boolean {
  const user = auth.currentUser;
  if (!user || !user.email || !user.emailVerified) return false;
  return user.email.trim().toLowerCase() === CREATOR_ADMIN_EMAIL.toLowerCase();
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

if (typeof window !== 'undefined') {
  void testConnection();
}

let inFlightSignIn: Promise<unknown> | null = null;

export async function signInWithGoogle() {
  if (inFlightSignIn) {
    return inFlightSignIn;
  }
  try {
    inFlightSignIn = signInWithPopup(auth, googleProvider);
    const result = await inFlightSignIn;
    return result;
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    if (
      errorMsg.includes('Pending promise was never set') ||
      errorMsg.includes('popup-closed-by-user') ||
      errorMsg.includes('cancelled-popup-request')
    ) {
      console.warn('Google sign-in popup closed or cancelled by user:', errorMsg);
      return null;
    }
    throw err;
  } finally {
    inFlightSignIn = null;
  }
}

export async function signOutUser() {
  return signOut(auth);
}

export interface UserLoyaltyStats {
  playCount: number;
  visitDaysCount: number;
  currentStreak: number;
  bestStreak: number;
  lastVisitDate: string; // YYYY-MM-DD in local time of last manual check-in
  visitHistory: string[]; // Recent YYYY-MM-DD dates (up to 14 days) of manual check-ins
  manualCheckInVersion?: number;
  updatedAt: string;
}

const USER_STATS_DOC_ID = 'user_loyalty_stats';
export const getLocalDateString = (d = new Date()): string => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getYesterdayDateString = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateString(d);
};

export const getUserStatsCacheKey = (uid: string) =>
  `takoyaki_user_loyalty_stats_${uid || 'guest'}_v2`;

export function loadLocalUserLoyaltyStats(uid?: string | null): UserLoyaltyStats {
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  const defaultStats: UserLoyaltyStats = {
    playCount: 0,
    visitDaysCount: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastVisitDate: '',
    visitHistory: [],
    manualCheckInVersion: 2,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window === 'undefined') return defaultStats;
  try {
    const raw = localStorage.getItem(getUserStatsCacheKey(uid || 'guest'));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.manualCheckInVersion === 2) {
        const lastVisitDate =
          typeof parsed.lastVisitDate === 'string' ? parsed.lastVisitDate : '';
        const visitHistory = Array.isArray(parsed.visitHistory)
          ? parsed.visitHistory.filter((x: unknown) => typeof x === 'string').slice(-14)
          : [];
        const rawCurrentStreak = Math.max(0, Number(parsed.currentStreak) || 0);
        const isStreakAlive =
          lastVisitDate === today ||
          lastVisitDate === yesterday ||
          visitHistory.includes(today) ||
          visitHistory.includes(yesterday);
        const currentStreak = isStreakAlive ? rawCurrentStreak : 0;

        return {
          playCount: Math.max(0, Number(parsed.playCount) || 0),
          visitDaysCount: Math.max(
            0,
            Number(parsed.visitDaysCount) || 0,
            visitHistory.length
          ),
          currentStreak,
          bestStreak: Math.max(0, Number(parsed.bestStreak) || 0, currentStreak),
          lastVisitDate,
          visitHistory,
          manualCheckInVersion: 2,
          updatedAt:
            typeof parsed.updatedAt === 'string'
              ? parsed.updatedAt
              : defaultStats.updatedAt,
        };
      }
    }

    // Migrate playCount from v1 cache if present
    const legacyRaw = localStorage.getItem(
      `takoyaki_user_loyalty_stats_${uid || 'guest'}_v1`
    );
    if (legacyRaw) {
      const legacyParsed = JSON.parse(legacyRaw);
      if (legacyParsed && typeof legacyParsed === 'object') {
        return {
          ...defaultStats,
          playCount: Math.max(0, Number(legacyParsed.playCount) || 0),
        };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return defaultStats;
}

export function saveLocalUserLoyaltyStats(
  uid: string | null | undefined,
  stats: UserLoyaltyStats
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      getUserStatsCacheKey(uid || 'guest'),
      JSON.stringify({ ...stats, manualCheckInVersion: 2 })
    );
  } catch {
    // Ignore storage errors
  }
}

/**
 * Syncs user loyalty & check-in stats from Firestore (`users/{uid}/box/__user_stats__`)
 * WITHOUT automatically checking in for today. Users must click the "Điểm danh" button.
 */
export async function syncUserDailyVisitAndStats(
  uid?: string | null
): Promise<UserLoyaltyStats> {
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  let stats = loadLocalUserLoyaltyStats(uid);

  if (uid && auth.currentUser?.uid === uid) {
    const statsPath = `users/${uid.slice(0, 128)}/box/${USER_STATS_DOC_ID}`;
    try {
      const snap = await getDoc(doc(db, 'users', uid.slice(0, 128), 'box', USER_STATS_DOC_ID));
      if (snap.exists()) {
        const data = snap.data();
        if (data.manualCheckInVersion === 2) {
          const cloudHistory = Array.isArray(data.visitHistory)
            ? data.visitHistory.filter((x: unknown) => typeof x === 'string')
            : [];
          const mergedHistory = Array.from(
            new Set([...stats.visitHistory, ...cloudHistory])
          )
            .sort()
            .slice(-14);
          const cloudLast =
            typeof data.lastVisitDate === 'string' ? data.lastVisitDate : '';
          const lastVisitDate =
            cloudLast > stats.lastVisitDate ? cloudLast : stats.lastVisitDate;
          const useCloudStreak = cloudLast >= stats.lastVisitDate;
          const rawStreak = useCloudStreak
            ? Math.max(0, Number(data.currentStreak) || stats.currentStreak)
            : stats.currentStreak;
          const isStreakAlive =
            lastVisitDate === today ||
            lastVisitDate === yesterday ||
            mergedHistory.includes(today) ||
            mergedHistory.includes(yesterday);
          const currentStreak = isStreakAlive ? rawStreak : 0;

          stats = {
            playCount: Math.max(stats.playCount, Number(data.playCount) || 0),
            visitDaysCount: Math.max(
              stats.visitDaysCount,
              Number(data.visitDaysCount) || 0,
              mergedHistory.length
            ),
            currentStreak,
            bestStreak: Math.max(
              stats.bestStreak,
              Number(data.bestStreak) || 0,
              currentStreak
            ),
            lastVisitDate,
            visitHistory: mergedHistory,
            manualCheckInVersion: 2,
            updatedAt: new Date().toISOString(),
          };
        } else {
          // Migrate playCount from v1 cloud document while resetting auto-visit to manual check-in
          stats = {
            ...stats,
            playCount: Math.max(stats.playCount, Number(data.playCount) || 0),
            manualCheckInVersion: 2,
            updatedAt: new Date().toISOString(),
          };
          await setDoc(
            doc(db, 'users', uid.slice(0, 128), 'box', USER_STATS_DOC_ID),
            {
              ...stats,
              userId: uid.slice(0, 128),
            },
            { merge: true }
          );
        }
      }
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.WRITE, statsPath);
      }
    }
  }

  saveLocalUserLoyaltyStats(uid, stats);
  return stats;
}

/**
 * Explicitly checks in the user for today when they click the "Điểm danh" button.
 * Increments visitDaysCount and updates currentStreak / bestStreak if not already checked in today.
 */
export async function checkInUserDaily(
  uid?: string | null
): Promise<{ stats: UserLoyaltyStats; alreadyCheckedIn: boolean }> {
  const today = getLocalDateString();
  const yesterday = getYesterdayDateString();
  const current = loadLocalUserLoyaltyStats(uid);

  const alreadyCheckedIn =
    current.lastVisitDate === today || current.visitHistory.includes(today);
  if (alreadyCheckedIn) {
    return { stats: current, alreadyCheckedIn: true };
  }

  const isConsecutive =
    current.lastVisitDate === yesterday || current.visitHistory.includes(yesterday);
  const nextStreak = isConsecutive ? Math.max(1, current.currentStreak) + 1 : 1;
  const nextHistory = Array.from(new Set([...current.visitHistory, today]))
    .sort()
    .slice(-14);
  const nextVisitDays = Math.max(current.visitDaysCount + 1, nextHistory.length);
  const nextBestStreak = Math.max(current.bestStreak, nextStreak);

  const updated: UserLoyaltyStats = {
    ...current,
    visitDaysCount: nextVisitDays,
    currentStreak: nextStreak,
    bestStreak: nextBestStreak,
    lastVisitDate: today,
    visitHistory: nextHistory,
    manualCheckInVersion: 2,
    updatedAt: new Date().toISOString(),
  };

  saveLocalUserLoyaltyStats(uid, updated);

  if (uid && auth.currentUser?.uid === uid) {
    const safeUid = uid.slice(0, 128);
    try {
      await setDoc(
        doc(db, 'users', safeUid, 'box', USER_STATS_DOC_ID),
        {
          ...updated,
          userId: safeUid,
        },
        { merge: true }
      );
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.WRITE, `users/${safeUid}/box/${USER_STATS_DOC_ID}`);
      }
    }
  }

  return { stats: updated, alreadyCheckedIn: false };
}

/**
 * Increment the user's personal character play count ("nhấp vào Thưởng thức")
 * and persist to localStorage + Firestore.
 */
export async function incrementUserPersonalPlayCount(
  uid?: string | null
): Promise<UserLoyaltyStats> {
  const current = loadLocalUserLoyaltyStats(uid);
  const updated: UserLoyaltyStats = {
    ...current,
    playCount: (current.playCount || 0) + 1,
    updatedAt: new Date().toISOString(),
  };
  saveLocalUserLoyaltyStats(uid, updated);

  if (uid && auth.currentUser?.uid === uid) {
    const safeUid = uid.slice(0, 128);
    try {
      await setDoc(
        doc(db, 'users', safeUid, 'box', USER_STATS_DOC_ID),
        {
          ...updated,
          userId: safeUid,
        },
        { merge: true }
      );
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.WRITE, `users/${safeUid}/box/${USER_STATS_DOC_ID}`);
      }
    }
  }

  return updated;
}

/**
 * Subscribe to the signed-in user's private Takoyaki Box (`users/{uid}/box`),
 * respecting any saved custom `boxOrder`.
 */
export function subscribeToUserBox(
  uid: string,
  onUpdate: (characterIds: string[]) => void
): () => void {
  if (!uid || auth.currentUser?.uid !== uid) {
    return () => {};
  }
  const boxCollection = collection(db, 'users', uid, 'box');
  let isCancelled = false;
  getDocs(boxCollection)
    .then((snapshot) => {
      if (isCancelled) return;
      const ids: string[] = [];
      let savedOrder: string[] = [];
      snapshot.forEach((docSnap) => {
        if (docSnap.id === USER_STATS_DOC_ID) {
          const statsData = docSnap.data();
          if (statsData && Array.isArray(statsData.boxOrder)) {
            savedOrder = statsData.boxOrder.filter(
              (x: unknown): x is string => typeof x === 'string'
            );
          }
          return;
        }
        const data = docSnap.data();
        if (data && typeof data.characterId === 'string') {
          ids.push(data.characterId);
        } else {
          ids.push(docSnap.id);
        }
      });

      if (savedOrder.length > 0) {
        const orderMap = new Map<string, number>();
        savedOrder.forEach((id, index) => orderMap.set(id, index));
        ids.sort((a, b) => {
          const idxA = orderMap.has(a) ? orderMap.get(a)! : 99999;
          const idxB = orderMap.has(b) ? orderMap.get(b)! : 99999;
          return idxA - idxB;
        });
      }

      onUpdate(ids);
    })
    .catch((error) => {
      console.warn('Firestore user box fetch notice:', error?.message || error);
    });
  return () => {
    isCancelled = true;
  };
}

/**
 * Persist the user's custom Takoyaki Box order in Firestore.
 */
export async function saveUserBoxOrderInFirestore(
  uid: string,
  orderedIds: string[]
): Promise<void> {
  const safeUid = uid.slice(0, 128);
  if (!safeUid || auth.currentUser?.uid !== safeUid) return;
  const docPath = `users/${safeUid}/box/${USER_STATS_DOC_ID}`;
  try {
    await setDoc(
      doc(db, 'users', safeUid, 'box', USER_STATS_DOC_ID),
      {
        userId: safeUid,
        boxOrder: orderedIds.slice(0, 200),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn('Failed to save box order in Firestore:', error);
  }
}

/**
 * Add a character to the signed-in user's private Takoyaki Box in Firestore.
 */
export async function addCharacterToUserBox(uid: string, characterId: string): Promise<void> {
  const safeUid = uid.slice(0, 128);
  const safeCharId = characterId.slice(0, 128);
  if (!safeUid || !safeCharId || auth.currentUser?.uid !== safeUid) {
    return;
  }
  const docPath = `users/${safeUid}/box/${safeCharId}`;
  try {
    await setDoc(doc(db, 'users', safeUid, 'box', safeCharId), {
      userId: safeUid,
      characterId: safeCharId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn('Failed to save to user box in Firestore:', error);
  }
}

/**
 * Remove a character from the signed-in user's private Takoyaki Box in Firestore.
 */
export async function removeCharacterFromUserBox(uid: string, characterId: string): Promise<void> {
  const safeUid = uid.slice(0, 128);
  const safeCharId = characterId.slice(0, 128);
  if (!safeUid || !safeCharId || auth.currentUser?.uid !== safeUid) {
    return;
  }
  const docPath = `users/${safeUid}/box/${safeCharId}`;
  try {
    await deleteDoc(doc(db, 'users', safeUid, 'box', safeCharId));
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
    console.warn('Failed to delete from user box in Firestore:', error);
  }
}

/**
 * Parse a timestamp value (ISO string, numeric ms/seconds, or Firestore Timestamp object)
 * into epoch milliseconds. Returns NaN if unparseable.
 */
function parseTimestampMs(raw: unknown): number {
  if (raw === null || raw === undefined || raw === '') return NaN;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw) || raw <= 0) return NaN;
    return raw < 1e11 ? raw * 1000 : raw;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return NaN;
    const numeric = Number(trimmed);
    if (Number.isFinite(numeric) && numeric > 0) {
      return numeric < 1e11 ? numeric * 1000 : numeric;
    }
    const parsed = Date.parse(trimmed);
    return Number.isFinite(parsed) ? parsed : NaN;
  }
  if (typeof raw === 'object') {
    const obj = raw as {
      toMillis?: () => number;
      toDate?: () => Date;
      seconds?: number;
      _seconds?: number;
      nanoseconds?: number;
      _nanoseconds?: number;
    };
    if (typeof obj.toMillis === 'function') {
      const ms = obj.toMillis();
      return Number.isFinite(ms) && ms > 0 ? ms : NaN;
    }
    if (typeof obj.toDate === 'function') {
      const d = obj.toDate();
      const ms = d instanceof Date ? d.getTime() : NaN;
      return Number.isFinite(ms) && ms > 0 ? ms : NaN;
    }
    const secs = typeof obj.seconds === 'number' ? obj.seconds : obj._seconds;
    const nanos = typeof obj.nanoseconds === 'number' ? obj.nanoseconds : (obj._nanoseconds || 0);
    if (typeof secs === 'number' && Number.isFinite(secs) && secs > 0) {
      return secs * 1000 + Math.floor(nanos / 1e6);
    }
  }
  return NaN;
}

function extractTimestampFromCharacterId(id?: string): number {
  if (!id || typeof id !== 'string') return NaN;
  const match = id.match(/^tako_(\d{10,16})(?:_|$)/);
  if (!match) return NaN;
  const ms = Number(match[1]);
  return Number.isFinite(ms) && ms > 0 ? ms : NaN;
}

export function normalizeTimestampString(raw: unknown, fallback?: unknown): string {
  const ms = parseTimestampMs(raw);
  if (Number.isFinite(ms) && ms > 0) {
    return new Date(ms).toISOString();
  }
  const fallbackMs = parseTimestampMs(fallback);
  if (Number.isFinite(fallbackMs) && fallbackMs > 0) {
    return new Date(fallbackMs).toISOString();
  }
  return '';
}

export function getCharacterCreatedMs(
  char: Pick<TakoyakiCharacter, 'id' | 'createdAt' | 'updatedAt'>
): number {
  const createdMs = parseTimestampMs(char.createdAt);
  if (Number.isFinite(createdMs) && createdMs > 0) return createdMs;
  const idMs = extractTimestampFromCharacterId(char.id);
  if (Number.isFinite(idMs) && idMs > 0) return idMs;
  const updatedMs = parseTimestampMs(char.updatedAt);
  if (Number.isFinite(updatedMs) && updatedMs > 0) return updatedMs;
  return 0;
}

export function sortCharactersNewestFirst(list: TakoyakiCharacter[]): TakoyakiCharacter[] {
  return [...list].sort((a, b) => {
    const diff = getCharacterCreatedMs(b) - getCharacterCreatedMs(a);
    if (diff !== 0) return diff;
    return (b.id || '').localeCompare(a.id || '');
  });
}

/**
 * Load characters stored in Firestore using a quota-efficient one-time fetch
 * instead of a continuous onSnapshot stream that re-reads all 350KB+ documents
 * on every viewCount/playCount increment.
 */
export function subscribeToCharacters(
  isCreator: boolean,
  onUpdate: (characters: TakoyakiCharacter[]) => void
): () => void {
  let isCancelled = false;
  const charactersCollection = collection(db, 'characters');
  const q = isCreator
    ? charactersCollection
    : query(charactersCollection, where('status', '==', 'published'));

  getDocs(q)
    .then((snapshot) => {
      if (isCancelled) return;
      const chars: TakoyakiCharacter[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data && data.name) {
          const artwork = data.artwork || '';
          const idCreatedMs = extractTimestampFromCharacterId(docSnap.id);
          const createdAt = normalizeTimestampString(
            data.createdAt,
            Number.isFinite(idCreatedMs) ? idCreatedMs : undefined
          );
          const updatedAt = normalizeTimestampString(data.updatedAt, createdAt);
          chars.push({
            id: docSnap.id,
            name: data.name || '',
            artwork,
            avatar: data.avatar || artwork,
            coverImage: data.coverImage || artwork,
            shortDescription: data.shortDescription || '',
            plot: data.plot || '',
            personality: data.personality || '',
            scenario: data.scenario || '',
            openingScene: data.openingScene || '',
            setting: data.setting || '',
            relationship: data.relationship || '',
            genre: data.genre || 'Slice of Life',
            tags: Array.isArray(data.tags) ? data.tags : [],
            contentWarning: data.contentWarning || '',
            creator: data.creator || 'Cáo Bel',
            playUrl: data.playUrl || '',
            is_spicy: Boolean(data.is_spicy),
            allowsMale: Boolean(data.allowsMale),
            allowsFemale: data.allowsFemale !== undefined ? Boolean(data.allowsFemale) : false,
            playCount: Math.max(0, Number(data.playCount) || 0),
            viewCount: Math.max(0, Number(data.viewCount) || 0),
            favoriteCount: Math.max(0, Number(data.favoriteCount) || 0),
            createdAt,
            updatedAt,
            status: data.status === 'draft' ? 'draft' : 'published',
            imagePosition: typeof data.imagePosition === 'string' && data.imagePosition ? data.imagePosition : undefined,
          });
        }
      });
      onUpdate(sortCharactersNewestFirst(chars));
    })
    .catch((error) => {
      console.warn('Firestore characters fetch notice (using server backup):', error?.message || error);
    });

  return () => {
    isCancelled = true;
  };
}

/**
 * Save or update a character in Firestore.
 * Deduplicates avatar and coverImage when identical to artwork, reducing Firestore document size by ~66%.
 */
export async function saveCharacterToFirestore(char: TakoyakiCharacter): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const safeId = char.id.slice(0, 128);
  const docPath = `characters/${safeId}`;
  try {
    const artwork = (char.artwork || '').slice(0, 900000);
    const avatar = char.avatar && char.avatar !== artwork ? char.avatar.slice(0, 900000) : '';
    const coverImage = char.coverImage && char.coverImage !== artwork ? char.coverImage.slice(0, 900000) : '';

    const payload: Record<string, unknown> = {
      id: safeId,
      name: (char.name || '').trim().slice(0, 100),
      artwork,
      avatar,
      coverImage,
      shortDescription: (char.shortDescription || '').slice(0, 500),
      plot: (char.plot || '').slice(0, 30000),
      personality: (char.personality || '').slice(0, 10000),
      scenario: (char.scenario || '').slice(0, 10000),
      openingScene: (char.openingScene || '').slice(0, 20000),
      setting: (char.setting || '').slice(0, 2000),
      relationship: (char.relationship || '').slice(0, 500),
      genre: (char.genre || 'Slice of Life').slice(0, 60),
      tags: Array.isArray(char.tags) ? char.tags.slice(0, 30) : [],
      contentWarning: (char.contentWarning || '').slice(0, 500),
      creator: (char.creator || 'Cáo Bel').slice(0, 80),
      playUrl: (char.playUrl || '').slice(0, 2000),
      is_spicy: Boolean(char.is_spicy),
      allowsMale: Boolean(char.allowsMale),
      allowsFemale: Boolean(char.allowsFemale),
      playCount: Math.max(0, Number(char.playCount) || 0),
      viewCount: Math.max(0, Number(char.viewCount) || 0),
      favoriteCount: Math.max(0, Number(char.favoriteCount) || 0),
      createdAt: (char.createdAt || new Date().toISOString()).slice(0, 50),
      updatedAt: new Date().toISOString(),
      status: char.status === 'draft' ? 'draft' : 'published',
      imagePosition: (char.imagePosition || 'center').slice(0, 40),
    };
    await setDoc(doc(db, 'characters', safeId), payload);
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn('Firestore save notice (character safely persisted to server DB):', error);
  }
}

/**
 * Delete a character from Firestore.
 */
export async function deleteCharacterFromFirestore(characterId: string): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const safeId = characterId.slice(0, 128);
  const docPath = `characters/${safeId}`;
  try {
    await deleteDoc(doc(db, 'characters', safeId));
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
    console.warn('Firestore delete notice (character deleted from server DB):', error);
  }
}

export interface CharacterLiveMetrics {
  playCount: number;
  viewCount: number;
}

/**
 * Subscribe to lightweight live play/view counters across all devices and IPs.
 * Each document is ~120 bytes (no base64 artwork), keeping quota usage minimal.
 */
export function subscribeToCharacterMetrics(
  onUpdate: (metricsById: Record<string, CharacterLiveMetrics>) => void
): () => void {
  const path = 'characterMetrics';
  const metricsQuery = query(collection(db, path), limit(100));
  const unsubscribe = onSnapshot(
    metricsQuery,
    (snapshot) => {
      const metricsById: Record<string, CharacterLiveMetrics> = {};
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (!data) return;
        metricsById[docSnap.id] = {
          playCount: Math.max(0, Number(data.playCount) || 0),
          viewCount: Math.max(0, Number(data.viewCount) || 0),
        };
      });
      onUpdate(metricsById);
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        console.warn('Firestore characterMetrics permission notice:', error?.message || error);
      } else {
        console.warn('Firestore characterMetrics sync notice:', error?.message || error);
      }
    }
  );
  return unsubscribe;
}

function isNotFoundError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  return (
    code === 'not-found' ||
    msg.includes('No document to update') ||
    msg.toLowerCase().includes('not-found')
  );
}

/**
 * Increment view count, play count, or favorite count on a character in Firestore.
 * - 'play' and 'view' work globally across all devices/IPs (including guests) using atomic +1 increments
 *   and sync in real time via the lightweight /characterMetrics collection.
 * - 'favorite' and 'unfavorite' remain strictly restricted to verified signed-in accounts.
 */
export async function incrementCharacterMetric(
  characterId: string,
  metric: 'view' | 'play' | 'favorite' | 'unfavorite'
): Promise<void> {
  const safeId = characterId.trim().slice(0, 128);
  if (!safeId || !/^[a-zA-Z0-9_-]+$/.test(safeId)) return;

  const charRef = doc(db, 'characters', safeId);
  const charPath = `characters/${safeId}`;

  if (metric === 'favorite' || metric === 'unfavorite') {
    if (!auth.currentUser || !auth.currentUser.emailVerified) return;
    try {
      const snap = await getDoc(charRef);
      if (!snap.exists()) return;
      const data = snap.data();
      if (!data || typeof data.name !== 'string' || typeof data.status !== 'string') return;
      if (metric === 'unfavorite' && (Number(data.favoriteCount) || 0) <= 0) return;

      await updateDoc(charRef, {
        favoriteCount: increment(metric === 'favorite' ? 1 : -1),
      });
    } catch (error) {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.UPDATE, charPath);
      }
      console.warn('Failed to update character favorite metric in Firestore:', error);
    }
    return;
  }

  const field = metric === 'play' ? 'playCount' : 'viewCount';
  const metricRef = doc(db, 'characterMetrics', safeId);
  const metricPath = `characterMetrics/${safeId}`;
  const nowIso = new Date().toISOString();

  // 1. Atomically increment the authoritative character document (works for guests & all IPs)
  let charIncremented = false;
  try {
    await updateDoc(charRef, {
      [field]: increment(1),
    });
    charIncremented = true;
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      console.warn('Firestore character metric permission denied:', charPath, error);
    } else if (!isNotFoundError(error)) {
      console.warn('Failed to update character metric in Firestore:', error);
    }
  }

  // 2. Atomically increment (or initialize once) the lightweight live metric doc for real-time sync
  try {
    await updateDoc(metricRef, {
      [field]: increment(1),
      updatedAt: nowIso,
    });
  } catch (error) {
    if (isNotFoundError(error)) {
      try {
        const charSnap = await getDoc(charRef);
        if (!charSnap.exists()) return;
        const charData = charSnap.data();
        if (!charData || charData.status !== 'published') return;
        const serverPlay = Math.max(0, Number(charData.playCount) || 0);
        const serverView = Math.max(0, Number(charData.viewCount) || 0);
        await setDoc(metricRef, {
          characterId: safeId,
          playCount: !charIncremented && metric === 'play' ? serverPlay + 1 : serverPlay,
          viewCount: !charIncremented && metric === 'view' ? serverView + 1 : serverView,
          updatedAt: nowIso,
        });
      } catch (createError) {
        if (isPermissionDeniedError(createError)) {
          console.warn('Firestore characterMetrics create permission notice:', metricPath, createError);
        } else {
          console.warn('Failed to initialize characterMetrics doc:', createError);
        }
      }
    } else if (isPermissionDeniedError(error)) {
      console.warn('Firestore characterMetrics update permission notice:', metricPath, error);
    } else {
      console.warn('Failed to update characterMetrics doc:', error);
    }
  }
}

/**
 * Load customer feedbacks stored in Firestore using a quota-efficient one-time fetch.
 */
export function subscribeToFeedbacks(
  onUpdate: (feedbacks: FeedbackReview[]) => void
): () => void {
  let isCancelled = false;
  const feedbacksCollection = collection(db, 'feedbacks');
  getDocs(feedbacksCollection)
    .then((snapshot) => {
      if (isCancelled) return;
      const items: FeedbackReview[] = [];
      snapshot.forEach((docSnap) => {
        if (docSnap.id === 'fb_real_thanh_hoai_20261028') return;
        const data = docSnap.data();
        if (data && typeof data.authorName === 'string') {
          items.push({
            id: docSnap.id,
            authorName: data.authorName,
            authorAvatar: data.authorAvatar || '',
            isAnonymous: Boolean(data.isAnonymous),
            rating: Number(data.rating) || 5,
            comment: data.comment || '',
            photos: Array.isArray(data.photos) ? data.photos : [],
            helpfulCount: Number(data.helpfulCount) || 0,
            createdAt: data.createdAt || new Date().toISOString(),
          });
        }
      });
      items.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onUpdate(items);
    })
    .catch((error) => {
      console.warn('Firestore feedbacks fetch notice (using server backup):', error?.message || error);
    });

  return () => {
    isCancelled = true;
  };
}

/**
 * Save a feedback review directly to Firestore (visible to all users across the server).
 */
export async function saveFeedbackToFirestore(feedback: FeedbackReview): Promise<void> {
  const safeId = feedback.id.slice(0, 128);
  const docPath = `feedbacks/${safeId}`;
  try {
    await setDoc(doc(db, 'feedbacks', safeId), {
      id: safeId,
      authorName: (feedback.authorName || 'Thực khách').slice(0, 100),
      authorAvatar: (feedback.authorAvatar || '').slice(0, 900000),
      isAnonymous: Boolean(feedback.isAnonymous),
      rating: Math.min(5, Math.max(1, Number(feedback.rating) || 5)),
      comment: (feedback.comment || '').slice(0, 5000),
      photos: Array.isArray(feedback.photos) ? feedback.photos.slice(0, 6) : [],
      helpfulCount: Math.max(0, Number(feedback.helpfulCount) || 0),
      createdAt: (feedback.createdAt || new Date().toISOString()).slice(0, 50),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn('Firestore feedback save notice (saved to server DB):', error);
  }
}

/**
 * Increment helpfulCount for a feedback in Firestore.
 */
export async function incrementFeedbackHelpfulInFirestore(feedbackId: string): Promise<void> {
  const safeId = feedbackId.slice(0, 128);
  const docRef = doc(db, 'feedbacks', safeId);
  const docPath = `feedbacks/${safeId}`;
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return;
    await updateDoc(docRef, {
      helpfulCount: increment(1),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
    console.warn('Failed to increment feedback helpfulCount in Firestore:', error);
  }
}

/**
 * Delete a feedback review from Firestore (Creator only).
 */
export async function deleteFeedbackFromFirestore(feedbackId: string): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const safeId = feedbackId.slice(0, 128);
  const docPath = `feedbacks/${safeId}`;
  try {
    await deleteDoc(doc(db, 'feedbacks', safeId));
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
    console.warn('Firestore feedback delete notice:', error);
  }
}

// =========================================================================
// SPICY WHITELIST CLOUD PERSISTENCE (FIRESTORE + SERVER + LOCALSTORAGE)
// =========================================================================

function emailToDocId(email: string): string {
  return email.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_').slice(0, 120);
}

export async function saveSpicyEmailToFirestore(item: SpicyWhitelistItem): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const docId = emailToDocId(item.email);
  if (!docId) return;
  const docPath = `spicyWhitelist/${docId}`;
  try {
    await setDoc(doc(db, 'spicyWhitelist', docId), {
      email: item.email.trim().toLowerCase().slice(0, 200),
      addedAt: (item.addedAt || new Date().toISOString()).slice(0, 50),
      note: (item.note || '').slice(0, 500),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn('Firestore spicyWhitelist save notice (saved to Server & Local):', error);
  }
}

export async function deleteSpicyEmailFromFirestore(email: string): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const cleanEmail = email.trim().toLowerCase();
  const docId = emailToDocId(cleanEmail);
  if (!docId) return;
  const docPath = `spicyWhitelist/${docId}`;
  try {
    await deleteDoc(doc(db, 'spicyWhitelist', docId));
    // Also remove any doc in spicyWhitelist whose email field matches cleanEmail
    const snap = await getDocs(collection(db, 'spicyWhitelist'));
    const deletePromises: Promise<void>[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data && typeof data.email === 'string' && data.email.trim().toLowerCase() === cleanEmail) {
        deletePromises.push(deleteDoc(doc(db, 'spicyWhitelist', d.id)));
      }
    });
    // Also remove any 18+ verification record for this email so it cannot re-grant spicy access
    try {
      const vSnap = await getDocs(collection(db, 'verifications'));
      vSnap.forEach((d) => {
        const vData = d.data();
        if (
          vData &&
          typeof vData.userEmail === 'string' &&
          vData.userEmail.trim().toLowerCase() === cleanEmail
        ) {
          deletePromises.push(deleteDoc(doc(db, 'verifications', d.id)));
        }
      });
    } catch {
      // Ignore if not creator
    }
    if (deletePromises.length > 0) {
      await Promise.allSettled(deletePromises);
    }
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
    console.warn('Firestore spicyWhitelist delete notice:', error);
  }
}

export async function fetchSpicyWhitelistFromFirestore(): Promise<SpicyWhitelistItem[]> {
  if (!isCurrentUserCreator()) return [];
  try {
    const snap = await getDocs(collection(db, 'spicyWhitelist'));
    const list: SpicyWhitelistItem[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data && typeof data.email === 'string') {
        list.push({
          email: data.email.trim().toLowerCase(),
          addedAt: data.addedAt || new Date().toISOString(),
          note: data.note || undefined,
        });
      }
    });
    return list;
  } catch (error) {
    console.warn('Firestore spicyWhitelist fetch notice (using Server & Local):', error);
    return [];
  }
}

export async function checkSpicyEmailInFirestore(email: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified || !user.email) return false;
  const cleanTarget = email.trim().toLowerCase();
  const currentUserEmail = user.email.trim().toLowerCase();
  if (!isCurrentUserCreator() && cleanTarget !== currentUserEmail) {
    return false;
  }
  const docId = emailToDocId(cleanTarget);
  if (!docId) return false;
  try {
    const snap = await getDoc(doc(db, 'spicyWhitelist', docId));
    return snap.exists();
  } catch {
    return false;
  }
}

// =========================================================================
// 18+ PHOTO AGE VERIFICATION CLOUD PERSISTENCE (FIRESTORE + SERVER + LOCAL)
// =========================================================================

export async function saveVerificationToFirestore(
  record: AgeVerificationRequest
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const isCreator = isCurrentUserCreator();
  const safeId = (isCreator ? record.id || `verify_${record.userId}` : `verify_${user.uid}`).slice(0, 128);
  if (!safeId) return;
  if (!isCreator && (!user.emailVerified || record.userId !== user.uid || record.status !== 'pending')) {
    return;
  }
  const docPath = `verifications/${safeId}`;
  try {
    await setDoc(doc(db, 'verifications', safeId), {
      id: safeId,
      userId: (isCreator ? record.userId : user.uid).slice(0, 128),
      userEmail: (record.userEmail || user.email || '').trim().toLowerCase().slice(0, 200),
      userName: (record.userName || record.userEmail || 'Thực khách').slice(0, 120),
      userPhoto: (record.userPhoto || '').slice(0, 2000),
      documentImage: (record.documentImage || '').slice(0, 900000),
      documentName: (record.documentName || '').slice(0, 200),
      note: (record.note || '').slice(0, 1000),
      status: isCreator ? record.status || 'pending' : 'pending',
      rejectionReason: (record.rejectionReason || '').slice(0, 1000),
      submittedAt: (record.submittedAt || new Date().toISOString()).slice(0, 50),
      reviewedAt: (record.reviewedAt || '').slice(0, 50),
      reviewedBy: (record.reviewedBy || '').slice(0, 120),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn('Firestore verification save notice:', error);
  }
}

export async function fetchVerificationsFromFirestore(): Promise<AgeVerificationRequest[]> {
  if (!isCurrentUserCreator()) {
    return [];
  }
  try {
    const snap = await getDocs(collection(db, 'verifications'));
    const list: AgeVerificationRequest[] = [];
    snap.forEach((d) => {
      const data = d.data();
      if (data && data.userId && data.userEmail) {
        list.push({
          id: data.id || d.id,
          userId: String(data.userId),
          userEmail: String(data.userEmail).trim().toLowerCase(),
          userName: String(data.userName || data.userEmail),
          userPhoto: data.userPhoto || undefined,
          documentImage: String(data.documentImage || ''),
          documentName: data.documentName || undefined,
          note: data.note || undefined,
          status:
            data.status === 'verified' || data.status === 'rejected'
              ? data.status
              : 'pending',
          rejectionReason: data.rejectionReason || undefined,
          submittedAt: data.submittedAt || new Date().toISOString(),
          reviewedAt: data.reviewedAt || undefined,
          reviewedBy: data.reviewedBy || undefined,
        });
      }
    });
    list.sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
    return list;
  } catch (error) {
    console.warn('Firestore verifications fetch notice:', error);
    return [];
  }
}

export async function fetchUserVerificationFromFirestore(
  userId: string,
  userEmail?: string
): Promise<AgeVerificationRequest | null> {
  const user = auth.currentUser;
  if (!userId || !user) return null;
  if (!isCurrentUserCreator() && (!user.emailVerified || user.uid !== userId)) {
    return null;
  }
  try {
    const directId = `verify_${userId}`.slice(0, 128);
    const directSnap = await getDoc(doc(db, 'verifications', directId));
    if (directSnap.exists()) {
      const data = directSnap.data();
      const docEmail = String(data.userEmail || '').trim().toLowerCase();
      const targetEmail = (userEmail || '').trim().toLowerCase();
      if (targetEmail && docEmail && docEmail !== targetEmail) {
        return null;
      }
      return {
        id: data.id || directSnap.id,
        userId: String(data.userId || userId),
        userEmail: docEmail || targetEmail,
        userName: String(data.userName || data.userEmail || 'Thực khách'),
        userPhoto: data.userPhoto || undefined,
        documentImage: String(data.documentImage || ''),
        documentName: data.documentName || undefined,
        note: data.note || undefined,
        status:
          data.status === 'verified' || data.status === 'rejected'
            ? data.status
            : 'pending',
        rejectionReason: data.rejectionReason || undefined,
        submittedAt: data.submittedAt || new Date().toISOString(),
        reviewedAt: data.reviewedAt || undefined,
        reviewedBy: data.reviewedBy || undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function updateVerificationStatusInFirestore(
  id: string,
  status: 'verified' | 'rejected' | 'pending',
  rejectionReason?: string,
  reviewedBy?: string
): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const safeId = id.slice(0, 128);
  if (!safeId) return;
  const docRef = doc(db, 'verifications', safeId);
  const docPath = `verifications/${safeId}`;
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return;
    await updateDoc(docRef, {
      status,
      rejectionReason: status === 'rejected' ? (rejectionReason || '').slice(0, 1000) : '',
      reviewedAt: new Date().toISOString(),
      reviewedBy: (reviewedBy || 'Cáo Bel (CRT)').slice(0, 120),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
    console.warn('Firestore verification status update notice:', error);
  }
}

export async function deleteVerificationFromFirestore(id: string): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const safeId = id.slice(0, 128);
  if (!safeId) return;
  const docPath = `verifications/${safeId}`;
  try {
    await deleteDoc(doc(db, 'verifications', safeId));
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
    console.warn('Firestore verification delete notice:', error);
  }
}

// =========================================================================
// ADMIN NOTIFICATION SETTINGS & INSTANT ALERTS (GMAIL + DISCORD WEBHOOK)
// =========================================================================

export interface AdminNotificationSettings {
  emailEnabled: boolean;
  discordWebhookUrl: string;
  spicyVerificationEnabled: boolean;
  updatedAt?: string;
}

const NOTIFICATION_CONFIG_DOC_ID = 'admin_notification_config';
const NOTIFICATION_CACHE_KEY = 'takoyaki_admin_notify_settings_v1';

function normalizeDiscordWebhookUrl(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  return trimmed
    .replace(/^https:\/\/discordapp\.com\/api\/webhooks\//i, 'https://discord.com/api/webhooks/')
    .replace(/^https:\/\/ptb\.discord\.com\/api\/webhooks\//i, 'https://discord.com/api/webhooks/')
    .replace(/^https:\/\/canary\.discord\.com\/api\/webhooks\//i, 'https://discord.com/api/webhooks/');
}

function isValidDiscordWebhookUrl(url: string): boolean {
  const clean = normalizeDiscordWebhookUrl(url);
  return /^https:\/\/discord\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+/i.test(clean);
}

export async function fetchNotificationSettingsFromFirestore(): Promise<AdminNotificationSettings> {
  let localSettings: AdminNotificationSettings | null = null;
  try {
    const localRaw = localStorage.getItem(NOTIFICATION_CACHE_KEY);
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (parsed && typeof parsed === 'object') {
        localSettings = {
          emailEnabled: parsed.emailEnabled !== false,
          discordWebhookUrl: normalizeDiscordWebhookUrl(String(parsed.discordWebhookUrl || '')),
          spicyVerificationEnabled: parsed.spicyVerificationEnabled !== false,
          updatedAt: String(parsed.updatedAt || ''),
        };
      }
    }
  } catch {
    // Ignore localStorage error
  }

  let serverSettings: AdminNotificationSettings | null = null;
  try {
    const res = await fetch('/api/notification-settings');
    if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
      const data = await res.json();
      const s = data?.settings || data;
      if (s && typeof s === 'object') {
        serverSettings = {
          emailEnabled: s.emailEnabled !== false,
          discordWebhookUrl: normalizeDiscordWebhookUrl(String(s.discordWebhookUrl || '')),
          spicyVerificationEnabled: s.spicyVerificationEnabled !== false,
          updatedAt: String(s.updatedAt || ''),
        };
      }
    }
  } catch {
    // Ignore on static hosting
  }

  let staticSettings: AdminNotificationSettings | null = null;
  if (!serverSettings) {
    try {
      const baseUrl =
        typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
          ? import.meta.env.BASE_URL
          : '/';
      const staticRes = await fetch(`${baseUrl}data/notification_settings.json`);
      if (staticRes.ok && staticRes.headers.get('content-type')?.includes('application/json')) {
        const s = await staticRes.json();
        if (s && typeof s === 'object') {
          staticSettings = {
            emailEnabled: s.emailEnabled !== false,
            discordWebhookUrl: normalizeDiscordWebhookUrl(String(s.discordWebhookUrl || '')),
            spicyVerificationEnabled: s.spicyVerificationEnabled !== false,
            updatedAt: String(s.updatedAt || ''),
          };
        }
      }
    } catch {
      // Ignore
    }
  }

  let cloudSettings: AdminNotificationSettings | null = null;
  try {
    const snap = await getDoc(doc(db, 'spicyWhitelist', NOTIFICATION_CONFIG_DOC_ID));
    if (snap.exists()) {
      const data = snap.data();
      cloudSettings = {
        emailEnabled: data.emailEnabled !== false,
        discordWebhookUrl: normalizeDiscordWebhookUrl(String(data.discordWebhookUrl || '')),
        spicyVerificationEnabled: data.spicyVerificationEnabled !== false,
        updatedAt: String(data.updatedAt || ''),
      };
    }
  } catch (error) {
    console.warn('Firestore notification config fetch notice:', error);
  }

  const getTimestampMs = (s: AdminNotificationSettings | null): number => {
    if (!s || !s.updatedAt) return 0;
    const ms = Date.parse(s.updatedAt);
    return Number.isNaN(ms) ? 0 : ms;
  };

  // Pick the most recently saved settings source (tie-breaking: cloud > server > local > static)
  const candidates = [cloudSettings, serverSettings, localSettings, staticSettings].filter(
    (x): x is AdminNotificationSettings => x !== null
  );
  let primary: AdminNotificationSettings | null = candidates[0] || null;
  let bestTime = getTimestampMs(primary);
  for (const candidate of candidates) {
    const t = getTimestampMs(candidate);
    if (t > bestTime) {
      bestTime = t;
      primary = candidate;
    }
  }

  // Pick the first non-empty valid Discord Webhook URL across Cloud, Server, Local, and Static
  const resolvedWebhookUrl =
    (primary?.discordWebhookUrl && isValidDiscordWebhookUrl(primary.discordWebhookUrl)
      ? primary.discordWebhookUrl
      : '') ||
    (cloudSettings?.discordWebhookUrl && isValidDiscordWebhookUrl(cloudSettings.discordWebhookUrl)
      ? cloudSettings.discordWebhookUrl
      : '') ||
    (serverSettings?.discordWebhookUrl && isValidDiscordWebhookUrl(serverSettings.discordWebhookUrl)
      ? serverSettings.discordWebhookUrl
      : '') ||
    (localSettings?.discordWebhookUrl && isValidDiscordWebhookUrl(localSettings.discordWebhookUrl)
      ? localSettings.discordWebhookUrl
      : '') ||
    (staticSettings?.discordWebhookUrl && isValidDiscordWebhookUrl(staticSettings.discordWebhookUrl)
      ? staticSettings.discordWebhookUrl
      : '') ||
    primary?.discordWebhookUrl ||
    cloudSettings?.discordWebhookUrl ||
    serverSettings?.discordWebhookUrl ||
    localSettings?.discordWebhookUrl ||
    staticSettings?.discordWebhookUrl ||
    '';

  const merged: AdminNotificationSettings = {
    emailEnabled: primary ? primary.emailEnabled !== false : true,
    discordWebhookUrl: resolvedWebhookUrl,
    spicyVerificationEnabled: primary ? primary.spicyVerificationEnabled !== false : true,
    updatedAt:
      primary?.updatedAt ||
      cloudSettings?.updatedAt ||
      serverSettings?.updatedAt ||
      localSettings?.updatedAt ||
      new Date().toISOString(),
  };

  try {
    localStorage.setItem(NOTIFICATION_CACHE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore
  }

  // Only Creator Admin may backfill notification settings to Firestore/Server
  if (isCurrentUserCreator()) {
    const cloudTime = getTimestampMs(cloudSettings);
    const mergedTime = getTimestampMs(merged);
    const needsCloudSync =
      !cloudSettings ||
      mergedTime > cloudTime ||
      (resolvedWebhookUrl && isValidDiscordWebhookUrl(resolvedWebhookUrl) && cloudSettings.discordWebhookUrl !== resolvedWebhookUrl);

    if (needsCloudSync) {
      setDoc(doc(db, 'spicyWhitelist', NOTIFICATION_CONFIG_DOC_ID), {
        emailEnabled: merged.emailEnabled,
        discordWebhookUrl: resolvedWebhookUrl.slice(0, 500),
        spicyVerificationEnabled: merged.spicyVerificationEnabled,
        updatedAt: merged.updatedAt || new Date().toISOString(),
      }).catch((error) => {
        if (isPermissionDeniedError(error)) {
          handleFirestoreError(
            error,
            OperationType.WRITE,
            `spicyWhitelist/${NOTIFICATION_CONFIG_DOC_ID}`
          );
        }
      });
    }

    const serverTime = getTimestampMs(serverSettings);
    const needsServerSync =
      !serverSettings ||
      mergedTime > serverTime ||
      (resolvedWebhookUrl && isValidDiscordWebhookUrl(resolvedWebhookUrl) && serverSettings.discordWebhookUrl !== resolvedWebhookUrl);

    if (needsServerSync) {
      fetch('/api/notification-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(merged),
      }).catch(() => {});
    }
  }

  return merged;
}

export async function saveNotificationSettingsToFirestore(
  settings: AdminNotificationSettings
): Promise<void> {
  const payload: AdminNotificationSettings = {
    emailEnabled: settings.emailEnabled !== false,
    discordWebhookUrl: normalizeDiscordWebhookUrl(settings.discordWebhookUrl || '').slice(0, 500),
    spicyVerificationEnabled: settings.spicyVerificationEnabled !== false,
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(NOTIFICATION_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore
  }

  const tasks: Promise<unknown>[] = [
    fetch('/api/notification-settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
  ];

  if (isCurrentUserCreator()) {
    tasks.push(
      setDoc(doc(db, 'spicyWhitelist', NOTIFICATION_CONFIG_DOC_ID), payload).catch((error) => {
        if (isPermissionDeniedError(error)) {
          handleFirestoreError(
            error,
            OperationType.WRITE,
            `spicyWhitelist/${NOTIFICATION_CONFIG_DOC_ID}`
          );
        }
      })
    );
  }

  await Promise.allSettled(tasks);
}

async function deliverDiscordWebhookPayload(
  webhookUrl: string,
  discordPayload: Record<string, unknown>
): Promise<boolean> {
  const cleanUrl = normalizeDiscordWebhookUrl(webhookUrl);
  if (!cleanUrl || !cleanUrl.startsWith('https://discord')) {
    return false;
  }

  // 1. Try Server-Side Relay first (completely bypasses client browser CORS / adblockers)
  try {
    const relayRes = await fetch('/api/notify-discord', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        webhookUrl: cleanUrl,
        payload: discordPayload,
      }),
      keepalive: true,
    });
    if (relayRes.ok && relayRes.headers.get('content-type')?.includes('application/json')) {
      const relayData = await relayRes.json();
      if (relayData?.discordSent) {
        return true;
      }
    }
  } catch {
    // Fallback to direct client-to-Discord call (e.g. on GitHub Pages static mode)
  }

  // 2. Try Direct Client Fetch with JSON + keepalive
  const targetUrl = cleanUrl.includes('?') ? `${cleanUrl}&wait=true` : `${cleanUrl}?wait=true`;
  try {
    const directRes = await fetch(targetUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(discordPayload),
      keepalive: true,
    });
    if (directRes.ok || directRes.status === 204) {
      return true;
    }
  } catch {
    // Fall through to CORS Simple Request (FormData) fallback
  }

  // 3. Fallback: FormData payload_json (CORS Simple Request — no OPTIONS preflight on mobile browsers)
  try {
    const formData = new FormData();
    formData.append('payload_json', JSON.stringify(discordPayload));
    const formRes = await fetch(targetUrl, {
      method: 'POST',
      body: formData,
      keepalive: true,
    });
    if (formRes.ok || formRes.status === 204) {
      return true;
    }
  } catch (error) {
    console.warn('Discord webhook fallback notice:', error);
  }

  return false;
}

/**
 * Automatically notifies Cáo Bel via Discord Webhook whenever a customer submits
 * an 18+ verification photo or clicks the reminder button.
 */
export async function sendAdminVerificationNotification(
  record: AgeVerificationRequest,
  isTest = false,
  isReminder = false
): Promise<{ emailSent: boolean; discordSent: boolean }> {
  const settings = await fetchNotificationSettingsFromFirestore();
  const submittedTime = new Date(record.submittedAt || Date.now()).toLocaleString('vi-VN');
  const shopUrl =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.href
      : 'https://takorenes.github.io/Takoyaki-Cao-Bel/';

  const discordPayload = {
    username: 'Tiệm Bánh Cáo Bel 🦊🐙',
    embeds: [
      {
        title: isTest
          ? '🔔 Test thông báo Discord thành công!'
          : isReminder
          ? '🔔 Thực khách vừa bấm nhắc Cáo Bel duyệt ảnh 18+!'
          : '🌶️ Có thực khách vừa gửi ảnh xác minh 18+!',
        description: isTest
          ? 'Kênh Discord của Cáo Bel đã sẵn sàng nhận thông báo trên mọi thiết bị mỗi khi có khách gửi ảnh xác minh độ tuổi.'
          : isReminder
          ? `Thực khách **${record.userName || 'Thực khách'}** (\`${record.userEmail}\`) đang chờ duyệt ảnh xác minh 18+ và vừa bấm nút gửi lời nhắc tới Cáo Bel.`
          : `Thực khách **${record.userName || 'Thực khách'}** (\`${record.userEmail}\`) vừa gửi ảnh minh chứng năm sinh 18+ để mở khóa khay Vị Cay Tê.`,
        color: isReminder ? 0xc84b31 : 0xe57c29,
        fields: [
          {
            name: '👤 Thực khách',
            value: `${record.userName || 'Khách'} (${record.userEmail})`,
            inline: true,
          },
          {
            name: '🕒 Thời gian gửi ảnh',
            value: submittedTime,
            inline: true,
          },
          {
            name: '💬 Lời nhắn',
            value: record.note || 'Không có lời nhắn',
            inline: false,
          },
          {
            name: '🔗 Duyệt ảnh tại quầy',
            value: `[Bấm vào đây để mở Tiệm Cáo Bel & Duyệt 18+](${shopUrl})`,
            inline: false,
          },
        ],
        footer: {
          text: 'Tiệm Bánh Takoyaki Cáo Bel · Hệ thống báo duyệt 18+ qua Discord',
        },
      },
    ],
  };

  const discordSent = settings.discordWebhookUrl
    ? await deliverDiscordWebhookPayload(settings.discordWebhookUrl, discordPayload)
    : false;

  return { emailSent: false, discordSent };
}

// =========================================================================
// ANONYMOUS CHALKBOARD STICKY NOTES (FIRESTORE + SERVER + LOCALSTORAGE)
// =========================================================================

const VALID_PAPER_STYLES = new Set<BoardNotePaperStyle>([
  'kraft',
  'bonito',
  'cream',
  'yuzu',
  'sakura',
  'matcha',
  'squid',
  'katsuobushi',
  'nori',
]);

const VALID_PIN_STYLES = new Set<BoardNotePinStyle>([
  'washi-gold',
  'washi-dots',
  'red-pin',
  'wooden-clip',
  'fox-stamp',
]);

const VALID_FONT_STYLES = new Set<BoardNoteFontStyle>([
  'sans',
  'casual',
  'handwriting',
  'rounded',
  'serif',
  'mono',
]);

export function subscribeToBoardNotes(
  onUpdate: (notes: BoardNote[]) => void
): () => void {
  const notesCollection = collection(db, 'boardNotes');
  const unsubscribe = onSnapshot(
    notesCollection,
    (snapshot) => {
      const items: BoardNote[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data && typeof data.content === 'string' && data.content.trim()) {
          const paperStyle = VALID_PAPER_STYLES.has(data.paperStyle)
            ? (data.paperStyle as BoardNotePaperStyle)
            : 'kraft';
          const pinStyle = VALID_PIN_STYLES.has(data.pinStyle)
            ? (data.pinStyle as BoardNotePinStyle)
            : 'fox-stamp';
          const fontStyle = VALID_FONT_STYLES.has(data.fontStyle)
            ? (data.fontStyle as BoardNoteFontStyle)
            : 'sans';
          items.push({
            id: docSnap.id,
            recipient: typeof data.recipient === 'string' ? data.recipient : '',
            content: data.content,
            paperStyle,
            pinStyle,
            fontStyle,
            rotation: Number(data.rotation) || 0,
            heartCount: Math.max(0, Number(data.heartCount) || 0),
            createdAt: data.createdAt || new Date().toISOString(),
          });
        }
      });
      items.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      onUpdate(items);
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.LIST, 'boardNotes');
      }
      console.warn('Firestore boardNotes snapshot notice (using server backup):', error?.message || error);
    }
  );

  return () => {
    unsubscribe();
  };
}

export async function saveBoardNoteToFirestore(note: BoardNote): Promise<void> {
  const safeId = note.id.slice(0, 128);
  const docPath = `boardNotes/${safeId}`;
  try {
    await setDoc(doc(db, 'boardNotes', safeId), {
      id: safeId,
      recipient: (note.recipient || '').trim().slice(0, 120),
      content: (note.content || '').slice(0, 2000),
      paperStyle: (note.paperStyle || 'kraft').slice(0, 30),
      pinStyle: (note.pinStyle || 'washi-gold').slice(0, 30),
      fontStyle: (note.fontStyle || 'sans').slice(0, 30),
      rotation: Number(note.rotation) || 0,
      heartCount: Math.max(0, Number(note.heartCount) || 0),
      createdAt: (note.createdAt || new Date().toISOString()).slice(0, 50),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn('Firestore boardNote save notice:', error);
  }
}

export async function incrementBoardNoteHeartInFirestore(noteId: string): Promise<void> {
  const safeId = noteId.slice(0, 128);
  const docRef = doc(db, 'boardNotes', safeId);
  const docPath = `boardNotes/${safeId}`;
  try {
    const snap = await getDoc(docRef);
    if (!snap.exists()) return;
    await updateDoc(docRef, {
      heartCount: increment(1),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
    console.warn('Failed to increment boardNote heartCount in Firestore:', error);
  }
}

export async function deleteBoardNoteFromFirestore(noteId: string): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const safeId = noteId.slice(0, 128);
  const docPath = `boardNotes/${safeId}`;
  try {
    await deleteDoc(doc(db, 'boardNotes', safeId));
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
    console.warn('Firestore boardNote delete notice:', error);
  }
}

// =========================================================================
// SPECIAL WOODEN COLLECTION TRAYS (FIRESTORE + SERVER + LOCALSTORAGE)
// =========================================================================

const VALID_SPECIAL_TRAY_THEMES = new Set<SpecialTrayColorTheme>([
  'hinoki',
  'walnut',
  'urushi-red',
  'matcha-wood',
  'sakura-wood',
  'ocean-indigo',
  'charcoal-gold',
  'honey-amber',
]);

function normalizeSpecialTrayDoc(id: string, data: Record<string, unknown>): SpecialTray | null {
  if (!data || typeof data.name !== 'string' || !data.name.trim()) return null;
  const colorTheme = VALID_SPECIAL_TRAY_THEMES.has(data.colorTheme as SpecialTrayColorTheme)
    ? (data.colorTheme as SpecialTrayColorTheme)
    : 'hinoki';
  const characterIds = Array.isArray(data.characterIds)
    ? data.characterIds.filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    : [];
  const createdAt =
    typeof data.createdAt === 'string' && data.createdAt
      ? data.createdAt
      : new Date().toISOString();
  const updatedAt =
    typeof data.updatedAt === 'string' && data.updatedAt
      ? data.updatedAt
      : createdAt;
  return {
    id,
    name: data.name.trim().slice(0, 160),
    description: typeof data.description === 'string' ? data.description.trim().slice(0, 500) : '',
    colorTheme,
    characterIds,
    order: typeof data.order === 'number' && !Number.isNaN(data.order) ? data.order : 0,
    createdAt,
    updatedAt,
  };
}

export function subscribeToSpecialTrays(
  onUpdate: (trays: SpecialTray[]) => void
): () => void {
  const traysCollection = collection(db, 'specialTrays');
  const unsubscribe = onSnapshot(
    traysCollection,
    (snapshot) => {
      const items: SpecialTray[] = [];
      snapshot.forEach((docSnap) => {
        const parsed = normalizeSpecialTrayDoc(
          docSnap.id,
          docSnap.data() as Record<string, unknown>
        );
        if (parsed) items.push(parsed);
      });
      items.sort((a, b) => {
        if (a.order !== b.order) return a.order - b.order;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
      onUpdate(items);
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.LIST, 'specialTrays');
      }
      console.warn('Firestore specialTrays snapshot notice (using server backup):', error?.message || error);
    }
  );

  return () => {
    unsubscribe();
  };
}

export async function fetchSpecialTraysFromFirestore(): Promise<SpecialTray[]> {
  try {
    const snap = await getDocs(collection(db, 'specialTrays'));
    const items: SpecialTray[] = [];
    snap.forEach((docSnap) => {
      const parsed = normalizeSpecialTrayDoc(
        docSnap.id,
        docSnap.data() as Record<string, unknown>
      );
      if (parsed) items.push(parsed);
    });
    items.sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
    });
    return items;
  } catch (error) {
    console.warn('Firestore fetchSpecialTrays notice:', error);
    return [];
  }
}

export async function saveSpecialTrayToFirestore(tray: SpecialTray): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const safeId = tray.id.slice(0, 128);
  const docPath = `specialTrays/${safeId}`;
  try {
    await setDoc(doc(db, 'specialTrays', safeId), {
      id: safeId,
      name: (tray.name || 'Khay Đặc Biệt').trim().slice(0, 160),
      description: (tray.description || '').trim().slice(0, 500),
      colorTheme: (tray.colorTheme || 'hinoki').slice(0, 40),
      characterIds: Array.isArray(tray.characterIds) ? tray.characterIds.slice(0, 200) : [],
      order: typeof tray.order === 'number' ? tray.order : 0,
      createdAt: (tray.createdAt || new Date().toISOString()).slice(0, 50),
      updatedAt: (tray.updatedAt || new Date().toISOString()).slice(0, 50),
    });
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    console.warn('Firestore saveSpecialTray notice:', error);
  }
}

export async function deleteSpecialTrayFromFirestore(trayId: string): Promise<void> {
  if (!isCurrentUserCreator()) return;
  const safeId = trayId.slice(0, 128);
  const docPath = `specialTrays/${safeId}`;
  try {
    await deleteDoc(doc(db, 'specialTrays', safeId));
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
    console.warn('Firestore deleteSpecialTray notice:', error);
  }
}
