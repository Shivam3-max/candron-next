---
title: Neutral Grounding Resistors: Sizing, Time Ratings and Monitoring
seoTitle: Neutral Grounding Resistor (NGR) Sizing Guide
description: How neutral grounding resistors limit ground-fault current on 600 V and medium-voltage systems, high- vs low-resistance grounding, sizing the ohms and current against charging current, time ratings under IEEE C57.32, grounding transformers for delta systems, and resistor monitoring.
date: 2026-12-12
category: switchgear
keywords: neutral grounding resistor, NGR sizing, high resistance grounding 600V, low resistance grounding 13.8 kV, grounding resistor time rating, system charging current, grounding transformer zigzag, NGR monitor
related: Solidly grounded vs high-resistance grounding | /blog/solidly-grounded-vs-high-resistance-grounding; Ground fault protection | /blog/ground-fault-protection-services-canada; Delta vs wye transformers | /blog/delta-vs-wye-transformer; Surge arresters (MV) | /blog/surge-arresters-medium-voltage
cta: See grounding transformers | /products/transformers/dry-type-mv/grounding-transformer
---

**A neutral grounding resistor (NGR) connects a transformer or generator neutral to ground through a resistance. It limits ground-fault current to a chosen value: a few amps with high-resistance grounding (HRG), commonly on 600 V systems, so the process keeps running and an alarm sounds; or hundreds of amps with low-resistance grounding (LRG) on medium-voltage systems, so relays trip the fault quickly while damage stays limited.** Size the current above the system's charging current and choose a time rating to match the protection. Delta systems with no neutral need a grounding transformer to create one.

## Key takeaways

- Resistance = phase-to-neutral voltage ÷ chosen fault current.
- HRG (typically 1–10 A) keeps running on the first ground fault; LRG (typically 100–1,000 A) trips.
- The resistor's let-through current must exceed the system's capacitive charging current, or transient overvoltages can occur.
- Time rating: continuous for HRG alarm-only systems; typically 10 seconds for LRG systems that trip.

## HRG vs LRG

| | High-resistance grounding | Low-resistance grounding |
|---|---|---|
| Typical systems | 600 V and 4.16 kV industrial | 4.16 kV to 27.6 kV |
| Fault current | About 1–10 A | About 100–1,000 A |
| On first ground fault | Alarm, keep running, locate fault | Relay trips the feeder |
| Time rating | Continuous (or extended) | Typically 10 s |
| Line-to-neutral loads | Not allowed (no 347 V loads on an HRG system) | Not typical at MV |
| Benefit | Process continuity, low arc flash from ground faults | Limits damage and transient overvoltage |

See [solidly grounded vs high-resistance grounding](/blog/solidly-grounded-vs-high-resistance-grounding) for the system-level choice.

## Sizing the resistor

1. **Pick the fault current.** HRG: just above the charging current. LRG: high enough for reliable relay pickup, low enough to limit damage.
2. **Resistance:** R = V(phase-to-neutral) ÷ I.
3. **Power during a fault:** P = V(phase-to-neutral) × I.
4. **Time rating:** continuous, 10 s, 60 s or 10 min per IEEE C57.32, matched to the protection and alarm scheme.

| System | Fault current | Resistance | Power during fault |
|---|---|---|---|
| 600 V (347 V to neutral), HRG | 5 A | 347 ÷ 5 = 69.4 Ω | 1.7 kW, continuous |
| 4.16 kV (2.4 kV to neutral), LRG | 200 A | 2,402 ÷ 200 = 12.0 Ω | 480 kW for 10 s |
| 13.8 kV (7.97 kV to neutral), LRG | 400 A | 7,967 ÷ 400 = 19.9 Ω | 3.2 MW for 10 s |

## Charging current

All cables and motor windings have capacitance to ground. During a ground fault, that capacitance drives a charging current (3I₀c) into the fault. For HRG, the resistor current must be at least equal to the charging current, or arcing ground faults can drive transient overvoltages. Measure it on site or estimate it from cable and motor data. 600 V systems often have charging currents of 1–3 A, which is why 5 A HRG is common.

## No neutral? Use a grounding transformer

Delta-connected transformer secondaries, or delta systems in general, have no neutral to ground. A grounding transformer (zigzag, or wye-broken-delta) creates one:

- The NGR connects from the grounding transformer's neutral to ground.
- Size the grounding transformer for the fault current and the time rating, not for continuous load.

See [delta vs wye transformers](/blog/delta-vs-wye-transformer).

## Monitoring the resistor

An open NGR (broken element or loose connection) silently turns the system into an ungrounded one, with transient overvoltage risk and no fault detection. NGR monitors check resistor continuity and alarm or trip on failure. They're a good idea on HRG systems and are often required in mining and other critical sites.

## Worked example: converting a 600 V plant to HRG

A plant with a 2,000 kVA, 13.8 kV to 600Y/347 V transformer wants to keep running through ground faults.

1. Charging current measured at 2.1 A, so choose 5 A HRG.
2. Resistor: 347 ÷ 5 = 69.4 Ω, continuous rating.
3. Move all 347 V lighting to 120/208 V or 600 V fixtures, because HRG doesn't allow line-to-neutral loads.
4. Add an HRG panel with a pulsing feature to help locate faults, and an NGR monitor.
5. Update the arc flash study. Ground faults no longer escalate as easily, but phase-to-phase faults are unchanged. See [arc flash studies](/blog/arc-flash-study-ontario).

## Common mistakes

- HRG current set below the charging current
- 347 V line-to-neutral loads left on an HRG system
- A 10-second resistor on a system that only alarms (it needs a continuous rating)
- No monitor, so an open resistor goes unnoticed
- Leaving a first ground fault unrepaired for weeks. A second fault on another phase is a phase-to-phase fault.

## Frequently asked questions

### What size neutral grounding resistor do I need?

Resistance = phase-to-neutral voltage ÷ chosen fault current. For a 600 V system at 5 A, about 69 Ω.

### What is the difference between HRG and LRG?

HRG limits ground faults to a few amps so the system keeps running. LRG limits them to hundreds of amps and trips quickly.

### What is the time rating of an NGR?

How long it can carry its rated current without overheating: continuous, 10 s, 60 s, 10 min or extended, per IEEE C57.32.

### Can I use HRG with 347 V lighting?

No. HRG doesn't allow line-to-neutral loads, so 347 V lighting must move to another system.

### Why does charging current matter?

If the resistor current is below the charging current, arcing ground faults can cause dangerous transient overvoltages.

### What is a zigzag grounding transformer?

A transformer that creates a neutral point on a delta system, so it can be grounded through an NGR.
