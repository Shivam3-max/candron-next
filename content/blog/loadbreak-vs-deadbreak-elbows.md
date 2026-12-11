---
title: 200 A Loadbreak vs 600 A Deadbreak Elbows: Separable Connectors Explained
seoTitle: Loadbreak vs Deadbreak Elbows (200 A vs 600 A)
description: How separable insulated connectors work on padmount transformers and switchgear, the difference between 200 A loadbreak and 600 A deadbreak elbows under IEEE 386, voltage classes for Ontario systems, accessories, and safe operating practice.
date: 2026-12-12
category: transformers
keywords: loadbreak elbow, deadbreak elbow, 200 amp loadbreak elbow, 600 amp deadbreak T-body, IEEE 386 separable connectors, bushing well insert, padmount elbow connector, feed-thru insert
related: Padmount transformer guide | /blog/padmount-transformer-guide; Pad-mounted switchgear guide | /blog/pad-mounted-switchgear-guide; Padmount transformer fusing | /blog/padmount-transformer-fusing; Ontario distribution voltages | /blog/ontario-distribution-voltages
cta: See three-phase padmount transformers | /products/transformers/padmount/three-phase
---

**Elbows are shielded, insulated connectors that join medium-voltage cables to the bushings of padmount transformers and switchgear. A 200 A loadbreak elbow can be connected or disconnected energized, at up to its rated load current, using a hot stick. A 600 A deadbreak connector (a bolted T-body) carries more current but must only be connected or separated when de-energized.** Both are covered by IEEE 386. Choose them by current, by the system's phase-to-ground voltage, and by how the circuit will be switched.

## Key takeaways

- 200 A loadbreak: for transformer taps and loop feeds; can be operated under load with a hot stick.
- 600 A deadbreak: for main feeders and switchgear; bolted; de-energize before operating.
- Match the connector's phase-to-ground voltage rating to the system. 27.6 kV wye systems run at about 15.9 kV to ground.
- The interface (bushing, insert, elbow) must be compatible and rated as a set.

## Loadbreak vs deadbreak

| | 200 A loadbreak | 600 A deadbreak |
|---|---|---|
| Continuous current | 200 A | 600 A (900 A versions exist) |
| Operate energized? | Yes, make and break load current with a hot stick | No, de-energize first |
| Connection | Push-on elbow over a loadbreak bushing insert | Bolted T-body on a deadbreak bushing |
| Typical fault-close rating | About 10 kA | Not designed for fault closing |
| Typical use | Padmount transformer primaries, loop feeds, taps | Switchgear, main feeders, large transformers |
| Accessories | Feed-through inserts, parking stands, grounding elbows, elbow arresters | Loadbreak reducing taps (to add a 200 A interface), insulating plugs |

Ratings above are typical IEEE 386 values. Confirm them with the connector's data sheet.

## Voltage classes and Ontario systems

| IEEE 386 class | Maximum phase-to-ground | Fits |
|---|---|---|
| 15 kV | 8.3 kV | 4.16 kV, 8.32 kV, 12.47 kV, 13.8 kV wye systems |
| 25 kV | 15.2 kV | Up to about 26.3 kV phase-to-phase (e.g. 24.94 kV wye) |
| 35 kV | 21.1 kV | 27.6 kV and 34.5 kV wye systems |

A 27.6 kV wye system has 27.6 ÷ 1.732 = 15.9 kV phase-to-ground, above the 25 kV class limit. That's why Ontario 27.6 kV systems use connectors rated for it: usually 35 kV class, or connectors with the specific ratings the utility approves. Always use the utility's approved products for utility-owned equipment. See [Ontario distribution voltages](/blog/ontario-distribution-voltages).

## The 200 A interface

- **Bushing well:** a receptacle on the transformer
- **Bushing insert:** plugs into the well and gives the loadbreak interface. It's replaceable, which is handy after damage.
- **Integral bushing:** a one-piece loadbreak bushing; simpler, but not replaceable separately
- **Elbow:** pushes onto the insert, and has a test point for voltage indication

## Safe operating practice

- Only trained, authorized workers operate elbows, using a hot stick and the PPE the arc flash label requires. See [arc flash studies](/blog/arc-flash-study-ontario).
- Operate loadbreak elbows only within their ratings. Never operate a deadbreak connector energized.
- Check voltage with the test point or a proper tester before grounding.
- Park removed elbows on insulated parking stands, or ground them with grounding elbows.
- Don't close an elbow onto a suspected fault: the fault-close rating is limited, and the result can be violent.

## Worked example: a loop-feed padmount at 27.6 kV

A 1,000 kVA loop-feed padmount on a 27.6 kV grounded-wye system:

1. **Primary current:** 1,000 ÷ (1.732 × 27.6) = 20.9 A. The loop current through the unit is set by the downstream load, typically well under 200 A.
2. **Connector choice:** 200 A loadbreak elbows rated for the 15.9 kV phase-to-ground voltage.
3. **Loop switching:** the utility can open the loop at this unit by operating a loadbreak elbow with a hot stick, then park it on the parking stand.
4. **Surge protection:** an elbow arrester at the open point protects against reflected surges. See [MV surge arresters](/blog/surge-arresters-medium-voltage).

## Common mistakes

- Using 25 kV-class connectors on a 27.6 kV wye system
- Operating a 600 A T-body under load
- Mixing connector brands or interfaces without confirming compatibility
- Losing the cable's concentric neutral connection to the elbow's drain, which leaves the shield ungrounded
- Not cleaning and lubricating interfaces as the maker specifies, which leads to flashovers

## Frequently asked questions

### Can I pull a 200 A elbow under load?

Yes, if it's a loadbreak elbow on a loadbreak interface, within its current and voltage rating, operated with a hot stick by a trained worker.

### What is a 600 A T-body?

A bolted, deadbreak separable connector for larger cables and currents, used in switchgear and on main feeders.

### What is a bushing insert?

The replaceable part that plugs into a transformer's bushing well and provides the 200 A loadbreak interface.

### What voltage class do I need for 27.6 kV?

A rating that covers about 15.9 kV phase-to-ground, usually 35 kV class or a utility-approved rating for 27.6 kV.

### What is a feed-through insert?

An insert with two or more loadbreak interfaces, used to connect an extra cable or an arrester at a bushing.

### What standard covers elbows?

IEEE 386, Standard for Separable Insulated Connector Systems for Power Distribution Systems Rated 2.5 kV through 35 kV.
