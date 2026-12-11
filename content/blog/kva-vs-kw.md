---
title: kVA vs kW: What's the Difference and Why Transformers Are Rated in kVA
seoTitle: kVA vs kW Explained (with Examples)
description: The difference between kVA (apparent power) and kW (real power), how power factor links them, why transformers and UPS units are rated in kVA and generators in kW at 0.8 PF, and worked examples for sizing and power factor correction.
date: 2026-12-12
category: transformers
keywords: kVA vs kW, kVA to kW, kW to kVA, difference between kVA and kW, why transformers are rated in kVA, apparent power vs real power, power factor kVA kW, kvar
related: kW to kVA calculator | /resources/kw-kva-calculator; Power factor correction capacitors | /blog/power-factor-correction-capacitors; How to size a transformer | /blog/how-to-size-a-transformer; Standard transformer sizes in Canada | /blog/standard-transformer-sizes-canada
cta: Use the kW to kVA calculator | /resources/kw-kva-calculator
---

**kW is real power: the part that does work, such as turning a shaft or heating an element. kVA is apparent power: voltage × current, the total the wiring and transformer must carry. They are linked by power factor: kW = kVA × PF. Transformers are rated in kVA because their heating depends on current and voltage, not on what the load does with the power.** A 500 kVA transformer can therefore deliver 500 kW only at a power factor of 1.0. At 0.85 it delivers 425 kW.

## Key takeaways

- kW = kVA × power factor. kVA = kW ÷ power factor.
- The third quantity, kvar (reactive power), completes the triangle: kVA² = kW² + kvar².
- Transformers, UPS units and cables are sized on kVA (current). Utilities bill energy in kWh, and some bill demand in kVA.
- Improving power factor lowers kVA and current for the same kW, which frees transformer capacity.

## The power triangle

| Quantity | Unit | What it is | Formula (three-phase) |
|---|---|---|---|
| Real power | kW | Power that does work | √3 × V × I × PF ÷ 1,000 |
| Reactive power | kvar | Power that sets up magnetic fields in motors and transformers | √3 × V × I × sin φ ÷ 1,000 |
| Apparent power | kVA | Total the system carries | √3 × V × I ÷ 1,000 |
| Power factor | — | Ratio of real to apparent power | kW ÷ kVA |

For single-phase, drop the √3.

## Why are transformers rated in kVA?

A transformer's losses, and so its temperature, come from two things:

- **Core losses** depend on voltage.
- **Winding losses** depend on current (I²R).

Neither depends on power factor. A transformer carrying 481 A at 600 V runs just as hot whether the load is a heater at PF 1.0 or lightly loaded motors at PF 0.7. The manufacturer can't know the load's power factor, so the rating is in kVA. See [how to size a transformer](/blog/how-to-size-a-transformer).

## Equipment ratings at a glance

| Equipment | Usually rated in | Why |
|---|---|---|
| Transformers | kVA | Heating depends on current and voltage |
| UPS systems | kVA and kW | Both the inverter current and the real power are limits |
| Generators | kW at 0.8 PF (and kVA) | The engine limits kW; the alternator limits kVA |
| Motors | hp or kW output | Shaft power; the input kVA is higher |
| Heaters | kW | Resistive, PF about 1.0 |
| Capacitors | kvar | They supply reactive power |

A 500 kW standby generator rated at 0.8 PF is a 625 kVA machine (500 ÷ 0.8).

## Converting between kW and kVA

| Load | PF | kVA for 100 kW |
|---|---|---|
| Resistive heating | 1.0 | 100 kVA |
| Modern drives and LED lighting | 0.95 | 105 kVA |
| Mixed commercial building | 0.9 | 111 kVA |
| Lightly loaded induction motors | 0.8 | 125 kVA |
| Poorly corrected industrial load | 0.7 | 143 kVA |

Use the [kW to kVA calculator](/resources/kw-kva-calculator) for your own numbers.

## Motors: from horsepower to kVA

Motor input kVA = hp × 0.746 ÷ (efficiency × PF).

A 50 hp motor at 93% efficiency and 0.86 PF draws 50 × 0.746 ÷ (0.93 × 0.86) = **46.6 kVA** when running. When starting, it draws several times that. See [motor starting and voltage dip](/blog/motor-starting-transformer-voltage-dip) and the [HP to kVA calculator](/resources/hp-kva-calculator).

## Worked example: freeing transformer capacity with power factor correction

A plant draws 400 kW at a power factor of 0.80 from a 500 kVA, 600 V transformer.

1. **Apparent power:** 400 ÷ 0.80 = 500 kVA. The transformer is fully loaded.
2. **Reactive power:** 400 × tan(cos⁻¹ 0.80) = 400 × 0.75 = 300 kvar.
3. **Target PF 0.95:** reactive power = 400 × tan(cos⁻¹ 0.95) = 400 × 0.329 = 131.5 kvar.
4. **Capacitors needed:** 300 − 131.5 ≈ 170 kvar.
5. **New apparent power:** √(400² + 131.5²) = 421 kVA. Current falls from 481 A to 405 A.

The same transformer now has about 79 kVA of headroom, with no change to the real load. See [power factor correction capacitors](/blog/power-factor-correction-capacitors).

## Common mistakes

- Sizing a transformer from kW without dividing by power factor
- Treating a generator's kW rating as its kVA rating
- Assuming a UPS rated 100 kVA can supply 100 kW
- Adding nameplate kVA of every load instead of measured demand. See [load studies](/blog/electrical-load-study-30-day).
- Ignoring harmonics: non-linear loads raise current and heating beyond what the kVA suggests. See [harmonics and IEEE 519](/blog/harmonics-ieee-519-transformers).

## Frequently asked questions

### How do I convert kVA to kW?

Multiply by the power factor. 100 kVA at PF 0.9 is 90 kW.

### How do I convert kW to kVA?

Divide by the power factor. 90 kW at PF 0.9 is 100 kVA.

### Is a 1,000 kVA transformer the same as 1,000 kW?

Only at unity power factor. At PF 0.9 it supplies 900 kW.

### What is kvar?

Reactive power: the power that magnetizes motors and transformers and flows back and forth without doing work. Capacitors supply it locally.

### Why does my utility bill show kVA?

Some utilities bill demand in kVA, or on the greater of kW and a percentage of kVA, so poor power factor costs money. See [demand charges in Ontario](/blog/demand-charges-ontario-commercial).

### What power factor should I assume?

Use measured data where possible. Without it, about 0.85–0.9 is common for mixed commercial and industrial loads.
