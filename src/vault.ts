/**
 * Многоуровневое надёжное хранилище для одного пользователя (Аня) на ПК:
 * 1) Protected browser storage (navigator.storage.persist)
 * 2) Автоматическое зеркало в IndexedDB + ежедневные снимки (14 дней)
 * 3) Привязка реального файла на компьютере (File System Access API, Chrome/Edge/Yandex) —
 *    после одного выбора файла каждое изменение сохраняется прямо на диск.
 */

export interface VaultSnapshot {
  state: unknown
  extra: Record<string, string | null>
  prefs?: { labGuided?: string | null }
  savedAt: number
}

export type FileLinkState = 'unsupported' | 'unlinked' | 'needs_permission' | 'connected' | 'error'

export interface VaultStatus {
  hydrated: boolean
  persisted: boolean | null
  idbOk: boolean
  idbSavedAt: number | null
  fileSupported: boolean
  fileState: FileLinkState
  fileName: string | null
  fileSavedAt: number | null
  fileError: string | null
  snapshots: Array<{ day: string; savedAt: number }>
}

interface FsWritable {
  write: (data: string) => Promise<void>
  close: () => Promise<void>
}
interface FsFileHandle {
  name: string
  getFile: () => Promise<File>
  createWritable: () => Promise<FsWritable>
  queryPermission?: (desc: { mode: 'read' | 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>
  requestPermission?: (desc: { mode: 'read' | 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>
}

const DB_NAME = 'orbit-anya-vault'
const DB_VERSION = 1
const KV_STORE = 'kv'
const SNAP_STORE = 'snapshots'
const MAX_SNAPSHOTS = 14

const statusListeners = new Set<() => void>()
const fileSupported =
  typeof window !== 'undefined' &&
  'showSaveFilePicker' in window &&
  'showOpenFilePicker' in window

let status: VaultStatus = {
  hydrated: false,
  persisted: null,
  idbOk: false,
  idbSavedAt: null,
  fileSupported,
  fileState: fileSupported ? 'unlinked' : 'unsupported',
  fileName: null,
  fileSavedAt: null,
  fileError: null,
  snapshots: []
}

let dbPromise: Promise<IDBDatabase | null> | null = null
let cachedHandle: FsFileHandle | null = null
let debounceTimer: ReturnType<typeof setTimeout> | null = null
let fileWriting = false
let filePending: string | null = null
let snapshotProvider: (() => VaultSnapshot) | null = null

function emit() {
  statusListeners.forEach(fn => fn())
}

function setStatus(patch: Partial<VaultStatus>) {
  status = { ...status, ...patch }
  emit()
}

export function getVaultStatus(): VaultStatus {
  return status
}

export function subscribeVaultStatus(fn: () => void): () => void {
  statusListeners.add(fn)
  return () => { statusListeners.delete(fn) }
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  if (dbPromise) return dbPromise
  dbPromise = new Promise(resolve => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(KV_STORE)) db.createObjectStore(KV_STORE)
        if (!db.objectStoreNames.contains(SNAP_STORE)) db.createObjectStore(SNAP_STORE)
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
      req.onblocked = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
  return dbPromise
}

function idbGet<T>(storeName: string, key: string): Promise<T | undefined> {
  return openDb().then(db => {
    if (!db) return undefined
    return new Promise(resolve => {
      try {
        const tx = db.transaction(storeName, 'readonly')
        const req = tx.objectStore(storeName).get(key)
        req.onsuccess = () => resolve(req.result as T | undefined)
        req.onerror = () => resolve(undefined)
      } catch {
        resolve(undefined)
      }
    })
  })
}

function idbPut(storeName: string, key: string, value: unknown): Promise<boolean> {
  return openDb().then(db => {
    if (!db) return false
    return new Promise(resolve => {
      try {
        const tx = db.transaction(storeName, 'readwrite')
        tx.objectStore(storeName).put(value, key)
        tx.oncomplete = () => resolve(true)
        tx.onerror = () => resolve(false)
      } catch {
        resolve(false)
      }
    })
  })
}

function idbDelete(storeName: string, key: string): Promise<boolean> {
  return openDb().then(db => {
    if (!db) return false
    return new Promise(resolve => {
      try {
        const tx = db.transaction(storeName, 'readwrite')
        tx.objectStore(storeName).delete(key)
        tx.oncomplete = () => resolve(true)
        tx.onerror = () => resolve(false)
      } catch {
        resolve(false)
      }
    })
  })
}

function idbAllKeys(storeName: string): Promise<string[]> {
  return openDb().then(db => {
    if (!db) return []
    return new Promise(resolve => {
      try {
        const tx = db.transaction(storeName, 'readonly')
        const req = tx.objectStore(storeName).getAllKeys()
        req.onsuccess = () => resolve((req.result || []).map(String).sort())
        req.onerror = () => resolve([])
      } catch {
        resolve([])
      }
    })
  })
}

function localDay(ms: number): string {
  return new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

async function listSnapshots(): Promise<Array<{ day: string; savedAt: number }>> {
  const keys = (await idbAllKeys(SNAP_STORE)).sort().reverse().slice(0, MAX_SNAPSHOTS)
  const out: Array<{ day: string; savedAt: number }> = []
  for (const k of keys) {
    const snap = await idbGet<VaultSnapshot>(SNAP_STORE, k)
    if (snap && typeof snap.savedAt === 'number') {
      out.push({ day: k, savedAt: snap.savedAt })
    }
  }
  return out
}

async function requestPersistentStorage(): Promise<boolean | null> {
  try {
    if (typeof navigator === 'undefined' || !navigator.storage?.persist) return null
    const already = await navigator.storage.persisted?.()
    if (already) return true
    return await navigator.storage.persist()
  } catch {
    return null
  }
}

export async function ensurePersistentStorage(): Promise<boolean | null> {
  if (status.persisted === true) return true
  const persisted = await requestPersistentStorage()
  if (persisted !== null) setStatus({ persisted })
  return persisted
}

async function flushFileWrite(jsonText: string) {
  if (!cachedHandle) return
  if (fileWriting) {
    filePending = jsonText
    return
  }
  fileWriting = true
  try {
    const perm = cachedHandle.queryPermission
      ? await cachedHandle.queryPermission({ mode: 'readwrite' })
      : 'granted'
    if (perm !== 'granted') {
      setStatus({ fileState: 'needs_permission', fileName: cachedHandle.name })
      return
    }
    const writable = await cachedHandle.createWritable()
    await writable.write(jsonText)
    await writable.close()
    setStatus({
      fileState: 'connected',
      fileName: cachedHandle.name,
      fileSavedAt: Date.now(),
      fileError: null
    })
  } catch {
    setStatus({
      fileState: 'error',
      fileName: cachedHandle.name,
      fileError: 'Не удалось записать файл. Нажми «Подключить файл заново».'
    })
  } finally {
    fileWriting = false
    if (filePending !== null) {
      const next = filePending
      filePending = null
      void flushFileWrite(next)
    }
  }
}

export async function writeVaultSnapshot(snap: VaultSnapshot, writeFile = true): Promise<boolean> {
  const day = localDay(snap.savedAt)
  const okLatest = await idbPut(KV_STORE, 'latest', snap)
  await idbPut(SNAP_STORE, day, snap)
  // Keep only latest MAX_SNAPSHOTS daily snapshots
  const keys = (await idbAllKeys(SNAP_STORE)).sort()
  if (keys.length > MAX_SNAPSHOTS) {
    for (const old of keys.slice(0, keys.length - MAX_SNAPSHOTS)) {
      await idbDelete(SNAP_STORE, old)
    }
  }
  if (okLatest) {
    const snaps = await listSnapshots()
    setStatus({ idbOk: true, idbSavedAt: snap.savedAt, snapshots: snaps })
  }
  if (writeFile && cachedHandle && status.fileState === 'connected') {
    await flushFileWrite(JSON.stringify({ state: snap.state, extra: snap.extra, prefs: snap.prefs }, null, 2))
  }
  return okLatest
}

export function scheduleVaultSync() {
  if (!status.hydrated || !snapshotProvider) return
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    debounceTimer = null
    if (!snapshotProvider) return
    void writeVaultSnapshot(snapshotProvider())
  }, 300)
}

export function flushVaultNow() {
  if (!status.hydrated || !snapshotProvider) return
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  void writeVaultSnapshot(snapshotProvider())
}

export async function readLatestSnapshot(): Promise<VaultSnapshot | null> {
  const snap = await idbGet<VaultSnapshot>(KV_STORE, 'latest')
  return snap && typeof snap === 'object' ? snap : null
}

export async function readDailySnapshot(day: string): Promise<VaultSnapshot | null> {
  const snap = await idbGet<VaultSnapshot>(SNAP_STORE, day)
  return snap && typeof snap === 'object' ? snap : null
}

export async function initVault(
  provider: () => VaultSnapshot,
  onRecover: (snap: VaultSnapshot) => boolean
): Promise<void> {
  snapshotProvider = provider
  const [persisted, latest, handle, snaps] = await Promise.all([
    requestPersistentStorage(),
    readLatestSnapshot(),
    fileSupported ? idbGet<FsFileHandle>(KV_STORE, 'file-handle') : Promise.resolve(undefined),
    listSnapshots()
  ])

  let recovered = false
  if (latest) {
    recovered = onRecover(latest)
  }

  let fileState: FileLinkState = fileSupported ? 'unlinked' : 'unsupported'
  let fileName: string | null = null
  if (handle && fileSupported) {
    cachedHandle = handle
    fileName = handle.name
    try {
      const perm = handle.queryPermission ? await handle.queryPermission({ mode: 'readwrite' }) : 'granted'
      fileState = perm === 'granted' ? 'connected' : 'needs_permission'
    } catch {
      fileState = 'needs_permission'
    }
  }

  setStatus({
    hydrated: true,
    persisted,
    idbOk: Boolean(latest) || (await openDb()) !== null,
    idbSavedAt: latest?.savedAt ?? null,
    fileState,
    fileName,
    snapshots: snaps
  })

  // If browser storage was NOT empty and IDB is empty (or older), mirror right away
  if (!recovered && snapshotProvider) {
    const cur = snapshotProvider()
    if (!latest) {
      await writeVaultSnapshot(cur, false)
    }
  }

  // Ask browser for persistent storage on first interaction too (some browsers ignore before gesture)
  if (persisted === false && typeof window !== 'undefined') {
    const once = () => {
      window.removeEventListener('pointerdown', once)
      void ensurePersistentStorage()
    }
    window.addEventListener('pointerdown', once, { once: true, passive: true })
  }
}

export async function linkBackupFile(suggestedName = 'ORBIT-Аня.json'): Promise<{ ok: boolean; error?: string }> {
  if (!fileSupported || !snapshotProvider) {
    return { ok: false, error: 'Этот браузер не поддерживает автозапись в файл. Используй кнопку «Скачать JSON».' }
  }
  try {
    const picker = (window as unknown as {
      showSaveFilePicker: (opts: unknown) => Promise<FsFileHandle>
    }).showSaveFilePicker
    const handle = await picker({
      suggestedName,
      types: [{ description: 'Прогресс ORBIT (JSON)', accept: { 'application/json': ['.json'] } }]
    })
    cachedHandle = handle
    await idbPut(KV_STORE, 'file-handle', handle)
    const snap = snapshotProvider()
    setStatus({ fileState: 'connected', fileName: handle.name, fileError: null })
    await writeVaultSnapshot(snap, false)
    await flushFileWrite(JSON.stringify({ state: snap.state, extra: snap.extra, prefs: snap.prefs }, null, 2))
    await ensurePersistentStorage()
    return { ok: true }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') return { ok: false }
    return { ok: false, error: 'Не удалось привязать файл. Попробуй выбрать папку «Документы».' }
  }
}

export async function reconnectBackupFile(): Promise<{ ok: boolean; error?: string }> {
  if (!cachedHandle || !snapshotProvider) return { ok: false, error: 'Файл ещё не привязан.' }
  try {
    const perm = cachedHandle.requestPermission
      ? await cachedHandle.requestPermission({ mode: 'readwrite' })
      : 'granted'
    if (perm !== 'granted') {
      setStatus({ fileState: 'needs_permission' })
      return { ok: false, error: 'Нужно разрешить запись в файл, чтобы сохранять прогресс.' }
    }
    const snap = snapshotProvider()
    setStatus({ fileState: 'connected', fileName: cachedHandle.name, fileError: null })
    await flushFileWrite(JSON.stringify({ state: snap.state, extra: snap.extra, prefs: snap.prefs }, null, 2))
    return { ok: true }
  } catch {
    setStatus({ fileState: 'error', fileError: 'Файл недоступен — возможно, его перенесли или удалили.' })
    return { ok: false, error: 'Файл недоступен — выбери его заново.' }
  }
}

export async function openAndLinkBackupFile(onLoadJson: (raw: string) => Promise<void> | void): Promise<{ ok: boolean; error?: string }> {
  if (!fileSupported) {
    return { ok: false, error: 'Этот браузер не поддерживает прямое открытие с автозаписью.' }
  }
  try {
    const picker = (window as unknown as {
      showOpenFilePicker: (opts: unknown) => Promise<FsFileHandle[]>
    }).showOpenFilePicker
    const [handle] = await picker({
      multiple: false,
      types: [{ description: 'Прогресс ORBIT (JSON)', accept: { 'application/json': ['.json'] } }]
    })
    if (!handle) return { ok: false }
    const file = await handle.getFile()
    const text = await file.text()
    // Save handle BEFORE reload so the file stays linked right after restoring
    cachedHandle = handle
    await idbPut(KV_STORE, 'file-handle', handle)
    setStatus({ fileState: 'connected', fileName: handle.name, fileError: null })
    await onLoadJson(text)
    return { ok: true }
  } catch (err) {
    if ((err as { name?: string })?.name === 'AbortError') return { ok: false }
    return { ok: false, error: 'Не удалось открыть файл. Проверь, что это копия ORBIT (.json).' }
  }
}

export async function unlinkBackupFile(): Promise<void> {
  cachedHandle = null
  await idbDelete(KV_STORE, 'file-handle')
  setStatus({
    fileState: fileSupported ? 'unlinked' : 'unsupported',
    fileName: null,
    fileSavedAt: null,
    fileError: null
  })
}
