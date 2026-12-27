'use strict';

const DOCS_KEY = 'arga.docs.v1';
const MEMBERS_KEY = 'arga.members.v1';
const PROFILE_KEY = 'arga.profile.v1';
const THEME_KEY = 'arga.theme.v1';
const REMIND_FORMAT_KEY = 'arga.remindformat.v1';
const REMINDER_KEY = 'arga.reminder.v1';
const TOMBSTONES_KEY = 'arga.tombstones.v1';
const DRIVE_TOKEN_KEY = 'arga.drive.token.v1';
const DRIVE_SYNC_KEY = 'arga.drive.sync.v1';
const DRIVE_CLIENT_ID = '665128095484-ujo37kpnm97squ83vsg44070n67fl4tt.apps.googleusercontent.com';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
const DRIVE_FOLDER_NAME = 'ArGa - Arsip Keluarga';
const DRIVE_FILE_NAME = 'arga-arsip.json';
const DRIVE_AUTH_PAGE = 'https://ardian7984.github.io/ArGa-Arsip-Keluarga/drive-auth.html';
const DRIVE_ONBOARD_KEY = 'arga.drive.onboarded.v1';
const APP_RELEASE_REPO = 'ardian7984/ArGa-Arsip-Keluarga';
const APP_RELEASE_TAG = 'apk-terbaru';
const GIS_SCRIPT_URL = 'https://accounts.google.com/gsi/client';
const SEARCH_FP_KEY = 'arga.search.v1.fp';
const NAME_MIGRATION_KEY = 'arga.names.wijaya.v1';
const LOCK_KEY = 'arga.lock.v1';
const VIEW_KEY = 'arga.view.v1';
const DEFAULT_NAME = 'Ardian Wijaya';
const FILE_DB = 'arga-files';
const FILE_STORE = 'files';
const SEARCH_STORE = 'search';
const DB_VERSION = 2;
const OCR_SCRIPT_URL = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';

const DOC_PATTERNS = [
  [/kartu\s+tanda\s+penduduk|\bnik\b|gol(?:ongan)?\s+darah/i, 'KTP'],
  [/kartu\s+keluarga|\bkk\b|kepala\s+keluarga/i, 'Kartu Keluarga'],
  [/surat\s+izin\s+mengemudi|\bsim\b/i, 'SIM'],
  [/surat\s+tanda\s+nomor\s+kendaraan|\bstnk\b/i, 'STNK'],
  [/\bbpjs\b|jaminan\s+kesehatan/i, 'Kartu BPJS'],
  [/paspor|passport/i, 'Paspor'],
  [/ijazah/i, 'Ijazah'],
  [/sertifikat/i, 'Sertifikat'],
  [/\bnpwp\b|nomor\s+pokok\s+wajib\s+pajak/i, 'NPWP'],
  [/buku\s+tabungan|rekening/i, 'Buku Tabungan'],
];

const CATEGORIES = [
  { id: 'identitas', name: 'Identitas & Kependudukan', icon: 'id-card' },
  { id: 'keuangan', name: 'Keuangan', icon: 'wallet' },
  { id: 'properti', name: 'Properti', icon: 'home' },
  { id: 'pendidikan', name: 'Pendidikan', icon: 'cap' },
  { id: 'kesehatan', name: 'Kesehatan', icon: 'heart' },
  { id: 'transportasi', name: 'Transportasi', icon: 'car' },
  { id: 'sertifikat', name: 'Sertifikat', icon: 'medal' },
  { id: 'berharga', name: 'Surat Berharga', icon: 'bond' },
  { id: 'keputusan', name: 'Surat Keputusan (SK)', icon: 'decree' },
];

const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((category) => [category.id, category]));

const ICONS = {
  'id-card': '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.8" cy="10.8" r="2.1"/><path d="M5.8 16c.6-1.3 1.7-2 3-2s2.4.7 3 2"/><path d="M14.2 10h4.2"/><path d="M14.2 13.6h4.2"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3.5"/><path d="M16 12.5h3.2"/><circle cx="16" cy="12.5" r="1.1" fill="currentColor" stroke="none"/>',
  home: '<path d="M3.5 10.8 12 4l8.5 6.8"/><path d="M5.5 9.8V19a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.8"/><path d="M10 20v-5.2h4V20"/>',
  cap: '<path d="M21.4 9.2 12 4.6 2.6 9.2 12 13.8z"/><path d="M6.5 11.2v4.6c0 1.5 2.5 2.7 5.5 2.7s5.5-1.2 5.5-2.7v-4.6"/><path d="M21.4 9.2v5.3"/>',
  heart: '<path d="M12 20s-7.5-4.3-7.5-9.8A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.8C19.5 15.7 12 20 12 20z"/><path d="M7.3 12.3h2.4l1.1-2 1.6 3.2 1.1-1.2h3.2"/>',
  car: '<path d="M4.5 16.5v-4l1.7-4.2A2 2 0 0 1 8 7h8a2 2 0 0 1 1.8 1.3l1.7 4.2v4"/><circle cx="7.5" cy="16.8" r="1.7"/><circle cx="16.5" cy="16.8" r="1.7"/><path d="M4.5 12.8h15"/>',
  medal: '<circle cx="12" cy="9" r="5.5"/><path d="m8.9 13.6-1.6 6.4 4.7-2.5 4.7 2.5-1.6-6.4"/><path d="m9.8 9.1 1.5 1.5 3-3"/>',
  bond: '<rect x="4.5" y="4.5" width="15" height="15" rx="2"/><path d="M8 8.5h8"/><path d="M8 11.5h4.5"/><circle cx="14.8" cy="15.2" r="2.1"/><path d="m13.4 16.9-.5 2.2 1.9-.9 1.9.9-.5-2.2"/>',
  decree: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5"/><path d="M8.6 11.8h6.8"/><path d="M8.6 14.6h4.2"/><circle cx="15.2" cy="16.4" r="2.3"/><path d="m14.1 16.4.8.8 1.4-1.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  file: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5"/><path d="M8.8 12.5h6.4"/><path d="M8.8 16h4.2"/>',
  image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="8.8" cy="10" r="1.5"/><path d="m5 17.5 4.3-4 3.3 3 2.4-2.2 3.5 3.2"/>',
  inbox: '<path d="M4 13.5 6.2 6.2A2 2 0 0 1 8.1 4.8h7.8a2 2 0 0 1 1.9 1.4L20 13.5"/><path d="M4 13.5h3.8l1 2.3h6.4l1-2.3H20v4.2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/>',
};

const EXPIRY_RULES = [
  [/surat\s+izin\s+mengemudi|\bsim\b/i, 5],
  [/surat\s+tanda\s+nomor\s+kendaraan|\bstnk\b/i, 1],
  [/paspor|passport/i, 10],
  [/kartu\s+tanda\s+penduduk|\bktp\b|kartu\s+keluarga|\bkk\b|\bbpjs\b|ijazah|akta|sertifikat|\bnpwp\b/i, null],
];

const SAMPLE_DOCS = [
  { id: 'doc-1', name: 'KTP', owner: 'Ardian Wijaya', category: 'identitas', type: 'image', tags: ['ktp', 'identitas'], daysAgo: 420, years: null },
  { id: 'doc-2', name: 'SIM C', owner: 'Ardian Wijaya', category: 'identitas', type: 'image', tags: ['sim', 'kendaraan'], daysAgo: 210, years: 5 },
  { id: 'doc-3', name: 'Kartu Keluarga', owner: 'Keluarga Wijaya', category: 'identitas', type: 'pdf', tags: ['kk', 'kependudukan'], daysAgo: 900, years: null },
  { id: 'doc-4', name: 'Buku Tabungan', owner: 'Ardian Wijaya', category: 'keuangan', type: 'pdf', tags: ['bank', 'tabungan'], daysAgo: 760, years: null },
  { id: 'doc-5', name: 'Sertifikat Rumah', owner: 'Ardian Wijaya', category: 'properti', type: 'pdf', tags: ['shm', 'rumah'], daysAgo: 1300, years: null },
  { id: 'doc-6', name: 'Ijazah S1', owner: 'Ardian Wijaya', category: 'pendidikan', type: 'pdf', tags: ['ijazah', 'kuliah'], daysAgo: 1500, years: null },
  { id: 'doc-7', name: 'Transkrip Nilai', owner: 'Ardian Wijaya', category: 'pendidikan', type: 'pdf', tags: ['transkrip', 'nilai'], daysAgo: 1490, years: null },
  { id: 'doc-8', name: 'Kartu BPJS', owner: 'Ardian Wijaya', category: 'kesehatan', type: 'image', tags: ['bpjs', 'asuransi'], daysAgo: 1100, years: null },
  { id: 'doc-9', name: 'STNK Honda Beat', owner: 'Ardian Wijaya', category: 'transportasi', type: 'image', tags: ['stnk', 'motor'], daysAgo: 340, years: 1 },
  { id: 'doc-10', name: 'Sertifikat Pelatihan', owner: 'Ardian Wijaya', category: 'sertifikat', type: 'pdf', tags: ['pelatihan', 'kursus'], daysAgo: 600, years: null },
];

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function addYears(date, years) {
  return new Date(date.getFullYear() + years, date.getMonth(), date.getDate());
}

