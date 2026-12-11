---
title: Demand Charges in Ontario: How kW and kVA Billing Work for Commercial Sites
seoTitle: Demand Charges in Ontario Explained (kW vs kVA)
description: How commercial and industrial electricity demand charges work in Ontario, covering the billing demand measured in kW or kVA, distribution and transmission charges, the Global Adjustment, power factor penalties, and practical ways to cut peak demand with worked examples.
date: 2026-12-12
category: market-updates
keywords: demand charges Ontario, kW demand charge Ontario, commercial electricity bill Ontario, kVA billing Ontario, power factor penalty Ontario, reduce peak demand, GS 50 kW demand, billing demand explained
related: Global Adjustment Class A in Ontario | /blog/global-adjustment-class-a-ontario; kVA vs kW | /blog/kva-vs-kw; Power factor correction capacitors | /blog/power-factor-correction-capacitors; Electrical load study | /blog/electrical-load-study-30-day
cta: Talk to us about capacity and power factor | /contact
---

**Most Ontario commercial and industrial customers above about 50 kW pay part of their bill on demand: the highest average power drawn over a short interval, often 15 minutes, in the billing period. Distribution and transmission charges are mostly billed per kW (or per kVA) of that peak, so a single short spike can set a month's charge. Some utilities bill demand on kVA, or on the greater of kW and a percentage of kVA, so poor power factor raises the bill too.** The Global Adjustment is separate: Class B customers pay it per kWh, and Class A customers pay it by their share of the five provincial peaks.

## Key takeaways

- Energy (kWh) is what you use; demand (kW or kVA) is how fast you use it at the peak.
- Demand-based charges are set by the highest interval of the month, so brief peaks are expensive.
- Check your rate class and how your utility measures billing demand. Rules differ by utility.
- Peak control, load scheduling and power factor correction are the main levers.

## What's on a demand-billed Ontario bill

| Line item | Billed on | Notes |
|---|---|---|
| Electricity (commodity) | kWh | Market price or contract |
| Global Adjustment | kWh (Class B) or peak share (Class A) | See [Class A](/blog/global-adjustment-class-a-ontario) |
| Distribution charges | Fixed charge + per kW or kVA of billing demand | Set by your local utility's rate class |
| Transmission charges (network and connection) | Per kW or kVA of billing demand | Passed through by the utility |
| Regulatory charges | kWh | Wholesale market service charges |

## How billing demand is measured

- The meter records average demand over fixed intervals, commonly 15 minutes.
- **Billing demand** is usually the highest interval in the billing period, possibly adjusted for power factor or a ratchet. Check your utility's Conditions of Service and rate schedule.
- **kVA billing:** some utilities bill on kVA, or on the greater of kW and 90% of kVA. If your power factor is below 0.9, kVA billing costs more.

## Worked example 1: a short peak sets the month

A building normally peaks at 520 kW, but one morning a chiller restart overlaps with compressors and kitchen equipment, producing a 600 kW, 15-minute peak.

- Extra billing demand: 80 kW
- At an illustrative combined demand rate of $10 per kW per month (check your rate sheet), that's $800 for the month.
- If it happens every month: about $9,600 a year, from a few minutes of overlap.

A staggered restart sequence, or a demand controller that delays non-critical loads, removes the spike.

## Worked example 2: power factor and kVA billing

A plant peaks at 520 kW with a power factor of 0.80, on a rate that bills the greater of kW and 90% of kVA.

| | PF 0.80 | PF 0.95 |
|---|---|---|
| kVA | 520 ÷ 0.80 = 650 | 520 ÷ 0.95 = 547 |
| 90% of kVA | 585 | 493 |
| Billing demand | 585 (kVA-based) | 520 (kW-based) |

Correcting the power factor cuts billing demand by 65 units every month. See [power factor correction](/blog/power-factor-correction-capacitors) and [kVA vs kW](/blog/kva-vs-kw).

## Ways to reduce demand charges

| Measure | How it works | Fits |
|---|---|---|
| Stagger start-ups | Avoid motors and HVAC starting together | Every site |
| Demand-limiting controls | Shed or delay non-critical loads near a set limit | Buildings with a BAS |
| Thermal storage, pre-cooling | Shift cooling load | Cooling-heavy sites |
| Battery storage | Discharges during peaks | Sites with sharp, short peaks. See [BESS in Ontario](/blog/battery-energy-storage-electrical-ontario). |
| Power factor correction | Lowers kVA | kVA-billed sites with PF below about 0.9 |
| Soft starters and VFDs | Lower starting current and smoother loads | Large motors |
| EV charging management | Caps charging power | Sites with EV chargers. See [condo EV charging](/blog/ev-charging-condo-electrical-ontario). |

## Find your peaks first

Get 15-minute interval data from your utility (often through its online portal or Green Button), or install a logger. Look at when peaks occur and what runs at those times. See [electrical load studies](/blog/electrical-load-study-30-day).

## Common mistakes

- Focusing on kWh savings while ignoring demand
- Running equipment tests or start-ups during the building's peak hours
- Assuming power factor doesn't matter without checking the rate
- Treating Class A peak management and monthly demand control as the same thing. They target different peaks.
- Not checking whether the rate class has changed as load grew

## Frequently asked questions

### What is a demand charge?

A charge based on the highest average power drawn over a short interval (often 15 minutes) during the billing period.

### Why is my demand charge so high?

Usually because of short peaks when several large loads run at once. Interval data shows when they occur.

### Do Ontario utilities bill in kW or kVA?

It depends on the utility and rate class. Some bill kW, some kVA, and some the greater of kW and a percentage of kVA.

### Does power factor affect my bill?

Yes, on kVA-based billing. Below the threshold PF (often 0.9), billing demand rises.

### What is the difference between demand charges and the Global Adjustment?

Demand charges are distribution and transmission costs based on your monthly peak. The Global Adjustment is a generation cost charged per kWh (Class B) or by your share of provincial peaks (Class A).

### Can batteries reduce demand charges?

Yes, where peaks are short and predictable. Size the battery to cover the peak duration, not just the power.
