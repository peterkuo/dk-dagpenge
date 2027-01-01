# 交接紀錄 — `dk-dagpenge`（丹麥 2026 A-kasse Dagpenge 試算器）

- **版本**：`v001`（`M06` calculator-kit 區域試算家族，`(A)` 類硬法規雙語 `['da', 'en']`，預設 `da`）
- **測試範圍**：已確認並連結至 [tools/test-profile.json](../tools/test-profile.json)
- **發布狀態**：本機開發驗收中（未提交、未推 GitHub、寫入鎖保持開啟待評審與整合）

## 一、2026 法定基準（STAR / borger.dk 獨立核實）
- **一般上限（fuldtidsforsikret）**：`22,041 DKK/月`（稅前），標準月工時 `160.33 小時`（`137.47 DKK/時`）。公式為扣除 `8% AM-bidrag` 後取 `90%`（`brutto × 0.828`），四捨五入至整數克朗（門檻 `26,619 DKK/月`）。
- **就業加給（Beskæftigelsestillæg，前 3 個月／481 小時）**：最高 `+4,157 DKK/月`，合計上限 **`26,198 DKK/月`**（`163.40 DKK/時`，滿額門檻 `31,640 DKK/月`）。須連續入會 A-kasse `≥ 4 年` 且 3 年雙倍收入門檻 `≥ 573,264 DKK`。
- **基本資格（Indkomstkrav 2026）**：連續入會 `≥ 1 年`、近 3 年可計入收入 `≥ 286,632 DKK`（每月上限 `23,886 DKK`）、於 Jobnet 登記且具全職工作意願（rådighed）。
- **2 年給付額度**：3 年參考期內共 `3,848 小時`（前 `481 小時` 可含加給 + 後 `3,367 小時` 一般給付）。
- **兼職補充給付（Supplerende Dagpenge）**：月給付時數 `= 160.33 − 兼職時數`；**最低發放門檻（mindsteudbetalingsregel）為 `14.80 小時/月`**（兼職超過 `145.53 小時/月` 時當月給付歸零 `0 DKK`）；法定上限為 `104 週內最多 30 週`。
- **稅務揭露**：Dagpenge 屬應稅 A-indkomst（依稅卡扣繳 A-skat，不扣 8% AM-bidrag）。

## 二、驗證狀態
- 20 組獨立手算 Oracle（`tools/oracles/index.json`）＋ 13 組 R230 探針（`tools/batch-profile.json`）
- 硬防線驗證（`upgrade-fleet`、`test-profile`、`stability-lint --strict`、`stability-smoke`、`verify.mjs`）與 Chrome CDP 四張截圖待跑完補記於交付摘要。

- **Codex �W�߽Ƽf�]R4�^**�G**PASS�]96/100�A0 P0 / 0 P1�^**�Asession `01a2c64d-a55a-7a50-bdb0-22d422a417e4`�A22/22 Oracles�B22/22 verify�B60 �իD�k formatter �����߿��]STAR 2026 22,041/26,198 DKK + ��17 ��� 481 �p�ɥ[�� + ��48 30 �g���äu�@����^�A�� GH �o������u�حܤW�[�C


## 2027-01-01 MAINT-0101 Local Remediation (v003 -> v004, Inbox #666)
- **Status**: Local remediation complete; **NOT pushed / NOT published**; ready for Codex ThinkTank-2 / Maintenance Control / Independent Verification Center re-verification.
- **Statutory Sources Verified (R274 R0-VERIFIED)**: STAR VEJ nr. 10348 af 01/12/2026 (2027 active: 22,515 / 26,761 DKK, indkomstkrav 294,948 / 589,896 DKK, monthly cap 24,579 DKK), STAR VEJ nr. 10230 af 09/12/2025 (2026 historical preserved: 22,041 / 26,198 DKK, 286,632 / 573,264 DKK), BEK nr. 38 & 39 af 12/01/2026 (Jan 31 / Feb 1 administrative switch verified; annual rates apply from Jan 1), and borger.dk.
- **Fixes Applied**:
  1. Added `dk-dagpenge-2027` (2027-01-01 to 2027-12-31, reviewDue 2028-01-01) alongside preserved `dk-dagpenge-2026` (2026-01-01 to 2026-12-31).
  2. Fixed BEK 38 §§17-18 `tillagEligible` gate (rawIndividualDkk > stdMaxMonthlyDkk) so zero enhanced hours are consumed when calculated rate <= ordinary max or payout is blocked/zero.
  3. Fixed part-time insured exclusion cap copy in descriptor.json and locales.js (2026: 17,465, 2027: 17,841; removed erroneous 17,463).
  4. Upgraded docs/LAW-SPEC.md from DRAFT to R0-VERIFIED, expanded tools/oracles/index.json to 36 independent hand-calculated cases (2027 + 2026), recompiled calculator-kit, rebuilt offline.html, bumped v003 -> v004.
- **Local Gates Passed**: check-law-spec --require-r0-verified (PASS), node --test tools/verify.mjs (22/22 PASS), verify-calc-app.mjs dk-dagpenge (PASS, 36 oracles, 13 R230 probes), stability-lint --strict (0 errors, 0 warnings), stability-smoke (8/8 gates PASS).
