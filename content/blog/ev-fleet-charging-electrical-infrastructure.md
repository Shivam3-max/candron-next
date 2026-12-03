---
title: EV Fleet Charging: Planning the Electrical Infrastructure for a Depot
seoTitle: EV Fleet Charging: Electrical Planning Guide
description: How to plan power for an electric fleet depot in Canada — estimating load from vehicles and duty cycles, Level 2 vs DC fast chargers, load management (EVEMS), sizing the transformer and switchboard, utility connection lead times, and building for future growth.
date: 2026-12-03
category: project-planning
keywords: EV fleet charging electrical, EV charger transformer sizing, fleet depot charging infrastructure, electric bus depot power, DC fast charger electrical requirements, EVEMS load management, EV charging switchboard, electric truck charging Canada
related: Three-phase padmount transformers | /products/transformers/padmount/three-phase; Switchboards | /products/switchboards; Transformer kVA calculator | /resources/kva-calculator; Long-lead equipment planner | /resources/lead-time-planner
cta: Size the transformer with the kVA calculator | /resources/kva-calculator
---

**The electrical plan for an EV fleet depot starts with energy, not chargers: how many kWh each vehicle needs per day, and how many hours it has to recharge.** That sets the charging power, and with load management it decides the size of the utility service, transformer and switchboard. For most fleets the transformer and the utility connection are the longest-lead items, often longer than the vehicles themselves, so electrical planning should start as soon as the fleet plan does.

## Step 1: estimate the energy and power

| Input | Example (20 delivery vans) |
|---|---|
| Daily distance per vehicle | 150 km |
| Energy use | about 0.35 kWh/km in winter |
| Energy per vehicle per day | 150 × 0.35 = 52.5 kWh |
| Charging window | 10 hours overnight |
| Average power per vehicle | 52.5 ÷ 10 ≈ 5.3 kW, plus losses ≈ 6 kW |
| Fleet average power | 20 × 6 = 120 kW |

Canadian winters raise energy use substantially, from cabin heating and battery conditioning, so size for winter, not summer.

In this example, 20 Level 2 chargers at 11–19 kW would be more than enough. Because no van needs full power for the whole night, **load management** can keep the peak demand near the 120 kW average instead of 20 × 19 kW = 380 kW.

## Step 2: choose the charger mix

| Charger | Typical power | Typical supply | Best for |
|---|---|---|---|
| Level 2 (AC) | 7–19 kW | 208 V or 240 V single-phase | Overnight depot charging, light vehicles |
| DC fast charger | 50–150 kW | 600 V three-phase (or 480 V) | Quick top-ups, heavier vehicles |
| High-power DC | 150–350 kW and up | 600 V three-phase, often from a dedicated transformer | Transit buses, heavy trucks, short dwell times |

Many depots use mostly Level 2 for overnight charging, plus a few DC fast chargers for vehicles that need a quick turnaround. Electric bus and heavy truck depots often need megawatt-scale service.

## Step 3: use load management

The Canadian Electrical Code allows an **electric vehicle energy management system (EVEMS)** to limit total charging load. That can let you size the service and transformer for the managed load rather than the sum of every charger's nameplate. Smart charging software can:

- Share available power across vehicles based on departure times and state of charge
- Keep demand below a set limit, reducing utility demand charges
- Shift charging into lower-cost hours, where time-of-use rates apply

Confirm with your engineer and inspector how the managed load can be used in the service calculation.

## Step 4: size the electrical equipment

- **Transformer:** sized for the managed peak load plus building loads and growth. A depot with 1 MW of managed charging plus 200 kW of building load might use a 1,500 kVA padmount, leaving room for growth. Use our [kVA calculator](/resources/kva-calculator) and the [full-load current chart](/blog/transformer-full-load-current-chart).
- **Switchboard:** feeders for charger panels and DC chargers, metering, and ground-fault protection where required. Leave spare feeder spaces.
- **Distribution:** step-down transformers to 208 V or 240 V for Level 2 chargers, or 600 V feeders directly to DC chargers.
- **Harmonics:** many chargers are power-electronic loads. Check harmonic distortion, especially with large numbers of DC chargers. See [K-factor transformers](/blog/k-factor-transformers-explained).

## Step 5: plan the utility connection early

New or upgraded utility services for depots can take many months, depending on local grid capacity and whether upstream upgrades are needed. Start the utility application early, share the charging schedule and load management plan, and ask about rate options for EV charging. Order the padmount transformer and switchboard early as well. Use the [long-lead equipment planner](/resources/lead-time-planner) to set order dates.

## Build for growth

Fleets usually electrify in phases. Install **conduit, pads and switchboard capacity** for the final fleet size in the first phase, even if only some chargers go in. Digging up a depot yard twice costs far more than putting in empty conduits once.

## Frequently asked questions

### What size transformer do I need for EV fleet charging?

It depends on the managed peak charging load plus other loads and growth. Estimate daily energy per vehicle, divide by the charging window, add losses and building load, then size the transformer from the total.

### Do I need DC fast chargers for a fleet?

Not always. Vehicles that park overnight can usually charge on Level 2. DC fast chargers are for vehicles with short dwell times or very large batteries.

### What is EVEMS?

An electric vehicle energy management system. It controls charger output so the total load stays within a set limit, and the Canadian Electrical Code allows it to be used in sizing the electrical service.

### How long does it take to get power for a fleet depot?

The utility connection and long-lead equipment such as padmount transformers and switchboards can take many months, so start the electrical plan and utility application as early as possible.

### Does cold weather affect EV fleet charging?

Yes. Vehicles use more energy in winter, and batteries charge more slowly when cold. Size the charging plan for winter conditions.
