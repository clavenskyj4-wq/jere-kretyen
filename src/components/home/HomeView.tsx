import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Copy,
  GraduationCap,
  Headphones,
  Megaphone,
  Mic,
  Music2,
  Sparkles,
} from 'lucide-react';
import { getTodayVerse } from '../../data/dailyVerses';
import { SAMPLE_SONGS } from '../../data/sampleSongs';
import { READING_PLANS } from '../../data/readingPlans';
import { storageService } from '../../services/storageService';
import { bibleService } from '../../services/bibleService';
import { Bookmark, Language } from '../../types';
import { VerseCardModal } from '../bible/VerseCardModal';
import { PWAInstallButton } from '../layout/PWAInstallButton';
import { adminBackendService } from '../../services/adminBackendService';

interface HomeViewProps {
  language: Language;
  onNavigateToBible: (bookId?: string, chapter?: number, verse?: number) => void;
  onNavigateToSongs: (songId?: string) => void;
  onNavigateToRecordings: () => void;
  onNavigateToQuiz?: () => void;
  onNavigateToHomiletics?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  language,
  onNavigateToBible,
  onNavigateToSongs,
  onNavigateToRecordings,
  onNavigateToQuiz,
  onNavigateToHomiletics,
}) => {
  const isKr = language === 'kr';
  const todayVerse = getTodayVerse();
  const lastBookmark: Bookmark = storageService.getLastBookmark();
  const book = bibleService.getLivreById(lastBookmark.bookId);
  const bookName = book ? (isKr ? book.nameKr : book.nameFr) : lastBookmark.bookId;
  const planProgress = storageService.getPlanProgress('year');
  const planPercent = Math.min(100, Math.round((planProgress.length / 365) * 100));
  const displayedRef = isKr ? todayVerse.referenceKr : todayVerse.referenceFr;
  const displayedTheme = isKr ? todayVerse.themeKr : todayVerse.themeFr;

  const [copied, setCopied] = useState(false);
  const [showCardModal, setShowCardModal] = useState(false);
  const [sharedAnnouncements, setSharedAnnouncements] = useState<string[] | null>(null);

  const localAnnouncements: string[] = (() => {
    try {
      const stored = localStorage.getItem('jere_kretyen_church_announcements');
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        return Array.isArray(parsed)
          ? parsed.filter((announcement): announcement is string => typeof announcement === 'string')
          : [];
      }
      return [
        'Culte d\'adoration et de louange tous les dimanches matin à 9h00.',
        'Jèn ak Lapriyè chak premye vandredi nan mwa a.',
      ];
    } catch {
      return [];
    }
  })();
  const announcements = sharedAnnouncements ?? localAnnouncements;
  const cleanAnnouncements = announcements.filter(announcement => announcement.trim().length > 0);

  useEffect(() => {
    let active = true;
    void adminBackendService.getPublicAnnouncements().then(remoteAnnouncements => {
      if (active && remoteAnnouncements) setSharedAnnouncements(remoteAnnouncements);
    }).catch(error => {
      console.error('Impossible de charger les annonces partagées.', error);
    });
    return () => { active = false; };
  }, []);

  const handleCopyDailyVerse = async () => {
    try {
      await navigator.clipboard.writeText(
        `« ${todayVerse.textFr} »\n« ${todayVerse.textKr} »\n(${displayedRef} — Jere Kretyen)`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Impossible de copier le verset du jour.', error);
    }
  };

  const quickActions = [
    {
      title: isKr ? 'Li Labib' : 'Lire la Bible',
      description: isKr ? 'Kontinye lekti ak etidye Pawòl la.' : 'Reprenez votre lecture et explorez les Écritures.',
      icon: BookOpen,
      onClick: () => onNavigateToBible(lastBookmark.bookId, lastBookmark.chapter, lastBookmark.verse),
      style: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900/70 dark:bg-blue-950/30 dark:text-blue-300',
    },
    {
      title: isKr ? 'Chante yo' : 'Les cantiques',
      description: isKr ? 'Jwenn pawòl ak melodi pou louwe.' : 'Retrouvez les paroles et les chants de louange.',
      icon: Music2,
      onClick: () => onNavigateToSongs(),
      style: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-300',
    },
    {
      title: isKr ? 'Anrejistreman' : 'Enregistrements',
      description: isKr ? 'Chante, koute mizik ak anrejistre.' : 'Chantez, écoutez les instrumentales et enregistrez.',
      icon: Mic,
      onClick: onNavigateToRecordings,
      style: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/70 dark:bg-rose-950/30 dark:text-rose-300',
    },
    {
      title: isKr ? 'Prepare predikasyon' : 'Préparer un message',
      description: isKr ? 'Etidye pasaj la epi prepare mesaj ou.' : 'Étudiez un passage et construisez votre prédication.',
      icon: GraduationCap,
      onClick: () => onNavigateToHomiletics?.(),
      style: 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900/70 dark:bg-violet-950/30 dark:text-violet-300',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-7 px-4 pb-28 pt-5 sm:px-6 sm:pt-8">
      <PWAInstallButton language={language} />

      <section className="relative isolate overflow-hidden rounded-[2rem] border border-slate-700/80 bg-[#10243c] shadow-2xl shadow-slate-950/10 dark:bg-[#0d1d31]">
        <div aria-hidden="true" className="absolute -right-20 -top-24 -z-10 h-80 w-80 rounded-full bg-amber-500/10 blur-3xl" />
        <div aria-hidden="true" className="absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl" />
        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-10">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200">
              <Sparkles className="h-3.5 w-3.5" />
              {isKr ? 'Byenveni nan Jere Kretyen' : 'Bienvenue dans Jere Kretyen'}
            </div>
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-300">
                {isKr ? 'Yon espas pou grandi nan lafwa' : 'Votre espace pour grandir dans la foi'}
              </p>
              <h2 className="max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                {isKr ? 'Viv Pawòl la. Chak jou.' : 'Vivez la Parole. Chaque jour.'}
              </h2>
              <p className="max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                {isKr
                  ? 'Li, etidye, chante epi pataje Pawòl Bondye a nan yon sèl espas.'
                  : 'Lisez, étudiez, chantez et partagez la Parole de Dieu depuis un seul espace.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigateToBible(lastBookmark.bookId, lastBookmark.chapter, lastBookmark.verse)}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
              >
                <BookOpen className="h-4 w-4" />
                {isKr ? 'Kontinye li' : 'Reprendre ma lecture'}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigateToSongs()}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Music2 className="h-4 w-4" />
                {isKr ? 'Dekouvri chante yo' : 'Découvrir les cantiques'}
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-200">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-300/10">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200/75">
                    {isKr ? 'Pou jounen an' : 'Pour aujourd’hui'}
                  </p>
                  <p className="text-sm font-bold text-white">{isKr ? 'Pawòl pou medite' : 'Verset du jour'}</p>
                </div>
              </div>
              <span className="max-w-[45%] truncate rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-medium text-slate-300">
                {displayedTheme}
              </span>
            </div>

            <blockquote className="space-y-3">
              <p className="font-serif text-base leading-7 text-white sm:text-lg">« {todayVerse.textFr} »</p>
              <p className="border-l-2 border-amber-300/50 pl-3 font-serif text-sm italic leading-6 text-amber-100/85">
                « {todayVerse.textKr} »
              </p>
            </blockquote>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={() => onNavigateToBible(todayVerse.bookId, todayVerse.chapter, todayVerse.verse)}
                className="inline-flex items-center gap-1 text-sm font-bold text-amber-200 transition hover:text-amber-100"
              >
                {displayedRef}
                <ChevronRight className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCardModal(true)}
                  className="rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  {isKr ? 'Pataje kat la' : 'Partager la carte'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyDailyVerse}
                  aria-label={isKr ? 'Kopye vèsè a' : 'Copier le verset'}
                  className="rounded-lg border border-white/10 p-2 text-slate-200 transition hover:bg-white/10"
                >
                  {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {cleanAnnouncements.length > 0 && (
        <section
          aria-label={isKr ? 'Anons legliz' : 'Annonces de l’église'}
          className="flex items-start gap-3 rounded-2xl border border-amber-500/20 bg-amber-50 px-4 py-3 dark:bg-amber-950/20"
        >
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
            <Megaphone className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-300">
              {isKr ? 'Nouvèl Legliz' : 'Actualités de l’église'}
            </p>
            <ul className="space-y-1">
              {cleanAnnouncements.slice(0, 3).map((announcement, index) => (
                <li key={`${announcement}-${index}`} className="text-sm leading-5 text-slate-700 dark:text-slate-200">
                  {announcement}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section aria-labelledby="home-quick-actions" className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              {isKr ? 'Tout sa w bezwen' : 'Tout ce dont vous avez besoin'}
            </p>
            <h2 id="home-quick-actions" className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {isKr ? 'Aksè rapid' : 'Accès rapide'}
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map(({ title, description, icon: Icon, onClick, style }) => (
            <button
              key={title}
              type="button"
              onClick={onClick}
              className={`group flex min-h-36 flex-col items-start rounded-2xl border p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${style}`}
            >
              <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 shadow-sm dark:bg-slate-950/30">
                <Icon className="h-5 w-5" />
              </span>
              <span className="flex w-full items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{title}</span>
                <ArrowRight className="h-4 w-4 shrink-0 opacity-60 transition group-hover:translate-x-1 group-hover:opacity-100" />
              </span>
              <span className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{description}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <button
          type="button"
          onClick={() => onNavigateToBible(lastBookmark.bookId, lastBookmark.chapter, lastBookmark.verse)}
          className="group rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-amber-500/40 hover:shadow-md dark:border-slate-800 dark:bg-[#0D1C30] sm:p-6"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-700 dark:text-blue-300">
                <BookOpen className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {isKr ? 'Dènye lekti ou' : 'Votre dernière lecture'}
                </span>
                <span className="mt-1 block text-lg font-bold text-slate-900 dark:text-white">
                  {bookName} {lastBookmark.chapter}:{lastBookmark.verse || 1}
                </span>
              </span>
            </span>
            <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-amber-500" />
          </span>
          <p className="mt-4 text-sm leading-6 text-slate-500 dark:text-slate-400">
            {isKr ? 'Retounen kote ou te kanpe nan Pawòl la.' : 'Reprenez simplement là où vous vous étiez arrêté.'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateToBible('GEN', 1)}
          className="group rounded-3xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-amber-500/40 hover:shadow-md dark:border-slate-800 dark:bg-[#0D1C30] sm:p-6"
        >
          <span className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
                <CalendarDays className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {isKr ? 'Plan lekti anyèl' : 'Plan de lecture annuel'}
                </span>
                <span className="mt-1 block text-lg font-bold text-slate-900 dark:text-white">
                  {READING_PLANS[0].titleFr}
                </span>
              </span>
            </span>
            <ArrowRight className="h-5 w-5 text-slate-400 transition group-hover:translate-x-1 group-hover:text-amber-500" />
          </span>
          <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>{planProgress.length} / 365 {isKr ? 'jou konplete' : 'jours complétés'}</span>
            <span className="font-bold text-amber-700 dark:text-amber-300">{planPercent}%</span>
          </div>
          <div
            className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-label={isKr ? 'Pwogrè plan lekti' : 'Progression du plan de lecture'}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={planPercent}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all"
              style={{ width: `${planPercent}%` }}
            />
          </div>
        </button>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-amber-700 dark:text-amber-400">
              {isKr ? 'Pou chante ansanm' : 'Pour chanter ensemble'}
            </p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {isKr ? 'Kantik popilè' : 'Cantiques à découvrir'}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateToSongs()}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-2 text-xs font-bold text-amber-700 transition hover:bg-amber-500/10 dark:text-amber-300"
          >
            {isKr ? 'Tout wè' : 'Tout voir'}
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid gap-2 sm:grid-cols-2">
          {SAMPLE_SONGS.slice(0, 4).map(song => (
            <button
              key={song.id}
              type="button"
              onClick={() => onNavigateToSongs(song.id)}
              className="group flex min-w-0 w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:border-amber-500/40 hover:shadow-md dark:border-slate-800 dark:bg-[#0D1C30]"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-xs font-extrabold text-amber-700 dark:text-amber-300">
                {song.number}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-slate-900 transition group-hover:text-amber-700 dark:text-white dark:group-hover:text-amber-300">
                  {song.title}
                </span>
                <span className="mt-0.5 block truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {song.section}
                </span>
              </span>
              <Music2 className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-amber-500" />
            </button>
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onNavigateToQuiz}
          className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-amber-500/40 hover:shadow-md dark:border-slate-800 dark:bg-[#0D1C30]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-slate-900 dark:text-white">
              {isKr ? 'Kesyon sou Labib' : 'Questions bibliques'}
            </span>
            <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
              {isKr ? 'Teste konesans ou epi aprann.' : 'Testez vos connaissances et apprenez.'}
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-amber-500" />
        </button>
        <button
          type="button"
          onClick={onNavigateToRecordings}
          className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-amber-500/40 hover:shadow-md dark:border-slate-800 dark:bg-[#0D1C30]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-300">
            <Headphones className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold text-slate-900 dark:text-white">
              {isKr ? 'Koute oswa anrejistre' : 'Écouter ou enregistrer'}
            </span>
            <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
              {isKr ? 'Jwenn mizik ak akonpayman.' : 'Retrouvez musiques et accompagnements.'}
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-amber-500" />
        </button>
      </section>

      {showCardModal && (
        <VerseCardModal
          isOpen={showCardModal}
          onClose={() => setShowCardModal(false)}
          reference={displayedRef}
          verseText={todayVerse.textFr}
          verseTextKr={todayVerse.textKr}
          language={language}
        />
      )}
    </div>
  );
};
