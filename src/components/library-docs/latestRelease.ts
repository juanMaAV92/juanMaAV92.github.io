const cached = new Map<string, Promise<string>>();

type Release = { tag_name?: unknown; draft?: boolean; prerelease?: boolean };

/** La versión más alta publicada en la línea `major` que no sea menor que la documentada. */
export function pickVersion(releases: Release[], major: number, documented: string): string {
  const compare = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true });
  return releases
    .filter(({ draft, prerelease }) => !draft && !prerelease)
    .map(({ tag_name }) => /^v?((\d+)\.\d+\.\d+)$/.exec(String(tag_name)))
    .filter((match) => match !== null && Number(match[2]) === major)
    .map((match) => match![1])
    .reduce((best, version) => (compare(version, best) > 0 ? version : best), documented);
}

async function load(repo: string, documented: string): Promise<string> {
  try {
    const response = await fetch(`https://api.github.com/repos/juanMaAV92/${repo}/releases?per_page=100`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok) return pickVersion(await response.json(), Number(documented.split('.')[0]), documented);
  } catch {
    // Keep the documented version if GitHub is unavailable.
  }
  return documented;
}

/**
 * Última versión publicada de una librería, solo dentro de la línea mayor documentada:
 * go-utils tiene releases v1 y v2 retirados que son mayores que su v0 vigente.
 */
export function getLatestVersion(repo: string, documented: string): Promise<string> {
  if (!cached.has(repo)) cached.set(repo, load(repo, documented));
  return cached.get(repo)!;
}
