export type GithubCheckError =
  | 'unconfigured'
  | 'not_found'
  | 'rate_limited'
  | 'offline'
  | 'fetch_failed';

export interface GithubUpdateCheck {
  repo: string;
  latestVersion: string | null;
  updateAvailable: boolean;
  error?: GithubCheckError;
  branch?: string;
}

const REPO_PLACEHOLDER = 'TU-USUARIO/TU-REPO';

export const DEFAULT_GITHUB_REPO: string =
  (import.meta.env.VITE_GITHUB_REPO as string | undefined)?.trim() || '2hqr88/PEC';

export function normalizeGithubRepo(raw: string): string {
  return raw
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/\/+$/, '');
}

export function isValidGithubRepo(raw: string): boolean {
  const clean = normalizeGithubRepo(raw);
  return Boolean(clean && clean.toUpperCase() !== REPO_PLACEHOLDER && /^[^/\s]+\/[^/\s]+$/.test(clean));
}

export async function resolveGithubRepo(
  dirHandle?: FileSystemDirectoryHandle | null
): Promise<string> {
  if (isValidGithubRepo(DEFAULT_GITHUB_REPO)) {
    return normalizeGithubRepo(DEFAULT_GITHUB_REPO);
  }

  if (dirHandle) {
    for (const batName of ['Update_PEC.bat', 'Actualizar_PEC.bat']) {
      try {
        const batFh = await dirHandle.getFileHandle(batName);
        const batText = await (await batFh.getFile()).text();
        const match = batText.match(/set\s+"?GITHUB_REPO=([^"\r\n]+)"?/i);
        if (match?.[1] && isValidGithubRepo(match[1])) {
          const detected = normalizeGithubRepo(match[1]);
          try {
            localStorage.setItem('pecGithubRepo', detected);
          } catch {
            // ignore storage errors
          }
          return detected;
        }
      } catch {
        // updater script not present in connected folder
      }
    }
  }

  try {
    const saved = localStorage.getItem('pecGithubRepo') || '';
    if (isValidGithubRepo(saved)) return normalizeGithubRepo(saved);
  } catch {
    // ignore storage errors
  }

  if (typeof location !== 'undefined') {
    const hostMatch = location.hostname.match(/^([^.]+)\.github\.io$/i);
    if (hostMatch) {
      const seg = location.pathname.split('/').filter(Boolean)[0];
      if (seg) return `${hostMatch[1]}/${seg}`;
    }
  }

  return '';
}

export function validatePecHtmlBytes(bytes: ArrayBuffer | Uint8Array): boolean {
  try {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (u8.byteLength < 100) return false;
    const decoder = new TextDecoder();
    const head = decoder.decode(u8.slice(0, 2048));
    if (!/<!doctype html/i.test(head)) return false;
    if (/Project Expense Control|PEC/i.test(head)) return true;
    // Fallback for builds with large embedded assets (e.g. high-res base64 favicon) inside <head>
    const sample = decoder.decode(u8.slice(0, Math.min(u8.byteLength, 200_000)));
    return /Project Expense Control|\bPEC\b/i.test(sample);
  } catch {
    return false;
  }
}

function extractSemver(value?: string | null): string | null {
  if (!value) return null;
  const match = value.match(/v?(\d+\.\d+\.\d+)/i);
  return match ? match[1] : null;
}

