'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "dk-dagpenge",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "DK",
    "jurisdiction": "DK-National",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Styrelsen for Arbejdsmarked og Rekruttering (STAR) / borger.dk — Bekendtgørelse om beregning af dagpengesatsen (2026)",
    "officialUrl": "https://www.borger.dk/arbejde-dagpenge-ferie/Dagpenge-kontanthjaelp-og-sygedagpenge/Dagpenge",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Copenhagen",
    "sources": [
      "Styrelsen for Arbejdsmarked og Rekruttering (STAR) & borger.dk — 2026 Dagpengesatser for fuldtidsforsikrede lønmodtagere: Almindelig maksimal dagpengesats er 22.041 kr./md før skat (160,33 timer/md ≈ 137,47 kr./time). Individuel sats beregnes som 90 % af tidligere arbejdsindkomst efter fradrag af 8 % AM-bidrag (brutto × 0,92 × 0,90 = brutto × 0,828), afrundet til nærmeste hele krone og begrænset af maks-satsen (nås ved ca. 26.619–26.620 kr./md).",
      "STAR 2026 Beskæftigelsestillæg (de første 3 måneder / 481 timer): Op til +4.157 kr./md ekstra, svarende til en samlet maksimal dagpengesats på 26.198 kr./md før skat (163,40 kr./time). Kræver uafbrudt A-kasse-medlemskab i mindst 4 år samt opfyldelse af det skærpede beskæftigelseskrav (2 × indkomstkrav = 573.264 kr. over 3 år med maks. 23.886 kr./md medregnet, eller 3.848 arbejdstimer) og hidtidig løn over almindelig maks-sats (fuldt tillæg nås ved 31.640 kr./md).",
      "STAR 2026 Indkomstkrav & Dagpengeperiode: Ret til dagpenge som fuldtidsforsikret kræver mindst 1 års uafbrudt A-kasse-medlemskab og et indkomstkrav på mindst 286.632 kr. inden for de seneste 3 år (maks. 23.886 kr./md kan medregnes). Dagpengeperioden udgør 3.848 timer (24 måneder / 2 år) inden for en 3-årig referenceperiode (første 481 timer med eventuelt beskæftigelsestillæg, resterende 3.367 timer på almindelig sats).",
      "STAR 2026 Supplerende dagpenge & Mindsteudbetalingsregel: Ved deltidsarbejde fradrages arbejdstimer fra 160,33 timer/md. Mindsteudbetalingsreglen kræver mindst 14,80 timers resterende dagpenge pr. måned (dvs. højst 145,53 arbejdstimer/md); ellers udbetales 0 kr. Supplerende dagpenge er tidsbegrænset til 30 uger inden for 104 uger. Dagpenge er skattepligtig A-indkomst (A-skat efter skattekort; der betales ikke 8 % AM-bidrag af dagpenge)."
    ],
    "exclusions": [
      "Vejledende lokal beregning for fuldtidsforsikrede lønmodtagere i 2026 — erstatter ikke officiel afgørelse fra din A-kasse eller STAR/borger.dk.",
      "Omfatter ikke deltidsforsikrede (130 timer/md, maks. 14.694 kr. / 17.463 kr. med tillæg), dimittendsatser (1-årig / 1.924 timers periode; f.eks. ikke-forsørger under 30 år: 15.759 kr. første 3 md / 10.838 kr. derefter), selvstændige, feriedagpenge, karantæne ved selvforskyldt ledighed eller individuel A-skat-beregning."
    ],
    "assumptions": [
      "Al penge- og timearitmetik udføres 100 % i eksakt heltal-BigInt (1 DKK = 100 øre; 1 time = 100 hundrededele, 160,33 t = 16033, 14,80 t = 1480) uden floating-point. Månedssatser afrundes til nærmeste hele krone (HALF_UP) iht. bekendtgørelse om beregning af dagpengesatsen; timesatser afrundes til nærmeste øre (2 decimaler).",
      "Ved supplerende dagpenge beregnes månedlig udbetaling proportionalt som round(månedssats × resterende timer / 160,33), eller 0 kr. hvis resterende timer < 14,80 t. Beskæftigelsestillæg forbruges efter faktiske udbetalte dagpengetimer (første 481,00 timer, STAR §17). Loftet på 30/52 × 12 ≈ 6,92 md ved deltidsarbejde er et vejledende skøn ved jævnt ugentligt arbejde; efter STAR §48 tælles faktisk kun kalenderuger med arbejde (fx forbruger arbejde 1 uge/md kun 1 uge/md), og udløbsmåneden udbetales fuldt ud."
    ]
  },
  "ruleSets": [
    {
      "id": "dk-dagpenge-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "dk2026"
    }
  ],
  "format": {
    "currency": "DKK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "grossMonthlyDkk",
      "type": "money",
      "min": "0",
      "max": "50000000",
      "default": "35000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "income3yDkk",
      "type": "money",
      "min": "0",
      "max": "500000000",
      "default": "600000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "membershipYears",
      "type": "integer",
      "min": "0",
      "max": "50",
      "default": "5",
      "privacy": "private",
      "required": true
    },
    {
      "id": "workedHoursMonth",
      "type": "money",
      "min": "0",
      "max": "16033",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "plannedMonths",
      "type": "integer",
      "min": "1",
      "max": "24",
      "default": "6",
      "privacy": "private",
      "required": true
    },
    {
      "id": "availableForWork",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "max-tillag-35k",
      "kind": "official",
      "values": {
        "grossMonthlyDkk": "35000.00",
        "income3yDkk": "600000.00",
        "membershipYears": "5",
        "workedHoursMonth": "0.00",
        "plannedMonths": "6",
        "availableForWork": true
      }
    },
    {
      "id": "std-cap-28k",
      "kind": "official",
      "values": {
        "grossMonthlyDkk": "28000.00",
        "income3yDkk": "400000.00",
        "membershipYears": "2",
        "workedHoursMonth": "0.00",
        "plannedMonths": "6",
        "availableForWork": true
      }
    },
    {
      "id": "supplerende-80h",
      "kind": "synthetic",
      "values": {
        "grossMonthlyDkk": "35000.00",
        "income3yDkk": "600000.00",
        "membershipYears": "5",
        "workedHoursMonth": "80.00",
        "plannedMonths": "6",
        "availableForWork": true
      }
    },
    {
      "id": "min-rule-146h",
      "kind": "official",
      "values": {
        "grossMonthlyDkk": "35000.00",
        "income3yDkk": "600000.00",
        "membershipYears": "5",
        "workedHoursMonth": "146.00",
        "plannedMonths": "3",
        "availableForWork": true
      }
    }
  ],
  "params": {
    "dk2026": {
      "maxGrossMonthlyOre": "50000000",
      "maxIncome3yOre": "500000000",
      "maxMembershipYears": "50",
      "minMembershipYearsStd": "1",
      "minMembershipYearsTillag": "4",
      "indkomstkravStdOre": "28663200",
      "indkomstkravMonthlyCapOre": "2388600",
      "indkomstkravTillagOre": "57326400",
      "stdMaxMonthlyDkk": "22041",
      "tillagMaxMonthlyDkk": "4157",
      "combinedMaxMonthlyDkk": "26198",
      "monthlyHoursHund": "16033",
      "minPayoutHoursHund": "1480",
      "quotaTotalHours": "3848",
      "quotaTotalHoursHund": "384800",
      "quotaTillagHours": "481",
      "quotaTillagHoursHund": "48100",
      "quotaOrdinaryHours": "3367",
      "tillagMonths": "3",
      "maxPlannedMonths": "24",
      "supplerendeMaxWeeks": "30",
      "supplerendeWindowWeeks": "104",
      "supplerendeCapMonthsNum": "360",
      "supplerendeCapMonthsDen": "52"
    }
  },
  "nodes": [
    {
      "id": "checkedGrossMonthlyOre",
      "op": "round.clamp",
      "args": [
        "$in.grossMonthlyDkk"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxGrossMonthlyOre",
      "errorField": "grossMonthlyDkk"
    },
    {
      "id": "checkedIncome3yOre",
      "op": "round.clamp",
      "args": [
        "$in.income3yDkk"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxIncome3yOre",
      "errorField": "income3yDkk"
    },
    {
      "id": "checkedMembershipYears",
      "op": "round.clamp",
      "args": [
        "$in.membershipYears"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxMembershipYears",
      "errorField": "membershipYears"
    },
    {
      "id": "checkedWorkedHoursHund",
      "op": "round.clamp",
      "args": [
        "$in.workedHoursMonth"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.monthlyHoursHund",
      "errorField": "workedHoursMonth"
    },
    {
      "id": "checkedPlannedMonths",
      "op": "round.clamp",
      "args": [
        "$in.plannedMonths"
      ],
      "hardMin": {
        "int": "1"
      },
      "hardMax": "$p.maxPlannedMonths",
      "errorField": "plannedMonths"
    },
    {
      "id": "membershipStdMet",
      "op": "logic.gte",
      "args": [
        "$n.checkedMembershipYears",
        "$p.minMembershipYearsStd"
      ]
    },
    {
      "id": "incomeStdMet",
      "op": "logic.gte",
      "args": [
        "$n.checkedIncome3yOre",
        "$p.indkomstkravStdOre"
      ]
    },
    {
      "id": "stdConditionsMet",
      "op": "logic.and",
      "args": [
        "$n.membershipStdMet",
        "$n.incomeStdMet"
      ]
    },
    {
      "id": "eligible",
      "op": "logic.and",
      "args": [
        "$n.stdConditionsMet",
        "$in.availableForWork"
      ]
    },
    {
      "id": "membershipTillagMet",
      "op": "logic.gte",
      "args": [
        "$n.checkedMembershipYears",
        "$p.minMembershipYearsTillag"
      ]
    },
    {
      "id": "incomeTillagMet",
      "op": "logic.gte",
      "args": [
        "$n.checkedIncome3yOre",
        "$p.indkomstkravTillagOre"
      ]
    },
    {
      "id": "tillagConditionsMet",
      "op": "logic.and",
      "args": [
        "$n.membershipTillagMet",
        "$n.incomeTillagMet"
      ]
    },
    {
      "id": "tillagEligible",
      "op": "logic.and",
      "args": [
        "$n.eligible",
        "$n.tillagConditionsMet"
      ]
    },
    {
      "id": "rawIndividualNum",
      "op": "math.mul",
      "args": [
        "$n.checkedGrossMonthlyOre",
        {
          "int": "828"
        }
      ]
    },
    {
      "id": "rawIndividualDkk",
      "op": "math.divRound",
      "args": [
        "$n.rawIndividualNum",
        {
          "int": "100000"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "stdCappedDkk",
      "op": "math.min",
      "args": [
        "$n.rawIndividualDkk",
        "$p.stdMaxMonthlyDkk"
      ]
    },
    {
      "id": "ordinaryMonthlyDkk",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.stdCappedDkk",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "combinedCappedDkk",
      "op": "math.min",
      "args": [
        "$n.rawIndividualDkk",
        "$p.combinedMaxMonthlyDkk"
      ]
    },
    {
      "id": "rawTillagDiff",
      "op": "math.sub",
      "args": [
        "$n.combinedCappedDkk",
        "$n.stdCappedDkk"
      ]
    },
    {
      "id": "nonNegTillagDiff",
      "op": "math.max",
      "args": [
        "$n.rawTillagDiff",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "supplementMonthlyDkk",
      "op": "logic.if",
      "args": [
        "$n.tillagEligible",
        "$n.nonNegTillagDiff",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tier1MonthlyDkk",
      "op": "math.add",
      "args": [
        "$n.ordinaryMonthlyDkk",
        "$n.supplementMonthlyDkk"
      ]
    },
    {
      "id": "ordinaryMonthlyOre",
      "op": "math.mul",
      "args": [
        "$n.ordinaryMonthlyDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "supplementMonthlyOre",
      "op": "math.mul",
      "args": [
        "$n.supplementMonthlyDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "tier1MonthlyOre",
      "op": "math.mul",
      "args": [
        "$n.tier1MonthlyDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "tier1HourlyNum",
      "op": "math.mul",
      "args": [
        "$n.tier1MonthlyDkk",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "tier1HourlyOre",
      "op": "math.divRound",
      "args": [
        "$n.tier1HourlyNum",
        "$p.monthlyHoursHund"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ordinaryHourlyNum",
      "op": "math.mul",
      "args": [
        "$n.ordinaryMonthlyDkk",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "ordinaryHourlyOre",
      "op": "math.divRound",
      "args": [
        "$n.ordinaryHourlyNum",
        "$p.monthlyHoursHund"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isPartTime",
      "op": "logic.gt",
      "args": [
        "$n.checkedWorkedHoursHund",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawRemainingHoursHund",
      "op": "math.sub",
      "args": [
        "$p.monthlyHoursHund",
        "$n.checkedWorkedHoursHund"
      ]
    },
    {
      "id": "meetsMinPayoutRule",
      "op": "logic.gte",
      "args": [
        "$n.rawRemainingHoursHund",
        "$p.minPayoutHoursHund"
      ]
    },
    {
      "id": "notMeetsMinPayout",
      "op": "logic.not",
      "args": [
        "$n.meetsMinPayoutRule"
      ]
    },
    {
      "id": "minPayoutBlocked",
      "op": "logic.and",
      "args": [
        "$n.eligible",
        "$n.notMeetsMinPayout"
      ]
    },
    {
      "id": "payableActive",
      "op": "logic.and",
      "args": [
        "$n.eligible",
        "$n.meetsMinPayoutRule"
      ]
    },
    {
      "id": "payableHoursHund",
      "op": "logic.if",
      "args": [
        "$n.payableActive",
        "$n.rawRemainingHoursHund",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tier1PayableNum",
      "op": "math.mul",
      "args": [
        "$n.tier1MonthlyDkk",
        "$n.payableHoursHund"
      ]
    },
    {
      "id": "tier1PayableDiv",
      "op": "math.divRound",
      "args": [
        "$n.tier1PayableNum",
        "$p.monthlyHoursHund"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tier1PayableMonthlyDkk",
      "op": "logic.if",
      "args": [
        "$n.payableActive",
        "$n.tier1PayableDiv",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ordinaryPayableNum",
      "op": "math.mul",
      "args": [
        "$n.ordinaryMonthlyDkk",
        "$n.payableHoursHund"
      ]
    },
    {
      "id": "ordinaryPayableDiv",
      "op": "math.divRound",
      "args": [
        "$n.ordinaryPayableNum",
        "$p.monthlyHoursHund"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "ordinaryPayableMonthlyDkk",
      "op": "logic.if",
      "args": [
        "$n.payableActive",
        "$n.ordinaryPayableDiv",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "supplementPayableMonthlyDkk",
      "op": "math.sub",
      "args": [
        "$n.tier1PayableMonthlyDkk",
        "$n.ordinaryPayableMonthlyDkk"
      ]
    },
    {
      "id": "tier1PayableMonthlyOre",
      "op": "math.mul",
      "args": [
        "$n.tier1PayableMonthlyDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "ordinaryPayableMonthlyOre",
      "op": "math.mul",
      "args": [
        "$n.ordinaryPayableMonthlyDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "supplementPayableMonthlyOre",
      "op": "math.mul",
      "args": [
        "$n.supplementPayableMonthlyDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "payableMonths",
      "op": "logic.if",
      "args": [
        "$n.payableActive",
        "$n.checkedPlannedMonths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawPlannedHoursHund",
      "op": "math.mul",
      "args": [
        "$n.payableMonths",
        "$n.payableHoursHund"
      ]
    },
    {
      "id": "supplerendeCapNum",
      "op": "math.mul",
      "args": [
        "$n.payableHoursHund",
        "$p.supplerendeCapMonthsNum"
      ]
    },
    {
      "id": "maxSupplerendeHoursHund",
      "op": "math.divRound",
      "args": [
        "$n.supplerendeCapNum",
        "$p.supplerendeCapMonthsDen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rawExceedsSupplerendeCap",
      "op": "logic.gt",
      "args": [
        "$n.rawPlannedHoursHund",
        "$n.maxSupplerendeHoursHund"
      ]
    },
    {
      "id": "partTimeActive",
      "op": "logic.and",
      "args": [
        "$n.payableActive",
        "$n.isPartTime"
      ]
    },
    {
      "id": "isSupplerende30WeekCapped",
      "op": "logic.and",
      "args": [
        "$n.partTimeActive",
        "$n.rawExceedsSupplerendeCap"
      ]
    },
    {
      "id": "cappedBySupplerendeHund",
      "op": "logic.if",
      "args": [
        "$n.isSupplerende30WeekCapped",
        "$n.maxSupplerendeHoursHund",
        "$n.rawPlannedHoursHund"
      ]
    },
    {
      "id": "effectivePayableHoursHund",
      "op": "math.min",
      "args": [
        "$n.cappedBySupplerendeHund",
        "$p.quotaTotalHoursHund"
      ]
    },
    {
      "id": "totalPayableHoursHund",
      "op": "logic.if",
      "args": [
        "$n.payableActive",
        "$n.effectivePayableHoursHund",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "tillagActive",
      "op": "logic.and",
      "args": [
        "$n.tillagEligible",
        "$n.meetsMinPayoutRule"
      ]
    },
    {
      "id": "cappedTillagHoursHund",
      "op": "math.min",
      "args": [
        "$n.totalPayableHoursHund",
        "$p.quotaTillagHoursHund"
      ]
    },
    {
      "id": "supplementHoursHund",
      "op": "logic.if",
      "args": [
        "$n.tillagActive",
        "$n.cappedTillagHoursHund",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ordinaryHoursHund",
      "op": "math.sub",
      "args": [
        "$n.totalPayableHoursHund",
        "$n.supplementHoursHund"
      ]
    },
    {
      "id": "tier1Months",
      "op": "math.min",
      "args": [
        "$n.payableMonths",
        "$p.tillagMonths"
      ]
    },
    {
      "id": "tier2Months",
      "op": "math.sub",
      "args": [
        "$n.payableMonths",
        "$n.tier1Months"
      ]
    },
    {
      "id": "suppHoursRateNum",
      "op": "math.mul",
      "args": [
        "$n.supplementHoursHund",
        "$n.tier1MonthlyDkk"
      ]
    },
    {
      "id": "ordHoursRateNum",
      "op": "math.mul",
      "args": [
        "$n.ordinaryHoursHund",
        "$n.ordinaryMonthlyDkk"
      ]
    },
    {
      "id": "combinedHoursRateNum",
      "op": "math.add",
      "args": [
        "$n.suppHoursRateNum",
        "$n.ordHoursRateNum"
      ]
    },
    {
      "id": "tier1TotalDkk",
      "op": "math.divRound",
      "args": [
        "$n.suppHoursRateNum",
        "$p.monthlyHoursHund"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tier2TotalDkk",
      "op": "math.divRound",
      "args": [
        "$n.ordHoursRateNum",
        "$p.monthlyHoursHund"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalBenefitDkk",
      "op": "math.divRound",
      "args": [
        "$n.combinedHoursRateNum",
        "$p.monthlyHoursHund"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalWithoutTillagNum",
      "op": "math.mul",
      "args": [
        "$n.totalPayableHoursHund",
        "$n.ordinaryMonthlyDkk"
      ]
    },
    {
      "id": "totalWithoutTillagDkk",
      "op": "math.divRound",
      "args": [
        "$n.totalWithoutTillagNum",
        "$p.monthlyHoursHund"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "totalTillagGainDkk",
      "op": "math.sub",
      "args": [
        "$n.totalBenefitDkk",
        "$n.totalWithoutTillagDkk"
      ]
    },
    {
      "id": "tier1TotalOre",
      "op": "math.mul",
      "args": [
        "$n.tier1TotalDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "tier2TotalOre",
      "op": "math.mul",
      "args": [
        "$n.tier2TotalDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "totalBenefitOre",
      "op": "math.mul",
      "args": [
        "$n.totalBenefitDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "totalWithoutTillagOre",
      "op": "math.mul",
      "args": [
        "$n.totalWithoutTillagDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "totalTillagGainOre",
      "op": "math.mul",
      "args": [
        "$n.totalTillagGainDkk",
        {
          "int": "100"
        }
      ]
    },
    {
      "id": "hasPayableMonths",
      "op": "logic.gt",
      "args": [
        "$n.payableMonths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safePayableMonths",
      "op": "math.max",
      "args": [
        "$n.payableMonths",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "avgMonthlyUncappedDiv",
      "op": "math.divRound",
      "args": [
        "$n.totalBenefitOre",
        "$n.safePayableMonths"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "avgMonthlyCappedNum",
      "op": "math.mul",
      "args": [
        "$n.totalBenefitOre",
        "$p.supplerendeCapMonthsDen"
      ]
    },
    {
      "id": "avgMonthlyCappedDiv",
      "op": "math.divRound",
      "args": [
        "$n.avgMonthlyCappedNum",
        "$p.supplerendeCapMonthsNum"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "avgMonthlyRaw",
      "op": "logic.if",
      "args": [
        "$n.isSupplerende30WeekCapped",
        "$n.avgMonthlyCappedDiv",
        "$n.avgMonthlyUncappedDiv"
      ]
    },
    {
      "id": "avgMonthlyPayableOre",
      "op": "logic.if",
      "args": [
        "$n.hasPayableMonths",
        "$n.avgMonthlyRaw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasPositiveGross",
      "op": "logic.gt",
      "args": [
        "$n.checkedGrossMonthlyOre",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeGrossMonthlyOre",
      "op": "math.max",
      "args": [
        "$n.checkedGrossMonthlyOre",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "tier1RepNum",
      "op": "math.mul",
      "args": [
        "$n.tier1PayableMonthlyOre",
        {
          "int": "10000"
        }
      ]
    },
    {
      "id": "tier1RepDiv",
      "op": "math.divRound",
      "args": [
        "$n.tier1RepNum",
        "$n.safeGrossMonthlyOre"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "tier1ReplacementBps",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveGross",
        "$n.tier1RepDiv",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "ordEqStdCap",
      "op": "logic.eq",
      "args": [
        "$n.ordinaryMonthlyDkk",
        "$p.stdMaxMonthlyDkk"
      ]
    },
    {
      "id": "atStdCap",
      "op": "logic.and",
      "args": [
        "$n.eligible",
        "$n.ordEqStdCap"
      ]
    },
    {
      "id": "t1EqCombinedCap",
      "op": "logic.eq",
      "args": [
        "$n.tier1MonthlyDkk",
        "$p.combinedMaxMonthlyDkk"
      ]
    },
    {
      "id": "atCombinedCap",
      "op": "logic.and",
      "args": [
        "$n.tillagEligible",
        "$n.t1EqCombinedCap"
      ]
    }
  ],
  "outputs": [
    {
      "id": "checkedGrossMonthlyOre",
      "ref": "$n.checkedGrossMonthlyOre",
      "type": "money"
    },
    {
      "id": "checkedIncome3yOre",
      "ref": "$n.checkedIncome3yOre",
      "type": "money"
    },
    {
      "id": "checkedMembershipYears",
      "ref": "$n.checkedMembershipYears",
      "type": "integer"
    },
    {
      "id": "checkedWorkedHoursHund",
      "ref": "$n.checkedWorkedHoursHund",
      "type": "integer"
    },
    {
      "id": "checkedPlannedMonths",
      "ref": "$n.checkedPlannedMonths",
      "type": "integer"
    },
    {
      "id": "membershipStdMet",
      "ref": "$n.membershipStdMet",
      "type": "boolean"
    },
    {
      "id": "incomeStdMet",
      "ref": "$n.incomeStdMet",
      "type": "boolean"
    },
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean"
    },
    {
      "id": "membershipTillagMet",
      "ref": "$n.membershipTillagMet",
      "type": "boolean"
    },
    {
      "id": "incomeTillagMet",
      "ref": "$n.incomeTillagMet",
      "type": "boolean"
    },
    {
      "id": "tillagEligible",
      "ref": "$n.tillagEligible",
      "type": "boolean"
    },
    {
      "id": "ordinaryMonthlyOre",
      "ref": "$n.ordinaryMonthlyOre",
      "type": "money"
    },
    {
      "id": "supplementMonthlyOre",
      "ref": "$n.supplementMonthlyOre",
      "type": "money"
    },
    {
      "id": "tier1MonthlyOre",
      "ref": "$n.tier1MonthlyOre",
      "type": "money"
    },
    {
      "id": "tier1HourlyOre",
      "ref": "$n.tier1HourlyOre",
      "type": "money"
    },
    {
      "id": "ordinaryHourlyOre",
      "ref": "$n.ordinaryHourlyOre",
      "type": "money"
    },
    {
      "id": "isPartTime",
      "ref": "$n.isPartTime",
      "type": "boolean"
    },
    {
      "id": "rawRemainingHoursHund",
      "ref": "$n.rawRemainingHoursHund",
      "type": "integer"
    },
    {
      "id": "meetsMinPayoutRule",
      "ref": "$n.meetsMinPayoutRule",
      "type": "boolean"
    },
    {
      "id": "minPayoutBlocked",
      "ref": "$n.minPayoutBlocked",
      "type": "boolean"
    },
    {
      "id": "payableHoursHund",
      "ref": "$n.payableHoursHund",
      "type": "integer"
    },
    {
      "id": "tier1PayableMonthlyOre",
      "ref": "$n.tier1PayableMonthlyOre",
      "type": "money"
    },
    {
      "id": "ordinaryPayableMonthlyOre",
      "ref": "$n.ordinaryPayableMonthlyOre",
      "type": "money"
    },
    {
      "id": "supplementPayableMonthlyOre",
      "ref": "$n.supplementPayableMonthlyOre",
      "type": "money"
    },
    {
      "id": "payableMonths",
      "ref": "$n.payableMonths",
      "type": "integer"
    },
    {
      "id": "tier1Months",
      "ref": "$n.tier1Months",
      "type": "integer"
    },
    {
      "id": "tier2Months",
      "ref": "$n.tier2Months",
      "type": "integer"
    },
    {
      "id": "tier1TotalOre",
      "ref": "$n.tier1TotalOre",
      "type": "money"
    },
    {
      "id": "tier2TotalOre",
      "ref": "$n.tier2TotalOre",
      "type": "money"
    },
    {
      "id": "totalBenefitOre",
      "ref": "$n.totalBenefitOre",
      "type": "money"
    },
    {
      "id": "totalWithoutTillagOre",
      "ref": "$n.totalWithoutTillagOre",
      "type": "money"
    },
    {
      "id": "totalTillagGainOre",
      "ref": "$n.totalTillagGainOre",
      "type": "money"
    },
    {
      "id": "totalPayableHoursHund",
      "ref": "$n.totalPayableHoursHund",
      "type": "integer"
    },
    {
      "id": "supplementHoursHund",
      "ref": "$n.supplementHoursHund",
      "type": "integer"
    },
    {
      "id": "ordinaryHoursHund",
      "ref": "$n.ordinaryHoursHund",
      "type": "integer"
    },
    {
      "id": "isSupplerende30WeekCapped",
      "ref": "$n.isSupplerende30WeekCapped",
      "type": "boolean"
    },
    {
      "id": "avgMonthlyPayableOre",
      "ref": "$n.avgMonthlyPayableOre",
      "type": "money"
    },
    {
      "id": "tier1ReplacementBps",
      "ref": "$n.tier1ReplacementBps",
      "type": "integer"
    },
    {
      "id": "atStdCap",
      "ref": "$n.atStdCap",
      "type": "boolean"
    },
    {
      "id": "atCombinedCap",
      "ref": "$n.atCombinedCap",
      "type": "boolean"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "tier1PayableMonthlyOre",
          "totalBenefitOre",
          "totalTillagGainOre",
          "payableHoursHund"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "DK-DP-01-DEFAULT-35000-6M-MAX-TILLAG",
      "DK-DP-02-EXACT-TILLAG-CAP-31640",
      "DK-DP-03-ONE-DKK-BELOW-TILLAG-CAP-31639",
      "DK-DP-04-PARTIAL-TILLAG-29000",
      "DK-DP-05-EXACT-STD-CAP-26619",
      "DK-DP-06-ONE-DKK-BELOW-STD-CAP-26618",
      "DK-DP-07-LOW-SALARY-20000",
      "DK-DP-08-FULL-24M-QUOTA-3848H",
      "DK-DP-09-STD-ONLY-3Y-MEMBERSHIP",
      "DK-DP-10-STD-ONLY-INCOME-573263",
      "DK-DP-11-EXACT-STD-ELIGIBILITY-286632-1Y",
      "DK-DP-12-INELIGIBLE-INCOME-286631",
      "DK-DP-13-INELIGIBLE-MEMBERSHIP-0Y",
      "DK-DP-14-INELIGIBLE-NOT-AVAILABLE",
      "DK-DP-15-SUPPLERENDE-80H-WITH-TILLAG",
      "DK-DP-16-SUPPLERENDE-EXACT-MIN-14-80H",
      "DK-DP-17-SUPPLERENDE-BLOCKED-14-79H",
      "DK-DP-18-SUPPLERENDE-FULL-WORK-160-33H",
      "DK-DP-19-SHORT-CLAIM-1-MONTH",
      "DK-DP-20-ZERO-SALARY-ELIGIBLE",
      "DK-DP-21-SUPPLERENDE-80H-4M-481H-STAR-S17",
      "DK-DP-22-SUPPLERENDE-80H-24M-30W-CAP"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
