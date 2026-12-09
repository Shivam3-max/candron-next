---
title: Electrical Load Studies: 12-Month Data, 30-Day Recordings and Avoiding Upgrades
seoTitle: Electrical Load Study (30-Day) Explained
description: What an electrical load study is, how 12-month utility demand data and 30-day recordings are used in Canada, what a study measures, how to read the results, and how it can avoid an unnecessary service or transformer upgrade.
date: 2026-12-09
category: testing-maintenance
keywords: 30 day load study, electrical load study, electrical load study Ontario, demand load study, power logger load study, Rule 8-106 maximum demand, load study EV chargers, existing load measurement
related: Commercial electrical service upgrade in Toronto | /blog/commercial-electrical-service-upgrade-toronto; How to size a transformer | /blog/how-to-size-a-transformer; EV charging in Ontario condos | /blog/ev-charging-condo-electrical-ontario; Power factor correction | /blog/power-factor-correction-capacitors
cta: Talk to our testing team | /testing
---

**An electrical load study measures how much power a building or a piece of equipment actually uses over time: peak demand, average load, power factor and phase balance. In Canada, the CE Code lets the utility's maximum demand data for the most recent 12 months be used as the existing load when adding new load to a service. A 30-day recording with a power logger fills in the detail utility data doesn't show.** Load studies often reveal capacity that panel ratings hide, and they can save an unnecessary service or transformer upgrade.

## Key takeaways

- Start with 12 months of utility interval or demand data. Ask your utility or check its online portal.
- A 30-day recording adds feeder-level, phase-by-phase and power-quality detail that utility data doesn't show.
- Record through a representative period: a cold month for electric heat, a hot month for cooling, and normal operations.
- Add a margin, and confirm with your engineer and ESA how the measured data will be used in the load calculation.

## 12-month data vs 30-day recording

| | Utility 12-month demand data | 30-day recording (power logger) |
|---|---|---|
| Source | Utility meter | Logger clamped on the service, feeder or transformer |
| Covers | All seasons | One period |
| Detail | Total demand (kW or kVA), usually 15-minute | Per phase, per feeder, PF, harmonics, voltage |
| CE Code use | Basis for existing load when adding to a service | Supporting data, and feeder or transformer sizing |
| Cost | Usually free | Logger hire or a testing contractor |

## What does a load study measure?

- **Peak demand:** the highest average demand over the logging interval (commonly 15 minutes)
- **Load profile:** when the peaks happen, by hour and day
- **Phase balance:** current on each phase. Unbalance wastes capacity.
- **Power factor:** low PF uses up kVA capacity. See [power factor correction](/blog/power-factor-correction-capacitors).
- **Harmonics:** high THD heats transformers. See [K-factor transformers](/blog/k-factor-transformers-explained).
- **Voltage:** sags and swells that point to undersized feeders or transformer taps

## How a 30-day study is done

1. Choose the point: service entrance, a feeder or a transformer secondary.
2. Install a power logger with current clamps and voltage leads. This is energized work, done by qualified people with the right PPE.
3. Set the interval, typically 15 minutes for demand, finer for power quality.
4. Log at least 30 days of normal operations, avoiding shutdowns and holidays.
5. Analyze the results: peak, profile, PF, balance, harmonics.
6. Report the capacity available at each point, with recommendations.

## Worked example: adding EV chargers

A 600 V, 1,000 A service. Twelve months of utility data show a 410 kVA peak in January (395 A). The new load is 24 Level 2 chargers.

- **Spare capacity:** 1,000 A − 395 A = 605 A on paper. Use a margin, for example 25%: 395 × 1.25 = 494 A, leaving about 506 A.
- **Charger load:** 24 × 6.7 kW at 208 V = 160 kW. Through a 600–208 V transformer, that's about 154 A at 600 V without load management.
- **Result:** no service upgrade needed. Size a 225 kVA 600–208Y/120 V transformer for the charging panel, or use an EVEMS to limit charging to 100 kW and use 150 kVA.

