import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Download, LoaderCircle, WifiOff } from 'lucide-react';
import { Language } from '../../types';
import {
  offlinePreparationService,
  OfflinePreparationProgress,
  OfflinePreparationResult,
} from '../../services/offlinePreparationService';

interface OfflineWelcomeProps {
  language: Language;
  onComplete: (prepared: boolean) => void;
}

export const OfflineWelcome: React.FC<OfflineWelcomeProps> = ({ language, onComplete }) => {
  const isKr = language === 'kr';
  const [isOnline, setIsOnline] = useState(() => navigator.onLine);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState<OfflinePreparationProgress>({
    percent: 1,
    message: isKr ? 'N ap prepare aplikasyon an' : 'Préparation de l’application',
    detail: isKr ? 'N ap chaje done yo…' : 'Chargement des données…',
  });
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OfflinePreparationResult | null>(null);
  const startAttempted = useRef(false);

  const startPreparation = async () => {
    if (isRunning || !navigator.onLine) return;
    startAttempted.current = true;
    setIsRunning(true);
    setError(null);
    setResult(null);
    try {
      const preparationResult = await offlinePreparationService.prepare(setProgress);
      setResult(preparationResult);
    } catch (preparationError) {
      setError(preparationError instanceof Error
        ? preparationError.message
        : 'La préparation hors ligne a échoué.');
    } finally {
      setIsRunning(false);
    }
  };

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    return () => {
      window.removeEventListener('online', updateConnection);
      window.removeEventListener('offline', updateConnection);
    };
  }, []);

  useEffect(() => {
    if (isOnline && !startAttempted.current) void startPreparation();
  }, [isOnline]);

  const isComplete = Boolean(
    result &&
    result.failedChapters.length === 0 &&
    result.creoleBibleAvailable &&
    progress.percent === 100
  );
  const title = isComplete
    ? (isKr ? 'Aplikasyon an pare pou travay san entènèt' : 'Votre application est prête hors ligne')
    : isRunning
      ? (isKr ? 'N ap prepare Jere Kretyen' : 'Préparons Jere Kretyen')
      : (isKr ? 'Byenveni nan Jere Kretyen' : 'Bienvenue dans Jere Kretyen');

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/85 p-4 backdrop-blur-md">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="offline-welcome-title"
        className="my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0D1C30]"
      >
        <div className="relative overflow-hidden bg-[#10243c] px-6 py-7 text-white sm:px-8">
          <div aria-hidden="true" className="absolute -right-10 -top-20 h-52 w-52 rounded-full bg-amber-400/15 blur-3xl" />
          <div className="relative flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-300/20 bg-amber-300/10 text-amber-200">
              {isComplete ? <CheckCircle2 className="h-7 w-7" /> : <BookOpen className="h-7 w-7" />}
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200">
                Jere Kretyen
              </p>
              <h2 id="offline-welcome-title" className="mt-1 text-xl font-extrabold leading-tight sm:text-2xl">
                {title}
              </h2>
            </div>
          </div>
        </div>

        <div className="space-y-5 p-6 sm:p-8">
          <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
            {isKr
              ? 'Pou li chante ak vèsè yo san koneksyon, aplikasyon an ap konsève done ki disponib yo sou aparèy sa a.'
              : 'Pour lire les cantiques et les versets sans connexion, l’application enregistre les données disponibles sur cet appareil.'}
          </p>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3 text-xs">
              <span className="font-bold text-slate-800 dark:text-slate-100">{progress.message}</span>
              <span className="tabular-nums font-extrabold text-amber-700 dark:text-amber-300">{progress.percent}%</span>
            </div>
            <div
              className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
              role="progressbar"
              aria-label={isKr ? 'Preparasyon done pou mòd san entènèt' : 'Préparation des données hors ligne'}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress.percent}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-[width] duration-300"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <p aria-live="polite" className="mt-2 min-h-5 text-xs leading-5 text-slate-500 dark:text-slate-400">
              {isRunning && <LoaderCircle className="mr-1 inline h-3.5 w-3.5 animate-spin align-[-2px]" />}
              {progress.detail}
            </p>
          </div>

          {!isOnline && !isComplete && (
            <div className="flex gap-3 rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200">
              <WifiOff className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {isKr
                  ? 'Konekte sou entènèt pou telechaje tout Bib la ak chante ki nan kont ou. Ou ka antre kounye a ak done ki deja disponib yo.'
                  : 'Connectez-vous à Internet pour télécharger toute la Bible et les chants de votre compte. Vous pouvez entrer avec les données déjà disponibles.'}
              </p>
            </div>
          )}

          {error && (
            <p role="alert" className="rounded-xl border border-rose-300/60 bg-rose-50 p-3 text-xs leading-5 text-rose-800 dark:border-rose-800/60 dark:bg-rose-950/30 dark:text-rose-200">
              {error}
            </p>
          )}

          {result && !isComplete && (
            <p role="status" className="rounded-xl border border-amber-300/60 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-700/50 dark:bg-amber-950/30 dark:text-amber-200">
              {isKr
                ? `Chante konsève: ${result.songsSaved}. Chapit ki pare: ${result.chaptersSaved}/${result.chaptersTotal}.`
                : `Cantiques enregistrés : ${result.songsSaved}. Chapitres prêts : ${result.chaptersSaved}/${result.chaptersTotal}.`}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            {!isComplete && (
              <button
                type="button"
                onClick={() => onComplete(false)}
                className="min-h-11 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {isRunning
                  ? (isKr ? 'Kontinye pandan l ap prepare' : 'Continuer pendant la préparation')
                  : (isKr ? 'Antre ak sa ki deja disponib' : 'Continuer avec les données disponibles')}
              </button>
            )}
            {isComplete ? (
              <button
                type="button"
                onClick={() => onComplete(true)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
              >
                <CheckCircle2 className="h-4 w-4" />
                {isKr ? 'Antre nan aplikasyon an' : 'Entrer dans l’application'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  startAttempted.current = false;
                  void startPreparation();
                }}
                disabled={isRunning || !isOnline}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2 text-sm font-bold text-slate-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isRunning
                  ? <LoaderCircle className="h-4 w-4 animate-spin" />
                  : <Download className="h-4 w-4" />}
                {isRunning
                  ? (isKr ? 'Preparasyon…' : 'Préparation…')
                  : (isKr ? 'Eseye ankò' : 'Réessayer')}
              </button>
            )}
          </div>

          <p className="text-center text-[10px] leading-4 text-slate-400">
            {isKr
              ? 'Chante ou te enpòte sou entènèt ap parèt isit apre premye senkronizasyon an.'
              : 'Les chants importés en ligne seront disponibles ici après leur première synchronisation.'}
          </p>
        </div>
      </section>
    </div>
  );
};
