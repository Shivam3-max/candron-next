---
title: Transformer Phase Shift and Angular Displacement: The 30° Rule Explained
seoTitle: Transformer Phase Shift (Delta-Wye 30°) Explained
description: Why delta-wye and wye-delta transformers shift the secondary voltage by 30°, the North American convention (low voltage lags high voltage by 30°), what it means for paralleling, protection and metering, polarity of single-phase units, and how to read the phasor diagram on a nameplate.
date: 2026-12-12
category: transformers
keywords: transformer phase shift, angular displacement transformer, delta wye 30 degree phase shift, ANSI phase shift low voltage lags, transformer phasor diagram, additive vs subtractive polarity, paralleling transformers phase shift, H1 X1 terminal markings
related: Delta vs wye transformers | /blog/delta-vs-wye-transformer; Transformer paralleling | /blog/transformer-paralleling; How to read a transformer nameplate | /blog/how-to-read-a-transformer-nameplate; ANSI device numbers | /blog/ansi-device-numbers-protective-relays
cta: See three-phase padmount transformers | /products/transformers/padmount/three-phase
---

**A delta-wye or wye-delta transformer shifts the secondary voltage by 30° relative to the primary. Under the North American standard (IEEE C57.12.00), the low-voltage side lags the high-voltage side by 30°. Delta-delta and wye-wye transformers have no shift.** The shift doesn't matter to most loads. It matters when transformers are paralleled, when sources are synchronized, and when differential relays and revenue metering compare the two sides.

## Key takeaways

- Delta-wye and wye-delta: 30° shift; LV lags HV under the North American convention.
- Delta-delta and wye-wye: 0° shift.
- Only transformers with the same angular displacement can be paralleled.
- Differential protection (87T) must compensate for the shift and the ratio.

## Why delta-wye shifts the voltage by 30°

In a delta winding, each coil sits between two phases and sees the line-to-line voltage. In a wye winding, each coil sits between a phase and neutral. Line-to-line voltages in a three-phase system are 30° away from the line-to-neutral voltages. A transformer that couples a delta coil to a wye coil therefore links voltages whose phase angles differ by 30°.

## Angular displacement by connection

| Connection (HV–LV) | Shift | North American convention |
|---|---|---|
| Delta–delta | 0° | — |
| Wye–wye | 0° | — |
| Delta–wye | 30° | LV lags HV by 30° |
| Wye–delta | 30° | LV lags HV by 30° |

Transformers built to other conventions may have the LV side leading by 30°. Always check the phasor diagram on the nameplate before connecting or paralleling. See [how to read a transformer nameplate](/blog/how-to-read-a-transformer-nameplate).

## Where the shift matters

| Situation | Why it matters |
|---|---|
| Paralleling transformers | A 30° difference drives huge circulating currents |
| Closed-transition transfer or ties between sources | Sources must be in phase before closing |
| Differential protection (87T) | The relay must compensate for the shift and ratio |
| Revenue and check metering across a transformer | Phasing affects comparisons |
| Generators and DER | Sync check (25) must account for transformers in the path |
| Replacing a transformer | A different connection changes the phasing downstream |

## Worked example: paralleling with the wrong shift

A delta-wye 1,000 kVA unit (30° shift) is paralleled by mistake with a delta-delta 1,000 kVA unit (0° shift). Both have 5.75% impedance and the same voltage ratio.

1. The difference between two equal voltages 30° apart is 2 × sin(15°) = **0.52 per unit**.
2. The circulating current is limited only by the two impedances in series: 0.52 ÷ (0.0575 + 0.0575) = **4.5 per unit**.
3. That's 4.5 times rated current flowing between the transformers with no load connected, enough to trip protection immediately or badly overheat the windings.

See [transformer paralleling](/blog/transformer-paralleling) for the full list of paralleling conditions.

## Terminal markings and phase sequence

- **H1, H2, H3** are the high-voltage terminals; **X1, X2, X3** the low-voltage terminals; **X0** the neutral.
- With an A-B-C phase sequence connected to H1-H2-H3, the North American displacement puts the X1 voltage 30° behind H1 on a delta-wye unit.
- Swapping two primary leads reverses the rotation and changes how the shift appears. Check rotation after any reconnection.

## Single-phase polarity: additive vs subtractive

Single-phase transformers have polarity instead of a phase shift:

| Polarity | Where it's standard (IEEE C57.12.00) |
|---|---|
| Additive | Single-phase units 200 kVA and below with HV rated 8,660 V and below |
| Subtractive | All other single-phase units |

Polarity matters when single-phase units are combined into three-phase banks or paralleled. See [single-phase vs three-phase transformers](/blog/single-phase-vs-three-phase-transformers).

## Common mistakes

- Paralleling a delta-wye with a wye-wye or delta-delta unit
- Replacing a failed transformer with one of a different connection without checking the phasing of a tie or second source
- Setting differential relays without the correct phase compensation
- Assuming an imported unit follows the North American lagging convention
- Mixing additive and subtractive single-phase units in a bank

## Frequently asked questions

### Why does a delta-wye transformer have a 30° phase shift?

Delta windings see line-to-line voltage and wye windings see line-to-neutral voltage, and those differ in phase by 30°.

### Does the low side lead or lag?

Under the North American standard, the low-voltage side lags the high-voltage side by 30°.

### Can I parallel a delta-wye and a wye-wye transformer?

No. The 30° difference causes large circulating currents.

### Does phase shift affect my loads?

Not normally. Loads don't care about the absolute phase angle, only about voltage and rotation.

### What is angular displacement?

The phase angle between the high- and low-voltage line-to-neutral voltages of a three-phase transformer.

### What is additive polarity?

A single-phase connection where the HV and LV voltages add when adjacent terminals are joined. It's standard for small distribution transformers.