function formatDateOnly(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateOnly(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateText(date) {
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function suggestionForName(name) {
  const text = String(name || '');
  if (!text.trim()) return null;
  for (const [pattern, years] of EXPIRY_RULES) {
    if (pattern.test(text)) {
      return years === null ? { lifetime: true } : { years };
    }
  }
  return null;
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Penyimpanan tidak tersedia: data tetap hidup selama sesi.
  }
}

function openFileDB() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('indexeddb-unavailable'));
      return;
    }
    const request = indexedDB.open(FILE_DB, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(FILE_STORE)) db.createObjectStore(FILE_STORE);
      if (!db.objectStoreNames.contains(SEARCH_STORE)) {
        const store = db.createObjectStore(SEARCH_STORE, { keyPath: 'id' });
        store.createIndex('category', 'category', { unique: false });
        store.createIndex('createdTs', 'createdTs', { unique: false });
        store.createIndex('expiresTs', 'expiresTs', { unique: false });
        store.createIndex('nameKey', 'nameKey', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveFileBlob(id, file) {
  const db = await openFileDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(FILE_STORE, 'readwrite');
    tx.objectStore(FILE_STORE).put(file, id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function readFileBlob(id) {
  const db = await openFileDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(FILE_STORE, 'readonly');
    const request = tx.objectStore(FILE_STORE).get(id);
    request.onsuccess = () => {
      db.close();
      resolve(request.result instanceof Blob ? request.result : null);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

async function deleteFileBlob(id) {
  const db = await openFileDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(FILE_STORE, 'readwrite');
    tx.objectStore(FILE_STORE).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function readAllFiles() {
  const db = await openFileDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(FILE_STORE, 'readonly');
    const store = tx.objectStore(FILE_STORE);
    const keysReq = store.getAllKeys();
    const valsReq = store.getAll();
    tx.oncomplete = () => {
      const map = new Map();
      const keys = keysReq.result || [];
      const vals = valsReq.result || [];
      keys.forEach((key, index) => {
        if (vals[index] instanceof Blob) map.set(String(key), vals[index]);
      });
      db.close();
      resolve(map);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

async function clearAllFiles() {
  const db = await openFileDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(FILE_STORE, 'readwrite');
    tx.objectStore(FILE_STORE).clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

/* Indeks pencarian IndexedDB */

let searchDb = null;
let searchReady = false;
let categoryCounts = new Map();
let allRenderSeq = 0;
let categoryRenderSeq = 0;

function docsFingerprint() {
  return docs
    .map((doc) => [
      doc.id,
      doc.name,
      doc.owner,
      doc.category,
      Array.isArray(doc.tags) ? doc.tags.join(',') : '',
      doc.note || '',
      doc.createdAt || '',
      doc.expiresAt || '',
      doc.type || '',
    ].join('\u0001'))
    .join('\u0002');
}

function indexRecordFor(doc) {
  const category = CATEGORY_MAP[doc.category];
  const tags = Array.isArray(doc.tags) ? doc.tags : [];
  const expiresTs = urgencyTs(doc);
  return {
    id: doc.id,
    category: doc.category,
    nameKey: String(doc.name || '').toLowerCase(),
    createdTs: docTimestamp(doc),
    expiresTs: Number.isFinite(expiresTs) ? expiresTs : 9007199254740991,
    text: [
      doc.name,
      doc.owner,
      category ? category.name : '',
      ...tags,
    ].join(' ').toLowerCase(),
    data: { ...doc },
  };
}

function rebuildSearchIndex() {
  return new Promise((resolve, reject) => {
    const tx = searchDb.transaction(SEARCH_STORE, 'readwrite');
    const store = tx.objectStore(SEARCH_STORE);
    store.clear();
    for (const doc of docs) store.put(indexRecordFor(doc));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

function readCategoryCounts() {
  return new Promise((resolve, reject) => {
    const tx = searchDb.transaction(SEARCH_STORE, 'readonly');
    const index = tx.objectStore(SEARCH_STORE).index('category');
    const counts = new Map();
    let pending = CATEGORIES.length;
    for (const category of CATEGORIES) {
      const request = index.count(IDBKeyRange.only(category.id));
      request.onsuccess = () => {
        counts.set(category.id, request.result);
        pending -= 1;
        if (pending === 0) resolve(counts);
      };
      request.onerror = () => reject(request.error);
    }
  });
}

async function syncSearchIndex() {
  try {
    if (!searchDb) searchDb = await openFileDB();
    const fingerprint = docsFingerprint();
    if (loadJSON(SEARCH_FP_KEY, '') !== fingerprint) {
      await rebuildSearchIndex();
      saveJSON(SEARCH_FP_KEY, fingerprint);
    }
    categoryCounts = await readCategoryCounts();
    searchReady = true;
  } catch (error) {
    searchReady = false;
    categoryCounts = new Map();
  }
}

function querySearchIndex({ tokens, category, sort }) {
  return new Promise((resolve, reject) => {
    if (!searchDb) {
      reject(new Error('index-unavailable'));
      return;
    }
    const tx = searchDb.transaction(SEARCH_STORE, 'readonly');
    const store = tx.objectStore(SEARCH_STORE);
    const indexName = sort === 'urgent' ? 'expiresTs' : sort === 'az' ? 'nameKey' : 'createdTs';
    const direction = sort === 'urgent' || sort === 'az' ? 'next' : 'prev';
    const results = [];
    const request = store.index(indexName).openCursor(null, direction);
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) {
        resolve(results);
        return;
      }
      const record = cursor.value;
      if (
        (category === 'all' || record.category === category) &&
        (tokens.length === 0 || tokens.every((token) => record.text.includes(token)))
      ) {
        results.push(record.data);
      }
      cursor.continue();
    };
    request.onerror = () => reject(request.error);
  });
}

function stripUpdatedAt(doc) {
  const copy = { ...doc };
  delete copy.updatedAt;
  return JSON.stringify(copy);
}

function recordTombstones(ids) {
  if (!Array.isArray(ids) || !ids.length) return;
  const now = Date.now();
  const list = loadTombstones().filter((item) => !ids.includes(item.id));
  for (const id of ids) list.push({ id, ts: now });
  saveTombstones(list);
}

async function replaceDocs(nextDocs, options = {}) {
  let next = nextDocs;
  if (!options.fromSync) {
    const nowIso = new Date().toISOString();
    const previous = new Map(docs.map((doc) => [doc.id, doc]));
    next = nextDocs.map((doc) => {
      const prev = previous.get(doc.id);
      if (!prev) return { ...doc, updatedAt: nowIso };
      if (stripUpdatedAt(prev) !== stripUpdatedAt(doc)) return { ...doc, updatedAt: nowIso };
      return doc;
    });
    const nextIds = new Set(next.map((doc) => doc.id));
    const removed = docs.filter((doc) => !nextIds.has(doc.id)).map((doc) => doc.id);
    if (removed.length) recordTombstones(removed);
  }
  docs = next;
  saveJSON(DOCS_KEY, docs);
  await syncSearchIndex();
}

let ocrScriptPromise = null;

function loadOcrScript() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  if (!ocrScriptPromise) {
    ocrScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = OCR_SCRIPT_URL;
      script.async = true;
      script.onload = () => {
        if (window.Tesseract) resolve(window.Tesseract);
        else reject(new Error('ocr-unavailable'));
      };
      script.onerror = () => reject(new Error('ocr-load-failed'));
      document.head.appendChild(script);
    }).catch((error) => {
      ocrScriptPromise = null;
      throw error;
    });
  }
  return ocrScriptPromise;
}

function guessDocName(text, fileName) {
  for (const [pattern, label] of DOC_PATTERNS) {
    if (pattern.test(text)) return label;
  }
  const firstLine = text
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .find((line) => line.length >= 3 && line.length <= 40);
  if (firstLine) return firstLine;
  const base = (fileName || '').replace(/\.[^.]+$/, '').trim();
  return base.slice(0, 60) || 'Dokumen';
}

function parseTags(raw) {
  const seen = new Set();
  const tags = [];
  for (const part of String(raw || '').split(',')) {
    const tag = part.trim().replace(/^#+/, '').toLowerCase();
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    tags.push(tag.slice(0, 24));
    if (tags.length >= 8) break;
  }
  return tags;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function buildSeedDocs() {
  const today = startOfToday();
  return SAMPLE_DOCS.map(({ daysAgo, years, ...doc }) => {
    const created = addDays(today, -(daysAgo || 0));
    return {
      ...doc,
      tags: [...doc.tags],
      createdAt: created.toISOString(),
      expiresAt: years == null ? null : formatDateOnly(addYears(created, years)),
    };
  });
}

function normalizeDocs(list) {
  let changed = false;
  const out = list.map((doc) => {
    if (Object.prototype.hasOwnProperty.call(doc, 'expiresAt')) return doc;
    changed = true;
    const suggestion = suggestionForName(doc.name || '');
    const base = doc.createdAt ? new Date(doc.createdAt) : startOfToday();
    const expiresAt = suggestion && !suggestion.lifetime
      ? formatDateOnly(addYears(base, suggestion.years))
      : null;
    return { ...doc, expiresAt };
  });
  if (changed) saveJSON(DOCS_KEY, out);
  return out;
}

function loadDocs() {
  const stored = loadJSON(DOCS_KEY, null);
  if (Array.isArray(stored)) return normalizeDocs(stored);
  const seeded = buildSeedDocs();
  saveJSON(DOCS_KEY, seeded);
  return seeded;
}

function loadMembers() {
  const stored = loadJSON(MEMBERS_KEY, null);
  if (Array.isArray(stored)) {
    return stored
      .filter((member) => member && typeof member === 'object' && typeof member.name === 'string' && member.name.trim())
      .map((member, index) => ({
        id: typeof member.id === 'string' && member.id ? member.id : `member-${index}`,
        name: member.name.trim().slice(0, 48),
        role: typeof member.role === 'string' ? member.role.trim().slice(0, 32) : '',
        updatedAt: typeof member.updatedAt === 'string' ? member.updatedAt : '',
      }));
  }
  return [];
}

function saveMembers() {
  saveJSON(MEMBERS_KEY, members);
}

function normalizeMemberName(name) {
  return String(name || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

function sanitizeSyncedMember(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const name = typeof raw.name === 'string' ? raw.name.trim().replace(/\s+/g, ' ').slice(0, 48) : '';
  if (!name) return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `member-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    role: typeof raw.role === 'string' ? raw.role.trim().slice(0, 32) : '',
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
  };
}

function mergeMemberLists(localList, remoteList) {
  const byName = new Map();
  const add = (raw) => {
    const member = sanitizeSyncedMember(raw);
    if (!member) return;
    const key = normalizeMemberName(member.name);
    const existing = byName.get(key);
    if (!existing) {
      byName.set(key, member);
      return;
    }
    const existingTs = existing.updatedAt ? Date.parse(existing.updatedAt) || 0 : 0;
    const candidateTs = member.updatedAt ? Date.parse(member.updatedAt) || 0 : 0;
    if (candidateTs > existingTs) {
      byName.set(key, member);
      return;
    }
    if (candidateTs === existingTs && !existing.role && member.role) {
      byName.set(key, { ...existing, role: member.role });
    }
  };
  for (const member of localList || []) add(member);
  for (const member of remoteList || []) add(member);
  return [...byName.values()];
}

function memberInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function docsForMember(member) {
  return docs.filter((doc) => String(doc.owner || '').trim().toLowerCase() === member.name.trim().toLowerCase());
}

function needsAttention(doc) {
  const info = expiryInfo(doc);
  if (!info) return false;
  return info.expired || info.days <= reminder.warnDays;
}

function loadTheme() {
  const stored = loadJSON(THEME_KEY, null);
  return stored === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme) {
  const next = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', next === 'dark' ? '#151d2d' : '#e9eff9');
}

function refreshThemeUi() {
  if (!themeToggle) return;
  const dark = document.documentElement.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
  if (themeStatus) {
    themeStatus.textContent = dark
      ? 'Aktif — tampilan biru gelap.'
      : 'Nonaktif — tampilan biru-putih.';
  }
}

function setTheme(theme) {
  applyTheme(theme);
  saveJSON(THEME_KEY, theme === 'dark' ? 'dark' : 'light');
  refreshThemeUi();
}

function loadProfile() {
  const stored = loadJSON(PROFILE_KEY, null);
  const name = stored && typeof stored.name === 'string' ? stored.name.trim() : '';
  return { name: name || DEFAULT_NAME };
}

function loadViewPrefs() {
  const prefs = { layout: 'card', showNote: true, showTags: true, sort: 'newest' };
  const stored = loadJSON(VIEW_KEY, null);
  if (!stored || typeof stored !== 'object') return prefs;
  if (stored.layout === 'compact' || stored.layout === 'card') prefs.layout = stored.layout;
  if (typeof stored.showNote === 'boolean') prefs.showNote = stored.showNote;
  if (typeof stored.showTags === 'boolean') prefs.showTags = stored.showTags;
  if (stored.sort === 'newest' || stored.sort === 'urgent' || stored.sort === 'az') prefs.sort = stored.sort;
  return prefs;
}

function loadReminder() {
  const stored = loadJSON(REMINDER_KEY, null);
  const base = { urgentDays: 30, warnDays: 90, notify: false, dismissed: '', notified: {} };
  if (!stored || typeof stored !== 'object') return base;
  const urgent = Number(stored.urgentDays);
  const warn = Number(stored.warnDays);
  const validUrgent = Number.isInteger(urgent) && urgent >= 1 && urgent <= 365 ? urgent : base.urgentDays;
  const validWarn = Number.isInteger(warn) && warn >= 1 && warn <= 365 && warn >= validUrgent ? warn : Math.max(validUrgent, base.warnDays);
  return {
    urgentDays: validUrgent,
    warnDays: validWarn,
    notify: Boolean(stored.notify),
    dismissed: typeof stored.dismissed === 'string' ? stored.dismissed : '',
    notified: stored.notified && typeof stored.notified === 'object' ? stored.notified : {},
  };
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

function greetingText() {
  const hour = new Date().getHours();
  if (hour >= 4 && hour < 11) return 'Selamat pagi';
  if (hour >= 11 && hour < 15) return 'Selamat siang';
  if (hour >= 15 && hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function migrateLegacyNames() {
  try {
    if (localStorage.getItem(NAME_MIGRATION_KEY)) return;
    const legacy = {
      'Aditya Frilly Hermawan': 'Ardian Wijaya',
      'Keluarga Hermawan': 'Keluarga Wijaya',
    };
    const rename = (value) => {
      if (typeof value !== 'string') return value;
      const trimmed = value.trim();
      return legacy[trimmed] || value;
    };

    const rawDocs = loadJSON(DOCS_KEY, null);
    if (Array.isArray(rawDocs)) {
      const nowIso = new Date().toISOString();
      let changed = false;
      const nextDocs = rawDocs.map((doc) => {
        if (!doc || typeof doc !== 'object') return doc;
        const owner = rename(doc.owner);
        if (owner !== doc.owner) {
          changed = true;
          return { ...doc, owner, updatedAt: nowIso };
        }
        return doc;
      });
      if (changed) saveJSON(DOCS_KEY, nextDocs);
    }

    const rawMembers = loadJSON(MEMBERS_KEY, null);
    if (Array.isArray(rawMembers)) {
      let changed = false;
      const nextMembers = rawMembers.map((member) => {
        if (!member || typeof member !== 'object') return member;
        const name = rename(member.name);
        if (name !== member.name) {
          changed = true;
          return { ...member, name };
        }
        return member;
      });
      if (changed) saveJSON(MEMBERS_KEY, nextMembers);
    }

    const rawProfile = loadJSON(PROFILE_KEY, null);
    if (rawProfile && typeof rawProfile === 'object') {
      const name = rename(rawProfile.name);
      if (name !== rawProfile.name) saveJSON(PROFILE_KEY, { ...rawProfile, name });
    }

    localStorage.setItem(NAME_MIGRATION_KEY, '1');
  } catch (error) {
    // Gagal migrasi nama: biarkan data apa adanya.
  }
}

migrateLegacyNames();

let docs = loadDocs();
let members = loadMembers();
let profile = loadProfile();
let reminder = loadReminder();
let query = '';
let allQuery = '';
let allCategory = 'all';
let allMember = 'all';
let viewPrefs = loadViewPrefs();
let allSort = viewPrefs.sort;
let focusAllSearch = false;

function saveViewPrefs(patch) {
  viewPrefs = { ...viewPrefs, ...patch };
  saveJSON(VIEW_KEY, viewPrefs);
}

const ALL_SORTS = {
  newest: {
    compare: (a, b) => docTimestamp(b) - docTimestamp(a),
  },
  urgent: {
    compare: (a, b) => urgencyTs(a) - urgencyTs(b),
  },
  az: {
    compare: (a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'id', { sensitivity: 'base' }),
  },
};

const homeView = document.getElementById('view-home');
const reminderPanel = document.getElementById('reminder-panel');
const reminderSettingsBtn = document.getElementById('reminder-settings-btn');
const reminderDialog = document.getElementById('reminder-dialog');
const reminderForm = document.getElementById('reminder-form');
const reminderClose = document.getElementById('reminder-close');
const reminderCancel = document.getElementById('reminder-cancel');
const reminderUrgent = document.getElementById('reminder-urgent');
const reminderWarn = document.getElementById('reminder-warn');
const reminderError = document.getElementById('reminder-error');
const notifyStatus = document.getElementById('notify-status');
const notifyToggle = document.getElementById('notify-toggle');
const notifyTest = document.getElementById('notify-test');
const settingsBtn = document.getElementById('settings-btn');
const settingsDialog = document.getElementById('settings-dialog');
const settingsClose = document.getElementById('settings-close');
const settingsError = document.getElementById('settings-error');
const settingsStatus = document.getElementById('settings-status');
const themeToggle = document.getElementById('theme-toggle');
const themeStatus = document.getElementById('theme-status');
const exportBtn = document.getElementById('export-btn');
const importBtn = document.getElementById('import-btn');
const importFile = document.getElementById('import-file');
const shareBtn = document.getElementById('share-btn');
const confirmImportDialog = document.getElementById('confirm-import-dialog');
const confirmImportText = document.getElementById('confirm-import-text');
const confirmImportCancel = document.getElementById('confirm-import-cancel');
const confirmImportYes = document.getElementById('confirm-import-yes');
const categoryView = document.getElementById('view-category');
const allView = document.getElementById('view-all');
const searchInput = document.getElementById('search-input');
const searchClear = document.getElementById('search-clear');
const greetingTime = document.getElementById('greeting-time');
const greetingName = document.getElementById('greeting-name');
const editNameBtn = document.getElementById('edit-name-btn');
const totalCount = document.getElementById('total-count');
const categoryGrid = document.getElementById('category-grid');
const categoryBack = document.getElementById('category-back');
const categoryHero = document.getElementById('category-hero');
const categoryDocs = document.getElementById('category-docs');
const allCount = document.getElementById('all-count');
const allSearch = document.getElementById('all-search');
const allSearchClear = document.getElementById('all-search-clear');
const allChips = document.getElementById('all-chips');
const allMemberChips = document.getElementById('all-member-chips');
const openMembersBtn = document.getElementById('open-members');
const membersView = document.getElementById('view-members');
const membersBack = document.getElementById('members-back');
const memberList = document.getElementById('member-list');
const memberAddBtn = document.getElementById('member-add');
const memberDialog = document.getElementById('member-dialog');
const memberForm = document.getElementById('member-form');
const memberClose = document.getElementById('member-close');
const memberCancel = document.getElementById('member-cancel');
const memberName = document.getElementById('member-name');
const memberRole = document.getElementById('member-role');
const memberError = document.getElementById('member-error');
const familyView = document.getElementById('view-family');
const familyBack = document.getElementById('family-back');
const familyBody = document.getElementById('family-body');
const openFamilyBtn = document.getElementById('open-family');
const scanView = document.getElementById('view-scan');
const scanBack = document.getElementById('scan-back');
const scanCapture = document.getElementById('scan-capture');
const scanStage = document.getElementById('scan-stage');
const scanVideo = document.getElementById('scan-video');
const scanHint = document.getElementById('scan-hint');
const scanEditHint = document.getElementById('scan-edit-hint');
const scanEdit = document.getElementById('scan-edit');
const scanEditStage = document.getElementById('scan-edit-stage');
const scanBaseCanvas = document.getElementById('scan-base-canvas');
const scanOverlayCanvas = document.getElementById('scan-overlay-canvas');
const scanGalleryInput = document.getElementById('scan-gallery-input');
const scanGalleryBtn = document.getElementById('scan-gallery');
const scanShutterBtn = document.getElementById('scan-shutter');
const scanRotateBtn = document.getElementById('scan-rotate');
const scanEditActions = document.getElementById('scan-edit-actions');
const scanRetakeBtn = document.getElementById('scan-retake');
const scanUseBtn = document.getElementById('scan-use');
const openScanBtn = document.getElementById('open-scan');
const allSortSelect = document.getElementById('all-sort');
const allDocs = document.getElementById('all-docs');
const viewSettingsBtn = document.getElementById('view-settings-btn');
const viewDialog = document.getElementById('view-dialog');
const viewClose = document.getElementById('view-close');
const viewDone = document.getElementById('view-done');
const viewSortSelect = document.getElementById('view-sort');
const viewLayoutButtons = Array.from(document.querySelectorAll('[data-view-layout]'));
const viewShowNote = document.getElementById('view-show-note');
const viewShowTags = document.getElementById('view-show-tags');
const statsCard = document.getElementById('stats-card');
const detailView = document.getElementById('view-detail');
const detailBack = document.getElementById('detail-back');
const detailTitle = document.getElementById('detail-title');
const detailPreview = document.getElementById('detail-preview');
const detailSummary = document.getElementById('detail-summary');
const detailMeta = document.getElementById('detail-meta');
const detailAttach = document.getElementById('detail-attach');
const detailAnnual = document.getElementById('detail-annual');
const detailNav = document.getElementById('detail-nav');
const detailOpen = document.getElementById('detail-open');
const detailShare = document.getElementById('detail-share');
const detailRemind = document.getElementById('detail-remind');
const detailDelete = document.getElementById('detail-delete');
const remindDialog = document.getElementById('remind-dialog');
const remindClose = document.getElementById('remind-close');
const remindPreview = document.getElementById('remind-preview');
const remindError = document.getElementById('remind-error');
const remindStatus = document.getElementById('remind-status');
const remindShareBtn = document.getElementById('remind-share');
const remindWaBtn = document.getElementById('remind-wa');
const remindEmailBtn = document.getElementById('remind-email');
const remindCopyBtn = document.getElementById('remind-copy');
const reminderFormatSelect = document.getElementById('reminder-format');
const confirmDeleteDialog = document.getElementById('confirm-delete-dialog');
const confirmDeleteText = document.getElementById('confirm-delete-text');
const confirmDeleteCancel = document.getElementById('confirm-delete-cancel');
const confirmDeleteYes = document.getElementById('confirm-delete-yes');
const navHome = document.getElementById('nav-home');
const navAll = document.getElementById('nav-all');
const navPlus = document.getElementById('nav-plus');
const nameDialog = document.getElementById('name-dialog');
const nameForm = document.getElementById('name-form');
const nameInput = document.getElementById('name-input');
const nameCancel = document.getElementById('name-cancel');
const addDialog = document.getElementById('add-dialog');
const addDialogTitle = document.getElementById('add-dialog-title');
const addSub = document.getElementById('add-sub');
const addFileField = document.getElementById('add-file-field');
const addForm = document.getElementById('add-form');
const addClose = document.getElementById('add-close');
const addCancel = document.getElementById('add-cancel');
const addFile = document.getElementById('add-file');
const uploadBtnLabel = document.getElementById('upload-btn-label');
const confirmReplaceDialog = document.getElementById('confirm-replace-dialog');
const confirmReplaceText = document.getElementById('confirm-replace-text');
const confirmReplaceCancel = document.getElementById('confirm-replace-cancel');
const confirmReplaceYes = document.getElementById('confirm-replace-yes');
const fileName = document.getElementById('file-name');
const filePreview = document.getElementById('file-preview');
const ocrStatus = document.getElementById('ocr-status');
const addName = document.getElementById('add-name');
const addNote = document.getElementById('add-note');
const addCategory = document.getElementById('add-category');
const expiryModeDate = document.getElementById('expiry-mode-date');
const expiryModeLife = document.getElementById('expiry-mode-life');
const expiryDateWrap = document.getElementById('expiry-date-wrap');
const addExpiryDate = document.getElementById('add-expiry-date');
const expiryHint = document.getElementById('expiry-hint');
const addOwner = document.getElementById('add-owner');
const ownerSuggestions = document.getElementById('owner-suggestions');
const addTags = document.getElementById('add-tags');
const attachField = document.getElementById('attach-field');
const attachInput = document.getElementById('attach-input');
const attachCount = document.getElementById('attach-count');
const attachList = document.getElementById('attach-list');
const confirmAttachDialog = document.getElementById('confirm-attach-dialog');
const confirmAttachText = document.getElementById('confirm-attach-text');
const confirmAttachCancel = document.getElementById('confirm-attach-cancel');
const confirmAttachYes = document.getElementById('confirm-attach-yes');

function attachmentBlobId(attachmentId) {
  return `attach:${attachmentId}`;
}

function normalizeAttachments(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item) => item && typeof item === 'object' && typeof item.id === 'string' && item.id.trim())
    .map((item) => ({
      id: item.id.trim(),
      name: typeof item.name === 'string' && item.name.trim() ? item.name.trim().slice(0, 80) : 'Lampiran',
      type: item.type === 'pdf' ? 'pdf' : 'image',
      size: Number.isFinite(Number(item.size)) ? Number(item.size) : 0,
      addedAt: typeof item.addedAt === 'string' ? item.addedAt : '',
    }));
}

async function readAttachmentBlob(attachmentId) {
  return readFileBlob(attachmentBlobId(attachmentId));
}

async function deleteAttachmentBlob(attachmentId) {
  return deleteFileBlob(attachmentBlobId(attachmentId)).catch(() => {});
}

function attachmentsOf(doc) {
  return normalizeAttachments(doc && doc.attachments);
}

function renderAttachEditList() {
  if (!attachList || !attachCount) return;
  const doc = editingDoc;
  const existing = doc ? attachmentsOf(doc).filter((item) => !pendingAttachmentRemovals.includes(item.id)) : [];
  const items = [
    ...existing.map((item) => ({ ...item, pending: false })),
    ...pendingAttachments.map((item) => ({ ...item, pending: true })),
  ];
  attachCount.textContent = items.length
    ? `${items.length} lampiran${pendingAttachments.length ? ` · ${pendingAttachments.length} baru` : ''}`
    : 'Belum ada lampiran';
  if (!items.length) {
    attachList.innerHTML = '';
    return;
  }
  attachList.innerHTML = items.map((item) => `
    <li class="attach-edit-item">
      <span class="attach-pill" aria-hidden="true">${item.type === 'pdf' ? 'PDF' : 'IMG'}</span>
      <span class="attach-edit-text">
        <strong>${escapeHtml(item.name)}</strong>
        <span>${item.pending ? 'Lampiran baru' : formatBytes(item.size) || 'Lampiran tersimpan'}</span>
      </span>
      <button class="attach-remove" type="button" data-attach-remove="${escapeHtml(item.pending ? '' : item.id)}" data-attach-new="${item.pending ? escapeHtml(item.id) : ''}" aria-label="Hapus lampiran ${escapeHtml(item.name)}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 6.5 11 11"/><path d="m17.5 6.5-11 11"/></svg>
      </button>
    </li>`).join('');
}

attachInput.addEventListener('change', () => {
  if (!editingDoc) return;
  const files = Array.from(attachInput.files || []);
  for (const file of files) {
    const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    const isImage = file.type.startsWith('image/');
    if (!isPdf && !isImage) continue;
    if (pendingAttachments.length >= 6) break;
    pendingAttachments = [...pendingAttachments, {
      id: `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name: (file.name || 'Lampiran').slice(0, 80),
      type: isPdf ? 'pdf' : 'image',
      size: file.size || 0,
      file,
    }];
  }
  attachInput.value = '';
  renderAttachEditList();
});

attachList.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-attach-remove]');
  if (!btn) return;
  const newId = btn.dataset.attachNew;
  if (newId) {
    pendingAttachments = pendingAttachments.filter((item) => item.id !== newId);
    renderAttachEditList();
    return;
  }
  const id = btn.dataset.attachRemove;
  if (id) {
    pendingAttachmentRemovals = [...new Set([...pendingAttachmentRemovals, id])];
    renderAttachEditList();
  }
});
const addError = document.getElementById('add-error');
const toast = document.getElementById('toast');

let pendingFile = null;
let pendingIsPdf = false;
let pendingPreviewUrl = '';
let autoName = '';
let ocrToken = 0;
let toastTimer = 0;
let expiryTouched = false;
let expirySuggestion = null;
let editingDocId = null;
let editingDoc = null;
let editPreviewUrl = '';
let replaceMode = false;
let pendingReplaceFile = null;
let pendingReplaceIsPdf = false;
let pendingReplaceDocs = null;
let pendingReplaceDocId = '';
let pendingAttachments = [];
let pendingAttachmentRemovals = [];
let pendingReplaceNewAttachments = [];
let pendingReplaceRemovedAttachments = [];

function countFor(categoryId) {
  for (const category of CATEGORIES) {
    if (category.id === categoryId) {
      if (categoryCounts.has(categoryId)) return categoryCounts.get(categoryId) || 0;
      return docs.filter((doc) => doc.category === categoryId).length;
    }
  }
  return 0;
}

function expiryInfo(doc) {
  const date = parseDateOnly(doc.expiresAt);
  if (!date) return null;
  const days = Math.round((date.getTime() - startOfToday().getTime()) / 86400000);
  return {
    date,
    days,
    expired: days < 0,
    level: days < 0 ? 'expired' : days <= 30 ? 'soon' : days <= 90 ? 'warn' : 'ok',
  };
}

function formatRemaining(days) {
  const abs = Math.abs(days);
  const years = Math.floor(abs / 365);
  const months = Math.floor((abs % 365) / 30);
  if (years > 0) return months > 0 ? `${years} thn ${months} bln` : `${years} tahun`;
  if (months > 0) return `${months} bln`;
  return `${abs} hari`;
}

function ringHtml(doc) {
  const info = expiryInfo(doc);
  const radius = 22;
  const circumference = 2 * Math.PI * radius;

  if (!info) {
    return `
      <div class="expiry expiry--life" aria-label="Berlaku seumur hidup">
        <svg class="expiry-ring" viewBox="0 0 56 56" aria-hidden="true">
          <circle cx="28" cy="28" r="${radius}" class="expiry-track"/>
          <circle cx="28" cy="28" r="${radius}" class="expiry-progress expiry-progress--life" stroke-dasharray="${circumference.toFixed(1)} ${circumference.toFixed(1)}"/>
        </svg>
        <span class="expiry-center" aria-hidden="true">
          <span class="expiry-symbol">∞</span>
          <span class="expiry-unit">hidup</span>
        </span>
        <span class="expiry-caption">Seumur hidup</span>
      </div>`;
  }

  const progress = Math.max(0, Math.min(1, info.expired ? 0 : info.days / 365));
  const dash = (circumference * progress).toFixed(1);
  const centerTop = info.expired ? 'lewat' : `${info.days}`;
  const centerUnit = info.expired ? 'habis' : 'hari';
  const caption = info.expired
    ? `Lewat ${formatRemaining(info.days)}`
    : info.days === 0
      ? 'Habis hari ini'
      : `${formatRemaining(info.days)} lagi`;

  return `
    <div class="expiry expiry--${info.level}" aria-label="${info.expired ? `Sudah kadaluarsa ${formatDateText(info.date)}` : `Habis ${info.days} hari lagi, ${formatDateText(info.date)}`}">
      <svg class="expiry-ring" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r="${radius}" class="expiry-track"/>
        <circle cx="28" cy="28" r="${radius}" class="expiry-progress" stroke-dasharray="${dash} ${circumference.toFixed(1)}"/>
      </svg>
      <span class="expiry-center" aria-hidden="true">
        <span class="expiry-number">${centerTop}</span>
        <span class="expiry-unit">${centerUnit}</span>
      </span>
      <span class="expiry-caption">${caption}</span>
    </div>`;
}

function expiryPillHtml(doc) {
  const info = expiryInfo(doc);
  if (!info) {
    return '<p class="doc-expiry doc-expiry--life">Berlaku seumur hidup</p>';
  }
  if (info.expired) {
    return `<p class="doc-expiry doc-expiry--expired">Kadaluarsa ${formatDateText(info.date)}</p>`;
  }
  if (info.days === 0) {
    return '<p class="doc-expiry doc-expiry--soon">Habis hari ini</p>';
  }
  return `<p class="doc-expiry doc-expiry--${info.level}">Habis ${info.days} hari lagi · ${formatDateText(info.date)}</p>`;
}

function docCardHtml(doc, options = {}) {
  const category = CATEGORY_MAP[doc.category];
  const isPdf = doc.type === 'pdf';
  const tags = Array.isArray(doc.tags) ? doc.tags.slice(0, 3) : [];
  const compact = Boolean(options.compact);
  const showNote = options.showNote !== false;
  const showTags = options.showTags !== false;
  return `
    <article class="doc-card${compact ? ' doc-card--compact' : ''}" data-doc-card="${escapeHtml(doc.id)}">
      <div class="doc-badge doc-badge--${isPdf ? 'pdf' : 'image'}" aria-hidden="true">
        ${icon(isPdf ? 'file' : 'image')}
        <span>${isPdf ? 'PDF' : 'FOTO'}</span>
      </div>
      <div class="doc-info">
        <div class="doc-head">
          <h3 class="doc-name">${escapeHtml(doc.name || 'Tanpa nama')}</h3>
          <button class="doc-edit" type="button" data-edit-doc="${escapeHtml(doc.id)}" aria-label="Ubah data ${escapeHtml(doc.name || 'dokumen')}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4.2l10.4-10.4a2.1 2.1 0 0 0-3-3L5.2 17z"/><path d="m13.8 8.2 2.9 2.9"/></svg>
          </button>
        </div>
        <p class="doc-meta">${escapeHtml(doc.owner || '-')} · ${escapeHtml(category ? category.name : 'Lainnya')}</p>
        ${expiryPillHtml(doc)}
        ${showNote && doc.note ? `<p class="doc-note">${escapeHtml(doc.note)}</p>` : ''}
        ${showTags && tags.length ? `<div class="doc-tags">${tags.map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`).join('')}</div>` : ''}
      </div>
      ${compact ? '' : ringHtml(doc)}
    </article>`;
}

function docTimestamp(doc) {
  const parsed = doc.createdAt ? Date.parse(doc.createdAt) : NaN;
  return Number.isFinite(parsed) ? parsed : 0;
}

function urgencyTs(doc) {
  const date = parseDateOnly(doc.expiresAt);
  return date ? date.getTime() : Infinity;
}

function docMatches(doc, rawQuery) {
  const terms = String(rawQuery || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const category = CATEGORY_MAP[doc.category];
  const haystack = [
    doc.name,
    doc.owner,
    category ? category.name : '',
    ...(Array.isArray(doc.tags) ? doc.tags : []),
  ].join(' ').toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

function emptyStateHtml(iconName, message, actionLabel) {
  return `
    <div class="empty">
      ${icon(iconName)}
      <p>${message}</p>
      ${actionLabel ? `<button type="button" data-action="clear-search">${escapeHtml(actionLabel)}</button>` : ''}
    </div>`;
}

function annualParts(value) {
  const match = /^(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { month, day };
}

function nextAnnualDate(value) {
  const parts = annualParts(value);
  if (!parts) return null;
  const today = startOfToday();
  const make = (year) => new Date(year, parts.month - 1, parts.day);
  let candidate = make(today.getFullYear());
  if (candidate.getMonth() !== parts.month - 1 || candidate.getDate() !== parts.day) {
    candidate = make(today.getFullYear());
  }
  if (candidate.getTime() < today.getTime()) {
    const next = make(today.getFullYear() + 1);
    candidate = next;
  }
  return candidate;
}

function annualInfo(doc) {
  const date = nextAnnualDate(doc.annualDate);
  if (!date) return null;
  const days = Math.round((date.getTime() - startOfToday().getTime()) / 86400000);
  return { date, days };
}

function formatAnnualText(value) {
  const parts = annualParts(value);
  if (!parts) return '-';
  const date = new Date(2000, parts.month - 1, parts.day);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' });
}

function reminderItems() {
  const expired = [];
  const urgent = [];
  const warn = [];
  const annual = [];
  for (const doc of docs) {
    const info = expiryInfo(doc);
    if (info) {
      if (info.expired) expired.push({ doc, info });
      else if (info.days <= reminder.urgentDays) urgent.push({ doc, info });
      else if (info.days <= reminder.warnDays) warn.push({ doc, info });
    }
    const annualItem = annualInfo(doc);
    if (annualItem && annualItem.days <= reminder.warnDays) {
      annual.push({
        doc,
        info: {
          date: annualItem.date,
          days: annualItem.days,
          expired: false,
          level: 'annual',
          annual: true,
        },
      });
    }
  }
  const byDays = (a, b) => a.info.days - b.info.days;
  expired.sort((a, b) => b.info.days - a.info.days);
  urgent.sort(byDays);
  warn.sort(byDays);
  annual.sort(byDays);
  return { expired, urgent, warn, annual };
}

function reminderSignature(items) {
  return [...items.expired, ...items.urgent, ...items.warn, ...(items.annual || [])]
    .map(({ doc, info }) => `${doc.id}:${info.level}:${info.days}`)
    .join('|');
}

function reminderRowHtml(doc, info) {
  const category = CATEGORY_MAP[doc.category];
  let detail;
  if (info.annual) {
    detail = info.days === 0
      ? `Pengingat tahunan hari ini · ${formatDateText(info.date)}`
      : `Pengingat tahunan ${info.days} hari lagi · ${formatDateText(info.date)}`;
  } else if (info.expired) detail = `Kadaluarsa ${formatDateText(info.date)}`;
  else if (info.days === 0) detail = 'Habis hari ini';
  else detail = `Habis ${info.days} hari lagi · ${formatDateText(info.date)}`;

  return `
    <li>
      <button class="reminder-item reminder-item--${info.level}" type="button" data-doc-id="${escapeHtml(doc.id)}">
        <span class="reminder-dot" aria-hidden="true"></span>
        <span class="reminder-item-text">
          <span class="reminder-item-name">${escapeHtml(doc.name || 'Tanpa nama')}</span>
          <span class="reminder-item-detail">${escapeHtml(detail)} · ${escapeHtml(category ? category.name : 'Lainnya')}</span>
        </span>
        <span class="reminder-item-go" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>
        </span>
      </button>
    </li>`;
}

function renderReminderPanel() {
  const items = reminderItems();
  const total = items.expired.length + items.urgent.length + items.warn.length;

  if (!total || reminder.dismissed === reminderSignature(items)) {
    reminderPanel.hidden = true;
    reminderPanel.innerHTML = '';
    return;
  }

  const groups = [
    { key: 'expired', title: 'Sudah kadaluarsa', list: items.expired },
    { key: 'urgent', title: `Habis dalam ${reminder.urgentDays} hari`, list: items.urgent },
    { key: 'warn', title: `Dalam ${reminder.warnDays} hari`, list: items.warn },
    { key: 'annual', title: 'Pengingat tahunan', list: items.annual || [] },
  ].filter((group) => group.list.length);

  reminderPanel.hidden = false;
  reminderPanel.innerHTML = `
    <div class="reminder-head">
      <span class="reminder-bell" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.5 5.3 2 6H4c.5-.7 2-2 2-6z"/><path d="M10 19a2.1 2.1 0 0 0 4 0"/></svg>
      </span>
      <div class="reminder-head-text">
        <h2>Pengingat</h2>
        <p>${total} dokumen perlu perhatian</p>
      </div>
      <button class="reminder-close" type="button" id="reminder-dismiss" aria-label="Tutup panel pengingat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 6.5 11 11"/><path d="m17.5 6.5-11 11"/></svg>
      </button>
    </div>
    ${groups.map((group) => `
      <div class="reminder-group reminder-group--${group.key}">
        <h3>${escapeHtml(group.title)} <span>${group.list.length}</span></h3>
        <ul class="reminder-list">
          ${group.list.map(({ doc, info }) => reminderRowHtml(doc, info)).join('')}
        </ul>
      </div>`).join('')}`;
}

function goToDoc(docId) {
  if (docId) location.hash = `#/dokumen/${encodeURIComponent(docId)}`;
  else location.hash = '#/semua';
}

reminderPanel.addEventListener('click', (event) => {
  if (event.target.closest('#reminder-dismiss')) {
    reminder = { ...reminder, dismissed: reminderSignature(reminderItems()) };
    saveJSON(REMINDER_KEY, reminder);
    reminderPanel.hidden = true;
    reminderPanel.innerHTML = '';
    return;
  }
  const row = event.target.closest('[data-doc-id]');
  if (row) goToDoc(row.dataset.docId);
});

let nativeNotifyResolve = null;
let nativeNotifyTimer = null;

function nativeNotificationsAvailable() {
  return isAndroidApp() && window.ArGaAndroid
    && typeof window.ArGaAndroid.saveReminderSnapshot === 'function';
}

function nativeNotificationState() {
  try {
    return String(window.ArGaAndroid.notificationPermissionStatus() || 'default');
  } catch (error) {
    return 'default';
  }
}

window.__argaNotifyPermission = (granted) => {
  const resolve = nativeNotifyResolve;
  nativeNotifyResolve = null;
  if (nativeNotifyTimer) {
    clearTimeout(nativeNotifyTimer);
    nativeNotifyTimer = null;
  }
  if (resolve) resolve(Boolean(granted));
};

function requestNativeNotifyPermission() {
  if (!nativeNotificationsAvailable()) return Promise.resolve(false);
  if (nativeNotificationState() === 'granted') return Promise.resolve(true);
  return new Promise((resolve) => {
    nativeNotifyResolve = resolve;
    try {
      window.ArGaAndroid.requestNotificationPermission();
    } catch (error) {
      nativeNotifyResolve = null;
      resolve(false);
      return;
    }
    nativeNotifyTimer = setTimeout(() => {
      if (nativeNotifyResolve === resolve) {
        nativeNotifyResolve = null;
        nativeNotifyTimer = null;
        resolve(nativeNotificationState() === 'granted');
      }
    }, 60000);
  });
}

function resetNativeReminderNotified() {
  if (!nativeNotificationsAvailable()) return;
  try {
    if (typeof window.ArGaAndroid.resetReminderNotified === 'function') {
      window.ArGaAndroid.resetReminderNotified();
    }
  } catch (error) {
    // abaikan bila jembatan gagal
  }
}

function syncNativeReminders() {
  if (!nativeNotificationsAvailable()) return;
  try {
    const notifiedRaw = typeof window.ArGaAndroid.getReminderNotified === 'function'
      ? window.ArGaAndroid.getReminderNotified()
      : '';
    if (notifiedRaw) {
      try {
        const parsed = JSON.parse(notifiedRaw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          reminder = { ...reminder, notified: parsed };
          saveJSON(REMINDER_KEY, reminder);
        }
      } catch (error) {
        // notified rusak: abaikan
      }
    }
    const items = reminderItems();
    const all = [...items.expired, ...items.urgent, ...items.warn, ...(items.annual || [])];
    const snapshotItems = all.map(({ doc, info }) => ({
      id: doc.id,
      stage: info.expired ? 'expired' : `${info.level}-${info.date.getFullYear()}-${info.date.getMonth() + 1}-${info.date.getDate()}`,
      title: 'ArGa - Pengingat Dokumen',
      body: notifyBody(doc, info),
    }));
    window.ArGaAndroid.saveReminderSnapshot(JSON.stringify({
      enabled: Boolean(reminder.notify),
      items: snapshotItems,
    }));
  } catch (error) {
    // Jembatan native gagal: abaikan
  }
}

function notifyStatusText() {
  if (nativeNotificationsAvailable()) {
    const state = nativeNotificationState();
    if (reminder.notify) return 'Aktif. Notifikasi Android muncul saat dokumen mendekati masa habis.';
    if (state === 'denied') return 'Izin notifikasi diblokir. Aktifkan lewat pengaturan aplikasi Android.';
    if (state === 'granted') return 'Izin diberikan. Tekan Aktifkan untuk memulai.';
    return 'Belum diatur. Izin notifikasi Android akan diminta saat diaktifkan.';
  }
  if (!('Notification' in window)) return 'Notifikasi tidak didukung browser ini.';
  const permission = Notification.permission;
  if (permission === 'denied') return 'Izin notifikasi diblokir. Aktifkan lewat pengaturan browser/situs.';
  if (permission === 'granted' && reminder.notify) return 'Aktif. Notifikasi muncul saat dokumen mendekati masa habis.';
  if (permission === 'granted') return 'Izin diberikan. Tekan Aktifkan untuk memulai.';
  return 'Belum diatur. Izin akan diminta saat diaktifkan.';
}

function refreshNotifyUi() {
  if (nativeNotificationsAvailable()) {
    notifyStatus.textContent = notifyStatusText();
    const active = Boolean(reminder.notify);
    notifyToggle.textContent = active ? 'Nonaktifkan' : 'Aktifkan';
    notifyToggle.disabled = false;
    notifyToggle.hidden = false;
    return;
  }
  notifyStatus.textContent = notifyStatusText();
  const available = 'Notification' in window;
  const active = available && Notification.permission === 'granted' && reminder.notify;
  notifyToggle.textContent = active ? 'Nonaktifkan' : 'Aktifkan';
  notifyToggle.disabled = !available || Notification.permission === 'denied';
  notifyToggle.hidden = !available;
}

const REMINDER_SNAPSHOT_CACHE = 'arga-reminders';
const REMINDER_SNAPSHOT_NAME = '__arga_reminder__';
const PERIODIC_SYNC_TAG = 'arga-reminders';

let swRegistrationPromise = null;
let swRegistration = null;

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return Promise.resolve(null);
  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register('./sw.js')
      .then((registration) => {
        swRegistration = registration;
        return registration;
      })
      .catch(() => null);
  }
  return swRegistrationPromise;
}

function reminderSnapshotKey() {
  const scope = swRegistration && swRegistration.scope ? swRegistration.scope : new URL('./', location.href).href;
  return new URL(`./${REMINDER_SNAPSHOT_NAME}`, scope).href;
}

function swNotificationsActive() {
  return Boolean(swRegistration && swRegistration.active && 'Notification' in window && Notification.permission === 'granted' && reminder.notify);
}

async function writeReminderSnapshot(items) {
  if (!('caches' in window)) return;
  try {
    const cache = await caches.open(REMINDER_SNAPSHOT_CACHE);
    const key = reminderSnapshotKey();
    const existing = await cache.match(key);
    const previous = existing ? await existing.json().catch(() => null) : null;
    const notified = previous && previous.notified && typeof previous.notified === 'object' ? previous.notified : {};
    await cache.put(
      key,
      new Response(JSON.stringify({ updatedAt: Date.now(), items, notified }), {
        headers: { 'Content-Type': 'application/json' },
      })
    );
  } catch (error) {
    // Cache tidak tersedia: pengingat latar belakang dilewati.
  }
}

async function scheduleBackgroundReminders() {
  if (!swNotificationsActive()) return;
  const items = reminderItems();
  const all = [...items.expired, ...items.urgent, ...items.warn, ...(items.annual || [])];
  const snapshotItems = all.map(({ doc, info }) => ({
    id: doc.id,
    stage: info.expired ? 'expired' : info.level,
    title: 'ArGa - Pengingat Dokumen',
    body: notifyBody(doc, info),
    url: `./#/dokumen/${encodeURIComponent(doc.id)}`,
  }));
  await writeReminderSnapshot(snapshotItems);
  try {
    if (swRegistration && 'periodicSync' in swRegistration) {
      await swRegistration.periodicSync.register(PERIODIC_SYNC_TAG, { minInterval: 24 * 60 * 60 * 1000 }).catch(() => {});
    }
    if (swRegistration && 'sync' in swRegistration) {
      await swRegistration.sync.register(PERIODIC_SYNC_TAG).catch(() => {});
    }
  } catch (error) {
    // Pendaftaran latar belakang tidak didukung: pemeriksaan tetap berjalan saat aplikasi aktif.
  }
  const target = swRegistration && (swRegistration.active || navigator.serviceWorker.controller);
  if (target && 'postMessage' in target) {
    try {
      target.postMessage({ type: 'arga-check-reminders' });
    } catch (error) {
      // Pesan ke service worker gagal: notifikasi tetap dicoba saat aplikasi dibuka.
    }
  }
}

async function syncNotifiedFromSw() {
  if (!('caches' in window)) return;
  try {
    const cache = await caches.open(REMINDER_SNAPSHOT_CACHE);
    const response = await cache.match(reminderSnapshotKey());
    if (!response) return;
    const snapshot = await response.json();
    if (snapshot && snapshot.notified && typeof snapshot.notified === 'object') {
      reminder = { ...reminder, notified: snapshot.notified };
      saveJSON(REMINDER_KEY, reminder);
    }
  } catch (error) {
    // Abaikan: status notifikasi lokal tetap dipakai.
  }
}

function notifyBody(doc, info) {
  if (info.annual) {
    if (info.days === 0) return `Pengingat tahunan ${doc.name} hari ini.`;
    return `Pengingat tahunan ${doc.name} ${info.days} hari lagi (${formatDateText(info.date)}).`;
  }
  if (info.expired) return `${doc.name} sudah kadaluarsa sejak ${formatDateText(info.date)}.`;
  if (info.days === 0) return `${doc.name} habis hari ini.`;
  return `${doc.name} habis dalam ${info.days} hari lagi (${formatDateText(info.date)}).`;
}

function runNotifications() {
  if (!('Notification' in window) || Notification.permission !== 'granted' || !reminder.notify) return;
  const items = reminderItems();
  const all = [...items.expired, ...items.urgent, ...items.warn, ...(items.annual || [])];
  let dirty = false;
  for (const { doc, info } of all) {
    const stage = info.expired ? 'expired' : `${info.level}-${info.date.getFullYear()}-${info.date.getMonth() + 1}-${info.date.getDate()}`;
    if (reminder.notified[doc.id] === stage) continue;
    try {
      const notification = new Notification('ArGa - Pengingat Dokumen', {
        body: notifyBody(doc, info),
        tag: `arga-${doc.id}-${stage}`,
      });
      notification.onclick = () => {
        window.focus();
        location.hash = `#/dokumen/${encodeURIComponent(doc.id)}`;
        notification.close();
      };
    } catch (error) {
      return;
    }
    reminder.notified[doc.id] = stage;
    dirty = true;
  }
  if (dirty) saveJSON(REMINDER_KEY, reminder);
}

function refreshReminders() {
  if (nativeNotificationsAvailable()) {
    syncNativeReminders();
    return;
  }
  if (swNotificationsActive()) {
    syncNotifiedFromSw();
    scheduleBackgroundReminders();
  } else {
    runNotifications();
  }
}

async function ensureSwReady() {
  if (swRegistration) return swRegistration;
  if (!('serviceWorker' in navigator)) return null;
  try {
    const registration = await registerServiceWorker();
    if (registration) {
      await navigator.serviceWorker.ready.catch(() => {});
      swRegistration = registration;
    }
    return registration;
  } catch (error) {
    return null;
  }
}

async function testNotification() {
  reminderError.hidden = true;
  if (nativeNotificationsAvailable()) {
    const granted = await requestNativeNotifyPermission();
    if (!granted) {
      reminderError.textContent = 'Izin notifikasi belum diberikan. Aktifkan dulu notifikasi Android.';
      reminderError.hidden = false;
      return;
    }
    try {
      window.ArGaAndroid.showTestNotification();
      notifyStatus.textContent = 'Notifikasi uji dikirim.';
    } catch (error) {
      reminderError.textContent = 'Notifikasi uji tidak bisa ditampilkan.';
      reminderError.hidden = false;
    }
    return;
  }
  if (!('Notification' in window)) {
    reminderError.textContent = 'Notifikasi tidak didukung browser ini.';
    reminderError.hidden = false;
    return;
  }
  let permission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch (error) {
      permission = Notification.permission;
    }
  }
  if (permission !== 'granted') {
    reminderError.textContent = 'Izin notifikasi belum diberikan. Aktifkan dulu notifikasi browser.';
    reminderError.hidden = false;
    return;
  }
  const testTitle = 'ArGa - Uji Notifikasi';
  const testBody = 'Notifikasi pengingat berjalan. Dokumen yang mendekati masa habis akan diingatkan di sini.';
  try {
    if (swRegistration || await ensureSwReady()) {
      const registration = swRegistration || await ensureSwReady();
      if (registration && 'showNotification' in registration) {
        await registration.showNotification(testTitle, {
          body: testBody,
          tag: 'arga-test',
          icon: './icons/icon.svg',
          badge: './icons/icon.svg',
          data: { url: './' },
        });
        reminderError.hidden = true;
        notifyStatus.textContent = 'Notifikasi uji dikirim.';
        return;
      }
    }
  } catch (error) {
    // lanjut ke Notification biasa
  }
  try {
    new Notification(testTitle, { body: testBody, tag: 'arga-test', icon: './icons/icon.svg' });
    notifyStatus.textContent = 'Notifikasi uji dikirim.';
  } catch (error) {
    reminderError.textContent = 'Notifikasi uji tidak bisa ditampilkan browser ini.';
    reminderError.hidden = false;
  }
}

function openReminderDialog() {
  reminderUrgent.value = String(reminder.urgentDays);
  reminderWarn.value = String(reminder.warnDays);
  reminderError.hidden = true;
  refreshNotifyUi();
  reminderDialog.showModal();
}

reminderSettingsBtn.addEventListener('click', openReminderDialog);
reminderClose.addEventListener('click', () => reminderDialog.close());
reminderCancel.addEventListener('click', () => reminderDialog.close());

notifyToggle.addEventListener('click', async () => {
  if (nativeNotificationsAvailable()) {
    reminderError.hidden = true;
    if (reminder.notify) {
      reminder = { ...reminder, notify: false };
      saveJSON(REMINDER_KEY, reminder);
      syncNativeReminders();
      refreshNotifyUi();
      return;
    }
    const granted = await requestNativeNotifyPermission();
    if (granted) {
      resetNativeReminderNotified();
      reminder = { ...reminder, notify: true, notified: {} };
      saveJSON(REMINDER_KEY, reminder);
      syncNativeReminders();
    } else {
      reminderError.textContent = 'Izin notifikasi ditolak. Aktifkan lewat pengaturan aplikasi Android.';
      reminderError.hidden = false;
    }
    refreshNotifyUi();
    return;
  }
  if (!('Notification' in window)) return;
  const active = Notification.permission === 'granted' && reminder.notify;
  if (active) {
    reminder = { ...reminder, notify: false };
    saveJSON(REMINDER_KEY, reminder);
    refreshNotifyUi();
    return;
  }
  let permission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch (error) {
      permission = Notification.permission;
    }
  }
  if (permission === 'granted') {
    reminder = { ...reminder, notify: true, notified: {} };
    saveJSON(REMINDER_KEY, reminder);
    await ensureSwReady();
  } else if (permission === 'denied') {
    reminderError.textContent = 'Izin notifikasi ditolak. Aktifkan lewat pengaturan browser/situs.';
    reminderError.hidden = false;
  }
  refreshNotifyUi();
  refreshReminders();
});

notifyTest.addEventListener('click', testNotification);

reminderForm.addEventListener('submit', (event) => {
  event.preventDefault();
  reminderError.hidden = true;

  const urgent = Number(reminderUrgent.value);
  const warn = Number(reminderWarn.value);
  if (!Number.isInteger(urgent) || !Number.isInteger(warn) || urgent < 1 || warn < 1 || urgent > 365 || warn > 365) {
    reminderError.textContent = 'Isi angka 1–365 hari untuk kedua ambang.';
    reminderError.hidden = false;
    return;
  }
  if (warn < urgent) {
    reminderError.textContent = 'Ambang "Peringatan" harus sama atau lebih besar dari "Segera".';
    reminderError.hidden = false;
    return;
  }

  resetNativeReminderNotified();
  reminder = { ...reminder, urgentDays: urgent, warnDays: warn, dismissed: '', notified: {} };
  saveJSON(REMINDER_KEY, reminder);
  reminderDialog.close();
  renderHome();
  refreshReminders();
});

function renderHome() {
  greetingTime.textContent = greetingText();
  greetingName.textContent = profile.name;

  categoryGrid.innerHTML = CATEGORIES.map((category, index) => {
    const count = countFor(category.id);
    const featured = index === 0 ? ' category-card--featured' : '';
    return `
      <button class="category-card${featured}" type="button" data-cat="${category.id}" aria-label="${escapeHtml(category.name)}, ${count} dokumen">
        <span class="category-icon" aria-hidden="true">${icon(category.icon)}</span>
        <span class="category-text">
          <span class="category-name">${escapeHtml(category.name)}</span>
          <span class="category-count">${count} dokumen</span>
        </span>
      </button>`;
  }).join('');

  totalCount.textContent = `${docs.length} dokumen`;
  renderReminderPanel();
}

async function renderCategory(categoryId) {
  const category = CATEGORY_MAP[categoryId];
  const seq = ++categoryRenderSeq;

  categoryHero.innerHTML = `
    <span class="category-hero-icon" aria-hidden="true">${icon(category.icon)}</span>
    <div>
      <h1>${escapeHtml(category.name)}</h1>
      <p>${countFor(categoryId)} dokumen</p>
    </div>`;

  let items;
  if (searchReady) {
    try {
      items = await querySearchIndex({ tokens: [], category: categoryId, sort: 'newest' });
    } catch (error) {
      items = null;
    }
  }
  if (seq !== categoryRenderSeq) return;
  if (!items) items = docs.filter((doc) => doc.category === categoryId);
  setDetailOrder(items.map((doc) => doc.id));

  categoryDocs.innerHTML = items.length
    ? items.map(docCardHtml).join('')
    : emptyStateHtml('inbox', 'Belum ada dokumen di kategori ini.');
}

function renderAllChips() {
  const allChip = `<button class="chip${allCategory === 'all' ? ' is-active' : ''}" type="button" data-chip="all" aria-pressed="${allCategory === 'all'}">Semua <span>${docs.length}</span></button>`;
  const categoryChips = CATEGORIES.map((category) => {
    const active = allCategory === category.id;
    return `<button class="chip${active ? ' is-active' : ''}" type="button" data-chip="${category.id}" aria-pressed="${active}">${escapeHtml(category.name)} <span>${countFor(category.id)}</span></button>`;
  }).join('');
  allChips.innerHTML = allChip + categoryChips;

  if (!allMemberChips) return;
  if (!members.length) {
    allMemberChips.innerHTML = '';
    allMemberChips.hidden = true;
    return;
  }
  allMemberChips.hidden = false;
  const chips = [`<button class="chip${allMember === 'all' ? ' is-active' : ''}" type="button" data-member-chip="all" aria-pressed="${allMember === 'all'}">Semua anggota <span>${docs.length}</span></button>`];
  for (const member of members) {
    const active = allMember === member.id;
    chips.push(`<button class="chip${active ? ' is-active' : ''}" type="button" data-member-chip="${escapeHtml(member.id)}" aria-pressed="${active}">${escapeHtml(member.name)} <span>${docsForMember(member).length}</span></button>`);
  }
  allMemberChips.innerHTML = chips.join('');
  if (allMember !== 'all' && !members.some((member) => member.id === allMember)) allMember = 'all';
}

function memberIdFromChip(value) {
  if (value === 'all') return 'all';
  const member = members.find((item) => item.id === value);
  return member ? member.id : 'all';
}

function selectedMember() {
  return allMember === 'all' ? null : members.find((member) => member.id === allMember) || null;
}

function docFilteredByMember(doc, member) {
  if (!member) return true;
  return String(doc.owner || '').trim().toLowerCase() === member.name.trim().toLowerCase();
}

function archiveStats() {
  const counts = CATEGORIES.map((category) => ({
    category,
    count: countFor(category.id),
  }));
  let safe = 0;
  let soon = 0;
  let expired = 0;
  let annual = 0;
  const lifetime = docs.filter((doc) => !parseDateOnly(doc.expiresAt)).length;
  for (const doc of docs) {
    const info = expiryInfo(doc);
    if (info) {
      if (info.expired) expired += 1;
      else if (info.days <= reminder.warnDays) soon += 1;
      else safe += 1;
    }
    if (annualParts(doc.annualDate)) annual += 1;
  }
  return { total: docs.length, counts, safe, soon, expired, lifetime, annual };
}

function renderStats() {
  const stats = archiveStats();
  const monthLabel = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const total = stats.total;

  const tiles = `
    <div class="stats-tiles">
      <div class="stat-tile stat-tile--safe">
        <strong>${stats.safe}</strong>
        <span>Aman</span>
      </div>
      <div class="stat-tile stat-tile--soon">
        <strong>${stats.soon}</strong>
        <span>Hampir habis</span>
      </div>
      <div class="stat-tile stat-tile--expired">
        <strong>${stats.expired}</strong>
        <span>Kadaluarsa</span>
      </div>
    </div>`;

  if (!total) {
    statsCard.innerHTML = `
      <div class="stats-head">
        <h2>Ringkasan Arsip</h2>
        <span>${escapeHtml(monthLabel)}</span>
      </div>
      ${tiles}
      <p class="stats-empty">Belum ada dokumen untuk dirangkum.</p>`;
    return;
  }

  const maxCount = Math.max(1, ...stats.counts.map((item) => item.count));
  const bars = stats.counts.map((item) => {
    const width = item.count ? Math.max(4, Math.round((item.count / maxCount) * 100)) : 0;
    return `
      <div class="stat-bar-row">
        <span class="stat-bar-label">${escapeHtml(item.category.name)}</span>
        <span class="stat-bar-count">${item.count}</span>
        <span class="stat-bar-track" role="presentation">
          <span class="stat-bar-fill" style="width: ${width}%"></span>
        </span>
      </div>`;
  }).join('');

  const statusTotal = Math.max(1, stats.safe + stats.soon + stats.expired);
  const statusRows = [
    { label: 'Aman (> ' + reminder.warnDays + ' hari)', count: stats.safe, mod: 'safe' },
    { label: 'Hampir habis (≤ ' + reminder.warnDays + ' hari)', count: stats.soon, mod: 'soon' },
    { label: 'Kadaluarsa', count: stats.expired, mod: 'expired' },
  ];
  if (stats.annual) {
    statusRows.push({ label: 'Punya pengingat tahunan', count: stats.annual, mod: 'annual' });
  }
  const statusBars = statusRows.map((row) => `
    <div class="stat-bar-row">
      <span class="stat-bar-label">${escapeHtml(row.label)}</span>
      <span class="stat-bar-count">${row.count}</span>
      <span class="stat-bar-track" role="presentation">
        <span class="stat-bar-fill stat-bar-fill--${row.mod}" style="width: ${Math.round((row.count / statusTotal) * 100)}%"></span>
      </span>
    </div>`).join('');

  statsCard.innerHTML = `
    <div class="stats-head">
      <h2>Ringkasan Arsip</h2>
      <span>${escapeHtml(monthLabel)} · ${total} dokumen</span>
    </div>
    ${tiles}
    <div class="stats-bars" aria-label="Jumlah dokumen per kategori">${bars}</div>
    <div class="stats-bars" aria-label="Status masa berlaku">${statusBars}</div>`;
}

function renderMembers() {
  if (!memberList) return;
  if (!members.length) {
    memberList.innerHTML = emptyStateHtml('inbox', 'Belum ada anggota keluarga. Tambahkan lewat tombol + di kanan atas.');
    return;
  }
  memberList.innerHTML = members.map((member) => {
    const list = docsForMember(member);
    const attention = list.filter(needsAttention).length;
    return `
      <div class="member-card">
        <button class="member-open" type="button" data-member-open="${escapeHtml(member.id)}">
          <span class="member-avatar" aria-hidden="true">${escapeHtml(memberInitials(member.name))}</span>
          <span class="member-text">
            <span class="member-name">${escapeHtml(member.name)}</span>
            <span class="member-role">${escapeHtml(member.role || 'Anggota keluarga')}</span>
            <span class="member-meta">${list.length} dokumen${attention ? ` · ${attention} perlu perhatian` : ''}</span>
          </span>
        </button>
      </div>`;
  }).join('');
}

function memberFamilySummary(member) {
  const list = docsForMember(member);
  let safe = 0;
  let soon = 0;
  let expired = 0;
  for (const doc of list) {
    const info = expiryInfo(doc);
    if (info && info.expired) expired += 1;
    else if (info && info.days <= reminder.warnDays) soon += 1;
    else safe += 1;
  }
  return { member, list, total: list.length, safe, soon, expired, attention: soon + expired };
}

function renderFamily() {
  if (!familyBody) return;

  const summaries = members.map(memberFamilySummary);
  const totals = summaries.reduce((acc, item) => ({
    total: acc.total + item.total,
    safe: acc.safe + item.safe,
    soon: acc.soon + item.soon,
    expired: acc.expired + item.expired,
  }), { total: 0, safe: 0, soon: 0, expired: 0 });
  const attention = totals.soon + totals.expired;

  const tiles = `
    <div class="stats-tiles family-tiles">
      <div class="stat-tile">
        <strong>${totals.total}</strong>
        <span>Total dokumen</span>
      </div>
      <div class="stat-tile stat-tile--safe">
        <strong>${totals.safe}</strong>
        <span>Aman</span>
      </div>
      <div class="stat-tile stat-tile--attention">
        <strong>${attention}</strong>
        <span>Perlu perhatian</span>
      </div>
    </div>`;

  let membersHtml;
  if (!summaries.length) {
    membersHtml = `
      <p class="family-empty">Belum ada anggota keluarga. Tambahkan anggota di layar Anggota Keluarga agar status dokumen tiap anggota tampil di sini.</p>
      <button class="btn btn-primary family-empty-btn" type="button" data-family-go-members>Tambah Anggota</button>`;
  } else {
    membersHtml = `<div class="family-members">${summaries.map((item) => {
      const total = Math.max(1, item.total);
      const seg = (cls, count) => (
        count ? `<span class="family-seg family-seg--${cls}" style="width: ${(count / total) * 100}%"></span>` : ''
      );
      return `
        <button class="family-member" type="button" data-family-member="${escapeHtml(item.member.id)}">
          <span class="member-avatar family-avatar" aria-hidden="true">${escapeHtml(memberInitials(item.member.name))}</span>
          <span class="family-member-main">
            <span class="family-member-top">
              <span class="family-member-name">${escapeHtml(item.member.name)}</span>
              <span class="family-member-count">${item.total} dokumen</span>
            </span>
            <span class="family-bar" role="presentation">${seg('safe', item.safe)}${seg('soon', item.soon)}${seg('expired', item.expired)}</span>
            <span class="family-member-status">${item.safe} aman · ${item.soon} hampir habis · ${item.expired} kadaluarsa</span>
          </span>
        </button>`;
    }).join('')}</div>`;
  }

  const urgent = [];
  for (const item of summaries) {
    for (const doc of item.list) {
      const info = expiryInfo(doc);
      if (info && (info.expired || info.days <= reminder.warnDays)) urgent.push({ doc, info });
    }
  }
  urgent.sort((a, b) => {
    if (a.info.expired !== b.info.expired) return a.info.expired ? -1 : 1;
    if (a.info.expired) return b.info.days - a.info.days;
    return a.info.days - b.info.days;
  });

  const urgentHtml = urgent.length
    ? `<div class="family-urgent">${urgent.map(({ doc, info }) => {
      const category = CATEGORY_MAP[doc.category];
      const status = info.expired ? 'Kadaluarsa' : info.days === 0 ? 'Hari ini' : `${info.days} hari`;
      const when = info.expired ? `Kadaluarsa ${formatDateText(info.date)}` : `Habis ${formatDateText(info.date)}`;
      return `
        <button class="family-doc family-doc--${info.expired ? 'expired' : 'soon'}" type="button" data-family-doc="${escapeHtml(doc.id)}">
          <span class="family-doc-dot" aria-hidden="true"></span>
          <span class="family-doc-text">
            <span class="family-doc-name">${escapeHtml(doc.name || 'Tanpa nama')}</span>
            <span class="family-doc-meta">${escapeHtml(doc.owner || '-')} · ${escapeHtml(category ? category.name : 'Lainnya')} · ${escapeHtml(when)}</span>
          </span>
          <span class="family-doc-status">${escapeHtml(status)}</span>
        </button>`;
    }).join('')}</div>`
    : `<p class="family-empty">${members.length
      ? 'Tidak ada dokumen anggota yang mendesak saat ini. Semua aman.'
      : 'Dokumen anggota yang mendesak akan muncul di sini.'}</p>`;

  familyBody.innerHTML = `
    <div class="family-card">
      <div class="family-card-head">
        <h2>Status Dokumen</h2>
        <span>${totals.total} dokumen anggota</span>
      </div>
      ${tiles}
    </div>
    <div class="family-card">
      <div class="family-card-head">
        <h2>Status per anggota</h2>
        <span>${members.length} anggota</span>
      </div>
      ${membersHtml}
    </div>
    <div class="family-card">
      <div class="family-card-head">
        <h2>Dokumen paling mendesak</h2>
        <span>${urgent.length} dokumen</span>
      </div>
      ${urgentHtml}
    </div>`;
}

function openMemberDialog() {
  memberName.value = '';
  memberRole.value = '';
  memberError.hidden = true;
  memberDialog.showModal();
  setTimeout(() => memberName.focus(), 30);
}

memberAddBtn.addEventListener('click', openMemberDialog);
memberClose.addEventListener('click', () => memberDialog.close());
memberCancel.addEventListener('click', () => memberDialog.close());

memberForm.addEventListener('submit', (event) => {
  event.preventDefault();
  memberError.hidden = true;
  const name = memberName.value.trim();
  const role = memberRole.value.trim();
  if (!name) {
    memberError.textContent = 'Nama anggota wajib diisi.';
    memberError.hidden = false;
    memberName.focus();
    return;
  }
  const duplicate = members.find((item) => normalizeMemberName(item.name) === normalizeMemberName(name));
  if (duplicate) {
    memberError.textContent = 'Nama tersebut sudah ada di daftar anggota.';
    memberError.hidden = false;
    memberName.focus();
    return;
  }
  members = [...members, {
    id: `member-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: name.replace(/\s+/g, ' '),
    role,
    updatedAt: new Date().toISOString(),
  }];
  saveMembers();
  memberDialog.close();
  refreshCurrentView();
  showToast('Anggota ditambahkan');
});

memberList.addEventListener('click', (event) => {
  const open = event.target.closest('[data-member-open]');
  if (!open) return;
  const member = members.find((item) => item.id === open.dataset.memberOpen);
  if (!member) return;
  allMember = member.id;
  allCategory = 'all';
  allQuery = '';
  allSearch.value = '';
  allSearchClear.hidden = true;
  location.hash = '#/semua';
  renderAllView();
});

if (openMembersBtn) {
  openMembersBtn.addEventListener('click', () => {
    location.hash = '#/anggota';
  });
}

if (membersBack) {
  membersBack.addEventListener('click', () => {
    if (history.length > 1) history.back();
    else location.hash = '#/semua';
  });
}

if (openFamilyBtn) {
  openFamilyBtn.addEventListener('click', () => {
    location.hash = '#/keluarga';
  });
}

if (familyBack) {
  familyBack.addEventListener('click', () => {
    if (history.length > 1) history.back();
    else location.hash = '#/beranda';
  });
}

if (familyBody) {
  familyBody.addEventListener('click', (event) => {
    if (event.target.closest('[data-family-go-members]') || event.target.closest('[data-family-member]')) {
      location.hash = '#/anggota';
      return;
    }
    const docBtn = event.target.closest('[data-family-doc]');
    if (docBtn) {
      location.hash = `#/dokumen/${encodeURIComponent(docBtn.dataset.familyDoc)}`;
    }
  });
}

if (allMemberChips) {
  allMemberChips.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-member-chip]');
    if (!chip) return;
    allMember = memberIdFromChip(chip.dataset.memberChip);
    renderAllView();
  });
}

