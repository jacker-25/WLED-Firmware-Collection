// WLED 固件清单加载器 —— 双源测速 + 自动切换
// 用法：
//   import { loadRelease, versionsForModel, buildManifest } from './wled-release-loader.js';
const OWNER  = 'jacker-25';
const REPO   = 'WLED-Firmware-Collection';
const BRANCH = 'main';

const GH_RAW    = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}`;
const GITEE_RAW = `https://gitee.com/${OWNER}/${REPO}/raw/${BRANCH}`;

const SOURCES = {
  github: { name: 'GitHub',  base: GH_RAW,    manifest: `${GH_RAW}/release.json` },
  gitee:  { name: 'Gitee',   base: GITEE_RAW, manifest: `${GITEE_RAW}/release.json` },
};

const PREF_KEY   = 'wled_src_pref_v1';
const CACHE_KEY  = 'wled_release_cache_v1';
const CACHE_TTL  = 30 * 60 * 1000;   // 清单缓存 30 分钟
const PREF_TTL   = 10 * 60 * 1000;   // 测速结果 10 分钟
const RACE_TIMEOUT = 3000;

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

/** 对两个源发 HEAD 竞速，取先响应的 */
export async function pickFastestSource() {
  try {
    const c = JSON.parse(localStorage.getItem(PREF_KEY) || 'null');
    if (c && Date.now() - c.t < PREF_TTL && SOURCES[c.k]) return c.k;
  } catch (_) {}

  const race = Object.entries(SOURCES).map(([k, s]) => {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), RACE_TIMEOUT);
    const t0 = performance.now();
    return fetch(s.manifest, { method: 'HEAD', cache: 'no-store', signal: ac.signal })
      .then(r => { clearTimeout(timer); if (!r.ok) throw new Error(r.status); return performance.now() - t0; })
      .then(t => ({ k, t }))
      .catch(() => null);
  });

  const results = (await Promise.all(race)).filter(Boolean).sort((a, b) => a.t - b.t);
  const best = results[0] ? results[0].k : 'github';
  try { localStorage.setItem(PREF_KEY, JSON.stringify({ k: best, t: Date.now() })); } catch (_) {}
  return best;
}

/** 拉取 release.json，主源失败自动切备用源，两源都挂则用旧缓存 */
export async function loadRelease(opts = {}) {
  const force = opts.force === true;
  if (!force) {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && c.data && Date.now() - c.t < CACHE_TTL) return { ...c.data, stale: false };
    } catch (_) {}
  }

  const first = await pickFastestSource();
  const order = [first, first === 'github' ? 'gitee' : 'github'];
  let lastErr = null;

  for (const k of order) {
    try {
      const res = await fetch(SOURCES[k].manifest, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      data.source = k;
      data.sourceName = SOURCES[k].name;
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), data })); } catch (_) {}
      return { ...data, stale: false };
    } catch (e) { lastErr = e; }
  }

  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (c && c.data) return { ...c.data, stale: true };
  } catch (_) {}
  throw new Error('固件清单拉取失败：' + (lastErr && lastErr.message || 'network'));
}

/** 某型号可用版本；includeBeta 控制是否含测试版 */
export function versionsForModel(release, modelId, opts = {}) {
  const includeBeta = opts.includeBeta === true;
  const models = release.models || [];
  const m = models.find(x => x.id === modelId);
  if (!m) return [];

  const buckets = [];
  if (m.bins && m.bins.stable) buckets.push(...m.bins.stable);
  if (includeBeta && m.bins && m.bins.beta) buckets.push(...m.bins.beta);

  const out = [];
  for (const b of buckets) {
    const list = (release.bins && release.bins[b]) || [];
    for (const v of list) out.push({ ...v, bin: b, channel: v.channel || 'stable' });
  }
  // 稳定版在前，按版本号倒序
  out.sort((a, b) => {
    if (a.channel !== b.channel) return a.channel === 'stable' ? -1 : 1;
    return (b.version || '').localeCompare(a.version || '', undefined, { numeric: true });
  });
  return out;
}

/** 生成 esp-web-tools 需要的 manifest；按当前测速赢的源选 URL */
export function buildManifest(release, model, version) {
  const src = release.source === 'gitee' ? 'url_gitee' : 'url_github';
  const offset = version.factory ? 0x0 : 0x10000;   // factory 整包烧 0x0，app 镜像烧 0x10000
  return {
    name: 'WLED',
    version: version.version,
    new_install_prompt_erase: true,
    builds: [{
      chipFamily: model.chip,
      parts: [{ path: version[src] || version.url_github, offset }],
    }],
  };
}

/** 下载固件（如果想自己走 fetch 而不是交给 esp-web-tools） */
export async function downloadFirmware(release, version, onProgress) {
  const url = release.source === 'gitee' ? version.url_gitee : version.url_github;
  const res = await fetch(url);
  if (!res.ok) throw new Error('下载失败 HTTP ' + res.status);
  const total = +(res.headers.get('content-length') || 0);
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    if (onProgress && total) onProgress(Math.round(got / total * 100));
  }
  const buf = new Uint8Array(got);
  let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; }
  return buf;
}
