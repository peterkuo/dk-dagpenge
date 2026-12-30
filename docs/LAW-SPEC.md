# LAW-SPEC — `dk-dagpenge` (`Denmark` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `dk-dagpenge`
- **Primary Model / Region**: `M06` · `DK` (`timeZone`: `Europe/Copenhagen`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
- **R0 Status**: `DRAFT`（獨立雙核通過後改為 `R0-VERIFIED` · Checked At: `2026-12-30`）
- **Rule pin**: DK.AKASSE.2026.v1 / entitlement (§3.1), payment (§3.2), exclusions (§3.3). Require matching LAW_META, service, dates and primary evidence before use. Offline parameter snapshot SHA-256 (UTF-8, no newline) `f2e17faa295325b2f75c53568f426f56376748d9e3cd7bb14b3219bc2166ed63` over `DK.AKASSE.2026.v1|income=286632,191088|monthly=23886,15924|AM=8|rate=90|cap=22041,14694|plus=26198,17465|limit=481,390|hours=160.33,130|min=14.8,12|window=30/104`.
- **Review**: 2026 monthly gross A-kasse benefits, employment supplement and supplementary payments for ordinary wage earners. Amounts before individual tax, ATP and special adjustments. Source dates show the period relied on in this review.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | STAR VEJ 10230 of 9 December 2025, tables 1–2 | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.retsinformation.dk/eli/retsinfo/2025/10230/pdf` |
| S2 | Unemployment Insurance Act, LBK 808 of 2026, §§46–49, 53, 55, 70 (consolidated reference) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.retsinformation.dk/eli/lta/2026/808/pdf` |
| S3 | STAR, calculation order BEK 874 of 2025, §§3, 7, 9, 17–19 | `2026-01-01` – `2026-01-31` | `in-force` | `https://www.retsinformation.dk/eli/lta/2025/874/pdf` |
| S4 | STAR, payment order BEK 875 of 2025, §§2, 5 | `2026-01-01` – `2026-01-31` | `in-force` | `https://www.retsinformation.dk/eli/lta/2025/875/pdf` |
| S5 | STAR, calculation order BEK 38 of 12 January 2026, §§2–9, 17–19, 25 | `2026-02-01` – `2026-12-31` | `in-force` | `https://www.retsinformation.dk/api/pdf/254410` |
| S6 | STAR, payment order BEK 39 of 12 January 2026, §§2, 5, 53 | `2026-02-01` – `2026-12-31` | `in-force` | `https://www.retsinformation.dk/eli/lta/2026/39/pdf` |
| S7 | STAR, VEJ 9121, notes to §§2, 3 and 9 | `2026-02-01` – `2026-12-31` | `in-force` | `https://www.retsinformation.dk/eli/retsinfo/2026/9121/pdf` |
| S8 | STAR, VEJ 9127, minimum payment exceptions §5 | `2026-02-01` – `2026-12-31` | `in-force` | `https://www.retsinformation.dk/eli/retsinfo/2026/9127/pdf` |
| S9 | Borger.dk, Arbejdsløshedsdagpenge, 2026 values and supplementary rules | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.borger.dk/arbejde-dagpenge-ferie/Dagpenge-kontanthjaelp-og-sygedagpenge/Arbejdsloeshedsdagpenge` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

S1–S9. Use the 2026 annual schedule from 1 January, including under the January orders. Orders 38 and 39 replace 874 and 875 from 1 February. DKK amounts, insurance category controls each column.

| Ordinary employees | Full-time insured | Part-time insured |
|---|---:|---:|
| Qualifying income within 3 years | 286,632 | 191,088 |
| Maximum countable per month for income tests | 23,886 | 15,924 |
| Requalification after expiry, paid hours in 3 years | 1,924 | 1,258 |
| Ordinary maximum/month | 22,041 | 14,694 |
| Enhanced maximum/month | 26,198 | 17,465 |
| Enhanced income route within 3 years | 573,264 | 382,176 |
| Enhanced requalification route, hours in 3 years | 3,848 | 3,120 |
| Enhanced hours available | 481 | 390 |
| Monthly hours | 160.33 | 130 |
| Minimum remaining payable hours | 14.80 | 12 |
| Maximum deductions still qualifying, hours | 145.53 | 118 |

- Ordinary benefits generally last two years within three. For the employment supplement (S2, S3, S5 §17), require ≥4 years uninterrupted membership, two years' equivalent work in the preceding three years under the applicable income or hours route and a calculated rate strictly exceeding the regular maximum. Exclude specified education periods. The ordinary income cap also applies to the enhanced income test.
- S1 table 1, separate graduate schedule excluded from ordinary calculation (full/part): supporting a child 18,074/12,049. Without that duty 15,759/10,506 initially, then after 481/390 consumed hours 10,838/7,225 below age 30 or 13,690/9,126 from age 30. Graduate duration generally one year within two.

### 3.2 Formula, Calculation Order & Statutory Rounding

1. S3, S5, S7: select highest 12 income months in preceding 24, using eligible recorded earnings. When fewer than 12 exist use available income months and corresponding divisor. If none, ordinarily look back 36 months. Separate rules cover self-employment and extensions. Keep qualification caps separate from earnings used to calculate the amount.
2. For ordinary adult income subject to 8% labour-market contribution, take average eligible gross × 0.92 × 0.90. Round the monthly rate to nearest whole krone under §9(4). Apply the ordinary ceiling or, for eligible hours, the published 118.86% ceiling, always respecting 90% of the post-contribution base. Use the published integer limits in §3.1. The enhancement raises the cap. It does not multiply the individual's earnings rate.
3. S5 §§17–19 and S7: use remaining enhanced hours first, then ordinary maximum. Actual consumption controls the change, including a possible split within a month. The allowance can extend beyond three calendar months. Check special transfer, illness and retroactive correction rules separately.
4. S4, S6, S8, S9: subtract paid work hours and applicable other deductions from monthly hours. Ordinary payments require at least the minimum hours, equality qualifies. For partial estimates derive the hourly rate from the rounded monthly amount and state it to two decimals (§9(4)), then apply payable hours by rate. Use the statutory monthly amount for full months. Individual fund settlement and deductions must be reconciled before claiming exact net payments.
- **Statutory Rules vs Local Conventions / Product Assumptions**: A single gross input represents the already selected monthly average. Treat any assumed unspent entitlement or uniform rate through a month as a scenario. Neither input alone proves qualification.

### 3.3 Eligibility, Exceptions & Exclusions

- S2, S9: generally at least a year of membership, register as a jobseeker on the first unemployed day, actively seek and be available for work on one day's notice, approved CV within two weeks. Verify the income or applicable requalification route. Ordinary supplementary benefits are limited to 30 weeks within 104 weeks, with possible extension up to 12 weeks. When employed with a notice period, file the employer release certificate within five weeks for entitlement from the start, otherwise from receipt.
- S8, S9: a small remaining balance, prior-month corrections or waiting-day adjustment may be exceptions to the minimum payment. A one-day deduction ordinarily applies every fourth month absent sufficient work. Exclude individual waiting days, sanctions, employer-paid G-days, special training and graduate routes, foreign income, business income, retirement transitions and non-hourly income conversions.

---

## 4. Independent Ground-Truth Spot Checks（3–5 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

Assume eligible adults with documented qualifying earnings, no separate deductions, March 2026, established membership and benefits available. No supplement unless specified.

1. **Case 1 (Ordinary amount)**: full-time insured, DKK 25,000 average, no work → 25,000 × 0.92 × 0.90 = 20,700 below 22,041 → **DKK 20,700**.
2. **Case 2 (Enhanced cap)**: full-time, four uninterrupted years and 24 qualifying months at DKK 40,000 → 24 × 23,886 = 573,264. First month 40,000 × 0.828 = 33,120 capped at **DKK 26,198**.
3. **Case 3 (Exhaustion)**: part-time insured, qualifying career and DKK 30,000 average, 390 enhanced hours already consumed → 24,840 limited to ordinary **DKK 14,694**.
4. **Case 4 (Hours exactly at minimum)**: part-time insured, sufficient prior earnings, DKK 15,701 average, 118 worked hours → 15,701 × 0.828 = 13,000.428 → 13,000, hourly 13,000 ÷ 130 = 100, payable 130 − 118 = 12 → **DKK 1,200**.
5. **Case 5 (Below minimum)**: full-time, DKK 25,000 average, 145.54 hours of ordinary work → 160.33 − 145.54 = 14.79 < 14.80 → **DKK 0**.

---

## 5. Uncertainties & Open Questions

- Reconcile payment rounding on partial or split months against the official two-decimal hourly rate. The five examples avoid a fractional payout tie.

- **MISMATCH — supplement qualification and hours**. At DKK 25,000 monthly throughout 24 months, countable income 24 × 23,886 = 573,264, four years uninterrupted membership, available, no work, March 2026: 20,700 does not exceed 22,041. Under S5 §17(2)(3) and §18 there is no supplement. Over four months the current result marks eligibility true and consumes 481 enhanced hours plus 160.32 ordinary, instead of zero enhanced and 641.32 ordinary. The eligibility flag is also exported. The benefit before other deductions remains DKK 82,800. With DKK 26,621 instead, 26,621 × 0.828 = 22,042.188, the rounded rate qualifies for DKK 1 extra monthly.
- **Scope wording**. Danish and English explanatory text list DKK 17,463 as the part-time insurance enhanced ceiling. S1 table 1 gives 17,465. The product explicitly limits calculation to full-time insurance. Cases 3–4 are legal reference cases outside the calculation scope. Working reduced hours while fully insured is a separate scenario.
- **Reconciliation**. Cases 1, 2 and 5 return DKK 20,700, 26,198 and zero. Verified 145.53 hours worked leaves 14.80 payable, 145.54 blocks payment. At 80 worked hours over six otherwise qualifying months, 6 × 80.33 = 481.98 hours split correctly as 481 enhanced and 0.98 ordinary. The fixed 6.92-month approximation of 30 weeks assumes uniform work. Actual consumption depends on calendar weeks. The 3,848-hour ordinary full-time quota and weekly eligibility require separate tracking.
- **Dates and status**. Metadata agrees. Both 2026 endpoints and 31 January/1 February were accepted, adjacent years rejected. Availability false, membership zero or income 286,631 failed ordinary eligibility. Three years of membership or DKK 573,263 limited a high earner to 22,041.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | 2026 benefit schedules | `verified-enacted-in-force` | S1–S9 | Recorded official rates for independent review. |
| `2026-12-30` | Supplement flag and 481 hours consumed below regular maximum | `implementation-bug` | S3, S5 §§17–18 | Reproduced with DKK 20,700 calculated rate. Monetary difference zero in this case. |
| `2026-12-30` | Part-time ceiling in bilingual exclusion text | `implementation-bug` | S1 table 1 | Recorded DKK 17,465 versus 17,463. No calculation or text changed in product. |