function syncViewControls() {
  if (allSortSelect) allSortSelect.value = allSort;
  if (viewSortSelect) viewSortSelect.value = allSort;
  if (viewShowNote) viewShowNote.checked = viewPrefs.showNote;
  if (viewShowTags) viewShowTags.checked = viewPrefs.showTags;
  for (const button of viewLayoutButtons) {
    const active = button.dataset.viewLayout === viewPrefs.layout;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}

async function renderAllView() {
  renderAllChips();
  renderStats();

  const seq = ++allRenderSeq;
  const trimmed = allQuery.trim();
  const tokens = trimmed ? trimmed.toLowerCase().split(/\s+/).filter(Boolean) : [];
  syncViewControls();
  const renderOptions = {
    compact: viewPrefs.layout === 'compact',
    showNote: viewPrefs.showNote,
    showTags: viewPrefs.showTags,
  };
  allDocs.classList.toggle('doc-list--compact', renderOptions.compact);

  let filtered = null;
  if (searchReady) {
    try {
      filtered = await querySearchIndex({ tokens, category: allCategory, sort: allSort });
    } catch (error) {
      filtered = null;
    }
  }
  if (seq !== allRenderSeq) return;

  if (!filtered) {
    filtered = docs
      .filter((doc) => (allCategory === 'all' || doc.category === allCategory) && docMatches(doc, trimmed))
      .sort((ALL_SORTS[allSort] || ALL_SORTS.newest).compare);
  }

  const member = selectedMember();
  if (member) filtered = filtered.filter((doc) => docFilteredByMember(doc, member));

  setDetailOrder(filtered.map((doc) => doc.id));

  allCount.textContent = `${filtered.length} dari ${docs.length} dokumen`;

  if (!filtered.length) {
    if (!docs.length) {
      allDocs.innerHTML = emptyStateHtml('inbox', 'Belum ada dokumen tersimpan. Tambahkan lewat tombol + di bawah.');
    } else {
      let message = 'Tidak ada dokumen yang cocok';
      if (trimmed) message += ` dengan pencarian “${escapeHtml(trimmed)}”`;
      if (allCategory !== 'all') {
        const category = CATEGORY_MAP[allCategory];
        message += ` di kategori ${escapeHtml(category ? category.name : allCategory)}`;
      }
      allDocs.innerHTML = emptyStateHtml('search', `${message}.`, 'Reset pencarian & filter');
    }
    return;
  }

  allDocs.innerHTML = filtered.map((doc) => docCardHtml(doc, renderOptions)).join('');
}

function resetAllFilters() {
  allQuery = '';
  allCategory = 'all';
  allMember = 'all';
  allSort = 'newest';
  saveViewPrefs({ sort: allSort });
  allSearch.value = '';
  allSearchClear.hidden = true;
  renderAllView();
}

function parseRoute() {
  const hash = location.hash.replace(/^#/, '');
  if (hash === '/semua' || hash === '/all') return { name: 'all' };
  if (hash === '/anggota') return { name: 'members' };
  if (hash === '/keluarga') return { name: 'family' };
  if (hash === '/pindai') return { name: 'scan' };
  const docMatch = hash.match(/^\/dokumen\/([A-Za-z0-9_-]+)$/);
  if (docMatch) return { name: 'detail', id: docMatch[1] };
  const match = hash.match(/^\/kategori\/([a-z]+)$/);
  if (match && CATEGORY_MAP[match[1]]) return { name: 'category', id: match[1] };
  return { name: 'home' };
}

function setActiveNav(element, active) {
  element.classList.toggle('is-active', active);
  if (active) element.setAttribute('aria-current', 'page');
  else element.removeAttribute('aria-current');
}

function refreshCurrentView() {
  const route = parseRoute();
  if (route.name === 'home') renderHome();
  else if (route.name === 'category') renderCategory(route.id);
  else if (route.name === 'detail') renderDetail(route.id);
  else if (route.name === 'members') renderMembers();
  else if (route.name === 'family') renderFamily();
  else if (route.name === 'scan') startScanScreen();
  else renderAllView();
}

function renderRoute() {
  const route = parseRoute();

  homeView.hidden = route.name !== 'home';
  categoryView.hidden = route.name !== 'category';
  allView.hidden = route.name !== 'all';
  detailView.hidden = route.name !== 'detail';
  if (membersView) membersView.hidden = route.name !== 'members';
  if (familyView) familyView.hidden = route.name !== 'family';
  if (scanView) scanView.hidden = route.name !== 'scan';
  if (route.name !== 'scan') stopScanCamera();

  const onHome = route.name === 'home' || route.name === 'category';
  setActiveNav(navHome, onHome);
  setActiveNav(navAll, route.name === 'all');

  refreshCurrentView();

  window.scrollTo(0, 0);

  if (route.name === 'all' && focusAllSearch) {
    focusAllSearch = false;
    allSearch.focus();
  }
}

function goToAllSearch() {
  const trimmed = query.trim();
  if (!trimmed) return;
  focusAllSearch = true;
  allQuery = trimmed;
  allCategory = 'all';
  allSearch.value = trimmed;
  allSearchClear.hidden = false;
  if (parseRoute().name === 'all') {
    renderAllView();
  } else {
    location.hash = '#/semua';
  }
}

searchInput.addEventListener('input', () => {
  query = searchInput.value;
  searchClear.hidden = query.length === 0;
});

searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    goToAllSearch();
  }
});

