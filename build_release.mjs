// 构建脚本：扫描 firmwares/ 下的 bin，生成 release.json / release_latest.json / meta.json / REPORT.md
// 用法：node build_release.mjs
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const OWNER  = 'jacker-25';
const REPO   = 'WLED-Firmware-Collection';
const BRANCH = 'main';

const GH_RAW    = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}`;
const GITEE_RAW = `https://gitee.com/${OWNER}/${REPO}/raw/${BRANCH}`;

// 型号表（与 models.js / 前端保持一致）
// WLED 型号表 —— 与前端 src/models.ts 保持一致
// 新增/修改型号后，跑一次  node build_release.mjs  重建 JSON
const MODELS = [
  { id: "DOM-WLE-ACLE", name: "DOM-WLE-ACLE", chip: "ESP32", bin: "wled_WLE_ACLE", flashMb: 4, note: "4MB · ACLE", series: "普通" },
  { id: "DOM-WLE-306DM", name: "DOM-WLE-306DM", chip: "ESP32", bin: "wled_WLE_306DM", flashMb: 4, note: "4MB · 306DM", series: "普通" },
  { id: "DOM-WLE-715P", name: "DOM-WLE-715P", chip: "ESP32", bin: "wled_815DM", flashMb: 4, note: "4MB · WLED 715P", series: "普通" },
  { id: "DOM-WLE-706P", name: "DOM-WLE-706P", chip: "ESP32", bin: "wled_806DM", flashMb: 4, note: "4MB · WLED 706P", series: "普通" },
  { id: "DOM-WLE-A", name: "DOM-WLE-A", chip: "ESP32", bin: "wled_WLE_A", flashMb: 4, note: "4MB · WLED A", series: "普通" },
  { id: "DOM-WLE-ADM", name: "DOM-WLE-ADM", chip: "ESP32", bin: "wled_WLE_ADM", flashMb: 4, note: "4MB · WLED ADM", series: "普通" },
  { id: "DOM-WLE-12P", name: "DOM-WLE-12P", chip: "ESP32", bin: "wled_WLE_ADM", flashMb: 4, note: "4MB · WLED 12P", series: "普通" },
  { id: "DOM-WLE-18P", name: "DOM-WLE-18P", chip: "ESP32", bin: "wled_WLE_18P", flashMb: 4, note: "4MB · WLED 18P", series: "普通" },
  { id: "DOM-ETH-804DM", name: "DOM-ETH-804DM", chip: "ESP32", bin: "wled_804DM", flashMb: 4, note: "4MB · ETH 804DM 网口版", series: "ETH" },
  { id: "DOM-ETH-806DM", name: "DOM-ETH-806DM", chip: "ESP32", bin: "wled_806DM", flashMb: 4, note: "4MB · ETH 806DM 网口版", series: "ETH" },
  { id: "DOM-ETH-815DM", name: "DOM-ETH-815DM", chip: "ESP32", bin: "wled_815DM", flashMb: 4, note: "4MB · ETH 815DM 网口版", series: "ETH" },
  { id: "DOM-ETH-816DM", name: "DOM-ETH-816DM", chip: "ESP32", bin: "wled_816DM", flashMb: 4, note: "4MB · ETH 816DM 网口版", series: "ETH" },
  { id: "DOM-Z-101", name: "DOM-Z_101", chip: "ESP32", bin: "wled_Z_101_102", flashMb: 4, note: "4MB · Z_101", series: "ETH" },
  { id: "DOM-Z-102", name: "DOM-Z_102", chip: "ESP32", bin: "wled_Z_101_102", flashMb: 4, note: "4MB · Z_102", series: "ETH" }
];

const FW_DIR = join(__dirname, 'firmwares');

function sha256(buf) { return createHash('sha256').update(buf).digest('hex'); }

function parseName(file) {
  // <binName>_<version>.bin  或  <binName>_<version>.factory.bin
  // 版本号允许 V/v 前缀（如 V16.0.1），捕获时去掉
  const m = file.match(/^(.+?)_[Vv]?([0-9][0-9A-Za-z.\-]*?)(\.factory)?\.bin$/);
  if (!m) return null;
  return { bin: m[1], version: m[2], factory: !!m[3] };
}

function readDesc(dir, file) {
  const t = file.replace(/\.bin$/, '.txt');
  const p = join(dir, t);
  if (existsSync(p)) return readFileSync(p, 'utf8').trim();
  return '';
}

// 1) 扫描固件
const bins = {};
const problems = [];

for (const d of readdirSync(FW_DIR)) {
  const dir = join(FW_DIR, d);
  if (!statSync(dir).isDirectory()) continue;
  for (const ch of ['stable', 'beta']) {
    const cdir = join(dir, ch);
    if (!existsSync(cdir)) continue;
    for (const f of readdirSync(cdir)) {
      if (!f.endsWith('.bin')) continue;
      const p = parseName(f);
      if (!p) { problems.push(`文件名不符合规则，已跳过：firmwares/${d}/${ch}/${f}`); continue; }
      if (p.bin !== d) { problems.push(`文件名前缀与目录名不一致：${f}（目录 ${d}）`); continue; }
      const buf = readFileSync(join(cdir, f));
      const rel = `firmwares/${d}/${ch}/${f}`;
      const item = {
        version: p.version,
        channel: ch,
        factory: p.factory,
        size: buf.length,
        checksum: sha256(buf),
        description: readDesc(cdir, f) || `WLED ${d} ${p.version} ${ch} 版`,
        url_github: `${GH_RAW}/${rel}`,
        url_gitee:  `${GITEE_RAW}/${rel}`,
      };
      (bins[d] = bins[d] || []).push(item);
    }
  }
}

