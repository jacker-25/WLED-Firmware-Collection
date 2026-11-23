# WLED 固件构建报告

生成时间：2026-11-22T10:23:28.570Z

账号：jacker-25/WLED-Firmware-Collection@main

- 型号数：14
- 固件包数：11

## 共用 bin（多型号共用一个包）

| bin 包 | 共用型号数 | 型号 |
|---|---|---|
| `wled_815DM` | 2 | DOM-WLE-715P、DOM-ETH-815DM |
| `wled_806DM` | 2 | DOM-WLE-706P、DOM-ETH-806DM |
| `wled_Z_101_102` | 2 | DOM-Z-101、DOM-Z-102 |

## 型号清单

| 型号 | 芯片 | bin 包 | Flash | 系列 | 稳定版 | 测试版 |
|---|---|---|---|---|---|---|
| DOM-WLE-ACLE | ESP32 | `wled_WLE_ACLE` | 4MB | 普通 | 1.0.0 | 1.1.0-beta1 |
| DOM-WLE-306DM | ESP32 | `wled_WLE_306DM` | 4MB | 普通 | 1.0.0 | - |
| DOM-WLE-715P | ESP32 | `wled_815DM` | 4MB | 普通 | 1.0.0 | - |
| DOM-WLE-706P | ESP32 | `wled_806DM` | 4MB | 普通 | 1.0.0 | - |
| DOM-WLE-A | ESP32 | `wled_WLE_A` | 4MB | 普通 | 1.0.0 | - |
| DOM-WLE-ADM | ESP32 | `wled_WLE_ADM` | 4MB | 普通 | 1.0.0 | - |
| DOM-WLE-12P | ESP32 | `wled_812DM` | 4MB | 普通 | 1.0.0 | - |
| DOM-WLE-18P | ESP32 | `wled_818DM` | 4MB | 普通 | 1.0.0 | - |
| DOM-ETH-804DM | ESP32 | `wled_804DM` | 4MB | ETH | 1.0.0 | - |
| DOM-ETH-806DM | ESP32 | `wled_806DM` | 4MB | ETH | 1.0.0 | - |
| DOM-ETH-815DM | ESP32 | `wled_815DM` | 4MB | ETH | 1.0.0 | - |
| DOM-ETH-816DM | ESP32 | `wled_816DM` | 4MB | ETH | 1.0.0 | - |
| DOM-Z_101 | ESP32 | `wled_Z_101_102` | 4MB | ETH | 1.0.0 | 1.1.0-beta1 |
| DOM-Z_102 | ESP32 | `wled_Z_101_102` | 4MB | ETH | 1.0.0 | 1.1.0-beta1 |

## 固件文件

| bin 包 | 通道 | 版本 | 大小 | 偏移 | 文件名 |
|---|---|---|---|---|---|
| wled_804DM | stable | 1.0.0 | 0.0KB | 0x10000 | wled_804DM_1.0.0.bin |
| wled_806DM | stable | 1.0.0 | 0.0KB | 0x10000 | wled_806DM_1.0.0.bin |
| wled_812DM | stable | 1.0.0 | 0.0KB | 0x10000 | wled_812DM_1.0.0.bin |
| wled_815DM | stable | 1.0.0 | 0.0KB | 0x10000 | wled_815DM_1.0.0.bin |
| wled_816DM | stable | 1.0.0 | 0.0KB | 0x10000 | wled_816DM_1.0.0.bin |
| wled_818DM | stable | 1.0.0 | 0.0KB | 0x10000 | wled_818DM_1.0.0.bin |
| wled_WLE_306DM | stable | 1.0.0 | 0.1KB | 0x10000 | wled_WLE_306DM_1.0.0.bin |
| wled_WLE_A | stable | 1.0.0 | 0.0KB | 0x10000 | wled_WLE_A_1.0.0.bin |
| wled_WLE_ACLE | stable | 1.0.0 | 0.1KB | 0x10000 | wled_WLE_ACLE_1.0.0.bin |
| wled_WLE_ACLE | beta | 1.1.0-beta1 | 0.0KB | 0x10000 | wled_WLE_ACLE_1.1.0-beta1.bin |
| wled_WLE_ADM | stable | 1.0.0 | 0.0KB | 0x10000 | wled_WLE_ADM_1.0.0.bin |
| wled_Z_101_102 | stable | 1.0.0 | 0.1KB | 0x10000 | wled_Z_101_102_1.0.0.bin |
| wled_Z_101_102 | beta | 1.1.0-beta1 | 0.0KB | 0x10000 | wled_Z_101_102_1.1.0-beta1.bin |