searchClear.addEventListener('click', () => {
  query = '';
  searchInput.value = '';
  searchClear.hidden = true;
  searchInput.focus();
});

searchInput.addEventListener('search', () => {
  if (!searchInput.value) {
    query = '';
    searchClear.hidden = true;
  }
});

allSearch.addEventListener('input', () => {
  allQuery = allSearch.value;
  allSearchClear.hidden = allQuery.length === 0;
  renderAllView();
});

allSearchClear.addEventListener('click', () => {
  allQuery = '';
  allSearch.value = '';
  allSearchClear.hidden = true;
  renderAllView();
  allSearch.focus();
});

allSearch.addEventListener('search', () => {
  if (!allSearch.value && allQuery) {
    allQuery = '';
    allSearchClear.hidden = true;
    renderAllView();
  }
});

allChips.addEventListener('click', (event) => {
  const chip = event.target.closest('[data-chip]');
  if (!chip) return;
  allCategory = chip.dataset.chip;
  renderAllView();
});

allSortSelect.addEventListener('change', () => {
  allSort = ALL_SORTS[allSortSelect.value] ? allSortSelect.value : 'newest';
  saveViewPrefs({ sort: allSort });
  syncViewControls();
  renderAllView();
});

if (viewSettingsBtn) {
  viewSettingsBtn.addEventListener('click', () => {
    syncViewControls();
    viewDialog.showModal();
  });
}

if (viewClose) viewClose.addEventListener('click', () => viewDialog.close());
if (viewDone) viewDone.addEventListener('click', () => viewDialog.close());

if (viewSortSelect) {
  viewSortSelect.addEventListener('change', () => {
    allSort = ALL_SORTS[viewSortSelect.value] ? viewSortSelect.value : 'newest';
    saveViewPrefs({ sort: allSort });
    syncViewControls();
    renderAllView();
  });
}

for (const button of viewLayoutButtons) {
  button.addEventListener('click', () => {
    saveViewPrefs({ layout: button.dataset.viewLayout === 'compact' ? 'compact' : 'card' });
    syncViewControls();
    renderAllView();
  });
}

if (viewShowNote) {
  viewShowNote.addEventListener('change', () => {
    saveViewPrefs({ showNote: viewShowNote.checked });
    renderAllView();
  });
}

if (viewShowTags) {
  viewShowTags.addEventListener('change', () => {
    saveViewPrefs({ showTags: viewShowTags.checked });
    renderAllView();
  });
}

allDocs.addEventListener('click', (event) => {
  if (openEditFromEvent(event)) return;
  if (event.target.closest('[data-action="clear-search"]')) {
    resetAllFilters();
    allSearch.focus();
    return;
  }
  openDetailFromEvent(event);
});

categoryDocs.addEventListener('click', (event) => {
  if (openEditFromEvent(event)) return;
  openDetailFromEvent(event);
});

categoryGrid.addEventListener('click', (event) => {
  const card = event.target.closest('[data-cat]');
  if (card) location.hash = `#/kategori/${card.dataset.cat}`;
});

let detailDocId = '';
let detailBlob = null;
let detailBlobUrl = '';
let detailRenderSeq = 0;
let detailOrder = [];

function setDetailOrder(ids) {
  detailOrder = ids.slice();
}

function cleanupDetail() {
  detailRenderSeq += 1;
  detailDocId = '';
  detailBlob = null;
  if (detailBlobUrl) URL.revokeObjectURL(detailBlobUrl);
  detailBlobUrl = '';
}

function detailExpiryText(doc) {
  const info = expiryInfo(doc);
  if (!info) return 'Berlaku seumur hidup';
  if (info.expired) return `Sudah kadaluarsa ${formatDateText(info.date)} (lewat ${formatRemaining(info.days)})`;
  if (info.days === 0) return 'Habis hari ini';
  return `Habis ${info.days} hari lagi · ${formatDateText(info.date)} · sisa ${formatRemaining(info.days)}`;
}

function metaRowHtml(label, value) {
  return `
    <div class="meta-row">
      <span class="meta-label">${escapeHtml(label)}</span>
      <span class="meta-value">${value}</span>
    </div>`;
}

function detailNeighbors(docId) {
  let order = detailOrder.filter((id) => docs.some((doc) => doc.id === id));
  if (!order.includes(docId)) {
    order = docs.map((doc) => doc.id);
  }
  const index = order.indexOf(docId);
  return {
    index,
    total: order.length,
    prev: index > 0 ? docs.find((doc) => doc.id === order[index - 1]) : null,
    next: index >= 0 && index < order.length - 1 ? docs.find((doc) => doc.id === order[index + 1]) : null,
  };
}

function renderDetailNav(docId) {
  if (!detailNav) return;
  if (!docId) {
    detailNav.innerHTML = '';
    return;
  }
  const { prev, next, index, total } = detailNeighbors(docId);
  const mk = (doc, dir) => {
    if (!doc) {
      return `<span class="detail-nav-btn detail-nav-btn--${dir} is-disabled"></span>`;
    }
    const title = doc.name || 'Tanpa nama';
    return `
      <button class="detail-nav-btn detail-nav-btn--${dir}" type="button" data-nav-doc="${escapeHtml(doc.id)}">
        <span class="detail-nav-arrow" aria-hidden="true">${dir === 'prev' ? '‹' : '›'}</span>
        <span class="detail-nav-text">
          <span class="detail-nav-dir">${dir === 'prev' ? 'Sebelumnya' : 'Berikutnya'}</span>
          <span class="detail-nav-name">${escapeHtml(title)}</span>
        </span>
      </button>`;
  };
  detailNav.innerHTML = `
    ${mk(prev, 'prev')}
    <span class="detail-nav-pos">${index >= 0 ? index + 1 : 1}/${total}</span>
    ${mk(next, 'next')}`;
}

detailNav.addEventListener('click', (event) => {
  const btn = event.target.closest('[data-nav-doc]');
  if (!btn) return;
  location.hash = `#/dokumen/${encodeURIComponent(btn.dataset.navDoc)}`;
});

let swipeStartX = 0;
let swipeStartY = 0;
let swipeTracking = false;
let swipeDocId = '';

detailView.addEventListener('touchstart', (event) => {
  if (event.touches.length !== 1) return;
  swipeStartX = event.touches[0].clientX;
  swipeStartY = event.touches[0].clientY;
  swipeDocId = detailDocId;
  swipeTracking = true;
}, { passive: true });

detailView.addEventListener('touchend', (event) => {
  if (!swipeTracking) return;
  swipeTracking = false;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - swipeStartX;
  const dy = touch.clientY - swipeStartY;
  if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
  if (swipeDocId !== detailDocId || !detailDocId) return;
  const { prev, next } = detailNeighbors(detailDocId);
  const target = dx < 0 ? next : prev;
  if (target) location.hash = `#/dokumen/${encodeURIComponent(target.id)}`;
}, { passive: true });

detailView.addEventListener('touchcancel', () => {
  swipeTracking = false;
});

function renderDetail(docId) {
  const doc = docs.find((item) => item.id === docId);
  const seq = ++detailRenderSeq;

  if (detailBlobUrl) URL.revokeObjectURL(detailBlobUrl);
  detailBlobUrl = '';
  detailBlob = null;
  detailDocId = doc ? doc.id : '';

  if (!doc) {
    detailTitle.textContent = 'Dokumen tidak ditemukan';
    detailPreview.innerHTML = emptyStateHtml('inbox', 'Dokumen ini sudah tidak ada di arsip.');
    detailSummary.innerHTML = '';
    detailMeta.innerHTML = '';
    if (detailAnnual) detailAnnual.innerHTML = '';
    if (detailAttach) detailAttach.innerHTML = '';
    if (detailNav) detailNav.innerHTML = '';
    detailOpen.disabled = true;
    detailShare.disabled = true;
    if (detailRemind) detailRemind.disabled = true;
    detailDelete.disabled = true;
    return;
  }
  detailTitle.textContent = doc.name || 'Tanpa nama';
  detailOpen.disabled = true;
  detailShare.disabled = true;
  if (detailRemind) detailRemind.disabled = false;
  detailDelete.disabled = false;

  const category = CATEGORY_MAP[doc.category];
  const info = expiryInfo(doc);
  const isPdf = doc.type === 'pdf';

  detailPreview.innerHTML = `
    <div class="detail-placeholder">
      <span class="detail-placeholder-icon" aria-hidden="true">${icon(isPdf ? 'file' : 'image')}</span>
      <p>Memuat pratinjau berkas...</p>
    </div>`;

  detailSummary.innerHTML = `
    <div class="detail-ring">${ringHtml(doc)}</div>
    <div class="detail-expiry-text">
      <strong>${escapeHtml(doc.expiresAt ? 'Masa berlaku' : 'Berlaku seumur hidup')}</strong>
      <p>${escapeHtml(detailExpiryText(doc))}</p>
    </div>`;

  const tags = Array.isArray(doc.tags) && doc.tags.length
    ? doc.tags.map((tag) => `<span class="tag">#${escapeHtml(tag)}</span>`).join(' ')
    : '-';
  const created = doc.createdAt ? parseDateOnly(String(doc.createdAt).slice(0, 10)) : null;

  detailMeta.innerHTML = [
    metaRowHtml('Pemilik', escapeHtml(doc.owner || '-')),
    metaRowHtml('Kategori', escapeHtml(category ? category.name : 'Lainnya')),
    metaRowHtml('Tag', tags),
    metaRowHtml('Catatan', doc.note ? escapeHtml(doc.note) : '-'),
    metaRowHtml('Ditambahkan', created ? escapeHtml(formatDateText(created)) : '-'),
    metaRowHtml('Kadaluarsa', info ? escapeHtml(formatDateText(info.date)) : 'Seumur hidup'),
    metaRowHtml('Pengingat tahunan', doc.annualDate ? escapeHtml(formatAnnualText(doc.annualDate)) : '-'),
  ].join('');

  renderAnnualSection(doc);
  renderAttachSection(doc);
  renderDetailNav(doc.id);

  (async () => {
    let blob = null;
    try {
      blob = await readFileBlob(doc.id);
    } catch (error) {
      blob = null;
    }
    if (seq !== detailRenderSeq) return;

    if (!blob) {
      detailPreview.innerHTML = `
        <div class="detail-placeholder">
          <span class="detail-placeholder-icon" aria-hidden="true">${icon(isPdf ? 'file' : 'image')}</span>
          <p>Berkas tidak tersedia di perangkat ini. Data dokumen tetap bisa dilihat dan diubah.</p>
        </div>`;
      detailOpen.disabled = true;
      detailShare.disabled = false;
      return;
    }

    detailBlob = blob;
    detailBlobUrl = URL.createObjectURL(blob);
    detailPreview.innerHTML = '';
    if (isPdf) {
      showPdfPreview(detailPreview, blob, detailBlobUrl, `Pratinjau ${doc.name || 'PDF'}`);
    } else {
      const img = document.createElement('img');
      img.src = detailBlobUrl;
      img.alt = `Pratinjau ${doc.name || 'dokumen'}`;
      detailPreview.appendChild(img);
    }
    detailPreview.dataset.type = isPdf ? 'pdf' : 'image';
    detailOpen.disabled = false;
    detailShare.disabled = false;
  })();
}

function annualInputValue(value) {
  const parts = annualParts(value);
  if (!parts) return '';
  const year = new Date().getFullYear();
  return `${year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

function renderAnnualSection(doc) {
  if (!detailAnnual) return;
  const active = annualInfo(doc);
  const status = active
    ? `${active.days === 0 ? 'Hari ini' : `${active.days} hari lagi`} · ${formatDateText(active.date)}${doc.annualDate ? ` (tiap ${formatAnnualText(doc.annualDate)})` : ''}`
    : 'Belum diatur. Pengingat tahunan mengingatkan setiap tahun pada tanggal yang sama.';
  detailAnnual.innerHTML = `
    <div class="annual-head">
      <span class="annual-icon" aria-hidden="true">${icon('medal')}</span>
      <div class="annual-text">
        <strong>Pengingat tahunan</strong>
        <p>${escapeHtml(status)}</p>
      </div>
    </div>
    <div class="field annual-field">
      <label for="annual-date">Tanggal pengingat (tahun diabaikan)</label>
      <input id="annual-date" type="date" value="${escapeHtml(annualInputValue(doc.annualDate))}">
    </div>
    <div class="annual-actions">
      <button class="btn btn-ghost" type="button" id="annual-clear" ${doc.annualDate ? '' : 'disabled'}>Matikan Pengingat</button>
      <button class="btn btn-primary" type="button" id="annual-save">Simpan Pengingat</button>
    </div>`;
}

async function saveAnnualDate(docId, annualDate) {
  const nextDocs = docs.map((doc) => (doc.id === docId ? { ...doc, annualDate } : doc));
  await replaceDocs(nextDocs);
  refreshCurrentView();
  refreshReminders();
}

if (detailAnnual) {
  detailAnnual.addEventListener('click', async (event) => {
    if (!detailDocId) return;
    if (event.target.closest('#annual-clear')) {
      await saveAnnualDate(detailDocId, null);
      showToast('Pengingat tahunan dimatikan');
      return;
    }
    if (event.target.closest('#annual-save')) {
      const input = document.getElementById('annual-date');
      const value = input ? input.value : '';
      const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
      if (!parts) {
        showToast('Pilih tanggal pengingat tahunan terlebih dahulu');
        return;
      }
      const month = parts[2];
      const day = parts[3];
      const check = new Date(2000, Number(month) - 1, Number(day));
      if (check.getMonth() !== Number(month) - 1 || check.getDate() !== Number(day)) {
        showToast('Tanggal tidak valid');
        return;
      }
      await saveAnnualDate(detailDocId, `${month}-${day}`);
      showToast('Pengingat tahunan disimpan');
    }
  });
}

let pendingAttachmentDelete = '';

function renderAttachSection(doc) {
  if (!detailAttach) return;
  const items = attachmentsOf(doc);
  const rows = items.length
    ? items.map((item) => `
        <li class="attach-item">
          <span class="attach-pill" aria-hidden="true">${item.type === 'pdf' ? 'PDF' : 'IMG'}</span>
          <span class="attach-text">
            <strong>${escapeHtml(item.name)}</strong>
            <span>${escapeHtml(item.type === 'pdf' ? 'PDF' : 'Foto')}${item.size ? ` · ${formatBytes(item.size)}` : ''}</span>
          </span>
          <button class="attach-btn" type="button" data-attach-open="${escapeHtml(item.id)}" aria-label="Buka lampiran ${escapeHtml(item.name)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/></svg>
          </button>
          <button class="attach-btn" type="button" data-attach-share="${escapeHtml(item.id)}" aria-label="Bagikan lampiran ${escapeHtml(item.name)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4.1"/><path d="m8.2 13.2 7.6 4.1"/></svg>
          </button>
          <button class="attach-btn attach-btn--danger" type="button" data-attach-delete="${escapeHtml(item.id)}" aria-label="Hapus lampiran ${escapeHtml(item.name)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.8 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.4h5.8a1.5 1.5 0 0 0 1.5-1.4L17.2 7"/></svg>
          </button>
        </li>`).join('')
    : '<li class="attach-empty">Belum ada lampiran tambahan untuk dokumen ini.</li>';

  detailAttach.innerHTML = `
    <div class="attach-head">
      <span class="attach-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11.5 12.4 19a4.6 4.6 0 0 1-6.5-6.5l7.6-7.6a3.1 3.1 0 0 1 4.4 4.4l-7.6 7.6a1.6 1.6 0 0 1-2.3-2.3l6.9-6.9"/></svg>
      </span>
      <div class="attach-head-text">
        <strong>Lampiran tambahan</strong>
        <p>${items.length} lampiran</p>
      </div>
    </div>
    <ul class="attach-list">${rows}</ul>`;
}

async function openAttachment(attachmentId) {
  const blob = await readAttachmentBlob(attachmentId).catch(() => null);
  if (!blob) {
    showToast('Berkas lampiran tidak tersedia');
    return;
  }
  const url = URL.createObjectURL(blob);
  const ext = blob.type === 'application/pdf' ? 'pdf' : (blob.type.split('/')[1] || 'jpg');
  if (isAndroidApp()) {
    const attachment = docs.flatMap((doc) => attachmentsOf(doc)).find((item) => item.id === attachmentId);
    const base = ((attachment && attachment.name) || 'lampiran').replace(/[^\w\s.-]/g, '').trim() || 'lampiran';
    openWithNativeApp(blob, /\.\w+$/.test(base) ? base : `${base}.${ext}`, blob.type);
    URL.revokeObjectURL(url);
    return;
  }
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

async function shareAttachment(doc, item) {
  const blob = await readAttachmentBlob(item.id).catch(() => null);
  if (!blob) {
    showToast('Berkas lampiran tidak tersedia');
    return;
  }
  const ext = item.type === 'pdf' ? 'pdf' : (blob.type.split('/')[1] || 'jpg');
  const safeName = (item.name || 'lampiran').replace(/[^\w\s.-]/g, '').trim() || 'lampiran';
  try {
    if (navigator.canShare && navigator.share) {
      const file = new File([blob], /\.\w+$/.test(safeName) ? safeName : `${safeName}.${ext}`, { type: blob.type || 'application/octet-stream' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: doc.name || 'Lampiran', files: [file] });
        return;
      }
    }
    if (navigator.share) {
      await navigator.share({ title: item.name || 'Lampiran', text: `Lampiran dokumen ${doc.name || ''}` });
      return;
    }
  } catch (error) {
    if (error && error.name === 'AbortError') return;
  }
  showToast('Berbagi tidak didukung browser ini');
}

if (detailAttach) {
  detailAttach.addEventListener('click', async (event) => {
    const doc = docs.find((item) => item.id === detailDocId);
    if (!doc) return;
    const openBtn = event.target.closest('[data-attach-open]');
    if (openBtn) {
      await openAttachment(openBtn.dataset.attachOpen);
      return;
    }
    const shareBtn = event.target.closest('[data-attach-share]');
    if (shareBtn) {
      const item = attachmentsOf(doc).find((att) => att.id === shareBtn.dataset.attachShare);
      if (item) await shareAttachment(doc, item);
      return;
    }
    const delBtn = event.target.closest('[data-attach-delete]');
    if (delBtn) {
      const item = attachmentsOf(doc).find((att) => att.id === delBtn.dataset.attachDelete);
      if (!item) return;
      pendingAttachmentDelete = item.id;
      confirmAttachText.textContent = `Lampiran "${item.name}" akan dihapus dari dokumen "${doc.name || 'Tanpa nama'}" dan dari perangkat.`;
      confirmAttachDialog.showModal();
    }
  });
}

confirmAttachCancel.addEventListener('click', () => {
  pendingAttachmentDelete = '';
  confirmAttachDialog.close();
});

confirmAttachYes.addEventListener('click', async () => {
  const attachmentId = pendingAttachmentDelete;
  pendingAttachmentDelete = '';
  confirmAttachDialog.close();
  if (!attachmentId) return;
  const doc = docs.find((item) => item.id === detailDocId);
  if (!doc) return;
  const nextAttachments = attachmentsOf(doc).filter((item) => item.id !== attachmentId);
  const nextDocs = docs.map((item) => (item.id === doc.id ? { ...item, attachments: nextAttachments } : item));
  await deleteAttachmentBlob(attachmentId);
  await replaceDocs(nextDocs);
  refreshCurrentView();
  showToast('Lampiran dihapus');
});

function loadRemindFormat() {
  const stored = loadJSON(REMIND_FORMAT_KEY, null);
  return stored === 'full' ? 'full' : 'short';
}

function applyRemindFormatUi() {
  if (reminderFormatSelect) reminderFormatSelect.value = loadRemindFormat();
}

function buildDocReminderText(doc, format) {
  const info = expiryInfo(doc);
  const title = doc.name || 'Dokumen';
  let expiryLine;
  if (!info) {
    expiryLine = 'berlaku seumur hidup';
  } else if (info.expired) {
    expiryLine = `sudah kadaluarsa sejak ${formatDateText(info.date)} (lewat ${formatRemaining(info.days)})`;
  } else if (info.days === 0) {
    expiryLine = `habis hari ini (${formatDateText(info.date)})`;
  } else {
    expiryLine = `berlaku sampai ${formatDateText(info.date)} · sisa ${info.days} hari lagi`;
  }

  if (format === 'full') {
    const category = CATEGORY_MAP[doc.category];
    const lines = [
      'Pengingat Dokumen Keluarga - ArGa',
      '',
      `Dokumen: ${title}`,
      `Pemilik: ${doc.owner || '-'}`,
      `Kategori: ${category ? category.name : 'Lainnya'}`,
      `Masa berlaku: ${expiryLine}`,
    ];
    if (Array.isArray(doc.tags) && doc.tags.length) lines.push(`Tag: ${doc.tags.map((tag) => `#${tag}`).join(' ')}`);
    if (doc.note) lines.push(`Catatan: ${doc.note}`);
    lines.push('', 'Mohon segera diperbarui bila masa berlakunya sudah dekat.');
    return lines.join('\n');
  }

  return `Pengingat: ${title} (${doc.owner || '-'}) ${expiryLine}.`;
}

function copyTextToClipboard(text) {
  return new Promise(async (resolve) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        resolve(true);
        return;
      }
    } catch (error) {
      // lanjut ke cara di bawah
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      resolve(Boolean(copied));
    } catch (error) {
      resolve(false);
    }
  });
}

let remindText = '';

function openRemindDialog() {
  const doc = docs.find((item) => item.id === detailDocId);
  if (!doc) return;
  const format = loadRemindFormat();
  remindText = buildDocReminderText(doc, format);
  remindPreview.textContent = remindText;
  remindError.hidden = true;
  remindStatus.textContent = '';
  remindDialog.showModal();
}

detailRemind.addEventListener('click', openRemindDialog);
remindClose.addEventListener('click', () => remindDialog.close());

remindShareBtn.addEventListener('click', async () => {
  remindError.hidden = true;
  remindStatus.textContent = '';
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Pengingat Dokumen - ArGa', text: remindText });
      remindDialog.close();
      showToast('Pesan pengingat dibagikan');
      return;
    }
  } catch (error) {
    if (error && error.name === 'AbortError') return;
  }
  const copied = await copyTextToClipboard(remindText);
  if (copied) {
    remindStatus.textContent = 'Pesan disalin ke clipboard. Tempel di aplikasi pesan keluarga.';
  } else {
    remindError.textContent = 'Berbagi dan salin tidak didukung browser ini. Salin pesan secara manual dari pratinjau di atas.';
    remindError.hidden = false;
  }
});

remindWaBtn.addEventListener('click', () => {
  remindError.hidden = true;
  remindStatus.textContent = '';
  const url = `https://wa.me/?text=${encodeURIComponent(remindText)}`;
  window.open(url, '_blank', 'noopener');
});

