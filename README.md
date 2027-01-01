# A-kasse Dagpenge & Beskæftigelsestillæg (`dk-dagpenge`)

Local offline calculator for Denmark's **2027** active (and preserved **2026** historical) **A-kasse Dagpenge**, **Beskæftigelsestillæg**, and **Supplerende Dagpenge** rules published by **STAR (Styrelsen for Arbejdsmarked og Rekruttering)** — **VEJ nr. 10348 af 01/12/2026**, **BEK nr. 38 & 39 af 12/01/2026**, and **borger.dk**.

## Verified 2027 Statutory Scope (Full-Time Insured Employees; 2026 Preserved)
- **Ordinary Maximum Rate**: `22,515 DKK/month` gross (`160.33 hours/month` ≈ `140.43 DKK/hour`; 2026: `22,041 DKK/month` ≈ `137.47 DKK/hour`), calculated as `90%` of prior gross salary after deducting `8% AM-bidrag` (`gross × 0.828`), rounded `HALF_UP` to the nearest whole DKK (BEK 38 §9(4)).
- **Beskæftigelsestillæg (First 3 Months / 481 Hours, BEK 38 §§17–18)**: Up to `+4,246 DKK/month` (combined cap **`26,761 DKK/month`** ≈ `166.91 DKK/hour`, reached at `32,320 DKK/month` gross; 2026: `+4,157` / `26,198 DKK/month`, reached at `31,640 DKK/month`) for members with `≥ 4 years` uninterrupted A-kasse membership, `≥ 589,896 DKK` countable 3-year work income (`2 × indkomstkrav`; 2026: `573,264 DKK`), and a calculated rate strictly exceeding the ordinary maximum (`≥ 27,193 DKK/month` in 2027; otherwise `0` enhanced hours are consumed).
- **Standard Eligibility (`indkomstkrav` 2027)**: `≥ 1 year` uninterrupted A-kasse membership, `≥ 294,948 DKK` countable work income over the last 3 years (max `24,579 DKK/month` counted; 2026: `286,632 DKK`, max `23,886 DKK/month`), and registered availability for full-time work (`rådighed`).
- **2-Year Entitlement Quota**: `3,848 hours` (`24 months`) within a 3-year reference period (`481 hours` eligible for beskæftigelsestillæg + `3,367 hours` ordinary rate).
- **Supplerende Dagpenge (Part-Time Work)**: Payable hours = `160.33 − workedHours`. Under the **mindsteudbetalingsregel**, at least `14.80 hours/month` must remain (max `145.53 worked hours/month`), otherwise monthly payout is `0 DKK` and `0` supplement hours are consumed. Multi-month projections apply `30/52 × 12 ≈ 6.92 months` as an indicative uniform-weekly-work estimate for the statutory `30 weeks` within `104 weeks` limit (STAR §48 counts actual calendar weeks with part-time work and pays through the end of the expiry month).
- **Tax Disclosure**: Dagpenge is taxable A-income (A-skat withheld per skattekort; exempt from `8% AM-bidrag`).

## Architecture & Verification
- Pure deterministic BigInt engine defined in `tools/calculator-kit/descriptor.json` (100% integer øre and hundredths-of-hour arithmetic) with dual-year `ruleSets` (`dk-dagpenge-2027` active + `dk-dagpenge-2026` historical).
- Bilingual Danish (`da`, default) and English (`en`) UI with default-deny Share privacy (`privacy.share: "none"`).
- Run locally: `node tools/preview.mjs`
- Run tests: `node --test tools/verify.mjs`
- Build portable single-file copy: `node tools/offline.mjs`
