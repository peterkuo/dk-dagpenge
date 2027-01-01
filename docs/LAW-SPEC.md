# LAW-SPEC — `dk-dagpenge` (`Denmark` `2027` + `2026` Historical)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `dk-dagpenge`
- **Primary Model / Region**: `M06` · `DK` (`timeZone`: `Europe/Copenhagen`)
- **Active Law Window**: `2027-01-01` to `2027-12-31` (`reviewDue`: `2028-01-01`) · Preserved Historical Window: `2026-01-01` to `2026-12-31`
- **R0 Status**: `R0-VERIFIED`（獨立雙核通過 · Checked At: `2027-01-01`）
- **Rule pin (2027 active)**: `DK.AKASSE.2027.v1` / entitlement (§3.1), payment (§3.2), exclusions (§3.3). Offline parameter snapshot SHA-256 (UTF-8, no newline) `b7c6b883c3acc124b0cbd487a56ddec41d387cf659b5081b06dea45c273de0f1` over `DK.AKASSE.2027.v1|income=294948,196632|monthly=24579,16386|AM=8|rate=90|cap=22515,15010|plus=26761,17841|limit=481,390|hours=160.33,130|min=14.8,12|window=30/104`.
- **Rule pin (2026 historical)**: `DK.AKASSE.2026.v1`. Offline parameter snapshot SHA-256 (UTF-8, no newline) `f2e17faa295325b2f75c53568f426f56376748d9e3cd7bb14b3219bc2166ed63` over `DK.AKASSE.2026.v1|income=286632,191088|monthly=23886,15924|AM=8|rate=90|cap=22041,14694|plus=26198,17465|limit=481,390|hours=160.33,130|min=14.8,12|window=30/104`.
- **Review**: 2027 active and 2026 historical monthly gross A-kasse benefits (*dagpenge*), employment supplement (*beskæftigelsestillæg*), and supplementary payments (*supplerende dagpenge*) for ordinary full-time insured wage earners. Amounts are before individual A-skat, ATP, and special adjustments.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | STAR VEJ nr. 10348 af 01/12/2026 — *Vejledning om satser mv. på arbejdsløshedsforsikringens område 2027* (j.nr. 20265546) | `2027-01-01` – `2027-12-31` | `in-force` | `https://www.retsinformation.dk/eli/retsinfo/2026/10348/pdf` |
| S2 | STAR VEJ nr. 10230 af 09/12/2025 — *Vejledning om satser mv. på arbejdsløshedsforsikringens område 2026*, tables 1–2 | `2026-01-01` – `2026-12-31` | `historical` | `https://www.retsinformation.dk/eli/retsinfo/2025/10230/pdf` |
| S3 | Unemployment Insurance Act (*Lov om arbejdsløshedsforsikring m.v.*), LBK 808 of 2026, §§46–49, 53, 55, 70 | `2026-01-01` – `2027-12-31` | `in-force` | `https://www.retsinformation.dk/eli/lta/2026/808/pdf` |
| S4 | STAR, calculation order BEK nr. 874 of 2025, §§3, 7, 9, 17–19 | `2026-01-01` – `2026-01-31` | `historical` | `https://www.retsinformation.dk/eli/lta/2025/874/pdf` |
| S5 | STAR, payment order BEK nr. 875 of 2025, §§2, 5 | `2026-01-01` – `2026-01-31` | `historical` | `https://www.retsinformation.dk/eli/lta/2025/875/pdf` |
| S6 | STAR, calculation order BEK nr. 38 af 12/01/2026 — *Bekendtgørelse om beregning af dagpengesatsen*, §§2–9, 17–19, 25 | `2026-02-01` – `2027-12-31` | `in-force` | `https://www.retsinformation.dk/eli/lta/2026/38` |
| S7 | STAR, payment order BEK nr. 39 af 12/01/2026 — *Bekendtgørelse om udbetaling af dagpenge*, §§2, 5, 53 | `2026-02-01` – `2027-12-31` | `in-force` | `https://www.retsinformation.dk/eli/lta/2026/39/pdf` |
| S8 | STAR, VEJ nr. 9121 af 16/01/2026 — *Vejledning om beregning af dagpengesatsen*, notes to §§2, 3, 9, 17–18 | `2026-02-01` – `2027-12-31` | `in-force` | `https://www.retsinformation.dk/eli/retsinfo/2026/9121` |
| S9 | STAR, VEJ nr. 9127 af 2026 — minimum payment exceptions §5 | `2026-02-01` – `2027-12-31` | `in-force` | `https://www.retsinformation.dk/eli/retsinfo/2026/9127/pdf` |
| S10 | Borger.dk — *Arbejdsløshedsdagpenge* (2027 active rates, indkomstkrav & supplementary rules) | `2027-01-01` – `2027-12-31` | `in-force` | `https://www.borger.dk/arbejde-dagpenge-ferie/Dagpenge-kontanthjaelp-og-sygedagpenge/Arbejdsloeshedsdagpenge` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds (2027 Active vs. 2026 Historical)

