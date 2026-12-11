---
title: Voltage Drop and the Canadian Electrical Code: Limits, Formulas and Examples
seoTitle: Voltage Drop Limits in the CE Code (Rule 8-102)
description: The Canadian Electrical Code voltage drop limits (3% feeder or branch circuit, 5% total under Rule 8-102), the load to use, single- and three-phase formulas, and worked examples at 120 V, 347 V, 208 V and 600 V.
date: 2026-12-12
category: codes-standards
keywords: voltage drop Canadian Electrical Code, CEC voltage drop 8-102, voltage drop calculation Canada, voltage drop 3% 5%, voltage drop formula three phase, voltage drop 600V feeder, ESA voltage drop bulletin, long cable run voltage drop
related: Why Canada uses 347/600V | /blog/why-canada-uses-347-600v; Busway vs cable | /blog/busway-vs-cable; 208V vs 240V | /blog/208v-vs-240v; Transformer tap changers | /blog/transformer-tap-changers-detc-vs-oltc
cta: Browse 600V dry-type transformers | /products/transformers/dry-type-lv/standard
---

**The Canadian Electrical Code (Rule 8-102) limits voltage drop to 3% in a feeder or a branch circuit, and to 5% in total from the supply side of the consumer's service to the point of use. Base the calculation on the connected load if it's known; otherwise use 80% of the rating of the overcurrent device protecting the circuit.** In practice, long runs at 120 V and 208 V hit the limit long before ampacity does, which is one reason Canadian buildings distribute at 600 V.

## Key takeaways

- 3% maximum in any feeder or branch circuit, 5% maximum in total (CE Code Rule 8-102; ESA Bulletin 8-6-5 explains how Ontario applies it).
- Use connected load, or 80% of the breaker or fuse rating when the load isn't known.
- Three-phase: VD = √3 × I × L × Z. Single-phase: VD = 2 × I × L × Z.
- Higher voltage means less current for the same load, and a smaller percentage drop. 600 V feeders go far further than 208 V feeders.

## The limits

| Portion | Maximum voltage drop |
|---|---|
| Feeder (service to panel) | 3% |
| Branch circuit (panel to the furthest outlet) | 3% |
| Total, service to point of use | 5% |

Rule numbers and details change between code editions and provincial amendments. Confirm them in the edition in force (in Ontario, the OESC) and with ESA.

## Formulas

| System | Voltage drop | Notes |
|---|---|---|
| Single-phase, two-wire | VD = 2 × I × L × Z | L in km, Z in Ω/km, current there and back |
| Three-phase | VD = √3 × I × L × Z | Line-to-line drop |
| Percentage | %VD = VD ÷ nominal voltage × 100 | Use line-to-line for three-phase |

Z is the effective impedance of the conductor at the load's power factor, which combines resistance and reactance. The CE Code's Appendix D tables and cable makers' data give the values, or the distances for a 1% drop.

## Worked examples

Effective impedances used below (copper, in conduit, approximate): 12 AWG 6.5 Ω/km, 10 AWG 4.1 Ω/km, 1/0 AWG 0.36 Ω/km.

**1. 120 V receptacle circuit, 12 A connected load, 20 m, 12 AWG**

VD = 2 × 12 × 0.020 × 6.5 = 3.1 V → 3.1 ÷ 120 = **2.6%**. Within 3%.

**2. 347 V lighting circuit, 16 A, 60 m, 10 AWG**

VD = 2 × 16 × 0.060 × 4.1 = 7.9 V → 7.9 ÷ 347 = **2.3%**. At 120 V, the same lighting would need about three times the current and fail the limit easily.

**3. Three-phase feeder, 100 A, 120 m, 1/0 AWG**

VD = 1.732 × 100 × 0.120 × 0.36 = 7.5 V.

| System voltage | Voltage drop | Result |
|---|---|---|
| 600 V | 7.5 ÷ 600 = 1.25% | Passes |
| 208 V | 7.5 ÷ 208 = 3.6% | Fails 3% |

The same conductor and current pass at 600 V and fail at 208 V. That's why long feeders run at 600 V, with a [600–208Y/120 V transformer](/blog/600v-to-208v-transformer) near the loads.

## How to fix excessive voltage drop

| Fix | When it fits |
|---|---|
| Larger conductors | Short to medium runs; the simplest fix |
| Distribute at a higher voltage, transform near the load | Long runs to 208 V or 120 V loads |
| Move the panel closer to the loads | New construction |
| Split the load across more circuits | Branch circuits |
| Transformer taps | Steady low voltage at the transformer; taps don't fix drop that varies with load. See [tap changers](/blog/transformer-tap-changers-detc-vs-oltc). |
| Power factor correction | Feeders with poor PF; reduces current |

## Common mistakes

- Checking ampacity only and forgetting voltage drop on long runs
- Using the breaker rating instead of 80% of it (or the connected load)
- Using DC resistance for large conductors where reactance matters
- Forgetting the feeder drop when checking the 5% total
- Not checking motor starting dip, which is separate from steady-state drop. See [motor starting](/blog/motor-starting-transformer-voltage-dip).

## Sources

- [ESA Bulletin 8-6-5: voltage drop](https://esasafe.com/assets/files/esasafe/pdf/Electrical_Safety_Products/Bulletins/08-06-5.pdf)
- [ESA: Ontario Electrical Safety Code](https://esasafe.com/role/oesc/)

## Frequently asked questions

### What is the maximum voltage drop allowed in Canada?

3% in a feeder or branch circuit, and 5% in total from the service to the point of use, under CE Code Rule 8-102.

### What current do I use for voltage drop?

The connected load if known. Otherwise 80% of the rating of the overcurrent device protecting the circuit.

### Does voltage drop apply to the utility side?

No. The limits start at the supply side of the consumer's service.

### Is voltage drop a safety rule?

It's a performance rule in the code: low voltage makes motors run hot, lights dim and electronics misbehave.

### How do I calculate voltage drop for three-phase?

VD = √3 × current × length × conductor impedance. Divide by the line-to-line voltage for the percentage.

### Can I use aluminum conductors?

Yes, but aluminum has higher resistance, so it needs a larger size for the same voltage drop.
