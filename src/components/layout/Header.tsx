import React from 'react';
import { BookOpen, Moon, Sun, Download, Wifi, WifiOff, PlusSquare, Share2, X, RefreshCw } from 'lucide-react';
import { Language } from '../../types';
import { TRANSLATIONS } from '../../i18n/translations';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useBrandIcon } from '../../hooks/useBrandIcon';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  theme: 'dark' | 'light';
  onThemeToggle: () => void;
  onNavigateHome?: () => void;
  onOpenOfflineManager?: () => void;
  isNativeApp?: boolean;
  appUpdateAvailable?: boolean;
  onOpenAppUpdate?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  onLanguageChange,
  theme,
  onThemeToggle,
  onNavigateHome,
  onOpenOfflineManager,
  isNativeApp = false,
  appUpdateAvailable = false,
  onOpenAppUpdate,
}) => {
  const t = TRANSLATIONS[language];
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const brandIcon = useBrandIcon();
  const [showInstallGuide, setShowInstallGuide] = React.useState(false);
  const canOfferInstall = !isNativeApp && !isInstalled && (isInstallable || isIOS || isAndroid);

  const handleInstall = async () => {
    if (!isInstallable) {
      setShowInstallGuide(true);
      return;
    }

    try {
      await install();
    } catch (error) {
      console.warn('Impossible de lancer l’installation de l’application.', error);
      setShowInstallGuide(true);
    }
  };

  return (
    <header className="app-header sticky top-0 z-40 text-white shadow-md border-b border-amber-500/20">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2">
        {/* Brand / Logo */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex min-w-0 items-center gap-2 rounded-lg text-left"
          aria-label={language === 'kr' ? 'Ale nan Akèy' : 'Aller à l’accueil'}
        >
          <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-amber-400 via-[#C9A227] to-amber-700 p-0.5 shadow-sm flex items-center justify-center overflow-hidden">
            <div className="app-header w-full h-full rounded-[10px] flex items-center justify-center">
              {brandIcon ? (
                <img src={brandIcon} alt="Logo Jere Kretyen" className="w-full h-full object-cover rounded-[10px]" />
              ) : (
                <span className="font-cinzel text-amber-400 font-bold text-lg leading-none">JK</span>
              )}
            </div>
          </div>
          <div className="min-w-0 flex flex-col">
            <h1 className="truncate font-cinzel font-bold text-base sm:text-lg tracking-wide text-white leading-tight">
              Jere Kretyen
            </h1>
            <p className="hidden sm:block truncate text-[10px] text-amber-300/80 font-medium tracking-wider uppercase">
              {t.slogan}
            </p>
          </div>
        </button>

        {/* Actions & Toggles */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {appUpdateAvailable && (
            <button
              type="button"
              onClick={onOpenAppUpdate}
              className="flex h-9 items-center justify-center gap-1 rounded-lg bg-emerald-500 px-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-emerald-400 motion-safe:animate-pulse"
              aria-label={t.about.newVersion}
              title={t.about.newVersion}
            >
              <RefreshCw className="h-4 w-4" />
              <span className="hidden sm:inline">{t.about.newVersion}</span>
            </button>
          )}

          {canOfferInstall && (
            <button
              type="button"
              onClick={() => void handleInstall()}
              className="flex h-9 items-center justify-center gap-1 rounded-lg bg-amber-500 px-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 active:scale-95 motion-safe:animate-pulse"
              aria-label={t.install.button}
              title={t.install.button}
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">{t.install.button}</span>
            </button>
          )}

          {/* Online / Offline status badge */}
          <div
            className={`hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
              isOnline
                ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                : 'bg-amber-950/80 text-amber-300 border border-amber-500/40 animate-pulse'
            }`}
            title={isOnline ? t.common.online : t.common.offline}
          >
            {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span className="hidden xs:inline">{isOnline ? 'Online' : 'Offline'}</span>
          </div>

          {/* Language Switcher Pill (FR / KR) */}
          <div className="flex items-center bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/80 text-[11px] sm:text-xs font-semibold">
            <button
              onClick={() => onLanguageChange('fr')}
              className={`px-1.5 sm:px-2 py-1 rounded-md transition-all ${
                language === 'fr'
                  ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Passer en Français"
            >
              FR
            </button>
            <button
              onClick={() => onLanguageChange('kr')}
              className={`px-1.5 sm:px-2 py-1 rounded-md transition-all ${
                language === 'kr'
                  ? 'bg-amber-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-300 hover:text-white'
              }`}
              title="Pase an Kreyòl"
            >
              KR
            </button>
          </div>

          {/* Dark / Light Mode Toggle */}
          <button
            onClick={onThemeToggle}
            className="h-9 w-9 shrink-0 rounded-lg bg-slate-800/60 hover:bg-slate-700 text-amber-400 border border-slate-700 transition active:scale-95 flex items-center justify-center"
            aria-label="Basculer le thème"
            title={theme === 'dark' ? t.settings.lightMode : t.settings.darkMode}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-amber-200" />
            )}
          </button>
        </div>
      </div>
      {showInstallGuide && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
            className="w-full max-w-sm space-y-4 rounded-2xl border border-amber-500/30 bg-[#12263F] p-5 text-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="install-guide-title" className="font-cinzel text-lg font-bold text-amber-300">
                  {isIOS ? t.install.iosTitle : isAndroid ? t.install.androidTitle : t.install.browserTitle}
                </h2>
                <p className="mt-1 text-xs text-slate-300">{t.install.guideIntro}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallGuide(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
                aria-label={t.common.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ol className="space-y-3 text-sm text-slate-200">
              {(isIOS ? t.install.iosSteps : isAndroid ? t.install.androidSteps : t.install.browserSteps).map((step, index) => (
                <li key={step} className="flex items-start gap-3 rounded-xl border border-slate-700/60 bg-slate-800/60 p-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-300">
                    {isIOS && index === 0 ? <Share2 className="h-4 w-4" /> : <PlusSquare className="h-4 w-4" />}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => setShowInstallGuide(false)}
              className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
            >
              {t.common.close}
            </button>
          </section>
        </div>
      )}
    </header>
  );
};