remindEmailBtn.addEventListener('click', () => {
  remindError.hidden = true;
  remindStatus.textContent = '';
  const doc = docs.find((item) => item.id === detailDocId);
  const subject = `Pengingat Dokumen: ${doc ? doc.name || 'Dokumen' : 'Dokumen'}`;
  const url = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(remindText)}`;
  window.location.href = url;
});

remindCopyBtn.addEventListener('click', async () => {
  remindError.hidden = true;
  remindStatus.textContent = '';
  const copied = await copyTextToClipboard(remindText);
  if (copied) {
    remindStatus.textContent = 'Pesan disalin ke clipboard.';
  } else {
    remindError.textContent = 'Gagal menyalin. Salin pesan secara manual dari pratinjau di atas.';
    remindError.hidden = false;
  }
});

if (reminderFormatSelect) {
  reminderFormatSelect.addEventListener('change', () => {
    const value = reminderFormatSelect.value === 'full' ? 'full' : 'short';
    saveJSON(REMIND_FORMAT_KEY, value);
  });
}

function openDetailFromEvent(event) {
  if (event.target.closest('[data-edit-doc]')) return false;
  if (event.target.closest('button')) return false;
  const card = event.target.closest('[data-doc-card]');
  if (!card) return false;
  location.hash = `#/dokumen/${encodeURIComponent(card.dataset.docCard)}`;
  return true;
}

detailBack.addEventListener('click', () => {
  if (history.length > 1) history.back();
  else location.hash = '#/semua';
});

detailOpen.addEventListener('click', () => {
  if (!detailBlobUrl || !detailBlob) return;
  if (isAndroidApp()) {
    const doc = docs.find((item) => item.id === detailDocId);
    const ext = doc && doc.type === 'pdf' ? 'pdf' : (detailBlob.type.split('/')[1] || 'jpg');
    const base = ((doc && doc.name) || 'dokumen').replace(/[^\w\s.-]/g, '').trim() || 'dokumen';
    openWithNativeApp(detailBlob, /\.\w+$/.test(base) ? base : `${base}.${ext}`, detailBlob.type);
    return;
  }
  window.open(detailBlobUrl, '_blank', 'noopener');
});

detailShare.addEventListener('click', async () => {
  const doc = docs.find((item) => item.id === detailDocId);
  if (!doc) return;
  const title = doc.name || 'Dokumen';
  const text = `Dokumen ${title} (${doc.owner || '-'}): ${detailExpiryText(doc)}`;
  try {
    if (detailBlob && navigator.canShare && navigator.share) {
      const ext = doc.type === 'pdf' ? 'pdf' : (detailBlob.type.split('/')[1] || 'jpg');
      const file = new File([detailBlob], `${title.replace(/[^\w\s.-]/g, '').trim() || 'dokumen'}.${ext}`, { type: detailBlob.type || 'application/octet-stream' });
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title, text, files: [file] });
        return;
      }
    }
    if (navigator.share) {
      await navigator.share({ title, text });
      return;
    }
  } catch (error) {
    if (error && error.name === 'AbortError') return;
  }
  try {
    await navigator.clipboard.writeText(text);
    showToast('Info dokumen disalin ke clipboard');
  } catch (error) {
    showToast('Berbagi tidak didukung browser ini');
  }
});

detailDelete.addEventListener('click', () => {
  const doc = docs.find((item) => item.id === detailDocId);
  if (!doc) return;
  confirmDeleteText.textContent = `Dokumen "${doc.name || 'Tanpa nama'}" beserta berkasnya akan dihapus dari perangkat ini. Tindakan ini tidak bisa dibatalkan.`;
  confirmDeleteDialog.showModal();
});

confirmDeleteCancel.addEventListener('click', () => confirmDeleteDialog.close());

confirmDeleteYes.addEventListener('click', async () => {
  const id = detailDocId;
  confirmDeleteDialog.close();
  if (!id) return;
  const nextDocs = docs.filter((doc) => doc.id !== id);
  const removedDoc = docs.find((doc) => doc.id === id);
  await deleteFileBlob(id).catch(() => {});
  if (removedDoc) {
    for (const att of attachmentsOf(removedDoc)) await deleteAttachmentBlob(att.id);
  }
  cleanupDetail();
  await replaceDocs(nextDocs);
  refreshReminders();
  showToast('Dokumen dihapus');
  if (parseRoute().name === 'detail') location.hash = '#/semua';
  else refreshCurrentView();
});

categoryBack.addEventListener('click', () => {
  location.hash = '#/beranda';
});

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2600);
}

function setOcrStatus(kind, message) {
  ocrStatus.hidden = false;
  ocrStatus.className = `ocr-status${kind ? ` is-${kind}` : ''}`;
  ocrStatus.textContent = message;
}

function populateAddForm() {
  addCategory.innerHTML = CATEGORIES.map((category) => (
    `<option value="${category.id}">${escapeHtml(category.name)}</option>`
  )).join('');

  const owners = Array.from(new Set(
    [...members.map((member) => member.name), profile.name, ...docs.map((doc) => doc.owner)]
      .filter((owner) => typeof owner === 'string' && owner.trim())
  ));
  ownerSuggestions.innerHTML = owners.map((owner) => `<option value="${escapeHtml(owner)}"></option>`).join('');
}

function cleanupAddDialog() {
  ocrToken += 1;
  pendingFile = null;
  pendingIsPdf = false;
  if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
  pendingPreviewUrl = '';
  if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
  editPreviewUrl = '';
  autoName = '';
  expiryTouched = false;
  expirySuggestion = null;
  editingDocId = null;
  editingDoc = null;
  replaceMode = false;
  pendingReplaceFile = null;
  pendingReplaceIsPdf = false;
  pendingAttachments = [];
  pendingAttachmentRemovals = [];
}

function resetFormChrome() {
  fileName.textContent = 'Belum ada berkas';
  filePreview.hidden = true;
  filePreview.innerHTML = '';
  ocrStatus.hidden = true;
  ocrStatus.className = 'ocr-status';
  ocrStatus.textContent = '';
  addError.hidden = true;
  addOwner.placeholder = profile.name;
  expiryHint.textContent = '';
}

function openAddDialog() {
  cleanupAddDialog();
  populateAddForm();
  addForm.reset();
  resetFormChrome();
  addDialogTitle.textContent = 'Tambah Dokumen';
  addSub.textContent = 'Unggah berkas PDF atau foto. Untuk foto, teks dibaca otomatis di perangkat untuk mengisi nama dan catatan.';
  addFileField.hidden = false;
  if (openScanBtn) openScanBtn.hidden = false;
  if (uploadBtnLabel) uploadBtnLabel.textContent = 'Pilih Berkas';
  if (attachField) attachField.hidden = true;
  if (attachList) attachList.innerHTML = '';
  if (attachCount) attachCount.textContent = 'Belum ada lampiran';
  expiryModeDate.checked = true;
  expiryDateWrap.hidden = false;
  addExpiryDate.value = '';
  addDialog.showModal();
  addDialog.scrollTop = 0;
}

function isAndroidApp() {
  return Boolean(window.ArGaAndroid);
}

function openWithNativeApp(blob, name, mime) {
  if (!window.ArGaAndroid || !blob) return false;
  blobToDataUrl(blob).then((dataUrl) => {
    const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
    window.ArGaAndroid.openFile(name, mime || blob.type || 'application/octet-stream', base64);
  }).catch(() => {
    showToast('Gagal membuka berkas');
  });
  return true;
}

const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
let pdfJsPromise = null;

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (!pdfJsPromise) {
    pdfJsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `${PDFJS_CDN}pdf.min.js`;
      script.onload = () => {
        if (!window.pdfjsLib) {
          reject(new Error('pdfjs'));
          return;
        }
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}pdf.worker.min.js`;
        resolve(window.pdfjsLib);
      };
      script.onerror = () => reject(new Error('pdfjs'));
      document.head.appendChild(script);
    }).catch((error) => {
      pdfJsPromise = null;
      throw error;
    });
  }
  return pdfJsPromise;
}

async function renderPdfAndroid(container, blob) {
  const pdfjsLib = await loadPdfJs();
  const data = await blob.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'pdf-canvas-list';
  const targetWidth = Math.min(container.clientWidth || 360, 1000);
  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(2, Math.max(1, targetWidth / base.width));
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    canvas.className = 'pdf-page-canvas';
    await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
    wrap.appendChild(canvas);
  }
  container.appendChild(wrap);
}

function showPdfPreview(container, blob, url, title) {
  if (isAndroidApp()) {
    container.innerHTML = '<div class="detail-placeholder"><p>Memuat pratinjau PDF...</p></div>';
    renderPdfAndroid(container, blob).catch(() => {
      container.innerHTML = '<div class="detail-placeholder"><p>Pratinjau PDF tidak bisa ditampilkan di sini. Tekan tombol Buka untuk membukanya di aplikasi PDF.</p></div>';
    });
    return;
  }
  const frame = document.createElement('iframe');
  frame.src = url;
  frame.title = title;
  container.appendChild(frame);
}

function showPreviewBlob(blob, isPdf, url) {
  filePreview.innerHTML = '';
  filePreview.hidden = false;
  if (isPdf) {
    showPdfPreview(filePreview, blob, url, 'Pratinjau PDF');
  } else {
    const img = document.createElement('img');
    img.src = url;
    img.alt = 'Pratinjau berkas';
    filePreview.appendChild(img);
  }
}

async function openEditDialog(docId) {
  const doc = docs.find((item) => item.id === docId);
  if (!doc) return;
  cleanupAddDialog();
  populateAddForm();
  addForm.reset();

  editingDocId = doc.id;
  editingDoc = doc;

  addDialogTitle.textContent = 'Ubah Dokumen';
  addSub.textContent = 'Ubah data dokumen atau ganti berkasnya. Tekan Ganti Berkas untuk memilih berkas baru.';
  addFileField.hidden = false;
  if (openScanBtn) openScanBtn.hidden = true;
  if (uploadBtnLabel) uploadBtnLabel.textContent = 'Ganti Berkas';
  replaceMode = false;
  pendingReplaceFile = null;
  pendingReplaceIsPdf = false;
  pendingAttachments = [];
  pendingAttachmentRemovals = [];
  if (attachField) attachField.hidden = false;
  renderAttachEditList();
  fileName.textContent = doc.type === 'pdf' ? 'Berkas PDF tersimpan' : 'Berkas foto tersimpan';
  ocrStatus.hidden = true;
  ocrStatus.className = 'ocr-status';
  ocrStatus.textContent = '';
  addError.hidden = true;
  expiryHint.textContent = '';
  filePreview.hidden = true;
  filePreview.innerHTML = '';

  addName.value = doc.name || '';
  addNote.value = doc.note || '';
  addCategory.value = CATEGORY_MAP[doc.category] ? doc.category : CATEGORIES[0].id;
  addOwner.value = doc.owner || '';
  addTags.value = Array.isArray(doc.tags) ? doc.tags.join(', ') : '';
  expiryTouched = true;

  if (doc.expiresAt && parseDateOnly(doc.expiresAt)) {
    expiryModeDate.checked = true;
    expiryModeLife.checked = false;
    expiryDateWrap.hidden = false;
    addExpiryDate.value = doc.expiresAt;
  } else {
    expiryModeLife.checked = true;
    expiryModeDate.checked = false;
    expiryDateWrap.hidden = true;
    addExpiryDate.value = '';
  }

  addDialog.showModal();
  addDialog.scrollTop = 0;

  try {
    const blob = await readFileBlob(doc.id);
    if (blob && editingDocId === doc.id) {
      editPreviewUrl = URL.createObjectURL(blob);
      showPreviewBlob(blob, doc.type === 'pdf', editPreviewUrl);
      fileName.textContent = `Berkas tersimpan · ${formatBytes(blob.size) || '0 KB'}`;
    }
  } catch (error) {
    // Berkas tidak bisa dibaca: formulir tetap bisa diedit tanpa pratinjau.
  }
}

function openEditFromEvent(event) {
  const button = event.target.closest('[data-edit-doc]');
  if (!button) return false;
  event.stopPropagation();
  openEditDialog(button.dataset.editDoc);
  return true;
}

function setAutoName(value) {
  autoName = value;
  addName.value = value;
}

function useSuggestionForName(name) {
  const suggestion = suggestionForName(name);
  expirySuggestion = suggestion;
  if (!suggestion) {
    expiryHint.textContent = '';
    return;
  }
  if (suggestion.lifetime) {
    expiryHint.textContent = 'Saran: berlaku seumur hidup.';
  } else {
    const date = addYears(startOfToday(), suggestion.years);
    expiryHint.textContent = `Saran: berlaku ${suggestion.years} tahun (sampai ${formatDateText(date)}).`;
  }
  if (expiryTouched) return;
  if (suggestion.lifetime) {
    expiryModeLife.checked = true;
    expiryDateWrap.hidden = true;
    addExpiryDate.value = '';
  } else {
    expiryModeDate.checked = true;
    expiryDateWrap.hidden = false;
    addExpiryDate.value = formatDateOnly(addYears(startOfToday(), suggestion.years));
  }
}

function syncExpiryMode() {
  const lifetime = expiryModeLife.checked;
  expiryDateWrap.hidden = lifetime;
  if (lifetime) addExpiryDate.value = '';
}

function currentExpiresAt() {
  if (expiryModeLife.checked) return null;
  const value = addExpiryDate.value;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

async function runOcr(file, token) {
  setOcrStatus('loading', 'Membaca teks dari gambar di perangkat...');
  try {
    const Tesseract = await loadOcrScript();
    if (token !== ocrToken) return;

    let result;
    try {
      result = await Tesseract.recognize(file, 'ind');
    } catch (error) {
      result = await Tesseract.recognize(file, 'eng');
    }
    if (token !== ocrToken) return;

    const rawText = (result && result.data && result.data.text) || '';
    const text = rawText.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').trim();

    if (!text) {
      setOcrStatus('warn', 'Teks tidak terbaca dari gambar ini. Isi nama dan catatan secara manual.');
      return;
    }

    if (!addName.value.trim() || addName.value.trim() === autoName) {
      setAutoName(guessDocName(text, file.name));
    }
    if (!addNote.value.trim()) {
      addNote.value = text.replace(/\n{3,}/g, '\n\n').slice(0, 300);
    }
    useSuggestionForName(addName.value);
    setOcrStatus('ok', 'Teks terbaca. Nama dan catatan sudah diisi otomatis — sesuaikan bila perlu.');
  } catch (error) {
    if (token !== ocrToken) return;
    setOcrStatus('warn', 'OCR tidak bisa dimuat (butuh koneksi internet). Isi nama dan catatan secara manual.');
  }
}

function processSelectedAddFile(file) {
  const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
  const isImage = file.type.startsWith('image/');
  if (!isPdf && !isImage) {
    addError.textContent = 'Format berkas tidak didukung. Pilih PDF atau foto.';
    addError.hidden = false;
    addFile.value = '';
    return;
  }
  if (editingDocId) {
    pendingReplaceFile = file;
    pendingReplaceIsPdf = isPdf;
    replaceMode = true;
    if (editPreviewUrl) URL.revokeObjectURL(editPreviewUrl);
    editPreviewUrl = URL.createObjectURL(file);
    showPreviewBlob(file, isPdf, editPreviewUrl);
    fileName.textContent = `${file.name}${file.size ? ` · ${formatBytes(file.size)}` : ''} · siap mengganti berkas lama`;
    addError.hidden = true;
    return;
  }

  addError.hidden = true;
  const token = ++ocrToken;
  pendingFile = file;
  pendingIsPdf = isPdf;
  fileName.textContent = `${file.name}${file.size ? ` · ${formatBytes(file.size)}` : ''}`;

  if (pendingPreviewUrl) URL.revokeObjectURL(pendingPreviewUrl);
  pendingPreviewUrl = URL.createObjectURL(file);
  filePreview.innerHTML = '';
  filePreview.hidden = false;
  if (isPdf) {
    showPdfPreview(filePreview, file, pendingPreviewUrl, 'Pratinjau PDF');
  } else {
    const img = document.createElement('img');
    img.src = pendingPreviewUrl;
    img.alt = 'Pratinjau berkas';
    filePreview.appendChild(img);
  }

  const baseName = file.name.replace(/\.[^.]+$/, '').trim().slice(0, 60);
  if (!addName.value.trim() || addName.value.trim() === autoName) {
    setAutoName(isPdf ? (baseName || 'Dokumen') : '');
  }
  if (isPdf && addName.value.trim() === autoName) useSuggestionForName(addName.value);

  if (isImage) {
    runOcr(file, token);
  } else {
    ocrStatus.hidden = false;
    ocrStatus.className = 'ocr-status is-warn';
    ocrStatus.textContent = 'PDF siap disimpan. OCR otomatis hanya tersedia untuk foto.';
  }
}

addFile.addEventListener('change', () => {
  const file = addFile.files && addFile.files[0];
  if (!file) return;
  processSelectedAddFile(file);
});

addForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  addError.hidden = true;

  const name = addName.value.trim();
  const categoryId = addCategory.value;

  if (editingDocId) {
    if (!name) {
      addError.textContent = 'Nama dokumen wajib diisi.';
      addError.hidden = false;
      addName.focus();
      return;
    }
    if (!CATEGORY_MAP[categoryId]) {
      addError.textContent = 'Pilih kategori dokumen.';
      addError.hidden = false;
      return;
    }
    const keptAttachments = attachmentsOf(editingDoc).filter((item) => !pendingAttachmentRemovals.includes(item.id));
    const newAttachments = pendingAttachments.map(({ file, ...meta }) => ({
      id: meta.id,
      name: meta.name,
      type: meta.type,
      size: meta.size,
      addedAt: new Date().toISOString(),
    }));
    const updated = {
      ...editingDoc,
      name,
      owner: addOwner.value.trim() || editingDoc.owner || profile.name,
      category: categoryId,
      tags: parseTags(addTags.value),
      note: addNote.value.trim(),
      expiresAt: currentExpiresAt(),
      attachments: [...keptAttachments, ...newAttachments],
    };
    const nextDocs = docs.map((doc) => (doc.id === editingDocId ? updated : doc));
    const replacement = replaceMode && pendingReplaceFile
      ? { file: pendingReplaceFile, isPdf: pendingReplaceIsPdf }
      : null;

    if (!replacement) {
      addDialog.close();
      for (const removedId of pendingAttachmentRemovals) await deleteAttachmentBlob(removedId);
      for (const item of pendingAttachments) await saveFileBlob(attachmentBlobId(item.id), item.file).catch(() => {});
      await replaceDocs(nextDocs);
      refreshCurrentView();
      refreshReminders();
      showToast('Perubahan dokumen disimpan');
      return;
    }

    pendingReplaceDocs = nextDocs;
    pendingReplaceDocId = editingDocId;
    pendingReplaceNewAttachments = pendingAttachments.map((item) => ({ ...item }));
    pendingReplaceRemovedAttachments = [...pendingAttachmentRemovals];
    confirmReplaceText.textContent = `Berkas baru (${pendingReplaceFile.name}) akan menimpa berkas lama pada "${name}". Tindakan ini tidak bisa dibatalkan.`;
    confirmReplaceDialog.showModal();
    return;
  }

  if (!pendingFile) {
    addError.textContent = 'Pilih berkas PDF atau foto terlebih dahulu.';
    addError.hidden = false;
    return;
  }
  if (!name) {
    addError.textContent = 'Nama dokumen wajib diisi.';
    addError.hidden = false;
    addName.focus();
    return;
  }
  if (!CATEGORY_MAP[categoryId]) {
    addError.textContent = 'Pilih kategori dokumen.';
    addError.hidden = false;
    return;
  }

  const id = `doc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  const doc = {
    id,
    name,
    owner: addOwner.value.trim() || profile.name,
    category: categoryId,
    type: pendingIsPdf ? 'pdf' : 'image',
    tags: parseTags(addTags.value),
    note: addNote.value.trim(),
    createdAt: new Date().toISOString(),
    expiresAt: currentExpiresAt(),
  };

  let fileStored = true;
  try {
    await saveFileBlob(id, pendingFile);
  } catch (error) {
    fileStored = false;
  }

  docs = [doc, ...docs];
  await replaceDocs(docs);

  addDialog.close();
  refreshCurrentView();
  refreshReminders();
  showToast(fileStored ? 'Dokumen ditambahkan' : 'Dokumen ditambahkan, berkas tidak tersimpan');
});

addClose.addEventListener('click', () => addDialog.close());
addCancel.addEventListener('click', () => addDialog.close());
addDialog.addEventListener('close', cleanupAddDialog);

confirmReplaceCancel.addEventListener('click', () => {
  pendingReplaceDocs = null;
  pendingReplaceDocId = '';
  confirmReplaceDialog.close();
  showToast('Berkas lama tidak diganti');
});

confirmReplaceYes.addEventListener('click', async () => {
  const file = pendingReplaceFile;
  const isPdf = pendingReplaceIsPdf;
  const nextDocs = pendingReplaceDocs;
  const docId = pendingReplaceDocId;
  const newAttachments = pendingReplaceNewAttachments;
  const removedAttachments = pendingReplaceRemovedAttachments;
  pendingReplaceDocs = null;
  pendingReplaceDocId = '';
  pendingReplaceNewAttachments = [];
  pendingReplaceRemovedAttachments = [];
  confirmReplaceDialog.close();

  if (!file || !nextDocs || !docId) return;

  let fileStored = true;
  try {
    await saveFileBlob(docId, file);
  } catch (error) {
    fileStored = false;
  }
  for (const removedId of removedAttachments) await deleteAttachmentBlob(removedId);
  for (const item of newAttachments) await saveFileBlob(attachmentBlobId(item.id), item.file).catch(() => {});

  const finalDocs = nextDocs.map((doc) => (
    doc.id === docId ? { ...doc, type: isPdf ? 'pdf' : 'image', updatedAt: new Date().toISOString() } : doc
  ));

  addDialog.close();
  await replaceDocs(finalDocs);
  refreshCurrentView();
  refreshReminders();
  showToast(fileStored ? 'Berkas dokumen diganti' : 'Berkas diganti, tapi gagal disimpan ke perangkat');
});

addName.addEventListener('input', () => {
  if (addName.value.trim() === autoName) return;
  useSuggestionForName(addName.value);
});

expiryModeDate.addEventListener('change', () => {
  expiryTouched = true;
  syncExpiryMode();
  if (!addExpiryDate.value && expirySuggestion && !expirySuggestion.lifetime) {
    addExpiryDate.value = formatDateOnly(addYears(startOfToday(), expirySuggestion.years));
  }
});

expiryModeLife.addEventListener('change', () => {
  expiryTouched = true;
  syncExpiryMode();
});

addExpiryDate.addEventListener('input', () => {
  expiryTouched = true;
});

navPlus.addEventListener('click', openAddDialog);

editNameBtn.addEventListener('click', () => {
  nameInput.value = profile.name;
  nameDialog.showModal();
  setTimeout(() => nameInput.select(), 30);
});

nameCancel.addEventListener('click', () => {
  nameDialog.close();
});

nameForm.addEventListener('submit', (event) => {
  const nextName = nameInput.value.trim();
  if (!nextName) {
    event.preventDefault();
    nameInput.focus();
    return;
  }
  profile = { ...profile, name: nextName };
  saveJSON(PROFILE_KEY, profile);
  greetingName.textContent = nextName;
});

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl) {
  const match = /^data:([^;,]+)?(?:;base64)?,(.*)$/s.exec(String(dataUrl || ''));
  if (!match) return null;
  const mime = match[1] || 'application/octet-stream';
  try {
    const binary = atob(match[2]);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  } catch (error) {
    return null;
  }
}

function buildBackupPayload(filesMap) {
  return {
    app: 'ArGa',
    format: 1,
    exportedAt: new Date().toISOString(),
    profile: { name: profile.name },
    reminder: {
      urgentDays: reminder.urgentDays,
      warnDays: reminder.warnDays,
    },
    docs: docs.map((doc) => ({ ...doc })),
    members: members.map((member) => ({ ...member })),
    files: Object.fromEntries(
      [...filesMap.entries()].map(([id, blob]) => [id, { type: blob.type || 'application/octet-stream', size: blob.size }])
    ),
  };
}

async function exportArchive() {
  settingsError.hidden = true;
  settingsStatus.textContent = 'Menyiapkan cadangan...';
  try {
    const files = await readAllFiles().catch(() => new Map());
    const payload = buildBackupPayload(files);
    const entries = {};
    for (const [id, blob] of files.entries()) {
      entries[id] = await blobToDataUrl(blob);
    }
    payload.files = entries;
    const json = JSON.stringify(payload);
    const blob = new Blob([json], { type: 'application/json' });
    const name = `arga-cadangan-${formatDateOnly(startOfToday())}.json`;
    if (isAndroidApp()) {
      const dataUrl = await blobToDataUrl(blob);
      window.ArGaAndroid.saveFile(name, 'application/json', dataUrl.slice(dataUrl.indexOf(',') + 1));
    } else {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    }
    const fileCount = Object.keys(entries).length;
    settingsStatus.textContent = `Cadangan siap: ${docs.length} dokumen, ${fileCount} berkas.`;
  } catch (error) {
    settingsStatus.textContent = '';
    settingsError.textContent = 'Gagal mengekspor arsip. Coba lagi.';
    settingsError.hidden = false;
  }
}