Annual rate schedules take effect on **1 January** (`2026-01-01` under S2; `2027-01-01` under S1). The **1 February 2026** administrative order transition (BEK 38/39 replacing BEK 874/875) preserved the 2026 rate schedule unchanged across `2026-01-31` / `2026-02-01` and remains in force throughout `2027`. Amounts in DKK; the calculator implements full-time insured (*fuldtidsforsikret*) and explicitly excludes part-time insured (*deltidsforsikret*) and graduates (*dimittender*), listed below for statutory reference.

| Ordinary employees (DKK / hours) | 2027 Full-time (Active) | 2027 Part-time (Ref.) | 2026 Full-time (Hist.) | 2026 Part-time (Ref.) |
|---|---:|---:|---:|---:|
| Qualifying income within 3 years (*indkomstkrav*) | 294,948 | 196,632 | 286,632 | 191,088 |
| Maximum countable per month for income tests | 24,579 | 16,386 | 23,886 | 15,924 |
| Requalification after expiry, paid hours in 3 years | 1,924 | 1,258 | 1,924 | 1,258 |
| Ordinary maximum/month | 22,515 | 15,010 | 22,041 | 14,694 |
| Enhanced maximum/month (*118.86%* w/ *beskæftigelsestillæg*) | 26,761 | 17,841 | 26,198 | 17,465 |
| Maximum *beskæftigelsestillæg*/month | +4,246 | +2,831 | +4,157 | +2,771 |
| Enhanced double income route within 3 years | 589,896 | 393,264 | 573,264 | 382,176 |
| Enhanced requalification route, hours in 3 years | 3,848 | 3,120 | 3,848 | 3,120 |
| Enhanced hours available (*beskæftigelsestillæg* quota) | 481 | 390 | 481 | 390 |
| Monthly standard hours | 160.33 | 130 | 160.33 | 130 |
| Minimum remaining payable hours (*mindsteudbetalingsregel*) | 14.80 | 12 | 14.80 | 12 |
| Maximum deductions still qualifying, hours | 145.53 | 118 | 145.53 | 118 |
| Gross salary reaching ordinary cap (`round(gross × 0.828)`) | 27,192 | 18,128 | 26,619 | 17,746 |
| Gross salary strictly exceeding ordinary cap (≥ +1 kr. supplement) | 27,193 | 18,129 | 26,621 | 17,748 |
| Gross salary reaching enhanced cap (`round(gross × 0.828)`) | 32,320 | 21,547 | 31,640 | 21,093 |

- **Beskæftigelsestillæg qualification (S3 §48(8), S6 §§17–18, S8)**: requires (1) `≥ 4` years uninterrupted A-kasse membership, (2) doubled 3-year income/hours requirement (`589,896` DKK in 2027; `573,264` DKK in 2026 for full-time), AND (3) an individually calculated monthly rate **strictly exceeding** the ordinary maximum (`rawIndividualDkk > stdMaxMonthlyDkk`). If the calculated rate is `≤` the ordinary maximum, `tillagEligible = false`, monthly supplement is `0 DKK`, and **zero** of the 481 enhanced hours are consumed.
- **Graduate (*dimittend*) reference schedule (excluded from ordinary calculation)**:
  - 2027 (S1): provider `18,462` / `12,308` kr. (FT/PT); non-provider initial 481/390 h `16,098` / `10,732` kr., thereafter `<30` `11,071` / `7,380` kr. and `≥30` `13,984` / `9,323` kr.
  - 2026 (S2): provider `18,074` / `12,049` kr. (FT/PT); non-provider initial 481/390 h `15,759` / `10,506` kr., thereafter `<30` `10,838` / `7,225` kr. and `≥30` `13,690` / `9,126` kr.

