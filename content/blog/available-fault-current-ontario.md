---
title: Available Fault Current: Utility Letters, Transformer Impedance and Equipment Ratings
seoTitle: Available Fault Current Explained (Ontario)
description: What available fault current is, how to get the utility's figure in Ontario, how transformer kVA and impedance set fault current at the secondary, worked examples, and how to check breaker interrupting ratings and equipment short-circuit ratings.
date: 2026-12-09
category: switchgear
keywords: available fault current, available fault current letter, short circuit current utility Ontario, transformer fault current calculation, SCCR, interrupting rating, fault current at transformer secondary, infinite bus fault current
related: Transformer impedance explained | /blog/transformer-impedance-explained; Selective coordination explained | /blog/selective-coordination-explained; MCCB vs ICCB vs power circuit breakers | /blog/mccb-vs-iccb-vs-power-circuit-breaker; Fault current calculator | /resources/fault-current-calculator
cta: Use the fault current calculator | /resources/fault-current-calculator
---

**Available fault current is the maximum current that would flow into a bolted short circuit at a given point. Every breaker, fuse, switchboard and piece of equipment there must be rated for it. At a transformer secondary it is set mainly by the transformer's kVA and impedance: roughly the full-load current divided by the per-unit impedance.** Get the utility's figure for the primary side, calculate down to each bus, and recheck whenever the utility or a transformer changes.

## Key takeaways

- Quick estimate at a secondary (infinite primary): I_sc ≈ full-load current ÷ (%Z ÷ 100).
- A 1,000 kVA, 600 V, 5.75% Z transformer gives about 16.7 kA. A 2,000 kVA unit with the same impedance gives about 33.5 kA.
- A larger transformer, or one with lower impedance, raises fault current. Replacements can make existing gear underrated.
- Interrupting ratings and short-circuit current ratings (SCCR) must equal or exceed the available fault current at each point.

## Where does the utility's figure come from?

The utility can provide the available fault current (or fault MVA) and X/R ratio at your service point. In Ontario, ask your local utility (Toronto Hydro, Alectra, Hydro One and others) during design. They often quote maximum future values, so your equipment stays adequate as their system grows. For customer-owned substations, the utility gives the value at the medium-voltage connection. See [customer-owned substations](/blog/customer-owned-substation-ontario).

## The transformer sets most of it

At a transformer secondary, the transformer's impedance limits fault current. Assuming an infinite source (a conservative estimate):

| Transformer | Secondary | %Z | Full-load current | Approx. fault current |
|---|---|---|---|---|
| 150 kVA dry-type | 208 V | 4.5% | 416 A | 9.3 kA |
| 500 kVA | 600 V | 5.75% | 481 A | 8.4 kA |
| 1,000 kVA | 600 V | 5.75% | 962 A | 16.7 kA |
| 2,000 kVA | 600 V | 5.75% | 1,925 A | 33.5 kA |
| 2,500 kVA | 600 V | 5.75% | 2,406 A | 41.8 kA |

Real values are lower once source impedance and cables are included. Motor contribution adds to them. Use the [fault current calculator](/resources/fault-current-calculator) or a full study.

## Worked example: replacing a transformer

A plant replaces a failed 1,500 kVA, 600 V transformer (6.5% Z) with a stock 2,000 kVA unit at 5.75% Z.

- Old: 1,443 A ÷ 0.065 = 22.2 kA
- New: 1,925 A ÷ 0.0575 = 33.5 kA

The existing switchboard is rated 25 kA, so it's now underrated. The options are a transformer with higher impedance, current-limiting fuses, a series-rated combination where allowed, or new gear. See [transformer impedance](/blog/transformer-impedance-explained) and [emergency replacement](/blog/emergency-transformer-replacement-ontario).

## Ratings to check at each point

- **Interrupting rating** of breakers and fuses (kA)
- **Short-circuit current rating (SCCR)** of switchboards, panels, MCCs, control panels and equipment
- **Withstand ratings** of bus, transfer switches and busway
- **Coordination:** protective devices must still coordinate at the new fault level. See [selective coordination](/blog/selective-coordination-explained).
- **Arc-flash labels:** incident energy changes with fault current, so update the arc-flash study. See [arc flash and CSA Z462](/blog/arc-flash-csa-z462).

## Frequently asked questions

### How do I get the available fault current from Toronto Hydro?

Ask through your service application or your utility contact. The utility provides the fault level and X/R ratio at the service point for your design.

### How do I calculate fault current at a transformer?

For a quick estimate, divide the secondary full-load current by the per-unit impedance (%Z ÷ 100). For design, use a study that includes source impedance, cables and motors.

### What happens if equipment is underrated?

A fault may exceed what the breaker can interrupt or the equipment can withstand, risking failure, fire or injury. Underrated equipment must be corrected.

### Does a bigger transformer increase fault current?

Usually yes. More kVA, or lower impedance, means higher available fault current downstream.