## Common mistakes

- Logging only in a mild month and missing heating or cooling peaks
- Measuring at the wrong point, for example only one feeder
- Ignoring power factor and harmonics when sizing a transformer
- Not documenting how the data was used. The service should be labelled with the new calculated load and its basis.

## Choosing the logging points

| Point | Why log it |
|---|---|
| Service entrance | Total building demand, to check service capacity |
| Main feeders | Find which part of the building drives the peak |
| Transformer secondaries | Transformer loading, unbalance and harmonics. See [how to size a transformer](/blog/how-to-size-a-transformer). |
| Large loads (chillers, compressors, chargers) | Duty cycle and coincidence with the building peak |
| Problem circuits | Voltage sags, nuisance trips, power-quality complaints |

## Reading the results

A typical summary from a 30-day study on a 500 kVA, 600 V transformer secondary:

| Measurement | Result | What it means |
|---|---|---|
| Peak demand (15-minute) | 410 kVA | 82% loaded at peak |
| Average load | 220 kVA | Plenty of capacity outside peaks |
| Power factor at peak | 0.86 | kW is 353 kW; correcting PF would free capacity |
| Current unbalance | 12% | Rebalance single-phase loads |
| Voltage THD | 3% | Acceptable |
| Current THD | 28% | Heavy non-linear load; heats the transformer more than kVA suggests |

**Interpretation:** at 82% loading with 28% current THD, a standard (K-1) transformer is running hotter than its kVA shows. Before adding load, consider rebalancing, power factor correction and, at replacement, a K-rated unit. See [K-factor transformers](/blog/k-factor-transformers-explained) and [power factor correction](/blog/power-factor-correction-capacitors).

## Load study or utility demand data?

| | 12 months of utility demand data | 30-day load study |
|---|---|---|
| Covers | The service as a whole | Any point: service, feeders, transformers, single loads |
| Seasonal peaks | Yes, the full year | Only the 30 days recorded |
| Power quality | No | Voltage, unbalance, harmonics, power factor |
| Code basis for adding load | Yes (CE Code) | Supporting data; confirm with the engineer and ESA |
| Cost | Usually free from the utility | Logger rental or a testing company |

Most projects use both: the utility data for the service decision, and the logger to find where the load sits and how clean it is.

## Who should do the study?

A qualified electrical contractor or testing company with a three-phase power logger, and a professional engineer to interpret the results for design. Installing clamps on energized equipment needs trained people, an energized work procedure and arc-flash PPE. See [CSA Z462](/blog/arc-flash-csa-z462).

## Sources

- [ESA: Ontario Electrical Safety Code](https://esasafe.com/role/oesc/)
- [Technical Safety BC: demand factors and Rule 8-106](https://www.technicalsafetybc.ca/regulatory-resources/regulatory-notices/information-bulletin-demand-factors-use-rule-8-106-single-dwellings) (a BC bulletin, but it explains the same CE Code provision)

Rule numbering differs between code editions. Use the edition in force in your province.

## Frequently asked questions

### Is a 30-day load study required in Ontario?

Not always. The CE Code bases existing load on 12 months of utility demand data. A 30-day recording adds detail. Ask your engineer and ESA what will be accepted for your project.

### How much does a load study cost?

It depends on the number of points, the duration and the reporting. It's usually a small fraction of the cost of the upgrade it might avoid.

### Can a load study be done without a shutdown?

Yes. Loggers are installed on energized equipment by qualified people with proper PPE, or during a short planned outage.

### What interval should the logger use?

15 minutes is standard for demand. Use shorter intervals for power-quality problems.

### What equipment is used for a load study?

A three-phase power logger or power-quality analyzer with current clamps and voltage leads, set to record demand and power quality at fixed intervals.

### Can a load study help size a new transformer?

Yes. Measured peak, power factor and harmonics give a far better basis than adding nameplate ratings, which usually oversizes the transformer.