### 3.2 Formula, Calculation Order & Statutory Rounding

1. **Income base (S6 §§2–9, S8)**: highest 12 income months within preceding 24 months. Keep the monthly qualification cap (`24,579` kr./mo in 2027; `23,886` kr./mo in 2026) separate from earnings used to compute the rate.
2. **Individual monthly rate**: `rawIndividualDkk = round_HALF_UP(grossMonthlyDkk × 0.92 × 0.90) = round_HALF_UP(grossMonthlyOre × 828 / 100000)` per BEK 38 §9(4) (8% AM-bidrag deducted first, then 90%, rounded to nearest whole DKK).
   - `ordinaryMonthlyDkk = eligible ? min(rawIndividualDkk, stdMaxMonthlyDkk) : 0`
   - `tillagEligible = eligible && (membershipYears >= 4) && (income3yOre >= indkomstkravTillagOre) && (rawIndividualDkk > stdMaxMonthlyDkk)`
   - `supplementMonthlyDkk = tillagEligible ? max(0, min(rawIndividualDkk, combinedMaxMonthlyDkk) - ordinaryMonthlyDkk) : 0`
   - `tier1MonthlyDkk = ordinaryMonthlyDkk + supplementMonthlyDkk`
3. **Hourly display rate & partial-month rounding reconciliation (S6 §9(4), S7 §2)**:
   - Hourly display rate is derived from the rounded monthly rate to two decimals: `hourlyOre = round_HALF_UP(monthlyDkk × 10000 / 16033)` (2027 full-time caps: `166.91 kr./h` enhanced, `140.43 kr./h` ordinary; 2026: `163.40 kr./h` enhanced, `137.47 kr./h` ordinary).
   - Partial-month and multi-month payouts use exact proportional BigInt arithmetic on `160.33` monthly hours (`16033` hundredths): `round_HALF_UP(monthlyDkk × payableHoursHund / 16033)`. This guarantees exact statutory monthly amounts on full months (`160.33 h`) without 1-krone drift from multiplying a 2-decimal rounded hourly rate by `160.33`, and agrees with whole-krone rounding on partial-month boundaries (`14.80 h`, `80.33 h`).
4. **Actual-hours consumption & minimum payout rule (S6 §§17–19, S7 §§2, 5, S9)**:
   - `rawRemainingHoursHund = 16033 − workedHoursHund`.
   - Under the *mindsteudbetalingsregel* (`14.80 h` = `1480`), if `rawRemainingHoursHund < 1480` (worked `> 145.53 h`), `payableHoursHund = 0`, `supplementHoursHund = 0`, and payout is `0 DKK`.
   - When `tillagEligible && meetsMinPayoutRule`, enhanced hours are consumed strictly up to `min(totalPayableHoursHund, 48100)`; otherwise `supplementHoursHund = 0` and all payable hours are ordinary hours.
- **Statutory Rules vs Local Conventions / Product Assumptions**: A single gross input represents the already-selected 12-month average. Multi-month part-time projections apply `30/52 × 12 ≈ 6.92 months` as an indicative uniform-weekly-work estimate for the statutory `30 weeks / 104 weeks` *supplerende dagpenge* cap (S3 §48 counts actual calendar weeks with work and pays through the end of the expiry month).

### 3.3 Eligibility, Exceptions & Exclusions

- S3, S10: at least 1 year uninterrupted A-kasse membership, Jobnet registration on first unemployed day, active job-seeking and availability (*rådighed*) on 1 day's notice. Ordinary *supplerende dagpenge* is capped at 30 weeks within 104 weeks.
- S9, S10: individual waiting days, sanctions, employer-paid G-days, special training/graduate routes, part-time insurance (`130 h/mo`), self-employment, foreign income, retirement transitions, and individual A-skat withholding are excluded.

---

## 4. Independent Ground-Truth Spot Checks（5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text (S1–S10) BEFORE coding:

1. **Case 1 (2027 Enhanced cap, active `2027-01-01`)**: full-time insured, `35,000 DKK/mo` gross, `600,000 DKK` 3-yr income (`≥ 589,896`), 5 yrs membership (`≥ 4`), 0 worked h, 6 months → `35,000 × 0.828 = 28,980` → capped at **`26,761 DKK/mo`** (`166.91 DKK/h`) for first 481 h (3 mo) and **`22,515 DKK/mo`** (`140.43 DKK/h`) for remaining 480.98 h (3 mo) → 6-mo total = **`147,828 DKK`** (`+12,738 DKK` supplement).
2. **Case 2 (2027 Exact enhanced cap threshold, `2027-01-01`)**: full-time, `32,320 DKK/mo` gross, `589,896 DKK` 3-yr income, 4 yrs membership, 3 months → `32,320 × 0.828 = 26,760.96 → HALF_UP = 26,761 DKK/mo` (`+4,246 DKK` supplement), 3-mo total = **`80,283 DKK`**. At `32,319 DKK`: `26,760.132 → 26,760 DKK/mo` (`+4,245 DKK`).
3. **Case 3 (BEK 38 §§17–18 Non-consumption of supplement hours below ordinary cap, `2027-01-01` & `2026-03-01`)**: full-time, `25,000 DKK/mo` gross, `600,000 DKK` 3-yr income, 5 yrs membership, 4 months → `25,000 × 0.828 = 20,700 DKK ≤ 22,515` (2027) / `22,041` (2026) → `tillagEligible = false`, `supplementMonthlyOre = 0`, `supplementHoursHund = 0`, `ordinaryHoursHund = 64132` (`641.32 h`), 4-mo total = **`82,800 DKK`**. At `27,193 DKK` (2027): `27,193 × 0.828 = 22,515.804 → 22,516 > 22,515` → `tillagEligible = true`, `+1 DKK/mo` supplement.
4. **Case 4 (2027 Supplerende Dagpenge & exact `14.80 h` mindsteudbetalingsregel, `2027-01-01`)**: full-time, `35,000 DKK/mo`, `145.53 h` worked → `160.33 − 145.53 = 14.80 h ≥ 14.80 h` → `round(26,761 × 1480 / 16033) =` **`2,470 DKK/mo`**; 3-mo (`44.40 h`) = **`7,411 DKK`**. At `145.54 h` worked → `14.79 h < 14.80 h` → **`0 DKK`**, `supplementHoursHund = 0`.
5. **Case 5 (2026 Historical preservation across Jan 31 / Feb 1 BEK 38–39 switch, `2026-01-31` & `2026-02-01`)**: full-time, `35,000 DKK/mo`, `600,000 DKK`, 5 yrs, 6 months → both `2026-01-31` and `2026-02-01` select `dk-dagpenge-2026` (`26,198` / `22,041 DKK/mo`), 6-mo total = **`144,717 DKK`** (`+12,471 DKK` supplement).

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | 2026 benefit schedules | `verified-enacted-in-force` | S2–S9 | Recorded official 2026 rates for independent review. |
| `2026-12-30` | Supplement flag and 481 hours consumed below regular maximum | `implementation-bug` | S6 §§17–18, S8 | Reproduced with DKK 20,700 calculated rate. |
| `2026-12-30` | Part-time ceiling in bilingual exclusion text | `implementation-bug` | S2 table 1 | Recorded DKK 17,465 versus 17,463. |
| `2027-01-01` | 2027 STAR dagpengesatser & indkomstkrav rollout + BEK 38 §§17–18 fix + part-time cap wording fix + Jan 31/Feb 1 reconciliation | `verified-enacted-in-force` | S1 (VEJ 10348 af 01/12/2026), S6 (BEK 38 §§17–18), S10 | Added `dk-dagpenge-2027` active ruleset (`22,515` / `26,761` / `294,948` / `589,896` DKK) while preserving `dk-dagpenge-2026`; enforced `rawIndividualDkk > stdMaxMonthlyDkk` gate on `tillagEligible` so zero enhanced hours are consumed when rate ≤ ordinary max; corrected part-time exclusion text (`17,841` in 2027 / `17,465` in 2026); upgraded `LAW-SPEC.md` to `R0-VERIFIED`. |