// 版本倒序
for (const k of Object.keys(bins)) {
  bins[k].sort((a, b) => {
    if (a.channel !== b.channel) return a.channel === 'stable' ? -1 : 1;
    return b.version.localeCompare(a.version, undefined, { numeric: true });
  });
}

// 2) 型号 -> bin 映射
const usedBins = new Set();
const modelIndex = MODELS.map(m => {
  const list = bins[m.bin] || [];
  if (!list.length) problems.push(`型号 ${m.id} 指向的 bin 包「${m.bin}」在 firmwares/ 下没有固件`);
  usedBins.add(m.bin);
  return {
    id: m.id, name: m.name, chip: m.chip, bin: m.bin,
    flashMb: m.flashMb, note: m.note, series: m.series,
    bins: { stable: [], beta: [] },
    variants: 0,
  };
});

// 反向索引：哪些型号共用同一个 bin
const binOwners = {};
for (const m of MODELS) (binOwners[m.bin] = binOwners[m.bin] || []).push(m.id);

for (const mi of modelIndex) {
  mi.bins.stable = (bins[mi.bin] || []).filter(x => x.channel === 'stable').map(x => x.version);
  mi.bins.beta   = (bins[mi.bin] || []).filter(x => x.channel === 'beta').map(x => x.version);
  mi.variants    = (binOwners[mi.bin] || []).length;
}

for (const d of Object.keys(bins)) {
  if (!usedBins.has(d)) problems.push(`firmwares/${d}/ 有固件，但没有型号引用这个 bin 包`);
}

// 3) 写文件
const release = {
  repo: { owner: OWNER, repo: REPO, branch: BRANCH },
  updated_at: new Date().toISOString(),
  models: modelIndex,
  bins,
};

writeFileSync(join(__dirname, 'release.json'), JSON.stringify(release, null, 2));
writeFileSync(join(__dirname, 'meta.json'), JSON.stringify({
  repo: release.repo,
  updated_at: release.updated_at,
  model_count: modelIndex.length,
  bin_count: Object.keys(bins).length,
  models: modelIndex.map(({ bins: _b, ...rest }) => rest),
}, null, 2));

const latest = {};
for (const k of Object.keys(bins)) {
  const s = bins[k].filter(x => x.channel === 'stable');
  if (s.length) latest[k] = s[0];
}
writeFileSync(join(__dirname, 'release_latest.json'), JSON.stringify({
  repo: release.repo, updated_at: release.updated_at, bins: latest,
}, null, 2));

// 4) REPORT.md
let md = `# WLED 固件构建报告\n\n生成时间：${release.updated_at}\n\n`;
md += `账号：${OWNER}/${REPO}@${BRANCH}\n\n`;
md += `- 型号数：${modelIndex.length}\n- 固件包数：${Object.keys(bins).length}\n\n`;
md += `## 共用 bin（多型号共用一个包）\n\n`;
md += `| bin 包 | 共用型号数 | 型号 |\n|---|---|---|\n`;
for (const [b, owners] of Object.entries(binOwners).sort((a, c) => c[1].length - a[1].length)) {
  if (owners.length > 1) md += `| \`${b}\` | ${owners.length} | ${owners.join('、')} |\n`;
}
md += `\n## 型号清单\n\n| 型号 | 芯片 | bin 包 | Flash | 系列 | 稳定版 | 测试版 |\n|---|---|---|---|---|---|---|\n`;
for (const m of modelIndex) {
  md += `| ${m.name} | ${m.chip} | \`${m.bin}\` | ${m.flashMb}MB | ${m.series} | ${m.bins.stable.join(',') || '-'} | ${m.bins.beta.join(',') || '-'} |\n`;
}
md += `\n## 固件文件\n\n| bin 包 | 通道 | 版本 | 大小 | 偏移 | 文件名 |\n|---|---|---|---|---|---|\n`;
for (const [k, list] of Object.entries(bins)) {
  for (const v of list) {
    const file = `${k}_${v.version}${v.factory ? '.factory' : ''}.bin`;
    md += `| ${k} | ${v.channel} | ${v.version} | ${(v.size / 1024).toFixed(1)}KB | ${v.factory ? '0x0' : '0x10000'} | ${file} |\n`;
  }
}
if (problems.length) {
  md += `\n## ⚠️ 需要处理\n\n` + problems.map(p => `- ${p}`).join('\n') + '\n';
} else {
  md += `\n## ✅ 检查通过\n\n没有发现命名或引用问题。\n`;
}
writeFileSync(join(__dirname, 'REPORT.md'), md);

console.log(`型号 ${modelIndex.length} 个，固件包 ${Object.keys(bins).length} 个`);
if (problems.length) { console.log('\n问题：'); problems.forEach(p => console.log(' - ' + p)); process.exit(0); }