function validateBackup(data) {
  if (!data || typeof data !== 'object') return 'Berkas cadangan tidak valid.';
  if (data.app !== 'ArGa') return 'Berkas ini bukan cadangan ArGa.';
  if (!Array.isArray(data.docs)) return 'Berkas cadangan tidak memuat daftar dokumen.';
  const ids = new Set();
  for (const doc of data.docs) {
    if (!doc || typeof doc !== 'object') return 'Ada data dokumen yang rusak di cadangan.';
    if (typeof doc.id !== 'string' || !doc.id.trim() || ids.has(doc.id)) return 'Ada id dokumen yang kosong atau ganda.';
    ids.add(doc.id);
    if (typeof doc.name !== 'string' || !doc.name.trim()) return 'Ada dokumen tanpa nama di cadangan.';
    if (!CATEGORY_MAP[doc.category]) return 'Ada kategori dokumen yang tidak dikenal di cadangan.';
  }
  if (data.files != null && (typeof data.files !== 'object' || Array.isArray(data.files))) {
    return 'Bagian berkas di cadangan rusak.';
  }
  return '';
}

let pendingImport = null;

function parseBackupText(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    return { error: 'Berkas cadangan tidak bisa dibaca (bukan JSON yang valid).' };
  }
  const error = validateBackup(data);
  if (error) return { error };
  return { data };
}

async function applyImport(data) {
  const nextDocs = data.docs.map((doc) => ({
    id: doc.id,
    name: String(doc.name).trim().slice(0, 60),
    owner: typeof doc.owner === 'string' && doc.owner.trim() ? doc.owner.trim() : profile.name,
    category: doc.category,
    type: doc.type === 'pdf' ? 'pdf' : 'image',
    tags: Array.isArray(doc.tags) ? doc.tags.filter((tag) => typeof tag === 'string').slice(0, 8) : [],
    note: typeof doc.note === 'string' ? doc.note.slice(0, 300) : '',
    createdAt: typeof doc.createdAt === 'string' ? doc.createdAt : new Date().toISOString(),
    expiresAt: typeof doc.expiresAt === 'string' && parseDateOnly(doc.expiresAt) ? doc.expiresAt : null,
    annualDate: typeof doc.annualDate === 'string' && annualParts(doc.annualDate) ? doc.annualDate : null,
    attachments: normalizeAttachments(doc.attachments),
  }));

  await clearAllFiles().catch(() => {});
  const files = data.files && typeof data.files === 'object' ? data.files : {};
  const docIds = new Set(nextDocs.map((doc) => doc.id));
  const attachmentIds = new Set();
  for (const doc of nextDocs) {
    for (const att of doc.attachments) attachmentIds.add(attachmentBlobId(att.id));
  }
  for (const [id, value] of Object.entries(files)) {
    if ((!docIds.has(id) && !attachmentIds.has(id)) || typeof value !== 'string' || !value.startsWith('data:')) continue;
    const blob = dataUrlToBlob(value);
    if (blob) await saveFileBlob(id, blob).catch(() => {});
  }

  docs = nextDocs;
  saveJSON(DOCS_KEY, docs);
  await syncSearchIndex();

  if (Array.isArray(data.members)) {
    members = mergeMemberLists([], data.members);
    saveMembers();
  }

  const nextName = data.profile && typeof data.profile.name === 'string' ? data.profile.name.trim() : '';
  if (nextName) {
    profile = { ...profile, name: nextName.slice(0, 48) };
    saveJSON(PROFILE_KEY, profile);
  }
  if (data.reminder && typeof data.reminder === 'object') {
    const urgent = Number(data.reminder.urgentDays);
    const warn = Number(data.reminder.warnDays);
    if (Number.isInteger(urgent) && Number.isInteger(warn) && urgent >= 1 && urgent <= 365 && warn >= urgent && warn <= 365) {
      reminder = { ...reminder, urgentDays: urgent, warnDays: warn, dismissed: '', notified: {} };
      saveJSON(REMINDER_KEY, reminder);
    }
  }
}

settingsBtn.addEventListener('click', () => {
  settingsError.hidden = true;
  settingsStatus.textContent = '';
  if (lockSettingsError) {
    lockSettingsError.hidden = true;
    lockSettingsError.textContent = '';
  }
  if (lockMessage) lockMessage.textContent = '';
  refreshThemeUi();
  applyRemindFormatUi();
  refreshDriveUi();
  refreshLockUi();
  checkAppUpdate();
  if (!isAndroidApp()) loadGisScript().catch(() => {});
  settingsDialog.showModal();
});
settingsClose.addEventListener('click', () => settingsDialog.close());

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    setTheme(dark ? 'light' : 'dark');
  });
}

exportBtn.addEventListener('click', exportArchive);

importBtn.addEventListener('click', () => {
  importFile.value = '';
  importFile.click();
});

importFile.addEventListener('change', async () => {
  const file = importFile.files && importFile.files[0];
  if (!file) return;
  settingsError.hidden = true;
  settingsStatus.textContent = 'Membaca berkas cadangan...';
  try {
    const text = await file.text();
    const parsed = parseBackupText(text);
    if (parsed.error) {
      settingsStatus.textContent = '';
      settingsError.textContent = parsed.error;
      settingsError.hidden = false;
      return;
    }
    settingsStatus.textContent = '';
    pendingImport = parsed.data;
    const fileCount = parsed.data.files ? Object.keys(parsed.data.files).length : 0;
    confirmImportText.textContent = `Impor akan mengganti ${docs.length} dokumen dan berkas di perangkat ini dengan ${parsed.data.docs.length} dokumen (${fileCount} berkas) dari cadangan${parsed.data.exportedAt ? ` tanggal ${formatDateText(new Date(parsed.data.exportedAt))}` : ''}. Tindakan ini tidak bisa dibatalkan.`;
    confirmImportDialog.showModal();
  } catch (error) {
    settingsStatus.textContent = '';
    settingsError.textContent = 'Gagal membaca berkas. Coba lagi.';
    settingsError.hidden = false;
  }
});

confirmImportCancel.addEventListener('click', () => {
  pendingImport = null;
  confirmImportDialog.close();
});

confirmImportYes.addEventListener('click', async () => {
  if (!pendingImport) {
    confirmImportDialog.close();
    return;
  }
  const data = pendingImport;
  pendingImport = null;
  confirmImportDialog.close();
  try {
    await applyImport(data);
    renderRoute();
    refreshReminders();
    settingsStatus.textContent = `Arsip dipulihkan: ${docs.length} dokumen dari cadangan.`;
  } catch (error) {
    settingsError.textContent = 'Gagal memulihkan arsip dari cadangan.';
    settingsError.hidden = false;
  }
});

function buildReminderSummary() {
  const items = reminderItems();
  const total = items.expired.length + items.urgent.length + items.warn.length;
  if (!total) {
    return 'Arsip Keluarga ArGa\nTidak ada dokumen yang mendesak saat ini. Semua dokumen aman.';
  }
  const lines = ['Arsip Keluarga ArGa - Ringkasan Dokumen Mendesak', ''];
  if (items.expired.length) {
    lines.push('Sudah kadaluarsa:');
    for (const { doc, info } of items.expired) {
      lines.push(`- ${doc.name} (${doc.owner || '-'}): kadaluarsa ${formatDateText(info.date)}`);
    }
    lines.push('');
  }
  if (items.urgent.length) {
    lines.push(`Habis dalam ${reminder.urgentDays} hari:`);
    for (const { doc, info } of items.urgent) {
      lines.push(`- ${doc.name} (${doc.owner || '-'}): ${info.days === 0 ? 'habis hari ini' : `habis ${info.days} hari lagi`} (${formatDateText(info.date)})`);
    }
    lines.push('');
  }
  if (items.warn.length) {
    lines.push(`Habis dalam ${reminder.warnDays} hari:`);
    for (const { doc, info } of items.warn) {
      lines.push(`- ${doc.name} (${doc.owner || '-'}): habis ${info.days} hari lagi (${formatDateText(info.date)})`);
    }
    lines.push('');
  }
  lines.push('Segera perbarui dokumen di atas sebelum masa berlakunya habis.');
  return lines.join('\n').trim();
}

shareBtn.addEventListener('click', async () => {
  settingsError.hidden = true;
  const text = buildReminderSummary();
  try {
    if (navigator.share) {
      await navigator.share({ title: 'Ringkasan Dokumen Mendesak - ArGa', text });
      settingsStatus.textContent = 'Ringkasan dibagikan.';
      return;
    }
  } catch (error) {
    if (error && error.name === 'AbortError') return;
  }
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      settingsStatus.textContent = 'Ringkasan disalin ke clipboard. Tempel di WhatsApp atau pesan keluarga.';
      return;
    }
  } catch (error) {
    // lanjut ke cara terakhir di bawah
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch (error) {
    copied = false;
  }
  area.remove();
  settingsStatus.textContent = copied
    ? 'Ringkasan disalin ke clipboard. Tempel di WhatsApp atau pesan keluarga.'
    : 'Berbagi tidak didukung browser ini. Ringkasan: ' + text;
});

/* Sinkronisasi Google Drive */

const driveSigninBtn = document.getElementById('drive-signin');
const driveSyncBtn = document.getElementById('drive-sync');
const driveSignoutBtn = document.getElementById('drive-signout');
const driveStatus = document.getElementById('drive-status');
const driveError = document.getElementById('drive-error');
const driveMessage = document.getElementById('drive-message');
const driveCodeBtn = document.getElementById('drive-code-btn');
const driveCodeDialog = document.getElementById('drive-code-dialog');
const driveCodeForm = document.getElementById('drive-code-form');
const driveCodeInput = document.getElementById('drive-code-input');
const driveCodeError = document.getElementById('drive-code-error');
const driveCodeClose = document.getElementById('drive-code-close');
const driveCodeCancel = document.getElementById('drive-code-cancel');
const driveOnboardDialog = document.getElementById('drive-onboard-dialog');
const driveOnboardClose = document.getElementById('drive-onboard-close');
const driveOnboardLater = document.getElementById('drive-onboard-later');
const driveOnboardSignin = document.getElementById('drive-onboard-signin');

if (driveCodeBtn) driveCodeBtn.hidden = !isAndroidApp();

let gisScriptPromise = null;
let driveSyncBusy = false;
let driveAuthResolve = null;
let driveAuthReject = null;

function loadDriveToken() {
  const stored = loadJSON(DRIVE_TOKEN_KEY, null);
  if (!stored || typeof stored !== 'object' || typeof stored.accessToken !== 'string' || !stored.accessToken) return null;
  const expiresAt = Number(stored.expiresAt);
  if (!Number.isFinite(expiresAt)) return null;
  return { accessToken: stored.accessToken, expiresAt };
}

function saveDriveToken(session) {
  if (!session) {
    localStorage.removeItem(DRIVE_TOKEN_KEY);
    return;
  }
  saveJSON(DRIVE_TOKEN_KEY, session);
}

function loadDriveSyncInfo() {
  const stored = loadJSON(DRIVE_SYNC_KEY, null);
  if (!stored || typeof stored !== 'object' || !Number.isFinite(Number(stored.at))) return null;
  return { at: Number(stored.at), docs: Number(stored.docs) || 0, files: Number(stored.files) || 0 };
}

function formatDriveSyncTime(ts) {
  const date = new Date(ts);
  if (Number.isNaN(date.getTime())) return '';
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${formatDateText(date)} ${hours}.${minutes}`;
}

function setDriveError(message) {
  if (!driveError) return;
  if (!message) {
    driveError.hidden = true;
    driveError.textContent = '';
    return;
  }
  driveError.textContent = message;
  driveError.hidden = false;
}

function refreshDriveUi() {
  if (!driveStatus || !driveSigninBtn) return;
  const session = loadDriveToken();
  const active = Boolean(session) && session.expiresAt > Date.now() + 5000;
  const info = loadDriveSyncInfo();
  const lastText = info
    ? `Terakhir sinkron ${formatDriveSyncTime(info.at)} (${info.docs} dokumen, ${info.files} berkas).`
    : 'Belum pernah sinkron dari perangkat ini.';
  if (active) {
    driveStatus.textContent = `Tersambung ke Google Drive. Folder: ${DRIVE_FOLDER_NAME}. ${lastText}`;
  } else if (session) {
    driveStatus.textContent = `Sesi Google sudah berakhir. Tekan Masuk dengan Google untuk menyambung ulang. ${lastText}`;
  } else {
    driveStatus.textContent = `Belum tersambung. Masuk dengan Google untuk menyimpan arsip ke folder ${DRIVE_FOLDER_NAME} di Drive Anda. ${lastText}`;
  }
  driveSigninBtn.hidden = active;
  driveSyncBtn.hidden = !active;
  driveSignoutBtn.hidden = !session;
  driveSigninBtn.disabled = driveSyncBusy;
  driveSyncBtn.disabled = driveSyncBusy;
  driveSyncBtn.textContent = driveSyncBusy ? 'Menyinkronkan...' : 'Sinkronkan sekarang';
}

function normalizeTombstones(list) {
  if (!Array.isArray(list)) return [];
  const map = new Map();
  for (const item of list) {
    if (!item || typeof item !== 'object' || typeof item.id !== 'string' || !item.id) continue;
    const ts = Number(item.ts);
    if (!Number.isFinite(ts) || ts <= 0) continue;
    if (!map.has(item.id) || map.get(item.id) < ts) map.set(item.id, ts);
  }
  return [...map.entries()].map(([id, ts]) => ({ id, ts }));
}

function loadTombstones() {
  return normalizeTombstones(loadJSON(TOMBSTONES_KEY, []));
}

function saveTombstones(list) {
  const cutoff = Date.now() - 180 * 24 * 60 * 60 * 1000;
  const pruned = normalizeTombstones(list).filter((item) => item.ts >= cutoff);
  saveJSON(TOMBSTONES_KEY, pruned);
  return pruned;
}

function mergeTombstones(...lists) {
  return normalizeTombstones(lists.flat());
}

function docSyncTs(doc) {
  if (!doc) return 0;
  const updated = doc.updatedAt ? Date.parse(doc.updatedAt) : NaN;
  if (Number.isFinite(updated)) return updated;
  const created = doc.createdAt ? Date.parse(doc.createdAt) : NaN;
  return Number.isFinite(created) ? created : 0;
}

function sanitizeSyncedDoc(doc) {
  if (!doc || typeof doc !== 'object') return null;
  if (typeof doc.id !== 'string' || !doc.id.trim()) return null;
  if (typeof doc.name !== 'string' || !doc.name.trim()) return null;
  if (!CATEGORY_MAP[doc.category]) return null;
  const createdAt = typeof doc.createdAt === 'string' ? doc.createdAt : new Date().toISOString();
  return {
    id: doc.id,
    name: String(doc.name).trim().slice(0, 60),
    owner: typeof doc.owner === 'string' && doc.owner.trim() ? doc.owner.trim() : profile.name,
    category: doc.category,
    type: doc.type === 'pdf' ? 'pdf' : 'image',
    tags: Array.isArray(doc.tags) ? doc.tags.filter((tag) => typeof tag === 'string').slice(0, 8) : [],
    note: typeof doc.note === 'string' ? doc.note.slice(0, 300) : '',
    createdAt,
    updatedAt: typeof doc.updatedAt === 'string' ? doc.updatedAt : createdAt,
    expiresAt: typeof doc.expiresAt === 'string' && parseDateOnly(doc.expiresAt) ? doc.expiresAt : null,
    annualDate: typeof doc.annualDate === 'string' && annualParts(doc.annualDate) ? doc.annualDate : null,
    attachments: normalizeAttachments(doc.attachments),
  };
}

function driveAuthErrorMessage(error) {
  const code = error && error.message ? String(error.message) : '';
  if (code === 'popup_closed' || code === 'popup_failed_to_open') return 'Jendela masuk Google ditutup sebelum selesai. Coba lagi.';
  if (code === 'auth-timeout') return 'Waktu masuk Google habis. Tekan Masuk dengan Google lagi dan selesaikan login di browser sampai muncul tombol "Buka kembali ArGa".';
  if (code === 'access_denied') return 'Izin Google Drive ditolak. Aplikasi memerlukan izin Drive untuk menyimpan arsip.';
  if (code === 'auth-expired') return 'Sesi Google sudah berakhir. Tekan Masuk dengan Google untuk menyambung ulang.';
  if (code === 'android-bridge') return 'Login Google tidak tersedia di aplikasi Android ini.';
  if (code.startsWith('drive-')) return `Google Drive menolak permintaan. Pastikan Google Drive API sudah aktif dan akun Anda terdaftar sebagai test user. (${code.slice(0, 120)})`;
  return 'Gagal masuk dengan Google. Periksa koneksi internet lalu coba lagi.';
}

function loadGisScript() {
  if (window.google && window.google.accounts && window.google.accounts.oauth2) return Promise.resolve();
  if (!gisScriptPromise) {
    gisScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = GIS_SCRIPT_URL;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('gis-load-failed'));
      document.head.appendChild(script);
    }).catch((error) => {
      gisScriptPromise = null;
      throw error;
    });
  }
  return gisScriptPromise;
}

async function requestDriveTokenWeb() {
  await loadGisScript();
  return new Promise((resolve, reject) => {
    try {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: DRIVE_CLIENT_ID,
        scope: DRIVE_SCOPE,
        callback: (response) => {
          if (!response || response.error || !response.access_token) {
            reject(new Error((response && response.error) || 'auth-gagal'));
            return;
          }
          const expiresIn = Number(response.expires_in) || 3600;
          const session = { accessToken: response.access_token, expiresAt: Date.now() + expiresIn * 1000 };
          saveDriveToken(session);
          resolve(session);
        },
        error_callback: (error) => {
          reject(new Error(error && error.type ? error.type : 'auth-gagal'));
        },
      });
      client.requestAccessToken({ prompt: '' });
    } catch (error) {
      reject(error);
    }
  });
}

function driveAuthPageUrl() {
  return `${DRIVE_AUTH_PAGE}?client_id=${encodeURIComponent(DRIVE_CLIENT_ID)}&scope=${encodeURIComponent(DRIVE_SCOPE)}`;
}

function requestDriveTokenAndroid() {
  return new Promise((resolve, reject) => {
    if (!window.ArGaAndroid || typeof window.ArGaAndroid.startGoogleAuth !== 'function') {
      reject(new Error('android-bridge'));
      return;
    }
    driveAuthResolve = resolve;
    driveAuthReject = reject;
    window.ArGaAndroid.startGoogleAuth(driveAuthPageUrl());
    setTimeout(() => {
      if (driveAuthReject === reject) {
        driveAuthResolve = null;
        driveAuthReject = null;
        reject(new Error('auth-timeout'));
      }
    }, 150000);
  });
}

window.__argaReceiveDriveToken = (payload) => {
  const token = payload && typeof payload.accessToken === 'string' ? payload.accessToken : '';
  if (!token) {
    const reject = driveAuthReject;
    driveAuthResolve = null;
    driveAuthReject = null;
    if (reject) reject(new Error('auth-gagal'));
    return;
  }
  const expiresIn = Number(payload.expiresIn);
  const seconds = Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn : 3600;
  const session = { accessToken: token, expiresAt: Date.now() + seconds * 1000 };
  saveDriveToken(session);
  markDriveOnboarded();
  const resolve = driveAuthResolve;
  driveAuthResolve = null;
  driveAuthReject = null;
  if (resolve) {
    resolve(session);
    return;
  }
  refreshDriveUi();
  if (driveMessage) driveMessage.textContent = 'Masuk dengan Google berhasil. Menyinkronkan...';
  runDriveSync();
};

async function driveRequest(url, options = {}) {
  const session = loadDriveToken();
  if (!session || session.expiresAt <= Date.now() + 5000) throw new Error('auth-expired');
  const headers = Object.assign({}, options.headers || {}, { Authorization: `Bearer ${session.accessToken}` });
  const response = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body: options.body,
  });
  if (response.status === 401) {
    saveDriveToken(null);
    throw new Error('auth-expired');
  }
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    let detail = text.slice(0, 160);
    try {
      const parsed = JSON.parse(text);
      if (parsed && parsed.error && parsed.error.message) detail = parsed.error.message;
    } catch (error) {
      // pakai potongan teks apa adanya
    }
    throw new Error(`drive-${response.status}: ${detail}`);
  }
  return response;
}

async function ensureDriveFolder() {
  const safeName = DRIVE_FOLDER_NAME.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  const query = `name='${safeName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
  const response = await driveRequest(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name)&spaces=drive&pageSize=10`);
  const data = await response.json();
  const existing = Array.isArray(data.files) ? data.files.find((file) => file.name === DRIVE_FOLDER_NAME) : null;
  if (existing) return existing.id;
  const created = await driveRequest('https://www.googleapis.com/drive/v3/files?fields=id', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: DRIVE_FOLDER_NAME, mimeType: 'application/vnd.google-apps.folder' }),
  });
  const createdData = await created.json();
  return createdData.id;
}

async function findDriveArchive(folderId) {
  const query = `name='${DRIVE_FILE_NAME}' and '${folderId}' in parents and trashed=false`;
  const response = await driveRequest(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=files(id,name,modifiedTime)&spaces=drive&pageSize=10`);
  const data = await response.json();
  if (!Array.isArray(data.files) || !data.files.length) return null;
  return data.files[0];
}

async function uploadDriveArchive(folderId, fileId, payload) {
  const boundary = `arga${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  const metadata = fileId
    ? { name: DRIVE_FILE_NAME }
    : { name: DRIVE_FILE_NAME, parents: [folderId], mimeType: 'application/json' };
  const body = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n`,
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n`,
    JSON.stringify(payload),
    `\r\n--${boundary}--\r\n`,
  ], { type: `multipart/related; boundary=${boundary}` });
  const url = fileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=multipart&fields=id`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id';
  const response = await driveRequest(url, {
    method: fileId ? 'PATCH' : 'POST',
    headers: { 'Content-Type': body.type },
    body,
  });
  const data = await response.json();
  return data.id;
}

