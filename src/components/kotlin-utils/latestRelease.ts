export const DOCUMENTED_VERSION = '0.3.1';

let cached: Promise<string> | undefined;

async function loadLatestVersion(): Promise<string> {
  try {
    const response = await fetch('https://api.github.com/repos/juanMaAV92/kotlin-utils/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) {
      const { tag_name } = await response.json();
      const version = typeof tag_name === 'string'
        ? /^v?((?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*))$/.exec(tag_name)?.[1]
        : undefined;
      if (version && version.localeCompare(DOCUMENTED_VERSION, 'en', { numeric: true }) >= 0) {
        return version;
      }
    }
  } catch {
    // Keep the documented version if GitHub is unavailable.
  }
  return DOCUMENTED_VERSION;
}

export function getLatestVersion(): Promise<string> {
  return (cached ??= loadLatestVersion());
}
