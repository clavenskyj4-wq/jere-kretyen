import { ChapterData, Song } from '../types';

const DATABASE_NAME = 'jere-kretyen-offline';
const DATABASE_VERSION = 1;
const SONGS_STORE = 'songs';
const CHAPTERS_STORE = 'chapters';

function openDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Le stockage hors ligne de cet appareil n’est pas disponible.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(SONGS_STORE)) {
        database.createObjectStore(SONGS_STORE, { keyPath: 'id' });
      }
      if (!database.objectStoreNames.contains(CHAPTERS_STORE)) {
        database.createObjectStore(CHAPTERS_STORE, { keyPath: 'key' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Impossible d’ouvrir le stockage hors ligne.'));
    request.onblocked = () => reject(new Error('Le stockage hors ligne est bloqué par un autre onglet.'));
  });
}

function runTransaction<T>(
  storeName: string,
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDatabase().then(database => new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const request = operation(transaction.objectStore(storeName));
    let result: T;
    request.onsuccess = () => {
      result = request.result;
    };
    request.onerror = () => reject(request.error ?? new Error('Impossible d’accéder aux données hors ligne.'));
    transaction.onabort = () => {
      database.close();
      reject(transaction.error ?? new Error('Écriture hors ligne interrompue.'));
    };
    transaction.oncomplete = () => {
      database.close();
      resolve(result);
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error ?? new Error('Erreur du stockage hors ligne.'));
    };
  }));
}

export const offlineDataService = {
  async saveSongs(songs: Song[]): Promise<void> {
    if (songs.length === 0) return;
    const database = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(SONGS_STORE, 'readwrite');
      const store = transaction.objectStore(SONGS_STORE);
      songs.forEach(song => store.put(song));
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error ?? new Error('Impossible d’enregistrer les chants hors ligne.'));
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error ?? new Error('Enregistrement des chants interrompu.'));
      };
    });
  },

  async getSongs(): Promise<Song[]> {
    return runTransaction<Song[]>(SONGS_STORE, 'readonly', store => store.getAll());
  },

  async saveChapter(chapter: ChapterData): Promise<void> {
    const key = `${chapter.bookId.toUpperCase()}_${chapter.chapter}`;
    await runTransaction<IDBValidKey>(CHAPTERS_STORE, 'readwrite', store =>
      store.put({ ...chapter, key })
    );
  },

  async getChapter(bookId: string, chapter: number): Promise<ChapterData | undefined> {
    const key = `${bookId.toUpperCase()}_${chapter}`;
    return runTransaction<(ChapterData & { key: string }) | undefined>(
      CHAPTERS_STORE,
      'readonly',
      store => store.get(key)
    );
  },

  async getCachedChapterCount(): Promise<number> {
    return runTransaction<number>(CHAPTERS_STORE, 'readonly', store => store.count());
  },

  async clear(): Promise<void> {
    if (typeof indexedDB === 'undefined') return;
    const database = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction([SONGS_STORE, CHAPTERS_STORE], 'readwrite');
      transaction.objectStore(SONGS_STORE).clear();
      transaction.objectStore(CHAPTERS_STORE).clear();
      transaction.oncomplete = () => {
        database.close();
        resolve();
      };
      transaction.onerror = () => {
        database.close();
        reject(transaction.error ?? new Error('Impossible d’effacer les données hors ligne.'));
      };
      transaction.onabort = () => {
        database.close();
        reject(transaction.error ?? new Error('Effacement des données hors ligne interrompu.'));
      };
    });
  },
};