async function performDriveSync() {
  const folderId = await ensureDriveFolder();
  const remoteFile = await findDriveArchive(folderId);
  let remote = null;
  if (remoteFile) {
    const response = await driveRequest(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(remoteFile.id)}?alt=media`);
    const data = await response.json().catch(() => null);
    if (data && validateBackup(data) === '') remote = data;
  }

  const tombstones = mergeTombstones(loadTombstones(), remote && remote.tombstones);
  const tombMap = new Map(tombstones.map((item) => [item.id, item.ts]));

  const merged = new Map();
  for (const doc of docs) merged.set(doc.id, { doc, source: 'local' });
  const remoteDocs = remote && Array.isArray(remote.docs) ? remote.docs : [];
  for (const raw of remoteDocs) {
    const doc = sanitizeSyncedDoc(raw);
    if (!doc) continue;
    const existing = merged.get(doc.id);
    if (!existing || docSyncTs(doc) > docSyncTs(existing.doc)) merged.set(doc.id, { doc, source: 'remote' });
  }
  const surviving = [...merged.values()].filter(({ doc }) => {
    const tomb = tombMap.get(doc.id);
    return !(tomb && tomb >= docSyncTs(doc));
  });

  const localFiles = await readAllFiles().catch(() => new Map());
  const remoteFiles = remote && remote.files && typeof remote.files === 'object' ? remote.files : {};
  const needed = new Set();
  const keySource = new Map();
  for (const { doc, source } of surviving) {
    needed.add(doc.id);
    keySource.set(doc.id, source);
    for (const att of attachmentsOf(doc)) {
      const key = attachmentBlobId(att.id);
      needed.add(key);
      keySource.set(key, source);
    }
  }
  const mergedFiles = new Map();
  let downloaded = 0;
  for (const key of needed) {
    const localBlob = localFiles.get(key);
    const preferRemote = keySource.get(key) === 'remote';
    const rawData = remoteFiles[key];
    const remoteBlob = !preferRemote || typeof rawData !== 'string' || !rawData.startsWith('data:')
      ? null
      : dataUrlToBlob(rawData);
    if (localBlob && !preferRemote) {
      mergedFiles.set(key, localBlob);
      continue;
    }
    if (remoteBlob) {
      mergedFiles.set(key, remoteBlob);
      if (!localBlob) downloaded += 1;
      await saveFileBlob(key, remoteBlob).catch(() => {});
      continue;
    }
    if (localBlob) {
      mergedFiles.set(key, localBlob);
      continue;
    }
    if (typeof rawData !== 'string' || !rawData.startsWith('data:')) continue;
    const fallbackBlob = dataUrlToBlob(rawData);
    if (!fallbackBlob) continue;
    mergedFiles.set(key, fallbackBlob);
    await saveFileBlob(key, fallbackBlob).catch(() => {});
    downloaded += 1;
  }
  for (const key of localFiles.keys()) {
    if (!needed.has(key)) await deleteFileBlob(key).catch(() => {});
  }

  const nextDocs = surviving.map(({ doc }) => doc);
  await replaceDocs(nextDocs, { fromSync: true });
  saveTombstones(tombstones);

  const remoteMembers = remote && Array.isArray(remote.members) ? remote.members : [];
  const mergedMembers = mergeMemberLists(members, remoteMembers);
  if (JSON.stringify(mergedMembers) !== JSON.stringify(members)) {
    members = mergedMembers;
    saveMembers();
  }

  const filesPayload = {};
  for (const [key, blob] of mergedFiles.entries()) {
    filesPayload[key] = await blobToDataUrl(blob);
  }
  const payload = {
    app: 'ArGa',
    format: 1,
    exportedAt: new Date().toISOString(),
    profile: { name: profile.name },
    reminder: { urgentDays: reminder.urgentDays, warnDays: reminder.warnDays },
    docs: nextDocs,
    members: mergedMembers,
    files: filesPayload,
    tombstones,
  };
  await uploadDriveArchive(folderId, remoteFile ? remoteFile.id : '', payload);

  const info = { at: Date.now(), docs: nextDocs.length, files: Object.keys(filesPayload).length };
  saveJSON(DRIVE_SYNC_KEY, info);
  return { ...info, downloaded };
}

async function runDriveSync() {
  if (driveSyncBusy) return;
  setDriveError('');
  if (driveMessage) driveMessage.textContent = 'Menyinkronkan dengan Google Drive...';
  driveSyncBusy = true;
  refreshDriveUi();
  try {
    const result = await performDriveSync();
    driveSyncBusy = false;
    refreshDriveUi();
    if (driveMessage) {
      driveMessage.textContent = `Sinkron selesai: ${result.docs} dokumen, ${result.files} berkas di folder ${DRIVE_FOLDER_NAME}.`;
    }
    refreshCurrentView();
    refreshReminders();
  } catch (error) {
    driveSyncBusy = false;
    if (error && error.message === 'auth-expired') saveDriveToken(null);
    refreshDriveUi();
    if (driveMessage) driveMessage.textContent = '';
    setDriveError(driveAuthErrorMessage(error));
  }
}

async function signInWithDrive() {
  if (driveSyncBusy) return;
  setDriveError('');
  if (driveMessage) {
    driveMessage.textContent = isAndroidApp()
      ? 'Di browser yang terbuka, tekan "Masuk dengan Google", pilih akun, lalu tekan "Buka kembali ArGa".'
      : 'Membuka halaman masuk Google...';
  }
  driveSyncBusy = true;
  refreshDriveUi();
  try {
    const session = isAndroidApp() ? await requestDriveTokenAndroid() : await requestDriveTokenWeb();
    if (!session) throw new Error('auth-gagal');
    markDriveOnboarded();
    driveSyncBusy = false;
    refreshDriveUi();
    await runDriveSync();
  } catch (error) {
    driveSyncBusy = false;
    refreshDriveUi();
    if (driveMessage) driveMessage.textContent = '';
    setDriveError(driveAuthErrorMessage(error));
  }
}

function driveOnboarded() {
  try {
    return localStorage.getItem(DRIVE_ONBOARD_KEY) === '1';
  } catch (error) {
    return true;
  }
}

function markDriveOnboarded() {
  try {
    localStorage.setItem(DRIVE_ONBOARD_KEY, '1');
  } catch (error) {
    // abaikan bila penyimpanan tidak tersedia
  }
}

function maybeShowDriveOnboarding() {
  if (!driveOnboardDialog || driveOnboardDialog.open) return;
  if (driveOnboarded()) return;
  if (loadDriveToken() || loadDriveSyncInfo()) {
    markDriveOnboarded();
    return;
  }
  if (lockActive()) return;
  if (lockScreen && lockScreen.open) return;
  driveOnboardDialog.showModal();
}

if (driveOnboardDialog) {
  driveOnboardDialog.addEventListener('close', markDriveOnboarded);
  if (driveOnboardClose) driveOnboardClose.addEventListener('click', () => driveOnboardDialog.close());
  if (driveOnboardLater) driveOnboardLater.addEventListener('click', () => driveOnboardDialog.close());
  if (driveOnboardSignin) {
    driveOnboardSignin.addEventListener('click', () => {
      markDriveOnboarded();
      driveOnboardDialog.close();
      if (settingsBtn) settingsBtn.click();
      signInWithDrive();
    });
  }
}

if (driveCodeBtn && driveCodeDialog) {
  driveCodeBtn.addEventListener('click', () => {
    if (driveCodeError) {
      driveCodeError.hidden = true;
      driveCodeError.textContent = '';
    }
    if (driveCodeInput) driveCodeInput.value = '';
    driveCodeDialog.showModal();
    setTimeout(() => {
      if (driveCodeInput) driveCodeInput.focus();
    }, 40);
  });
}

if (driveCodeClose) driveCodeClose.addEventListener('click', () => driveCodeDialog.close());
if (driveCodeCancel) driveCodeCancel.addEventListener('click', () => driveCodeDialog.close());

if (driveCodeForm) {
  driveCodeForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (driveCodeError) {
      driveCodeError.hidden = true;
      driveCodeError.textContent = '';
    }
    const code = driveCodeInput ? driveCodeInput.value.trim() : '';
    if (code.length < 40 || /\s/.test(code)) {
      if (driveCodeError) {
        driveCodeError.textContent = 'Kode login tidak valid. Salin ulang kode dari halaman browser.';
        driveCodeError.hidden = false;
      }
      return;
    }
    saveDriveToken({ accessToken: code, expiresAt: Date.now() + 55 * 60 * 1000 });
    markDriveOnboarded();
    driveCodeDialog.close();
    refreshDriveUi();
    await runDriveSync();
  });
}

if (driveSigninBtn) driveSigninBtn.addEventListener('click', signInWithDrive);
if (driveSyncBtn) driveSyncBtn.addEventListener('click', runDriveSync);
if (driveSignoutBtn) {
  driveSignoutBtn.addEventListener('click', () => {
    saveDriveToken(null);
    setDriveError('');
    if (driveMessage) driveMessage.textContent = 'Keluar dari Google Drive di perangkat ini.';
    refreshDriveUi();
  });
}

/* Kunci aplikasi (PIN / biometrik) */

const lockStatus = document.getElementById('lock-status');
const lockPinBtn = document.getElementById('lock-pin-btn');
const lockBioBtn = document.getElementById('lock-bio-btn');
const lockNowBtn = document.getElementById('lock-now-btn');
const lockOffBtn = document.getElementById('lock-off-btn');
const lockSettingsError = document.getElementById('lock-settings-error');
const lockMessage = document.getElementById('lock-message');
const pinDialog = document.getElementById('pin-dialog');
const pinForm = document.getElementById('pin-form');
const pinTitle = document.getElementById('pin-dialog-title');
const pinCurrentField = document.getElementById('pin-current-field');
const pinCurrentInput = document.getElementById('pin-current');
const pinNewInput = document.getElementById('pin-new');
const pinConfirmInput = document.getElementById('pin-confirm');
const pinError = document.getElementById('pin-error');
const pinClose = document.getElementById('pin-close');
const pinCancel = document.getElementById('pin-cancel');
const lockScreen = document.getElementById('lock-screen');
const lockForm = document.getElementById('lock-form');
const lockPinInput = document.getElementById('lock-pin');
const lockError = document.getElementById('lock-error');
const lockBioBtnUnlock = document.getElementById('lock-bio');
const lockSub = document.getElementById('lock-sub');

let lockState = loadLockState();
let nativeBiometricResolve = null;

function loadLockState() {
  const stored = loadJSON(LOCK_KEY, null);
  if (!stored || typeof stored !== 'object') return { pin: null, bio: null };
  const pin = stored.pin && typeof stored.pin === 'object'
    && typeof stored.pin.salt === 'string' && typeof stored.pin.hash === 'string'
    ? stored.pin
    : null;
  const bio = stored.bio && typeof stored.bio === 'object' && typeof stored.bio.type === 'string'
    ? stored.bio
    : null;
  return { pin, bio };
}

function saveLockState(next) {
  lockState = { pin: next.pin || null, bio: next.bio || null };
  saveJSON(LOCK_KEY, lockState);
}

function lockActive() {
  return Boolean(lockState.pin || lockState.bio);
}

function bytesToBase64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < arr.length; i += 1) binary += String.fromCharCode(arr[i]);
  return btoa(binary);
}

function base64ToBytes(value) {
  const binary = atob(String(value || ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function randomBytes(length) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

async function derivePinHash(pin, saltBytes, iterations) {
  if (!window.crypto || !crypto.subtle) throw new Error('crypto-unavailable');
  const keyMaterial = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
    keyMaterial,
    256
  );
  return new Uint8Array(bits);
}

async function makePinRecord(pin) {
  const salt = randomBytes(16);
  const iterations = 120000;
  const hash = await derivePinHash(pin, salt, iterations);
  return { salt: bytesToBase64(salt), hash: bytesToBase64(hash), iterations };
}

async function verifyPin(pin, record) {
  if (!record) return false;
  try {
    const salt = base64ToBytes(record.salt);
    const expected = base64ToBytes(record.hash);
    const actual = await derivePinHash(pin, salt, Number(record.iterations) || 120000);
    if (actual.length !== expected.length) return false;
    let diff = 0;
    for (let i = 0; i < actual.length; i += 1) diff |= actual[i] ^ expected[i];
    return diff === 0;
  } catch (error) {
    return false;
  }
}

function nativeBiometricAvailable() {
  if (!isAndroidApp() || !window.ArGaAndroid || typeof window.ArGaAndroid.biometricAvailable !== 'function') return false;
  try {
    return Boolean(window.ArGaAndroid.biometricAvailable());
  } catch (error) {
    return false;
  }
}

window.__argaBiometricResult = (ok, purpose) => {
  const resolve = nativeBiometricResolve;
  nativeBiometricResolve = null;
  if (resolve) resolve(Boolean(ok));
};

function nativeBiometricPrompt(purpose) {
  return new Promise((resolve) => {
    if (!nativeBiometricAvailable()) {
      resolve(false);
      return;
    }
    nativeBiometricResolve = resolve;
    try {
      window.ArGaAndroid.biometricAuthenticate(purpose);
    } catch (error) {
      nativeBiometricResolve = null;
      resolve(false);
      return;
    }
    setTimeout(() => {
      if (nativeBiometricResolve === resolve) {
        nativeBiometricResolve = null;
        resolve(false);
      }
    }, 120000);
  });
}

async function platformBiometricAvailable() {
  if (isAndroidApp()) return nativeBiometricAvailable();
  if (!window.PublicKeyCredential || !navigator.credentials || typeof navigator.credentials.create !== 'function') {
    return false;
  }
  try {
    if (typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function') {
      return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    }
  } catch (error) {
    return false;
  }
  return false;
}

async function enrollBiometric() {
  if (isAndroidApp()) {
    if (!nativeBiometricAvailable()) throw new Error('bio-unavailable');
    const ok = await nativeBiometricPrompt('enroll');
    if (!ok) throw new Error('bio-cancelled');
    return { type: 'android' };
  }
  if (!(await platformBiometricAvailable())) throw new Error('bio-unavailable');
  const credential = await navigator.credentials.create({
    publicKey: {
      challenge: randomBytes(32),
      rp: { name: 'ArGa - Arsip Keluarga', id: location.hostname },
      user: {
        id: randomBytes(16),
        name: 'arga-lock',
        displayName: profile.name || 'ArGa',
      },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        userVerification: 'required',
        residentKey: 'preferred',
      },
      timeout: 60000,
      attestation: 'none',
    },
  });
  if (!credential) throw new Error('bio-cancelled');
  return { type: 'webauthn', credentialId: bytesToBase64(credential.rawId || base64ToBytes(credential.id)) };
}

async function verifyBiometric() {
  const bio = lockState.bio;
  if (!bio) return false;
  if (bio.type === 'android') return nativeBiometricPrompt('unlock');
  if (bio.type === 'webauthn') {
    if (!window.PublicKeyCredential || !navigator.credentials || typeof navigator.credentials.get !== 'function') return false;
    try {
      const raw = base64ToBytes(bio.credentialId);
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge: randomBytes(32),
          allowCredentials: [{ id: raw.buffer, type: 'public-key', transports: ['internal'] }],
          userVerification: 'required',
          timeout: 60000,
        },
      });
      return Boolean(assertion);
    } catch (error) {
      return false;
    }
  }
  return false;
}

function showLockSettingsError(message) {
  if (!lockSettingsError) return;
  if (!message) {
    lockSettingsError.hidden = true;
    lockSettingsError.textContent = '';
    return;
  }
  lockSettingsError.textContent = message;
  lockSettingsError.hidden = false;
}

function showLockScreenError(message) {
  if (!lockError) return;
  if (!message) {
    lockError.hidden = true;
    lockError.textContent = '';
    return;
  }
  lockError.textContent = message;
  lockError.hidden = false;
}

function refreshLockUi() {
  if (!lockStatus) return;
  const hasPin = Boolean(lockState.pin);
  const hasBio = Boolean(lockState.bio);
  if (!hasPin && !hasBio) {
    lockStatus.textContent = 'Belum aktif. Atur PIN untuk mengunci aplikasi saat dibuka.';
  } else {
    const parts = [];
    if (hasPin) parts.push('PIN');
    if (hasBio) parts.push(isAndroidApp() ? 'biometrik perangkat' : 'Face ID / biometrik');
    lockStatus.textContent = `Aktif dengan ${parts.join(' + ')}. Aplikasi meminta PIN atau biometrik saat dibuka.`;
  }
  lockPinBtn.textContent = hasPin ? 'Ubah PIN' : 'Atur PIN';
  lockBioBtn.textContent = hasBio ? 'Matikan Face ID / Biometrik' : 'Aktifkan Face ID / Biometrik';
  lockNowBtn.hidden = !(hasPin || hasBio);
  lockOffBtn.hidden = !(hasPin || hasBio);
}

function showLockScreen() {
  if (!lockActive() || !lockScreen || lockScreen.open) return;
  lockPinInput.value = '';
  showLockScreenError('');
  const hasBio = Boolean(lockState.bio);
  lockBioBtnUnlock.hidden = !hasBio;
  lockBioBtnUnlock.disabled = false;
  lockSub.textContent = hasBio
    ? 'Masukkan PIN atau buka dengan Face ID / biometrik.'
    : 'Masukkan PIN untuk membuka arsip keluarga.';
  lockScreen.showModal();
  setTimeout(() => {
    if (lockState.pin) lockPinInput.focus();
    else if (hasBio) lockBioBtnUnlock.focus();
  }, 40);
}

function hideLockScreen() {
  showLockScreenError('');
  if (lockScreen && lockScreen.open) lockScreen.close();
  if (pendingOpenDoc) {
    const docId = pendingOpenDoc;
    pendingOpenDoc = '';
    setTimeout(() => openDocumentFromNotification(docId), 80);
  } else if (pendingShortcut) {
    const action = pendingShortcut;
    pendingShortcut = '';
    setTimeout(() => applyShortcut(action), 80);
  }
}

function lockAppNow() {
  if (!lockActive()) return;
  if (settingsDialog && settingsDialog.open) settingsDialog.close();
  showLockScreen();
}

function openPinDialog() {
  if (!pinDialog) return;
  const hasPin = Boolean(lockState.pin);
  pinCurrentField.hidden = !hasPin;
  pinCurrentInput.value = '';
  pinNewInput.value = '';
  pinConfirmInput.value = '';
  pinError.hidden = true;
  pinError.textContent = '';
  pinTitle.textContent = hasPin ? 'Ubah PIN Aplikasi' : 'Atur PIN Aplikasi';
  pinDialog.showModal();
  setTimeout(() => {
    if (hasPin) pinCurrentInput.focus();
    else pinNewInput.focus();
  }, 40);
}

if (lockPinBtn) {
  lockPinBtn.addEventListener('click', () => {
    showLockSettingsError('');
    if (lockMessage) lockMessage.textContent = '';
    openPinDialog();
  });
}

if (pinClose) pinClose.addEventListener('click', () => pinDialog.close());
if (pinCancel) pinCancel.addEventListener('click', () => pinDialog.close());

if (pinForm) {
  pinForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    pinError.hidden = true;
    pinError.textContent = '';
    const hasPin = Boolean(lockState.pin);
    if (hasPin) {
      const current = pinCurrentInput.value.trim();
      if (!/^\d{4,6}$/.test(current)) {
        pinError.textContent = 'Masukkan PIN saat ini (4–6 angka).';
        pinError.hidden = false;
        pinCurrentInput.focus();
        return;
      }
      const valid = await verifyPin(current, lockState.pin);
      if (!valid) {
        pinError.textContent = 'PIN saat ini salah.';
        pinError.hidden = false;
        pinCurrentInput.value = '';
        pinCurrentInput.focus();
        return;
      }
    }
    const nextPin = pinNewInput.value.trim();
    const confirmPin = pinConfirmInput.value.trim();
    if (!/^\d{4,6}$/.test(nextPin)) {
      pinError.textContent = 'PIN baru harus 4–6 angka.';
      pinError.hidden = false;
      pinNewInput.focus();
      return;
    }
    if (nextPin !== confirmPin) {
      pinError.textContent = 'Ulangi PIN baru belum sama.';
      pinError.hidden = false;
      pinConfirmInput.value = '';
      pinConfirmInput.focus();
      return;
    }
    try {
      const record = await makePinRecord(nextPin);
      saveLockState({ ...lockState, pin: record });
      pinDialog.close();
      refreshLockUi();
      if (lockMessage) lockMessage.textContent = hasPin ? 'PIN aplikasi diperbarui.' : 'PIN disimpan. Kunci aplikasi aktif.';
    } catch (error) {
      pinError.textContent = 'Gagal menyimpan PIN di perangkat ini.';
      pinError.hidden = false;
    }
  });
}

if (lockBioBtn) {
  lockBioBtn.addEventListener('click', async () => {
    showLockSettingsError('');
    if (lockMessage) lockMessage.textContent = '';
    if (lockState.bio) {
      saveLockState({ ...lockState, bio: null });
      refreshLockUi();
      if (lockMessage) lockMessage.textContent = 'Face ID / biometrik dimatikan.';
      return;
    }
    if (!lockState.pin) {
      if (lockMessage) lockMessage.textContent = 'Atur PIN dulu sebagai cadangan sebelum mengaktifkan Face ID / biometrik.';
      openPinDialog();
      return;
    }
    if (lockMessage) lockMessage.textContent = 'Menyiapkan verifikasi biometrik...';
    lockBioBtn.disabled = true;
    try {
      const bio = await enrollBiometric();
      saveLockState({ ...lockState, bio });
      refreshLockUi();
      if (lockMessage) {
        lockMessage.textContent = isAndroidApp()
          ? 'Biometrik perangkat aktif untuk membuka aplikasi.'
          : 'Face ID / biometrik aktif untuk membuka aplikasi.';
      }
    } catch (error) {
      if (lockMessage) lockMessage.textContent = '';
      const code = error && error.message ? error.message : '';
      if (code === 'bio-unavailable') {
        showLockSettingsError(isAndroidApp()
          ? 'Perangkat belum mengatur kunci layar atau biometrik.'
          : 'Face ID / biometrik tidak tersedia di browser ini. Aplikasi tetap bisa dikunci dengan PIN.');
      } else if (code === 'bio-cancelled') {
        if (lockMessage) lockMessage.textContent = 'Pendaftaran biometrik dibatalkan.';
      } else {
        showLockSettingsError('Gagal mengaktifkan Face ID / biometrik. Coba lagi.');
      }
    } finally {
      lockBioBtn.disabled = false;
    }
  });
}

if (lockNowBtn) {
  lockNowBtn.addEventListener('click', () => {
    lockAppNow();
  });
}

if (lockOffBtn) {
  lockOffBtn.addEventListener('click', () => {
    saveLockState({ pin: null, bio: null });
    refreshLockUi();
    showLockSettingsError('');
    if (lockMessage) lockMessage.textContent = 'Kunci aplikasi dimatikan.';
  });
}

if (lockScreen) {
  lockScreen.addEventListener('cancel', (event) => {
    event.preventDefault();
  });
}

if (lockForm) {
  lockForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    showLockScreenError('');
    if (!lockState.pin) {
      showLockScreenError('PIN belum diatur.');
      return;
    }
    const pin = lockPinInput.value.trim();
    if (!/^\d{4,6}$/.test(pin)) {
      showLockScreenError('PIN terdiri dari 4–6 angka.');
      lockPinInput.focus();
      return;
    }
    const valid = await verifyPin(pin, lockState.pin);
    if (!valid) {
      showLockScreenError('PIN salah. Coba lagi.');
      lockPinInput.value = '';
      lockPinInput.focus();
      return;
    }
    hideLockScreen();
  });
}

if (lockBioBtnUnlock) {
  lockBioBtnUnlock.addEventListener('click', async () => {
    showLockScreenError('');
    if (!lockState.bio) return;
    lockBioBtnUnlock.disabled = true;
    try {
      const ok = await verifyBiometric();
      if (ok) hideLockScreen();
      else showLockScreenError('Verifikasi dibatalkan atau gagal. Gunakan PIN.');
    } finally {
      lockBioBtnUnlock.disabled = false;
    }
  });
}

let lockHiddenSince = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    lockHiddenSince = Date.now();
    return;
  }
  if (document.visibilityState !== 'visible') return;
  const away = lockHiddenSince ? Date.now() - lockHiddenSince : 0;
  lockHiddenSince = 0;
  if (lockActive() && away > 60000 && lockScreen && !lockScreen.open) showLockScreen();
});

refreshLockUi();
if (lockActive()) showLockScreen();

/* Pintasan cepat dari ikon aplikasi */

let pendingShortcut = '';

function applyShortcut(action) {
  const name = String(action || '').toLowerCase();
  if (!name) return;
  if (lockActive() && lockScreen && lockScreen.open) {
    pendingShortcut = name;
    return;
  }
  if (name === 'add') {
    openAddDialog();
    return;
  }
  if (name === 'all') {
    if (settingsDialog && settingsDialog.open) settingsDialog.close();
    if (parseRoute().name === 'all') {
      refreshCurrentView();
    } else {
      location.hash = '#/semua';
    }
    return;
  }
  if (name === 'reminders' || name === 'pengingat') {
    if (settingsDialog && settingsDialog.open) settingsDialog.close();
    reminder = { ...reminder, dismissed: '' };
    saveJSON(REMINDER_KEY, reminder);
    if (parseRoute().name !== 'home') {
      location.hash = '#/beranda';
    } else {
      renderReminderPanel();
    }
    setTimeout(() => {
      if (!reminderPanel) return;
      if (reminderPanel.hidden) showToast('Tidak ada pengingat mendesak saat ini');
      else reminderPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 160);
  }
}

function applyShortcutFromUrl() {
  try {
    const params = new URLSearchParams(location.search);
    const shortcut = params.get('shortcut');
    if (!shortcut) return;
    params.delete('shortcut');
    const query = params.toString();
    history.replaceState(null, '', location.pathname + (query ? `?${query}` : '') + location.hash);
    applyShortcut(shortcut);
  } catch (error) {
    // abaikan bila URL tidak bisa diproses
  }
}

window.__argaShortcut = (action) => {
  applyShortcut(action);
};

let pendingOpenDoc = '';

function openDocumentFromNotification(docId) {
  const id = String(docId || '').trim();
  if (!id) return;
  if (lockActive() && lockScreen && lockScreen.open) {
    pendingOpenDoc = id;
    return;
  }
  location.hash = `#/dokumen/${encodeURIComponent(id)}`;
}

window.__argaOpenDoc = (docId) => {
  openDocumentFromNotification(docId);
};

/* Pemeriksaan versi aplikasi */

const appVersionText = document.getElementById('app-version');
const updateCheckBtn = document.getElementById('update-check');
const updateDownloadLink = document.getElementById('update-download');
const updateError = document.getElementById('update-error');
const updateStatus = document.getElementById('update-status');

function getInstalledAppVersion() {
  if (isAndroidApp() && window.ArGaAndroid && typeof window.ArGaAndroid.getVersionName === 'function') {
    try {
      const name = String(window.ArGaAndroid.getVersionName() || '');
      const code = Number(window.ArGaAndroid.getVersionCode() || 0);
      if (name || code) {
        return { name: name || String(code), code: Number.isFinite(code) ? code : 0, isApk: true };
      }
    } catch (error) {
      // lanjut sebagai PWA web
    }
  }
  return { name: '', code: 0, isApk: false };
}

function setUpdateError(message) {
  if (!updateError) return;
  if (!message) {
    updateError.hidden = true;
    updateError.textContent = '';
    return;
  }
  updateError.textContent = message;
  updateError.hidden = false;
}

function describeInstalledVersion(version) {
  return version.isApk
    ? `Terpasang: versi ${version.name} (kode ${version.code}).`
    : 'Terpasang: PWA web (belum terpasang sebagai APK).';
}

async function checkAppUpdate() {
  if (!appVersionText) return;
  const installed = getInstalledAppVersion();
  appVersionText.textContent = describeInstalledVersion(installed);
  setUpdateError('');
  if (updateStatus) updateStatus.textContent = 'Memeriksa pembaruan...';
  if (updateCheckBtn) updateCheckBtn.disabled = true;
  try {
    const response = await fetch(`https://api.github.com/repos/${APP_RELEASE_REPO}/releases/tags/${APP_RELEASE_TAG}`, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (!response.ok) throw new Error(`status-${response.status}`);
    const data = await response.json();
    const body = typeof data.body === 'string' ? data.body : '';
    const match = /Versi:\s*([^\s(]+)\s*\(kode\s*(\d+)\)/i.exec(body);
    const releaseName = match ? match[1] : (data.tag_name || 'terbaru');
    const releaseCode = match ? Number(match[2]) : 0;
    const assets = Array.isArray(data.assets) ? data.assets : [];
    const apkAsset = assets.find((asset) => typeof asset.name === 'string' && asset.name.toLowerCase().endsWith('.apk'));
    if (updateDownloadLink) {
      updateDownloadLink.href = apkAsset && apkAsset.browser_download_url
        ? apkAsset.browser_download_url
        : (data.html_url || updateDownloadLink.href);
      updateDownloadLink.hidden = false;
      updateDownloadLink.textContent = apkAsset ? 'Unduh APK terbaru' : 'Buka halaman rilis';
    }
    if (!installed.isApk) {
      appVersionText.textContent = describeInstalledVersion(installed);
      if (updateStatus) {
        updateStatus.textContent = releaseCode
          ? `Rilis APK terbaru di GitHub: versi ${releaseName} (kode ${releaseCode}).`
          : 'Rilis APK terbaru tersedia di GitHub.';
      }
    } else if (!releaseCode) {
      throw new Error('versi-rilis');
    } else if (releaseCode > installed.code) {
      appVersionText.textContent = `Terpasang: versi ${installed.name} (kode ${installed.code}). Versi baru tersedia: ${releaseName} (kode ${releaseCode}).`;
      if (updateStatus) updateStatus.textContent = 'Ada pembaruan. Tekan Unduh APK terbaru lalu pasang di atas versi lama tanpa uninstall.';
    } else {
      appVersionText.textContent = `Terpasang: versi ${installed.name} (kode ${installed.code}). Rilis terbaru: ${releaseName} (kode ${releaseCode}).`;
      if (updateStatus) updateStatus.textContent = 'Aplikasi sudah versi terbaru.';
    }
  } catch (error) {
    appVersionText.textContent = describeInstalledVersion(installed);
    if (updateStatus) updateStatus.textContent = '';
    setUpdateError('Gagal memeriksa pembaruan. Periksa koneksi internet lalu coba lagi.');
  } finally {
    if (updateCheckBtn) updateCheckBtn.disabled = false;
  }
}

if (updateCheckBtn) updateCheckBtn.addEventListener('click', checkAppUpdate);

/* Pindai dokumen langsung dari kamera */

let scanStream = null;
let scanCaptureRotation = 0;
let scanMode = 'capture';
let scanSourceCanvas = null;
let scanPoints = [];
let scanDragIndex = -1;
let scanEditLayout = { width: 1, height: 1, dpr: 1 };

function stopScanCamera() {
  if (scanStream) {
    for (const track of scanStream.getTracks()) {
      try {
        track.stop();
      } catch (error) {
        // abaikan
      }
    }
  }
  scanStream = null;
  if (scanVideo) {
    try {
      scanVideo.pause();
    } catch (error) {
      // abaikan
    }
    scanVideo.srcObject = null;
  }
}

function setScanHint(message) {
  if (!scanHint) return;
  scanHint.textContent = message;
  scanHint.hidden = !message;
}

function applyScanVideoRotation() {
  if (!scanVideo || !scanStage) return;
  const w = scanStage.clientWidth || 1;
  const h = scanStage.clientHeight || 1;
  const scale = scanCaptureRotation % 180 === 90 ? Math.max(w, h) / Math.min(w, h) : 1;
  scanVideo.style.transform = `rotate(${scanCaptureRotation}deg) scale(${scale})`;
}

async function startScanCamera() {
  stopScanCamera();
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    setScanHint('Kamera tidak tersedia di perangkat ini. Gunakan tombol Galeri untuk memilih foto.');
    return;
  }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
    });
    if (parseRoute().name !== 'scan' || scanMode !== 'capture') {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    scanStream = stream;
    scanVideo.srcObject = stream;
    scanVideo.play().catch(() => {});
    scanHint.hidden = true;
    if (scanShutterBtn) scanShutterBtn.disabled = false;
  } catch (error) {
    scanStream = null;
    if (scanShutterBtn) scanShutterBtn.disabled = true;
    setScanHint('Tidak bisa membuka kamera (izin ditolak atau kamera tidak tersedia). Gunakan tombol Galeri untuk memilih foto.');
  }
  applyScanVideoRotation();
}

