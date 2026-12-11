---
title: Motor Starting and Transformer Sizing: How to Estimate Voltage Dip
seoTitle: Motor Starting Voltage Dip and Transformer Size
description: How to estimate the voltage dip when a large motor starts across the line on a transformer, using locked-rotor kVA and transformer impedance, with worked examples for 150, 300 and 500 kVA units, acceptable dip levels, and how soft starters and VFDs change the result.
date: 2026-12-12
category: transformers
keywords: motor starting voltage dip, transformer size for motor starting, locked rotor kVA, motor starting kVA transformer, voltage drop motor start, NEMA code letter kVA per hp, soft starter vs VFD voltage dip, transformer sizing large motor
related: HP to kVA calculator | /resources/hp-kva-calculator; Transformer impedance | /blog/transformer-impedance-explained; How to size a transformer | /blog/how-to-size-a-transformer; Motor control centre guide | /blog/motor-control-centre-guide
cta: Use the HP to kVA calculator | /resources/hp-kva-calculator
---

**When an induction motor starts across the line, it draws about six times its running current for several seconds. That current flows through the transformer's impedance, and the voltage dips. A quick estimate of the dip at the transformer secondary is: dip ≈ motor starting kVA ÷ (transformer short-circuit kVA + motor starting kVA), where short-circuit kVA = transformer kVA ÷ per-unit impedance.** If the dip is too large, other loads flicker or drop out and the motor may struggle to start. The fix is a larger or lower-impedance transformer, or a soft starter or VFD.

## Key takeaways

- Starting kVA ≈ locked-rotor current × voltage × √3, or hp × the NEMA code letter's kVA/hp.
- Transformer short-circuit kVA = rated kVA ÷ (%Z ÷ 100).
- Dip estimate (stiff utility source): starting kVA ÷ (short-circuit kVA + starting kVA).
- Many designs aim for no more than about 10–15% dip at the motor during starting, and less at sensitive loads.

## Step 1: motor starting kVA

| Method | Formula |
|---|---|
| From locked-rotor current | kVA = 1.732 × V × LRA ÷ 1,000 |
| From the NEMA code letter | kVA = hp × kVA/hp for the code letter (e.g. code G: 5.6–6.3 kVA/hp) |
| Rule of thumb | About 6 × running kVA |

Example: a 100 hp, 600 V motor with full-load current of about 99 A and locked-rotor current of about 6 times that:

Starting kVA = 1.732 × 600 × 594 ÷ 1,000 ≈ **617 kVA**

That's consistent with code G (100 hp × about 6 kVA/hp). Use the [HP to kVA calculator](/resources/hp-kva-calculator) for running kVA.

## Step 2: transformer short-circuit kVA

Short-circuit kVA = transformer kVA ÷ per-unit impedance. See [transformer impedance](/blog/transformer-impedance-explained).

| Transformer | %Z | Short-circuit kVA |
|---|---|---|
| 150 kVA | 4.5% | 3,333 |
| 300 kVA | 4.5% | 6,667 |
| 500 kVA | 5.75% | 8,696 |
| 1,000 kVA | 5.75% | 17,391 |

## Step 3: estimate the dip

Dip ≈ 617 ÷ (short-circuit kVA + 617):

| Transformer | Calculation | Dip |
|---|---|---|
| 150 kVA, 4.5% | 617 ÷ (3,333 + 617) | **15.6%** |
| 300 kVA, 4.5% | 617 ÷ (6,667 + 617) | **8.5%** |
| 500 kVA, 5.75% | 617 ÷ (8,696 + 617) | **6.6%** |
| 1,000 kVA, 5.75% | 617 ÷ (17,391 + 617) | **3.4%** |

This assumes a stiff utility source, ignores cable impedance and pre-existing load, and treats the impedances as in phase. It's a screening estimate. Real dips are higher once source impedance, cable runs and running loads are included, so use a motor-starting study for large motors.

## How much dip is acceptable?

| Effect | Approximate threshold |
|---|---|
| Visible light flicker, if frequent | A few percent |
| Contactors and relays may drop out | Around 15–20% or more, depending on the device |
| Motor may fail to reach speed | Starting torque falls with the square of voltage: at 85% voltage, about 72% of torque |
| Drives and electronics trip | Depends on ride-through; often 10–15% |

Set the limit with the loads you need to protect in mind: lights, controls, drives and other motors.

## Ways to reduce the dip

| Method | Starting current (approx.) | Notes |
|---|---|---|
| Across the line | About 6 × FLA | Highest dip, simplest |
| Wye-delta | About 2 × FLA | Low starting torque; motor must be suitable |
| Autotransformer starter | About 2.5–4 × FLA (taps) | Good torque per amp |
| Soft starter | About 2.5–4 × FLA (adjustable) | Smooth start, reduced torque |
| VFD | About 1–1.5 × FLA | Lowest dip; adds harmonics. See [harmonics](/blog/harmonics-ieee-519-transformers). |
| Larger or lower-impedance transformer | — | Lower impedance raises fault current too. See [available fault current](/blog/available-fault-current-ontario). |

With a soft starter limiting current to 3 × FLA, the 100 hp motor's starting kVA halves to about 308 kVA, and the dip on the 300 kVA transformer falls to about 308 ÷ (6,667 + 308) = **4.4%**.

## Worked example: adding a 100 hp pump to a 300 kVA transformer

A plant wants to add a 100 hp, 600 V pump to a 300 kVA, 4.5% transformer that also feeds controls and lighting.

- Across the line: about 8.5% dip at the transformer, higher at the motor after the cable, close to the 10% limit set for the controls.
- Running load check: the pump's running kVA (about 100 kVA) plus the existing 150 kVA peak = 250 kVA, within the 300 kVA rating.
- **Decision:** a soft starter set to 3 × FLA, giving a dip of about 4–5%, instead of upgrading the transformer.

## Common mistakes

- Sizing the transformer for running kVA only, then finding large motors won't start cleanly
- Using a low-impedance transformer to cut dip without checking the higher fault current
- Ignoring cable impedance on long motor feeders
- Starting several large motors at once
- Forgetting generators: their dip is much larger than a utility transformer's for the same motor

## Frequently asked questions

### How big a transformer do I need to start a motor?

Big enough that the dip stays within your limit. A screening rule of thumb is transformer kVA of at least two to three times the motor's running kVA for across-the-line starts, then check the dip.

### What is locked-rotor kVA?

The kVA a motor draws at standstill when first energized, roughly six times its running kVA.

### What is a NEMA code letter?

A letter on the nameplate that gives the motor's locked-rotor kVA per horsepower range.

### Does a soft starter reduce voltage dip?

Yes. It limits starting current, typically to about 2.5–4 times full-load current.

### Does a VFD eliminate voltage dip?

It nearly does: starting current is close to running current. It adds harmonics, which need managing.

### Why does my motor trip on starting?

The dip may be too deep for the controls, or starting torque too low at reduced voltage. Check the transformer size and the starting method.
