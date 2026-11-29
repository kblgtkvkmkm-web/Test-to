const DB_NAME = "macweb_tahoe_vfs_db";
const DB_VERSION = 1;
const STORE_FILES = "files";

function openFinderDb() {
  if (typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_FILES)) {
        const store = db.createObjectStore(STORE_FILES, { keyPath: "id" });
        store.createIndex("folder", "folder", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllStoredFinderEntries() {
  try {
    const db = await openFinderDb();
    if (!db) return [];
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_FILES, "readonly");
      const store = tx.objectStore(STORE_FILES);
      const req = store.getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function saveFinderEntry(entry) {
  try {
    const db = await openFinderDb();
    if (!db || !entry?.id) return false;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_FILES, "readwrite");
      tx.objectStore(STORE_FILES).put(entry);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function deleteFinderEntry(id) {
  try {
    const db = await openFinderDb();
    if (!db || !id) return false;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_FILES, "readwrite");
      tx.objectStore(STORE_FILES).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export async function clearAllFinderEntries() {
  try {
    const db = await openFinderDb();
    if (!db) return true;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_FILES, "readwrite");
      tx.objectStore(STORE_FILES).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "--";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function inferFileKind(fileName = "", mime = "") {
  const lower = fileName.toLowerCase();
  if (mime.startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|bmp|ico)$/i.test(lower)) {
    return "Image";
  }
  if (mime.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac|aac)$/i.test(lower)) {
    return "Audio";
  }
  if (mime.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(lower)) {
    return "Video";
  }
  if (mime === "application/pdf" || lower.endsWith(".pdf")) return "PDF Document";
  if (lower.endsWith(".docx") || lower.endsWith(".doc")) return "Word Document";
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "Spreadsheet";
  if (lower.endsWith(".pptx") || lower.endsWith(".ppt")) return "Presentation";
  if (lower.endsWith(".csv")) return "CSV Table";
  if (lower.endsWith(".zip") || lower.endsWith(".gz") || lower.endsWith(".tar")) return "Archive";
  if (/\.(txt|md|json|js|jsx|ts|tsx|css|scss|html|xml|log|yml|yaml)$/i.test(lower) || mime.startsWith("text/")) {
    return "Text Document";
  }
  return "Document";
}

export async function readBrowserFileToEntry(file, folder = "documents") {
  const kind = inferFileKind(file.name, file.type);
  const isTextLike =
    kind === "Text Document" ||
    kind === "CSV Table" ||
    (file.type && (file.type.startsWith("text/") || file.type === "application/json"));

  const dataUrl = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });

  let textContent = "";
  if (isTextLike && file.size <= 2 * 1024 * 1024) {
    try {
      textContent = await file.text();
    } catch {
      textContent = "";
    }
  }

  return {
    id: `idb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: file.name,
    folder,
    type: "file",
    kind,
    mimeType: file.type || "application/octet-stream",
    sizeBytes: file.size,
    size: formatBytes(file.size),
    modified: new Date().toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }),
    createdAtTs: Date.now(),
    dataUrl,
    textContent,
    isImported: true,
  };
}