function setScanCaptureUi() {
  scanMode = 'capture';
  if (scanCapture) scanCapture.hidden = false;
  if (scanEdit) scanEdit.hidden = true;
  if (scanShutterBtn) scanShutterBtn.hidden = false;
  if (scanEditActions) scanEditActions.hidden = true;
  if (scanEditHint) scanEditHint.hidden = true;
  if (scanHint) scanHint.hidden = false;
  if (scanRotateBtn) scanRotateBtn.disabled = false;
}

function startScanScreen() {
  scanCaptureRotation = 0;
  scanSourceCanvas = null;
  scanPoints = [];
  scanDragIndex = -1;
  if (scanVideo) scanVideo.style.transform = '';
  setScanHint('Arahkan kamera ke dokumen, lalu tekan tombol rana.');
  setScanCaptureUi();
  if (scanShutterBtn) scanShutterBtn.disabled = true;
  startScanCamera();
}

function rotateCanvas(source, rotation) {
  const rot = ((rotation % 360) + 360) % 360;
  if (!rot) return source;
  const srcW = source.width;
  const srcH = source.height;
  const out = document.createElement('canvas');
  const ctx = out.getContext('2d');
  if (rot === 90) {
    out.width = srcH;
    out.height = srcW;
    ctx.translate(out.width, 0);
    ctx.rotate(Math.PI / 2);
  } else if (rot === 180) {
    out.width = srcW;
    out.height = srcH;
    ctx.translate(out.width, out.height);
    ctx.rotate(Math.PI);
  } else {
    out.width = srcH;
    out.height = srcW;
    ctx.translate(0, out.height);
    ctx.rotate(-Math.PI / 2);
  }
  ctx.drawImage(source, 0, 0);
  return out;
}

function captureScanFrame() {
  if (!scanVideo || !scanVideo.videoWidth || !scanVideo.videoHeight) return null;
  const vw = scanVideo.videoWidth;
  const vh = scanVideo.videoHeight;
  const maxDim = 2200;
  const scale = Math.min(1, maxDim / Math.max(vw, vh));
  const rawW = Math.max(1, Math.round(vw * scale));
  const rawH = Math.max(1, Math.round(vh * scale));
  const raw = document.createElement('canvas');
  raw.width = rawW;
  raw.height = rawH;
  raw.getContext('2d').drawImage(scanVideo, 0, 0, rawW, rawH);
  return rotateCanvas(raw, scanCaptureRotation);
}

async function loadImageIntoScan(file) {
  try {
    let source = null;
    if (typeof createImageBitmap === 'function') {
      try {
        source = await createImageBitmap(file, { imageOrientation: 'from-image' });
      } catch (error) {
        try {
          source = await createImageBitmap(file);
        } catch (fallbackError) {
          source = null;
        }
      }
    }
    if (!source) {
      source = await new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          resolve(img);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('image-load'));
        };
        img.src = url;
      });
    }
    const maxDim = 2200;
    const w = source.width || source.naturalWidth;
    const h = source.height || source.naturalHeight;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
    if (source && typeof source.close === 'function') source.close();
    return canvas;
  } catch (error) {
    return null;
  }
}

function drawScanOverlay() {
  if (!scanOverlayCanvas) return;
  const ctx = scanOverlayCanvas.getContext('2d');
  const { width, height, dpr } = scanEditLayout;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (!scanPoints.length) return;
  const pts = scanPoints.map((p) => ({ x: p.x * width, y: p.y * height }));
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(10, 20, 40, 0.5)';
  ctx.fill('evenodd');
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.clip();
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 2; i += 1) {
    const x = minX + ((maxX - minX) * i) / 3;
    const y = minY + ((maxY - minY) * i) / 3;
    ctx.beginPath();
    ctx.moveTo(x, minY);
    ctx.lineTo(x, maxY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(minX, y);
    ctx.lineTo(maxX, y);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.closePath();
  ctx.stroke();
  for (const p of pts) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2453a6';
    ctx.stroke();
  }
}

function layoutScanEditCanvases() {
  if (!scanSourceCanvas || !scanEditStage) return;
  const parentWidth = scanEditStage.parentElement && scanEditStage.parentElement.clientWidth
    ? scanEditStage.parentElement.clientWidth
    : 320;
  const maxW = Math.max(180, parentWidth);
  const maxH = Math.min(Math.max(220, window.innerHeight * 0.5), 520);
  const imgW = scanSourceCanvas.width;
  const imgH = scanSourceCanvas.height;
  const scale = Math.min(maxW / imgW, maxH / imgH);
  const dispW = Math.max(1, Math.round(imgW * scale));
  const dispH = Math.max(1, Math.round(imgH * scale));
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  scanEditStage.style.width = `${dispW}px`;
  scanEditStage.style.height = `${dispH}px`;
  for (const canvas of [scanBaseCanvas, scanOverlayCanvas]) {
    if (!canvas) continue;
    canvas.width = Math.round(dispW * dpr);
    canvas.height = Math.round(dispH * dpr);
    canvas.style.width = `${dispW}px`;
    canvas.style.height = `${dispH}px`;
  }
  scanEditLayout = { width: dispW, height: dispH, dpr };
  const baseCtx = scanBaseCanvas.getContext('2d');
  baseCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  baseCtx.clearRect(0, 0, dispW, dispH);
  baseCtx.drawImage(scanSourceCanvas, 0, 0, dispW, dispH);
  drawScanOverlay();
}

function enterScanEditMode() {
  if (!scanSourceCanvas) return;
  stopScanCamera();
  scanMode = 'edit';
  if (scanCapture) scanCapture.hidden = true;
  if (scanEdit) scanEdit.hidden = false;
  if (scanShutterBtn) scanShutterBtn.hidden = true;
  if (scanEditActions) scanEditActions.hidden = false;
  if (scanHint) scanHint.hidden = true;
  if (scanEditHint) scanEditHint.hidden = false;
  scanPoints = [
    { x: 0.06, y: 0.06 },
    { x: 0.94, y: 0.06 },
    { x: 0.94, y: 0.94 },
    { x: 0.06, y: 0.94 },
  ];
  scanDragIndex = -1;
  layoutScanEditCanvases();
}

function scanPointerPos(event) {
  const rect = scanOverlayCanvas.getBoundingClientRect();
  const px = event.clientX - rect.left;
  const py = event.clientY - rect.top;
  return {
    px,
    py,
    rect,
    x: Math.min(1, Math.max(0, px / Math.max(1, rect.width))),
    y: Math.min(1, Math.max(0, py / Math.max(1, rect.height))),
  };
}

function warpScanToCanvas() {
  const srcW = scanSourceCanvas.width;
  const srcH = scanSourceCanvas.height;
  const corners = scanPoints.map((p) => ({ x: p.x * srcW, y: p.y * srcH }));
  const [tl, tr, br, bl] = corners;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  let outW = Math.max(1, Math.round((dist(tl, tr) + dist(bl, br)) / 2));
  let outH = Math.max(1, Math.round((dist(tl, bl) + dist(tr, br)) / 2));
  const maxDim = 2000;
  const scale = Math.min(1, maxDim / Math.max(outW, outH));
  outW = Math.max(1, Math.round(outW * scale));
  outH = Math.max(1, Math.round(outH * scale));
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);
  const grid = 10;
  const bilinear = (u, v) => ({
    x: (1 - u) * (1 - v) * tl.x + u * (1 - v) * tr.x + u * v * br.x + (1 - u) * v * bl.x,
    y: (1 - u) * (1 - v) * tl.y + u * (1 - v) * tr.y + u * v * br.y + (1 - u) * v * bl.y,
  });
  const expanded = (p, cx, cy) => ({ x: cx + (p.x - cx) * 1.004, y: cy + (p.y - cy) * 1.004 });
  const drawTri = (s0, s1, s2, d0, d1, d2) => {
    const denom = (s1.x - s0.x) * (s2.y - s0.y) - (s2.x - s0.x) * (s1.y - s0.y);
    if (Math.abs(denom) < 1e-6) return;
    const a = ((d1.x - d0.x) * (s2.y - s0.y) - (d2.x - d0.x) * (s1.y - s0.y)) / denom;
    const b = ((d1.y - d0.y) * (s2.y - s0.y) - (d2.y - d0.y) * (s1.y - s0.y)) / denom;
    const c = ((d2.x - d0.x) * (s1.x - s0.x) - (d1.x - d0.x) * (s2.x - s0.x)) / denom;
    const e = ((d2.y - d0.y) * (s1.x - s0.x) - (d1.y - d0.y) * (s2.x - s0.x)) / denom;
    const f = d0.x - a * s0.x - c * s0.y;
    const g = d0.y - b * s0.x - e * s0.y;
    const cx = (d0.x + d1.x + d2.x) / 3;
    const cy = (d0.y + d1.y + d2.y) / 3;
    const c0 = expanded(d0, cx, cy);
    const c1 = expanded(d1, cx, cy);
    const c2 = expanded(d2, cx, cy);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(c0.x, c0.y);
    ctx.lineTo(c1.x, c1.y);
    ctx.lineTo(c2.x, c2.y);
    ctx.closePath();
    ctx.clip();
    ctx.transform(a, b, c, e, f, g);
    ctx.drawImage(scanSourceCanvas, 0, 0);
    ctx.restore();
  };
  for (let gy = 0; gy < grid; gy += 1) {
    for (let gx = 0; gx < grid; gx += 1) {
      const u0 = gx / grid;
      const u1 = (gx + 1) / grid;
      const v0 = gy / grid;
      const v1 = (gy + 1) / grid;
      const s00 = bilinear(u0, v0);
      const s10 = bilinear(u1, v0);
      const s11 = bilinear(u1, v1);
      const s01 = bilinear(u0, v1);
      const d00 = { x: u0 * outW, y: v0 * outH };
      const d10 = { x: u1 * outW, y: v0 * outH };
      const d11 = { x: u1 * outW, y: v1 * outH };
      const d01 = { x: u0 * outW, y: v1 * outH };
      drawTri(s00, s10, s11, d00, d10, d11);
      drawTri(s00, s11, s01, d00, d11, d01);
    }
  }
  return out;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      canvas.toBlob((blob) => resolve(blob), type, quality);
      return;
    }
    try {
      resolve(dataUrlToBlob(canvas.toDataURL(type, quality)));
    } catch (error) {
      resolve(null);
    }
  });
}

async function useScanPhoto() {
  if (!scanSourceCanvas || !scanPoints.length) return;
  if (scanUseBtn) scanUseBtn.disabled = true;
  try {
    const output = warpScanToCanvas();
    const blob = await canvasToBlob(output, 'image/jpeg', 0.92);
    if (!blob) throw new Error('blob');
    const file = new File(
      [blob],
      `pindaian-${formatDateOnly(startOfToday())}-${Date.now().toString(36)}.jpg`,
      { type: 'image/jpeg' }
    );
    stopScanCamera();
    if (parseRoute().name === 'scan') location.hash = '#/beranda';
    openAddDialog();
    processSelectedAddFile(file);
  } catch (error) {
    showToast('Gagal memproses foto. Coba lagi.');
  } finally {
    if (scanUseBtn) scanUseBtn.disabled = false;
  }
}

if (scanBack) {
  scanBack.addEventListener('click', () => {
    stopScanCamera();
    if (history.length > 1) history.back();
    else location.hash = '#/beranda';
  });
}

if (openScanBtn) {
  openScanBtn.addEventListener('click', () => {
    if (addDialog && addDialog.open) addDialog.close();
    location.hash = '#/pindai';
  });
}

if (scanShutterBtn) {
  scanShutterBtn.addEventListener('click', () => {
    if (scanMode !== 'capture') return;
    const canvas = captureScanFrame();
    if (!canvas) {
      showToast('Kamera belum siap');
      return;
    }
    scanSourceCanvas = canvas;
    enterScanEditMode();
  });
}

if (scanGalleryBtn && scanGalleryInput) {
  scanGalleryBtn.addEventListener('click', () => {
    scanGalleryInput.value = '';
    scanGalleryInput.click();
  });
  scanGalleryInput.addEventListener('change', async () => {
    const file = scanGalleryInput.files && scanGalleryInput.files[0];
    if (!file) return;
    const canvas = await loadImageIntoScan(file);
    if (!canvas) {
      showToast('Gagal memuat foto');
      return;
    }
    stopScanCamera();
    scanCaptureRotation = 0;
    if (scanVideo) scanVideo.style.transform = '';
    scanSourceCanvas = canvas;
    enterScanEditMode();
  });
}

if (scanRotateBtn) {
  scanRotateBtn.addEventListener('click', () => {
    if (scanMode === 'edit' && scanSourceCanvas) {
      scanSourceCanvas = rotateCanvas(scanSourceCanvas, 90);
      const rotated = scanPoints.map((p) => ({ x: 1 - p.y, y: p.x }));
      scanPoints = [rotated[3], rotated[0], rotated[1], rotated[2]];
      layoutScanEditCanvases();
      return;
    }
    scanCaptureRotation = (scanCaptureRotation + 90) % 360;
    applyScanVideoRotation();
  });
}

if (scanRetakeBtn) {
  scanRetakeBtn.addEventListener('click', () => {
    scanSourceCanvas = null;
    scanPoints = [];
    scanCaptureRotation = 0;
    if (scanVideo) scanVideo.style.transform = '';
    setScanHint('Arahkan kamera ke dokumen, lalu tekan tombol rana.');
    setScanCaptureUi();
    if (scanShutterBtn) scanShutterBtn.disabled = true;
    startScanCamera();
  });
}

if (scanUseBtn) scanUseBtn.addEventListener('click', useScanPhoto);

if (scanOverlayCanvas) {
  scanOverlayCanvas.addEventListener('pointerdown', (event) => {
    if (scanMode !== 'edit' || !scanPoints.length) return;
    const pos = scanPointerPos(event);
    let nearest = -1;
    let best = 44;
    scanPoints.forEach((p, index) => {
      const dx = p.x * pos.rect.width - pos.px;
      const dy = p.y * pos.rect.height - pos.py;
      const dist = Math.hypot(dx, dy);
      if (dist < best) {
        best = dist;
        nearest = index;
      }
    });
    if (nearest < 0) return;
    scanDragIndex = nearest;
    try {
      scanOverlayCanvas.setPointerCapture(event.pointerId);
    } catch (error) {
      // abaikan
    }
    event.preventDefault();
  });
  scanOverlayCanvas.addEventListener('pointermove', (event) => {
    if (scanDragIndex < 0) return;
    const pos = scanPointerPos(event);
    scanPoints[scanDragIndex] = { x: pos.x, y: pos.y };
    drawScanOverlay();
    event.preventDefault();
  });
  const endScanDrag = (event) => {
    if (scanDragIndex >= 0) {
      try {
        scanOverlayCanvas.releasePointerCapture(event.pointerId);
      } catch (error) {
        // abaikan
      }
    }
    scanDragIndex = -1;
  };
  scanOverlayCanvas.addEventListener('pointerup', endScanDrag);
  scanOverlayCanvas.addEventListener('pointercancel', endScanDrag);
}

window.addEventListener('resize', () => {
  if (scanMode === 'edit' && scanSourceCanvas && scanEdit && !scanEdit.hidden) {
    layoutScanEditCanvases();
  } else if (parseRoute().name === 'scan') {
    applyScanVideoRotation();
  }
});

/* Ekspor daftar dokumen ke PDF */

const pdfExportBtn = document.getElementById('export-pdf-btn');
const pdfDialog = document.getElementById('pdf-dialog');
const pdfClose = document.getElementById('pdf-close');
const pdfCancel = document.getElementById('pdf-cancel');
const pdfForm = document.getElementById('pdf-form');
const pdfGroup = document.getElementById('pdf-group');
const pdfExpiredOnly = document.getElementById('pdf-expired-only');
const pdfError = document.getElementById('pdf-error');

function pdfSafeText(value) {
  const map = {
    '\u2013': '-',
    '\u2014': '-',
    '\u2018': "'",
    '\u2019': "'",
    '\u201c': '"',
    '\u201d': '"',
    '\u2026': '...',
    '\u00a0': ' ',
    '\u2022': '-',
  };
  let out = '';
  for (const ch of String(value == null ? '' : value)) {
    if (map[ch]) {
      out += map[ch];
      continue;
    }
    const code = ch.codePointAt(0);
    if (code === 9 || code === 10 || code === 13) out += ' ';
    else if (code >= 32 && code <= 255) out += ch;
    else if (code > 255) out += '?';
  }
  return out;
}

function pdfEscape(value) {
  return pdfSafeText(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function pdfFit(value, maxChars) {
  const safe = pdfSafeText(value).replace(/\s+/g, ' ').trim();
  if (safe.length <= maxChars) return safe;
  return `${safe.slice(0, Math.max(1, maxChars - 3)).trimEnd()}...`;
}

function pdfDocStatus(doc) {
  const info = expiryInfo(doc);
  if (!info) return { expiry: 'Seumur hidup', status: 'Aman' };
  const expiry = formatDateText(info.date);
  if (info.expired) return { expiry, status: 'Kadaluarsa' };
  if (info.days <= reminder.warnDays) return { expiry, status: 'Hampir habis' };
  return { expiry, status: 'Aman' };
}

function buildDocumentsPdf(options = {}) {
  const groupBy = options.groupBy === 'category' ? 'category' : 'member';
  const expiredOnly = Boolean(options.expiredOnly);
  const selected = docs.filter((doc) => {
    if (!expiredOnly) return true;
    const info = expiryInfo(doc);
    return Boolean(info && info.expired);
  });
  const sorted = selected.slice().sort((a, b) => {
    const ta = urgencyTs(a);
    const tb = urgencyTs(b);
    if (ta !== tb) return ta - tb;
    return String(a.name || '').localeCompare(String(b.name || ''), 'id', { sensitivity: 'base' });
  });

  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const marginX = 40;
  const tableWidth = 515;
  const colWidths = [210, 125, 85, 95];
  const colX = [marginX];
  for (let i = 0; i < colWidths.length - 1; i += 1) colX.push(colX[i] + colWidths[i]);
  const bottomY = 44;
  const topY = pageHeight - 48;
  const dateLabel = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const pages = [];
  let content = [];
  let y = topY;
  let activeGroupTitle = '';

  const addText = (x, baseline, text, size, bold) => {
    content.push(`BT ${bold ? '/F2' : '/F1'} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${baseline.toFixed(2)} Tm (${pdfEscape(text)}) Tj ET`);
  };
  const fillRect = (x, bottom, w, h, rgb) => {
    content.push(`${rgb} rg ${x.toFixed(2)} ${bottom.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f 0 0 0 rg`);
  };
  const strokeLine = (x1, lineY, x2, gray, width) => {
    content.push(`${gray} G ${width} w ${x1.toFixed(2)} ${lineY.toFixed(2)} m ${x2.toFixed(2)} ${lineY.toFixed(2)} l S`);
  };

  const beginPage = () => {
    content = [];
    pages.push(content);
    y = topY;
    addText(marginX, y, 'ArGa - Daftar Dokumen Keluarga', 18, true);
    y -= 20;
    addText(marginX, y, `Dicetak: ${dateLabel}`, 10, false);
    y -= 15;
    const filterLabel = expiredOnly ? 'Hanya dokumen kadaluarsa' : 'Semua dokumen';
    const groupLabel = groupBy === 'category' ? 'kategori' : 'anggota keluarga';
    addText(marginX, y, `${filterLabel} - ${sorted.length} dokumen - dikelompokkan per ${groupLabel}`, 9, false);
    y -= 12;
    strokeLine(marginX, y + 2, pageWidth - marginX, 0.55, 0.9);
    y -= 18;
  };

  const drawTableHeader = () => {
    fillRect(marginX, y - 5, tableWidth, 18, '0.90 0.93 0.97');
    addText(colX[0] + 4, y, 'Nama Dokumen', 9, true);
    addText(colX[1] + 4, y, 'Pemilik', 9, true);
    addText(colX[2] + 4, y, 'Kadaluarsa', 9, true);
    addText(colX[3] + 4, y, 'Status', 9, true);
    strokeLine(marginX, y - 5, marginX + tableWidth, 0.82, 0.5);
    y -= 20;
  };

  const drawRow = (doc) => {
    const { expiry, status } = pdfDocStatus(doc);
    addText(colX[0] + 4, y, pdfFit(doc.name || 'Tanpa nama', 44), 9, false);
    addText(colX[1] + 4, y, pdfFit(doc.owner || '-', 26), 9, false);
    addText(colX[2] + 4, y, pdfFit(expiry, 17), 9, false);
    addText(colX[3] + 4, y, pdfFit(status, 19), 9, status === 'Kadaluarsa');
    strokeLine(marginX, y - 5, marginX + tableWidth, 0.88, 0.4);
    y -= 22;
  };

  const ensureSpace = (needed) => {
    if (y - needed >= bottomY) return false;
    beginPage();
    if (activeGroupTitle) {
      addText(marginX, y, `${activeGroupTitle} (lanjutan)`, 11, true);
      y -= 16;
      drawTableHeader();
    }
    return true;
  };

  beginPage();
  if (!sorted.length) {
    addText(marginX, y, 'Tidak ada dokumen yang sesuai dengan pilihan ini.', 10, false);
  } else {
    const groups = new Map();
    for (const doc of sorted) {
      let key;
      let title;
      if (groupBy === 'category') {
        const category = CATEGORY_MAP[doc.category];
        key = doc.category || 'lainnya';
        title = category ? category.name : 'Lainnya';
      } else {
        const owner = String(doc.owner || '').trim();
        key = owner.toLowerCase() || 'tanpa-pemilik';
        title = owner || 'Tanpa pemilik';
      }
      if (!groups.has(key)) groups.set(key, { title, docs: [] });
      groups.get(key).docs.push(doc);
    }
    const groupList = [...groups.values()].sort((a, b) => (
      a.title.localeCompare(b.title, 'id', { sensitivity: 'base' })
    ));
    for (const group of groupList) {
      activeGroupTitle = group.title;
      if (y - 60 < bottomY) {
        activeGroupTitle = '';
        ensureSpace(60);
        activeGroupTitle = group.title;
      }
      addText(marginX, y, `${group.title} (${group.docs.length} dokumen)`, 11, true);
      y -= 18;
      drawTableHeader();
      for (const doc of group.docs) {
        ensureSpace(24);
        drawRow(doc);
      }
      y -= 10;
    }
  }

  const totalPages = pages.length;
  pages.forEach((page, index) => {
    page.push(`BT /F1 8 Tf 1 0 0 1 ${marginX.toFixed(2)} 28 Tm (${pdfEscape(`ArGa - Arsip Keluarga - Halaman ${index + 1} dari ${totalPages}`)}) Tj ET`);
  });

  const pageIds = [];
  const pageObjects = [];
  let nextId = 5;
  for (const page of pages) {
    const pageId = nextId;
    const contentId = nextId + 1;
    nextId += 2;
    pageIds.push(pageId);
    const stream = page.join('\n');
    pageObjects.push({
      id: pageId,
      body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth.toFixed(2)} ${pageHeight.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`,
    });
    pageObjects.push({
      id: contentId,
      body: `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    });
  }

  const objects = [
    { id: 1, body: '<< /Type /Catalog /Pages 2 0 R >>' },
    { id: 2, body: `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>` },
    { id: 3, body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>' },
    { id: 4, body: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>' },
    ...pageObjects,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = new Array(objects.length + 1).fill(0);
  for (const obj of objects) {
    offsets[obj.id] = pdf.length;
    pdf += `${obj.id} 0 obj\n${obj.body}\nendobj\n`;
  }
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= objects.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i += 1) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}

async function exportDocumentsPdf(options) {
  const blob = buildDocumentsPdf(options);
  const name = `arga-daftar-dokumen-${formatDateOnly(startOfToday())}.pdf`;
  if (isAndroidApp() && window.ArGaAndroid && typeof window.ArGaAndroid.saveFile === 'function') {
    const dataUrl = await blobToDataUrl(blob);
    window.ArGaAndroid.saveFile(name, 'application/pdf', dataUrl.slice(dataUrl.indexOf(',') + 1));
    settingsStatus.textContent = `PDF daftar dokumen disimpan ke folder Download: ${name}.`;
    return;
  }
  const file = new File([blob], name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.share) {
    try {
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({ title: 'Daftar Dokumen ArGa', files: [file] });
        settingsStatus.textContent = 'PDF daftar dokumen dibagikan.';
        return;
      }
    } catch (error) {
      if (error && error.name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  settingsStatus.textContent = `PDF daftar dokumen diunduh: ${name}.`;
}

if (pdfExportBtn && pdfDialog) {
  pdfExportBtn.addEventListener('click', () => {
    settingsError.hidden = true;
    settingsStatus.textContent = '';
    if (pdfError) {
      pdfError.hidden = true;
      pdfError.textContent = '';
    }
    if (pdfGroup) pdfGroup.value = 'member';
    if (pdfExpiredOnly) pdfExpiredOnly.checked = false;
    pdfDialog.showModal();
  });
}
if (pdfClose) pdfClose.addEventListener('click', () => pdfDialog.close());
if (pdfCancel) pdfCancel.addEventListener('click', () => pdfDialog.close());
if (pdfForm) {
  pdfForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (pdfError) {
      pdfError.hidden = true;
      pdfError.textContent = '';
    }
    const options = {
      groupBy: pdfGroup && pdfGroup.value === 'category' ? 'category' : 'member',
      expiredOnly: Boolean(pdfExpiredOnly && pdfExpiredOnly.checked),
    };
    pdfDialog.close();
    try {
      await exportDocumentsPdf(options);
    } catch (error) {
      settingsStatus.textContent = '';
      settingsError.textContent = 'Gagal membuat PDF daftar dokumen. Coba lagi.';
      settingsError.hidden = false;
    }
  });
}

for (const dialog of [nameDialog, addDialog, reminderDialog, settingsDialog, confirmImportDialog, confirmDeleteDialog, memberDialog, confirmReplaceDialog, confirmAttachDialog, remindDialog, pinDialog, viewDialog, driveCodeDialog, driveOnboardDialog, pdfDialog]) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

window.addEventListener('hashchange', renderRoute);

applyTheme(loadTheme());
refreshThemeUi();
refreshDriveUi();
if (!isAndroidApp()) loadGisScript().catch(() => {});
setTimeout(() => { maybeShowDriveOnboarding(); }, 800);

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') refreshReminders();
});
window.addEventListener('pageshow', () => refreshReminders());

renderRoute();
applyShortcutFromUrl();
registerServiceWorker().then((registration) => {
  if (registration) {
    const navigatorSw = navigator.serviceWorker;
    if (navigatorSw && navigatorSw.controller) {
      navigatorSw.addEventListener('controllerchange', () => refreshReminders());
    }
  }
  refreshReminders();
});
syncSearchIndex().then(() => {
  if (searchReady) refreshCurrentView();
});
