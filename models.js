// WLED 型号表 —— 与前端 src/models.ts 保持一致
// 新增/修改型号后，跑一次  node build_release.mjs  重建 JSON
export const WLED_MODELS = [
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
