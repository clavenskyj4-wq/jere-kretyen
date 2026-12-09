export interface AppUpdateInfo {
  buildId: string;
  releaseNotes: string;
}

interface PublishedAndroidRelease {
  body?: unknown;
}

export const ANDROID_APK_DOWNLOAD_URL =
  'https://github.com/clavenskyj4-wq/jere-kretyen/releases/latest/download/Jere-Kretyen.apk';

const ANDROID_RELEASES_URL =
  'https://api.github.com/repos/clavenskyj4-wq/jere-kretyen/releases/latest';

export async function checkForAppUpdate(signal: AbortSignal): Promise<AppUpdateInfo | null> {
  const currentBuildId = import.meta.env.VITE_APP_BUILD_ID;
  const currentBuildNumber = Number(import.meta.env.VITE_APP_BUILD_NUMBER);
  if (!currentBuildId || currentBuildId === 'development' || !Number.isInteger(currentBuildNumber)) {
    return null;
  }

  const response = await fetch(ANDROID_RELEASES_URL, {
    cache: 'no-store',
    headers: { Accept: 'application/vnd.github+json' },
    signal,
  });
  if (!response.ok) {
    throw new Error(`La vérification de mise à jour a échoué (${response.status}).`);
  }

  const release: PublishedAndroidRelease = await response.json();
  if (typeof release.body !== 'string') {
    throw new Error('Les informations de version Android sont absentes.');
  }

  const buildId = release.body.match(/^Build ID: ([a-f0-9]+)$/mi)?.[1];
  const buildNumberText = release.body.match(/^Build number: (\d+)$/mi)?.[1];
  const buildNumber = buildNumberText ? Number(buildNumberText) : NaN;
  if (!buildId || !Number.isSafeInteger(buildNumber)) {
    throw new Error('Les informations de version Android sont invalides.');
  }
  if (buildId === currentBuildId || buildNumber <= currentBuildNumber) {
    return null;
  }

  return {
    buildId,
    releaseNotes: release.body.split(/\r?\n---\r?\n/).slice(1).join('\n---\n').trim(),
  };
}