export function compareVersions(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

export async function checkGithubUpdate(
  rawRepo: string,
  installedVersion: string
): Promise<GithubUpdateCheck> {
  const repo = normalizeGithubRepo(rawRepo);
  if (!isValidGithubRepo(repo)) {
    return { repo, latestVersion: null, updateAvailable: false, error: 'unconfigured' };
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { repo, latestVersion: null, updateAvailable: false, error: 'offline' };
  }

  let repoExists = false;
  let repoStatus = 0;
  let defaultBranch = 'main';
  let sawNetworkResponse = false;

  // 0. Check repository metadata (exists / public / default branch)
  try {
    const metaRes = await fetch(`https://api.github.com/repos/${repo}`, { cache: 'no-store' });
    sawNetworkResponse = true;
    repoStatus = metaRes.status;
    if (metaRes.ok) {
      repoExists = true;
      const meta = (await metaRes.json()) as { default_branch?: string };
      if (meta.default_branch) defaultBranch = meta.default_branch;
    } else if (metaRes.status === 404) {
      return { repo, latestVersion: null, updateAvailable: false, error: 'not_found' };
    } else if (metaRes.status === 403 || metaRes.status === 429) {
      // Rate-limited on API; still attempt raw.githubusercontent.com below
    }
  } catch {
    // network or CORS issue — still try raw endpoints below
  }

  let best: string | null = null;
  const consider = (v: string | null) => {
    if (!v) return;
    if (!best || compareVersions(v, best) > 0) best = v;
  };

  // 1. Check latest GitHub Release
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, {
      cache: 'no-store',
    });
    sawNetworkResponse = true;
    if (res.ok) {
      repoExists = true;
      const json = (await res.json()) as { tag_name?: string; name?: string };
      consider(extractSemver(json.tag_name));
      consider(extractSemver(json.name));
    }
  } catch {
    // try tags / raw files next
  }

  // 2. Check git tags (covers repos that push tags without a Release)
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/tags?per_page=10`, {
      cache: 'no-store',
    });
    sawNetworkResponse = true;
    if (res.ok) {
      repoExists = true;
      const tags = (await res.json()) as Array<{ name?: string }>;
      for (const t of tags || []) consider(extractSemver(t.name));
    }
  } catch {
    // try raw files next
  }

  // 3. Check raw version files on detected default branch (plus main/master fallback)
  const bust = `?t=${Date.now()}`;
  const branches = Array.from(new Set([defaultBranch, 'main', 'master']));
  for (const br of branches) {
    try {
      const pkgRes = await fetch(`https://raw.githubusercontent.com/${repo}/${br}/package.json${bust}`, {
        cache: 'no-store',
      });
      sawNetworkResponse = true;
      if (pkgRes.ok) {
        repoExists = true;
        defaultBranch = br;
        const pkg = (await pkgRes.json()) as { version?: string };
        consider(extractSemver(pkg.version));
      }
    } catch {
      // ignore and try next
    }

    try {
      const tsRes = await fetch(`https://raw.githubusercontent.com/${repo}/${br}/src/types/pec.ts${bust}`, {
        cache: 'no-store',
      });
      sawNetworkResponse = true;
      if (tsRes.ok) {
        repoExists = true;
        defaultBranch = br;
        const text = await tsRes.text();
        const match = text.match(/PEC_VERSION\s*=\s*['"]([^'"]+)['"]/);
        consider(extractSemver(match?.[1]));
      }
    } catch {
      // ignore and try next
    }

    if (best) break;
  }

  // 4. Fallback: inspect standalone PEC_3c6f3fd7.html on default branch
  if (!best) {
    try {
      const htmlRes = await fetch(
        `https://raw.githubusercontent.com/${repo}/${defaultBranch}/public/assets/aistudio/PEC_3c6f3fd7.html${bust}`,
        { cache: 'no-store' }
      );
      sawNetworkResponse = true;
      if (htmlRes.ok) {
        repoExists = true;
        const text = await htmlRes.text();
        const match = text.match(/const\s+VERSION\s*=\s*['"]([^'"]+)['"]/);
        consider(extractSemver(match?.[1]));
      }
    } catch {
      // handled below
    }
  }

  // Repo is reachable and valid, but no higher version/release has been published yet -> treat as latest
  if (!best && repoExists) {
    return {
      repo,
      latestVersion: installedVersion,
      updateAvailable: false,
      branch: defaultBranch,
    };
  }

  if (!best) {
    if (!sawNetworkResponse) {
      return { repo, latestVersion: null, updateAvailable: false, error: 'offline' };
    }
    if (repoStatus === 403 || repoStatus === 429) {
      return { repo, latestVersion: null, updateAvailable: false, error: 'rate_limited' };
    }
    if (repoStatus === 404) {
      return { repo, latestVersion: null, updateAvailable: false, error: 'not_found' };
    }
    return { repo, latestVersion: null, updateAvailable: false, error: 'fetch_failed' };
  }

  return {
    repo,
    latestVersion: best,
    updateAvailable: compareVersions(best, installedVersion) > 0,
    branch: defaultBranch,
  };
}

export async function downloadLatestPecHtml(rawRepo: string, branch = 'main'): Promise<Blob | null> {
  const repo = normalizeGithubRepo(rawRepo);
  if (!isValidGithubRepo(repo)) return null;

  const bust = `?t=${Date.now()}`;
  const branches = Array.from(new Set([branch, 'main', 'master']));
  const urls = [
    ...branches.map(
      (br) => `https://raw.githubusercontent.com/${repo}/${br}/public/assets/aistudio/PEC_3c6f3fd7.html${bust}`
    ),
    `https://github.com/${repo}/releases/latest/download/PEC.html`,
  ];

  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) continue;
      const bytes = await res.arrayBuffer();
      if (validatePecHtmlBytes(bytes)) {
        return new Blob([bytes], { type: 'text/html;charset=utf-8' });
      }
    } catch {
      // try next url
    }
  }

  return null;
}
