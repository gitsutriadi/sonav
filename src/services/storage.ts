import { openDB } from 'idb';
const DB_NAME = 'sonav-system';
const DB_VERSION = 1;
export async function getSystemDb() {
  return openDB(DB_NAME, DB_VERSION, { upgrade(db) {
    if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings');
    if (!db.objectStoreNames.contains('metadata')) db.createObjectStore('metadata');
  }});
}
export async function saveSetting<T>(key: string, value: T): Promise<void> {
  const db = await getSystemDb(); await db.put('settings', value, key);
}
export async function readSetting<T>(key: string): Promise<T | undefined> {
  const db = await getSystemDb(); return db.get('settings', key) as Promise<T | undefined>;
}
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  return navigator.storage.persist();
}
