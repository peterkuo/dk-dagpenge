# 專案知識庫 — `dk-dagpenge`

## 🎯 願景、憲法與真人原話
- 打造丹麥 2026 年 STAR / borger.dk A-kasse Dagpenge（含 Beskæftigelsestillæg 就業加給與 Supplerende Dagpenge 兼職補充給付）100% 離線單檔試算工具，遵循 `M06` calculator-kit 嚴格確定性 BigInt 與隱私預設拒絕（`privacy.share: "none"`）原則。

## 💡 給人看的技術真相與決策依據
1. **為何採全 BigInt øre 與「百分之一小時」整數運算**：丹麥法定月標準工時為 `160.33 小時`、最低發放門檻為 `14.80 小時`（對應最高兼職 `145.53 小時`）。若以浮點數計算 `160.33 - 145.53`，IEEE-754 會產生 `14.799999999999983 < 14.80` 導致邊界誤判歸零！轉為整數百分之一小時（`16033 - 14553 = 1480 >= 1480`）徹底消滅此類邊界誤差。
2. **為何 `31,640 DKK` 剛好達滿額 `26,198 DKK`**：`31,640 × 0.828 = 26,197.92`，依 STAR 規定四捨五入至整數克朗即為 `26,198 DKK`；而 `31,639 × 0.828 = 26,197.092` 則為 `26,197 DKK`。
3. **適用範圍界定**：聚焦全職投保受僱者（fuldtidsforsikret lønmodtager）；兼職投保（130 t/md、14,694 / 17,465 kr.）與應屆畢業生（dimittendsats，1 年 1,924 t 額度）於「？」說明明確揭露排除，避免混淆公式。

## ⭐ 核心決策與踩坑解法
- **雙語預設丹麥文**：比照 `dk-el-tarif`，支援 `['da', 'en']` 並預設 `da`，幫助彈窗保留 `#language` 語言切換。
- **嚴格 API 單位分離**：`*Dkk` / `workedHoursMonth` 接受文字或有限數，`*Ore` / `workedHoursHund` 僅接受安全整數，互斥檢查禁止混傳。
- **R266 全面撤回**：`DERIVED_OUTPUT_IDS` 包含 `traceRuleVal` 並同步清除 `.is-winner` / `.accent-text` / `.negative-text` 樣式；無效或重複 URL hash 參數在初始載入與 `hashchange` 均立即撤回至 `—`。

## 📥 近期收件區
- `2026-12-30`：完成 `v001` 初始實作、20 組獨立手算 Oracle、13 組 R230 探針與雙語介面。
