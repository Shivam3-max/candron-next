---
title: EV Charging in Ontario Condos: Electrical Capacity, Load Management and Transformers
seoTitle: EV Charging in Ontario Condos: Electrical Guide
description: The electrical side of EV charging in Ontario condominiums, covering the owner application and 60-day board response, building load data, EV energy management systems (EVEMS), when a new transformer is needed and how to size it, with a worked example.
date: 2026-12-09
category: project-planning
keywords: EV charging condo Ontario, condo EV load study, EV ready condo electrical capacity, condo EV charger application Ontario, EVEMS condo, EV charging transformer condo, condo parking garage EV charging electrical, 208V EV charger condo
related: Electrical load study | /blog/electrical-load-study-30-day; 208V vs 240V | /blog/208v-vs-240v; 600V to 208V transformer guide | /blog/600v-to-208v-transformer; EV fleet charging infrastructure | /blog/ev-fleet-charging-electrical-infrastructure
cta: Browse dry-type transformers for EV panels | /products/transformers/dry-type-lv/standard
---

**Ontario condo owners can apply to install EV charging, and the board must respond within 60 days or the application is deemed approved (Ontario Regulation 48/01 under the Condominium Act). The real constraint is electrical: most condos have a 347/600 V service with chargers fed at 208 V, so the questions are how much spare capacity the service has, whether an EV energy management system (EVEMS) can share it, and whether a dedicated 600–208 V transformer is needed.** Start with 12 months of demand data and a building-wide plan, not one charger at a time.

## Key takeaways

- The owner applies in writing, the board responds within 60 days (or it's deemed approved), and an agreement follows within 90 days of the response.
- Use the building's 12-month utility demand data to find spare capacity before assuming an upgrade.
- An EVEMS lets many chargers share a fixed capacity. The CE Code allows the managed load to be used in the calculation.
- Building-wide EV readiness usually means a dedicated 600–208Y/120 V transformer and EV panels in the garage.

## The approval process (owner and board)

1. The owner submits a written application describing the installation, with drawings and scope.
2. The board responds within 60 days: approve, approve with a different manner or location, or reject with reasons. No response means the application is deemed approved.
3. The owner and the corporation sign an agreement within 90 days, covering costs, maintenance and insurance.
4. Disputes go to mediation and arbitration under the Condominium Act.

The Condominium Authority of Ontario publishes a guide and standard forms. See Sources below.

## How much capacity does the building have?

- **12-month demand data** from the utility shows the actual peak. The CE Code allows it as the basis for adding load.
- **Garage panels and transformers** often have more headroom than the main service.
- **Seasonal peaks:** electric heat or cooling sets the peak. Charging overnight avoids it.

See [electrical load studies](/blog/electrical-load-study-30-day).

## What does an EVEMS do?

An EV energy management system monitors the load and limits charging so the total never exceeds a set capacity. The chargers share the available power: when many cars charge at once, each gets less; overnight, all cars still fill up.

| | Uncontrolled | With EVEMS |
|---|---|---|
| 40 chargers at 6.7 kW (208 V, 32 A) | 268 kW connected | Capped at, for example, 100 kW |
| Transformer needed | About 300 kVA or more | About 150 kVA |
| Service upgrade | Likely | Often avoided |

## When does a condo need a new transformer?

Most Ontario condos have a 347/600 V service, while Level 2 chargers in garages run at 208 V. A building-wide program usually adds:

1. A 600 V feeder from the main switchboard (if capacity allows)
2. A dedicated 600–208Y/120 V dry-type transformer for EV loads. See the [600 V to 208 V guide](/blog/600v-to-208v-transformer).
3. EV distribution panels, with an EVEMS controlling the chargers
4. Metering or billing per charger

## Worked example: 40-stall garage

A 200-unit condo has a 1,600 A, 600 V service. Twelve months of data show a 780 A peak in winter. The board plans 40 Level 2 chargers.

- **Spare capacity:** 1,600 A − (780 A × 1.25 margin) = 625 A at 600 V, about 650 kVA available.
- **Uncontrolled load:** 40 × 6.7 kW = 268 kW. That fits, but it uses capacity needed for future electrification.
- **Chosen design:** an EVEMS capped at 120 kW, so a 150 kVA, 600–208Y/120 V transformer feeding two EV panels. The service is unchanged, and capacity is kept for heat pumps later.
- **Charging time:** 120 kW shared across 40 cars overnight gives about 3 kW per car over 10 hours, or about 30 kWh each. That's enough for most daily driving.

## Who pays?

It depends on the agreement. Owners often pay for their own chargers and circuits. Corporations may fund shared infrastructure (the transformer, panels and EVEMS) and recover the cost through user fees.

## Sources

- [Condominium Authority of Ontario: electric vehicle charging systems](https://www.condoauthorityontario.ca/resource/electric-vehicle-charging-systems/)
- [O. Reg. 48/01 and related regulations under the Condominium Act, 1998](https://www.ontario.ca/laws/regulation/r18114)
- [ESA: Ontario Electrical Safety Code](https://esasafe.com/role/oesc/)

## Frequently asked questions

### Can my condo board refuse an EV charger?

The board can reject an application, but it must give reasons and respond within 60 days. Otherwise the application is deemed approved.

### Do we need a load study for EV chargers?

Usually yes. Twelve months of utility demand data, sometimes with a 30-day recording on the garage feeders, shows how much capacity is available.

### What is EVEMS?

An EV energy management system: it controls charging so the total load stays within a set limit, letting more chargers share existing capacity.

### Why do condo EV chargers charge slower?

Condo garages are usually 208 V, so a 32 A charger gives about 6.7 kW instead of 7.7 kW at 240 V. Load management may reduce it further at busy times.
