---
title: Harmonics, IEEE 519 and Transformers: Limits, Heating and Fixes
seoTitle: Harmonics and IEEE 519 for Transformers
description: What harmonics are, the IEEE 519 voltage THD and current TDD limits at the point of common coupling, how harmonics overheat transformers and neutrals, a worked short-circuit-ratio example, and mitigation options from line reactors to K-rated and harmonic-mitigating transformers.
date: 2026-12-12
category: transformers
keywords: IEEE 519 harmonics, harmonic distortion transformer, THD vs TDD, IEEE 519 limits table, harmonics transformer heating, VFD harmonics, harmonic mitigating transformer, neutral current harmonics
related: K-factor transformers explained | /blog/k-factor-transformers-explained; Drive isolation transformers | /blog/drive-isolation-transformers; Power factor correction capacitors | /blog/power-factor-correction-capacitors; Data centre power distribution | /blog/data-centre-power-distribution
cta: Browse dry-type transformers | /products/transformers/dry-type-lv/standard
---

**Harmonics are currents and voltages at multiples of 60 Hz, produced by non-linear loads such as variable frequency drives, LED drivers, computers, chargers and UPS systems. IEEE 519 sets limits at the point of common coupling (PCC) with the utility: voltage distortion of at most 8% total (5% per harmonic) on systems of 1 kV and below, and 5% total (3% per harmonic) from 1 to 69 kV, plus current limits that depend on how stiff the supply is.** Inside the building, harmonics overheat transformers and neutrals. K-rated or harmonic-mitigating transformers, drive reactors and filters keep them in check.

## Key takeaways

- IEEE 519 applies at the PCC: the point where the utility could serve another customer, not at each load.
- Voltage limits: ≤ 1 kV: 8% THD and 5% individual; 1–69 kV: 5% THD and 3% individual. Confirm against the current edition.
- Current limits use TDD (distortion relative to the maximum demand current), and get stricter as the ratio of short-circuit current to load current falls.
- Harmonic currents raise transformer eddy-current losses roughly with the square of the harmonic order.

## THD vs TDD

| Term | Meaning | Why it matters |
|---|---|---|
| THD (total harmonic distortion) | Harmonic content ÷ the fundamental at that moment | Looks high at light load even when harmonic amps are small |
| TDD (total demand distortion) | Harmonic content ÷ the maximum demand current (IL) | IEEE 519's current limit basis; fairer at light load |
| Isc/IL | Short-circuit current ÷ maximum demand current at the PCC | Sets which current limit row applies |

## IEEE 519 current limits (120 V to 69 kV)

| Isc/IL | Odd harmonics h < 11 | 11 ≤ h < 17 | 17 ≤ h < 23 | 23 ≤ h < 35 | 35 ≤ h ≤ 50 | TDD |
|---|---|---|---|---|---|---|
| < 20 | 4.0% | 2.0% | 1.5% | 0.6% | 0.3% | 5% |
| 20–50 | 7.0% | 3.5% | 2.5% | 1.0% | 0.5% | 8% |
| 50–100 | 10.0% | 4.5% | 4.0% | 1.5% | 0.7% | 12% |
| 100–1,000 | 12.0% | 5.5% | 5.0% | 2.0% | 1.0% | 15% |
| > 1,000 | 15.0% | 7.0% | 6.0% | 2.5% | 1.4% | 20% |

Even harmonics are limited to 25% of the odd-harmonic values. Check the current edition of IEEE 519 for the exact table and its conditions.

## What harmonics do to transformers

- **Extra heating:** eddy-current losses in the windings rise with the square of the harmonic order. A 5th harmonic current causes about 25 times the eddy loss of the same current at 60 Hz.
- **Neutral overload:** in 120/208 V systems, triplen harmonics (3rd, 9th…) from single-phase electronics add in the neutral instead of cancelling. Neutral current can reach about 1.7 times phase current.
- **Delta circulation:** triplens circulate in a delta primary, adding heat but keeping them off the 600 V system.
- **Noise and vibration:** higher audible noise. See [transformer noise](/blog/transformer-noise-sound-levels).
- **Capacitor resonance:** power factor capacitors can resonate with the transformer at a harmonic and amplify it. See [power factor correction](/blog/power-factor-correction-capacitors).

## Worked example: which limit applies?

A plant is fed from a utility-owned 1,000 kVA, 600 V transformer with 5.75% impedance. The PCC is the 600 V service.

1. **Short-circuit current (infinite source):** full-load current 962 A ÷ 0.0575 = 16.7 kA.
2. **Maximum demand current (IL),** from 12 months of demand data: 800 A.
3. **Isc/IL** = 16,700 ÷ 800 = 21 → the 20–50 row.
4. **Limits:** TDD 8%; 5th and 7th harmonics each at most 7%.

A survey measures 14% TDD at peak, from a large bank of six-pulse drives. Adding line reactors and a passive filter on the largest drives brings it to about 7%.

## Mitigation options

| Option | Effect | Fits when |
|---|---|---|
| Line reactors or DC chokes on drives | Cut drive current distortion substantially | Every drive installation; cheapest first step |
| Multi-pulse drives (12- or 18-pulse) | Cancel the 5th and 7th | Large drives |
| Active front-end drives | Very low distortion | Large or critical drives |
| Passive harmonic filters | Absorb specific harmonics | Groups of drives |
| Active harmonic filters | Inject cancelling current | Mixed, changing loads |
| K-rated transformers | Tolerate harmonic heating | Electronic loads. See [K-factor transformers](/blog/k-factor-transformers-explained). |
| Harmonic-mitigating (phase-shifting) transformers | Cancel harmonics between transformers | 120/208 V IT and office loads |
| Oversized neutral | Carry triplen current | 120/208 V panels with electronic loads |

## Common mistakes

- Applying IEEE 519 limits at each drive instead of at the PCC
- Reporting THD at light load, which overstates the problem
- Adding power factor capacitors to a harmonic-rich system without a resonance check
- Using a standard transformer on heavy electronic loads without derating or a K-rating
- Sizing the 120/208 V neutral for phase current only

## Sources

- [IEEE 519-2022: Standard for Harmonic Control in Electric Power Systems](https://standards.ieee.org/ieee/519/10677/)

## Frequently asked questions

### What is the IEEE 519 voltage THD limit?

At 1 kV and below, 8% total and 5% for any single harmonic. From 1 kV to 69 kV, 5% total and 3% per harmonic.

### Where does IEEE 519 apply?

At the point of common coupling with the utility, not at individual equipment.

### What is TDD?

Total demand distortion: harmonic current as a percentage of the maximum demand load current, not the instantaneous current.

### Do VFDs cause harmonics?

Yes. Six-pulse drives draw strongly distorted current, mainly 5th and 7th harmonics. Reactors and filters reduce it.

### What transformer should feed harmonic loads?

A K-rated or harmonic-mitigating transformer, or a standard unit derated for the harmonic content.

### Do harmonics affect power factor?

Yes. Distortion lowers true power factor even when the displacement power factor looks fine.
