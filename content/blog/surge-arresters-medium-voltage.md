---
title: Medium-Voltage Surge Arresters: MCOV, Classes and Placement
seoTitle: Medium-Voltage Surge Arresters: MCOV and Selection
description: How to select medium-voltage surge arresters for transformers, switchgear and cable systems, covering MCOV and duty-cycle ratings for 4.16 to 27.6 kV systems, distribution vs station class, riser-pole and open-point arresters, and lead length.
date: 2026-12-12
category: switchgear
keywords: surge arrester MCOV, medium voltage surge arrester, lightning arrester transformer, distribution class vs station class arrester, riser pole arrester, 27.6 kV arrester rating, 13.8 kV arrester rating, elbow arrester
related: Surge protective devices Type 1 vs Type 2 | /blog/surge-protective-devices-type-1-vs-type-2; Transformer BIL | /blog/transformer-bil-basic-impulse-level; Loadbreak vs deadbreak elbows | /blog/loadbreak-vs-deadbreak-elbows; Customer-owned substations | /blog/customer-owned-substation-ontario
cta: See switchgear options | /products/switchgear
---

**A medium-voltage surge arrester limits lightning and switching surges to a level below the insulation strength (BIL) of the transformer or switchgear it protects. Choose it so its maximum continuous operating voltage (MCOV) is above the highest steady voltage it will see, which on a grounded-wye system is the phase-to-ground voltage plus a margin. Then pick a class with enough energy capability and mount it as close to the equipment as possible.** Low-voltage SPDs protect the building's electronics. MV arresters protect the transformer and cable system upstream.

## Key takeaways

- MCOV must exceed the maximum continuous phase-to-ground voltage (grounded systems) or phase-to-phase voltage (ungrounded or impedance-grounded systems).
- Classes from lowest to highest energy: distribution (normal, heavy, riser pole), intermediate, station (IEEE C62.11).
- Protective margin: the arrester's protective level should be well below the equipment's BIL.
- Keep leads short. Every metre of lead adds voltage during a fast surge.

## Arrester ratings explained

| Rating | Meaning |
|---|---|
| Duty-cycle rating (kV) | The traditional arrester voltage rating, e.g. 10 kV or 21 kV |
| MCOV (kV) | Maximum continuous voltage the arrester can withstand indefinitely |
| Protective level | Voltage across the arrester during a standard surge |
| Energy class | How much surge energy it can absorb |
| Temporary overvoltage (TOV) | How long it tolerates voltage above MCOV, e.g. during a ground fault |

## Typical ratings for Ontario systems (grounded wye)

| System | Phase-to-ground | Typical duty cycle / MCOV |
|---|---|---|
| 4.16 kV | 2.4 kV | 3 kV / 2.55 kV |
| 8.32 kV | 4.8 kV | 6 kV / 5.1 kV |
| 13.8 kV | 7.97 kV | 10 kV / 8.4 kV |
| 27.6 kV | 15.9 kV | 21 kV / 17.0 kV |

These are common choices for effectively grounded systems. Ungrounded, delta or resistance-grounded systems need MCOV close to the phase-to-phase voltage, because the unfaulted phases rise to that level during a ground fault. The utility's standard, or a study, sets the final rating. See [Ontario distribution voltages](/blog/ontario-distribution-voltages).

## Arrester classes

| Class | Typical use |
|---|---|
| Distribution, normal duty | Overhead transformers |
| Distribution, heavy duty | Exposed overhead lines and high-lightning areas |
| Riser pole | Overhead-to-underground transitions protecting cable |
| Intermediate | Small substations, larger customer equipment |
| Station | Substation transformers and switchgear |

## Where to place them

- **At the transformer:** on the primary bushings, or with elbow arresters on padmounts
- **At riser poles:** where an overhead line feeds an underground cable, to protect the cable and the equipment at its far end
- **At the open point of a cable loop:** surges reflect and nearly double at an open cable end. An elbow arrester there protects the cable and the last transformer.
- **At switchgear incomers:** where the supply comes from overhead lines or long cables

## Lead length matters

During a fast surge, connecting leads add about 1–2 kV per metre (depending on the surge's rate of rise) on top of the arrester's protective level. Mount arresters directly at the terminals, with the ground lead short and bonded to the equipment tank or frame.

## Worked example: protecting a 27.6 kV padmount

A customer-owned 2,500 kVA padmount is fed by underground cable from a riser pole on a 27.6 kV grounded-wye line.

1. **MCOV:** phase-to-ground 15.9 kV, with about 5% voltage regulation → about 16.7 kV, so a 21 kV duty-cycle arrester with 17.0 kV MCOV.
2. **Riser pole:** riser-pole class arresters protect the cable termination.
3. **Transformer:** elbow arresters on the primary, because the padmount sits at the open end of the cable.
4. **Margin:** compare the arrester's protective level plus lead voltage against the transformer's BIL (typically 125 or 150 kV for this class). See [transformer BIL](/blog/transformer-bil-basic-impulse-level).

## Common mistakes

- Choosing MCOV from the phase-to-ground voltage on an ungrounded or resistance-grounded system
- Long, looping ground leads that add kilovolts during a surge
- No arrester at the open point of a cable loop
- Assuming building SPDs protect the MV transformer. They don't. See [SPDs](/blog/surge-protective-devices-type-1-vs-type-2).
- Not replacing arresters after a failure. A failed arrester's disconnector has operated, and the unit no longer protects.

## Frequently asked questions

### What is MCOV?

Maximum continuous operating voltage: the highest voltage the arrester can carry continuously without damage.

### What arrester rating do I need for 13.8 kV?

On a grounded-wye 13.8 kV system, typically a 10 kV duty-cycle arrester with 8.4 kV MCOV. Confirm with the utility.

### What arrester rating do I need for 27.6 kV?

Typically 21 kV duty cycle with 17.0 kV MCOV on a grounded-wye system, subject to the utility's standard.

### Is a lightning arrester the same as a surge arrester?

Yes. "Lightning arrester" is the older name. Modern metal-oxide arresters handle both lightning and switching surges.

### Why put an arrester at the end of a cable?

Surges reflect at an open cable end and can nearly double in voltage. An arrester there protects the cable and the last transformer.

### How do I know an arrester has failed?

Many have a ground-lead disconnector that separates visibly on failure. Inspect them regularly and replace any that have operated.
