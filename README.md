# A-kasse Dagpenge & Beskæftigelsestillæg (`dk-dagpenge`)

Local offline calculator for Denmark's 2026 **A-kasse Dagpenge**, **Beskæftigelsestillæg**, and **Supplerende Dagpenge** rules published by **STAR (Styrelsen for Arbejdsmarked og Rekruttering)** and **borger.dk**.

## Verified 2026 Statutory Scope (Full-Time Insured Employees)
- **Ordinary Maximum Rate**: `22,041 DKK/month` gross (`160.33 hours/month` ≈ `137.47 DKK/hour`), calculated as `90%` of prior gross salary after deducting `8% AM-bidrag` (`gross × 0.828`), rounded `HALF_UP` to the nearest whole DKK.
- **Beskæftigelsestillæg (First 3 Months / 481 Hours)**: Up to `+4,157 DKK/month` (combined cap **`26,198 DKK/month`** ≈ `163.40 DKK/hour`, reached at `31,640 DKK/month` gross) for members with `≥ 4 years` uninterrupted A-kasse membership and `≥ 573,264 DKK` countable 3-year work income (`2 × indkomstkrav`).
- **Standard Eligibility (`indkomstkrav` 2026)**: `≥ 1 year` uninterrupted A-kasse membership, `≥ 286,632 DKK` countable work income over the last 3 years (max `23,886 DKK/month` counted), and registered availability for full-time work (`rådighed`).
- **2-Year Entitlement Quota**: `3,848 hours` (`24 months`) within a 3-year reference period (`481 hours` eligible for beskæftigelsestillæg + `3,367 hours` ordinary rate).
- **Supplerende Dagpenge (Part-Time Work)**: Payable hours = `160.33 − workedHours`. Under the **mindsteudbetalingsregel**, at least `14.80 hours/month` must remain (max `145.53 worked hours/month`), otherwise monthly payout is `0 DKK`. Multi-month projections apply `30/52 × 12 ≈ 6.92 months` as an indicative uniform-weekly-work estimate for the statutory `30 weeks` within `104 weeks` limit (STAR §48 counts actual calendar weeks with part-time work and pays through the end of the expiry month).
- **Tax Disclosure**: Dagpenge is taxable A-income (A-skat withheld per skattekort; exempt from `8% AM-bidrag`).

## Architecture & Verification
- Pure deterministic BigInt engine defined in `tools/calculator-kit/descriptor.json` (100% integer øre and hundredths-of-hour arithmetic).
- Bilingual Danish (`da`, default) and English (`en`) UI with default-deny Share privacy (`privacy.share: "none"`).
- Run locally: `node tools/preview.mjs`
- Run tests: `node --test tools/verify.mjs`
- Build portable single-file copy: `node tools/offline.mjs`
