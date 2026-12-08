import { bibleService } from './bibleService';
import { offlineDataService } from './offlineDataService';
import { songService } from './songService';

export interface OfflinePreparationProgress {
  percent: number;
  message: string;
  detail: string;
}

export interface OfflinePreparationResult {
  songsSaved: number;
  chaptersSaved: number;
  chaptersTotal: number;
  failedChapters: string[];
  creoleBibleAvailable: boolean;
}

export const OFFLINE_PREPARATION_VERSION = '1';
export const OFFLINE_PREPARATION_STORAGE_KEY = 'jere_kretyen_offline_prepared_v1';

export const offlinePreparationService = {
  async prepare(
    onProgress: (progress: OfflinePreparationProgress) => void
  ): Promise<OfflinePreparationResult> {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('Une connexion Internet est nécessaire pour préparer toutes les données hors ligne.');
    }

    onProgress({
      percent: 1,
      message: 'Préparation des données',
      detail: 'Récupération des chants disponibles…',
    });

    const songs = await songService.refreshSharedSongs();
    await offlineDataService.saveSongs(songs);

    const books = bibleService.getLivres();
    const chaptersTotal = books.reduce((total, book) => total + book.chaptersCount, 0);
    const totalTasks = Math.max(1, songs.length + chaptersTotal);
    onProgress({
      percent: Math.max(1, Math.round((songs.length / totalTasks) * 100)),
      message: 'Chants enregistrés sur cet appareil',
      detail: `${songs.length} chant(s) prêts pour la lecture hors ligne.`,
    });

    const result = await bibleService.prepareOfflineBible((completed, total, reference) => {
      const percent = Math.min(99, Math.max(1, Math.round(((songs.length + completed) / totalTasks) * 100)));
      onProgress({
        percent,
        message: 'Téléchargement de la Bible',
        detail: `${completed} / ${total} chapitres · ${reference}`,
      });
    });

    const preparationResult = {
      songsSaved: songs.length,
      chaptersSaved: result.saved,
      chaptersTotal: result.total,
      failedChapters: result.failed,
      creoleBibleAvailable: result.creoleBibleAvailable,
    };

    if (result.failed.length === 0 && result.creoleBibleAvailable) {
      try {
        localStorage.setItem(OFFLINE_PREPARATION_STORAGE_KEY, OFFLINE_PREPARATION_VERSION);
      } catch (error) {
        throw new Error('Les données sont téléchargées, mais l’état de préparation n’a pas pu être enregistré.', {
          cause: error,
        });
      }
      onProgress({
        percent: 100,
        message: 'Votre application est prête',
        detail: `${songs.length} chant(s) et ${result.saved} chapitres disponibles hors ligne.`,
      });
    } else {
      const issues = [
        result.failed.length > 0 ? `${result.failed.length} chapitre(s) restent à télécharger` : '',
        !result.creoleBibleAvailable ? 'la Bible créole complète n’a pas pu être chargée' : '',
      ].filter(Boolean);
      onProgress({
        percent: 99,
        message: 'Préparation partielle',
        detail: issues.join(' · '),
      });
    }

    return preparationResult;
  },
};