## ✅ 检查通过

没有发现命名或引用问题。
# WLED 固件远程升级包

GitHub：https://github.com/jacker-25/WLED-Firmware-Collection
Gitee ：https://gitee.com/jacker-25/WLED-Firmware-Collection

## 目录

```
WLED固件升级包/
├── models.js                 型号表（与前端保持一致）
├── build_release.mjs         构建脚本：扫 bin → 生成 JSON
├── wled-release-loader.js    前端加载器：双源测速 + 拉清单 + 生成 manifest
├── release.json             ★ 远程版本清单（前端拉这个）
├── release_latest.json       各 bin 最新稳定版
├── meta.json                 型号索引
├── REPORT.md                 构建报告 / 共用核对表
├── tools/publish_firmware.ps1  发版脚本（Windows）
└── firmwares/<bin名>/<stable|beta>/<bin名>_<版本>.bin
```

## bin 命名规则（必须遵守）

```
firmwares/<bin名>/<stable|beta>/<bin名>_<版本号>.bin
firmwares/<bin名>/<stable|beta>/<bin名>_<版本号>.factory.bin   ← 整包，偏移 0x0
```

- 目录名必须等于型号表里的 `bin` 字段
- 文件名前缀必须等于目录名
- 通道由子目录决定，不要写进文件名
- 同目录放同名 `.txt` 会作为更新说明写进 `description`
- 普通 `.bin` 偏移 0x10000（app 镜像）；`.factory.bin` 偏移 0x0（含 bootloader + 分区表）
  **搞反必变砖**

## 共用 bin

`wled_815DM` = DOM-WLE-715P + DOM-ETH-815DM
`wled_806DM` = DOM-WLE-706P + DOM-ETH-806DM
`wled_Z_101_102` = DOM-Z-101 + DOM-Z-102

发一版只需传一份文件。前端 `versionsForModel()` 返回的每条带 `siblings` 字段，
可在弹窗提示「本固件同时适用于 XXX」。

## 发版流程

```bash
# 1. 把新 bin 放进对应 firmwares/<bin名>/stable/
# 2. 重建 JSON
node build_release.mjs
# 3. 看 REPORT.md 有无「需要处理」
# 4. 提交
git add . && git commit -m "Release v1.0.1" && git push
```

Gitee 仓库 → 管理 → 仓库镜像管理 → 从 GitHub 拉取并自动同步。

## 前端接入

```js
import { loadRelease, versionsForModel, buildManifest } from './wled-release-loader.js';

const rel = await loadRelease();                       // 自动测速选源 + 失败互切
const list = rel.models;                              // 渲染型号单选弹窗
const versions = versionsForModel(rel, modelId);      // 选完型号拉版本
const manifest = buildManifest(rel, model, version);  // 交给 <esp-web-install-button>
```

`loadRelease()` 行为：HEAD 竞速（3 秒超时）→ 赢的源拉清单 → 失败切另一源 →
两源都挂用 30 分钟内的旧缓存并标 `stale: true`。固件 URL 跟着选中的源走。

## 验证

推送后浏览器直接打开应能看到 JSON：

```
https://raw.githubusercontent.com/jacker-25/WLED-Firmware-Collection/main/release.json
https://gitee.com/jacker-25/WLED-Firmware-Collection/raw/main/release.json
```
