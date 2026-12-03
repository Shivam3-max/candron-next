---
title: Transformer Full-Load Current Chart: kVA to Amps at 600, 480, 208 V and Medium Voltage
seoTitle: Transformer Full-Load Current Chart (kVA to Amps)
description: A quick-reference chart of transformer full-load current for standard kVA sizes at 600 V, 480 V, 208 V, 240 V, 120 V and 4.16–27.6 kV, with the formulas, a worked example and how to use the numbers for breakers and cables.
date: 2026-12-03
category: transformers
keywords: transformer full load current chart, kVA to amps, transformer amps chart, 600V transformer amps, 480V transformer full load amps, three phase kVA to amps, transformer secondary current
related: Transformer kVA calculator | /resources/kva-calculator; Fault current calculator | /resources/fault-current-calculator; How to size a transformer | /blog/how-to-size-a-transformer; Standard dry-type transformers | /products/transformers/dry-type-lv/standard
cta: Calculate any size with the kVA calculator | /resources/kva-calculator
---

**Full-load current is the current a transformer carries at its nameplate kVA. For three-phase units, amps = kVA × 1,000 ÷ (1.732 × line-to-line volts); for single-phase units, amps = kVA × 1,000 ÷ volts.** A 1,000 kVA transformer therefore carries about 962 A at 600 V, 1,203 A at 480 V and 2,776 A at 208 V. The charts below cover standard sizes, so you can look up a value without doing the arithmetic.

## Three-phase full-load current, low voltage

| kVA | 208 V | 480 V | 600 V |
|---|---|---|---|
| 15 | 41.6 A | 18.0 A | 14.4 A |
| 30 | 83.3 A | 36.1 A | 28.9 A |
| 45 | 124.9 A | 54.1 A | 43.3 A |
| 75 | 208.2 A | 90.2 A | 72.2 A |
| 112.5 | 312.3 A | 135.3 A | 108.3 A |
| 150 | 416.4 A | 180.4 A | 144.3 A |
| 225 | 624.5 A | 270.6 A | 216.5 A |
| 300 | 832.7 A | 360.8 A | 288.7 A |
| 500 | 1,387.9 A | 601.4 A | 481.1 A |
| 750 | 2,081.8 A | 902.1 A | 721.7 A |
| 1,000 | 2,775.7 A | 1,202.8 A | 962.3 A |
| 1,500 | 4,163.6 A | 1,804.2 A | 1,443.4 A |
| 2,000 | 5,551.4 A | 2,405.6 A | 1,924.5 A |
| 2,500 | 6,939.3 A | 3,007.0 A | 2,405.6 A |
| 3,000 | 8,327.2 A | 3,608.4 A | 2,886.8 A |

Canadian buildings and plants usually distribute at **600 V**, which is why the 600 V column is the one most Canadian projects use. Large 208 V secondaries carry very high currents. That is one reason 208Y/120 V transformers are normally kept to a few hundred kVA, close to the loads they feed.

## Three-phase full-load current, medium-voltage primary

| kVA | 4.16 kV | 13.8 kV | 25 kV | 27.6 kV |
|---|---|---|---|---|
| 300 | 41.6 A | 12.6 A | 6.9 A | 6.3 A |
| 500 | 69.4 A | 20.9 A | 11.5 A | 10.5 A |
| 750 | 104.1 A | 31.4 A | 17.3 A | 15.7 A |
| 1,000 | 138.8 A | 41.8 A | 23.1 A | 20.9 A |
| 1,500 | 208.2 A | 62.8 A | 34.6 A | 31.4 A |
| 2,000 | 277.6 A | 83.7 A | 46.2 A | 41.8 A |
| 2,500 | 347.0 A | 104.6 A | 57.7 A | 52.3 A |
| 3,000 | 416.4 A | 125.5 A | 69.3 A | 62.8 A |

These are the currents the primary fuses or breaker must carry, and the starting point for sizing primary protection on a padmount or unit substation.

## Single-phase full-load current

| kVA | 120 V | 240 V |
|---|---|---|
| 5 | 41.7 A | 20.8 A |
| 10 | 83.3 A | 41.7 A |
| 15 | 125.0 A | 62.5 A |
| 25 | 208.3 A | 104.2 A |
| 37.5 | 312.5 A | 156.2 A |
| 50 | 416.7 A | 208.3 A |
| 75 | 625.0 A | 312.5 A |
| 100 | 833.3 A | 416.7 A |
| 167 | 1,391.7 A | 695.8 A |

For a 120/240 V split-phase secondary, the 240 V column is the current in each line.

## The formulas

| Supply | Full-load amps | kVA from amps |
|---|---|---|
| Three-phase | kVA × 1,000 ÷ (1.732 × V<sub>LL</sub>) | V<sub>LL</sub> × A × 1.732 ÷ 1,000 |
| Single-phase | kVA × 1,000 ÷ V | V × A ÷ 1,000 |

### Worked example

A plant needs a new 750 kVA dry-type transformer, 600 V delta primary to 208Y/120 V secondary.

- Primary current: 750,000 ÷ (1.732 × 600) = **721.7 A**
- Secondary current: 750,000 ÷ (1.732 × 208) = **2,081.8 A**

The secondary main breaker and feeder conductors are sized from the 2,082 A figure, with the margins your code and design require. The primary feeder and protection are sized from 722 A.

## Using the numbers correctly

- **Breakers and fuses.** Full-load current is where protection sizing starts, not where it ends. The Canadian Electrical Code (Section 26) sets maximum primary and secondary overcurrent ratings for transformers, and the protection must also ride through [inrush current](/blog/transformer-inrush-current).
- **Conductors.** Cable ampacity depends on insulation, ambient temperature, installation method and grouping, so size cables to the CEC tables for the actual installation.
- **Fault current is different.** The current a transformer can deliver into a short circuit is many times its full-load current, set by its [impedance](/blog/transformer-impedance-explained). Use our [fault current calculator](/resources/fault-current-calculator) for that.
- **Overloads.** Transformers can carry more than nameplate for short periods, depending on ambient temperature and prior load. See [transformer overloading](/blog/transformer-overloading-ieee-c57-91).

To go the other way, from a measured load in amps to the transformer kVA you need, use the [kVA calculator](/resources/kva-calculator) or our guide on [how to size a transformer](/blog/how-to-size-a-transformer).

## Frequently asked questions

### How many amps is a 1,000 kVA transformer at 600 V?

About 962 A at full load, three-phase. At 480 V it is about 1,203 A, and at 208 V about 2,776 A.

### How do I convert kVA to amps for a three-phase transformer?

Multiply kVA by 1,000 and divide by 1.732 times the line-to-line voltage. For 500 kVA at 600 V: 500,000 ÷ (1.732 × 600) = 481 A.

### Is full-load current the same as breaker size?

No. Breakers and fuses are selected from full-load current using the CEC rules, protection coordination and inrush. They are usually rated somewhat above full-load current.

### Why is the 208 V current so much higher than the 600 V current?

Power is voltage times current. For the same kVA, a lower voltage needs proportionally more current, so 208 V carries almost three times the current of 600 V.

### Does power factor change the full-load current?

Transformer full-load current is based on kVA, so it does not depend on power factor. Power factor matters when you convert a load in kW into the kVA the transformer must supply.
