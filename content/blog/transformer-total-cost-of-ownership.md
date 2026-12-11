---
title: Transformer Total Cost of Ownership: Loss Evaluation with A and B Factors
seoTitle: Transformer TCO and Loss Evaluation (A and B Factors)
description: How to compare transformer quotes on total cost of ownership rather than price, using the A and B loss evaluation factors for no-load and load losses, with formulas, a 25-year worked example, and what to ask suppliers.
date: 2026-12-12
category: transformers
keywords: transformer total cost of ownership, transformer loss evaluation, A and B factors transformer, transformer TOC formula, no-load loss cost, load loss cost, transformer efficiency comparison, transformer capitalized losses
related: No-load vs load losses | /blog/transformer-no-load-vs-load-losses; Transformer efficiency regulations in Canada | /blog/transformer-efficiency-regulations-canada; Transformer RFQ checklist | /blog/transformer-rfq-checklist; How much does a transformer cost? | /blog/how-much-does-a-transformer-cost-canada
cta: See transformers in stock | /inventory
---

**The cheapest transformer to buy is often not the cheapest to own. Over 25–40 years, the energy lost in the core and windings can cost more than the transformer itself. Total cost of ownership (TOC) = purchase price + A × no-load losses + B × load losses, where A and B are the present value of one watt of each loss over the transformer's life.** Utilities have long bought this way. Any owner can, with three numbers from each quote.

## Key takeaways

- TOC = Price + (A × NLL) + (B × LL), with losses in watts and A and B in $/W.
- No-load losses run 24/7, so A is large. Load losses scale with the square of loading, so B is smaller for lightly loaded units.
- Ask every supplier for guaranteed no-load and load losses at rated conditions.
- Canadian minimum efficiency rules set a floor. Loss evaluation tells you when paying for better is worth it.

## The formula

| Term | Meaning |
|---|---|
| NLL | No-load (core) loss in watts: constant whenever energized |
| LL | Load (winding) loss in watts at rated load |
| A | $ value of 1 W of no-load loss over the life = 8,760 h × energy cost ($/Wh) × PV factor |
| B | $ value of 1 W of rated load loss = A × (equivalent per-unit loading)², plus any demand cost |
| PV factor | Present value of $1 per year over N years at discount rate i = (1 − (1 + i)⁻ᴺ) ÷ i |

See [no-load vs load losses](/blog/transformer-no-load-vs-load-losses).

## Calculating A and B: an example

Assumptions (illustrative; use your own energy cost and financial inputs):

- Energy cost: $0.15/kWh, flat
- Life: 25 years; discount rate: 6%
- Equivalent loading: 50% of rating (the loss-equivalent load, root-mean-square over the year)

**PV factor:** (1 − 1.06⁻²⁵) ÷ 0.06 = (1 − 0.233) ÷ 0.06 = **12.78**

**A:** 8,760 h × $0.00015/Wh × 12.78 = **$16.80 per watt**

**B:** A × 0.5² = 16.80 × 0.25 = **$4.20 per watt**

So every watt of no-load loss is worth about $16.80 today, and every watt of rated load loss about $4.20.

## Worked example: two 1,000 kVA quotes

| | Unit X | Unit Y |
|---|---|---|
| No-load loss | 1,400 W | 1,000 W |
| Load loss at rated | 9,000 W | 8,000 W |
| A × NLL | $23,520 | $16,800 |
| B × LL | $37,800 | $33,600 |
| Capitalized losses | $61,320 | $50,400 |

Unit Y's losses are worth **$10,920 less** over 25 years. If Y costs less than $10,920 more than X, Y is the better buy. The figures are illustrative: the method, not the numbers, is the point.

## What changes A and B

| Factor | Effect |
|---|---|
| Higher energy prices | Raise A and B |
| Longer life or lower discount rate | Raise the PV factor, so both rise |
| Heavier average loading | Raises B |
| Demand charges | Add to B (losses at peak raise demand). See [demand charges](/blog/demand-charges-ontario-commercial). |
| Harmonics | Raise actual load losses above the nameplate figure. See [harmonics](/blog/harmonics-ieee-519-transformers). |

## Where TOC matters most

- **Lightly loaded transformers** (most building dry-types): no-load loss dominates, so low-loss cores pay back.
- **Heavily loaded industrial units:** load loss dominates, so copper windings and lower current density pay back. See [copper vs aluminum windings](/blog/copper-vs-aluminum-transformer-windings).
- **Data centres and 24/7 plants:** both losses run constantly at high load.

## What to ask suppliers

1. Guaranteed no-load and load losses (at 85 °C or the reference temperature), and the tolerance
2. Efficiency at the loading you expect (for example 35% or 50%), and compliance with Canadian minimum efficiency rules. See [efficiency regulations](/blog/transformer-efficiency-regulations-canada).
3. The test report confirming measured losses. See [transformer testing types](/blog/transformer-testing-types).
4. Any penalty for losses above the guarantee

## Common mistakes

- Comparing quotes on price only
- Using efficiency at full load when the unit runs at 30–50%
- Forgetting no-load losses run even when the building is empty
- Using A and B from another utility's tariff without adjusting for your costs
- Accepting "typical" losses instead of guaranteed values

## Frequently asked questions

### What are A and B factors?

The present value, in $/W, of no-load (A) and load (B) losses over the transformer's life. Multiply them by the quoted losses to get the cost of losses.

### What is total cost of ownership for a transformer?

Purchase price plus the capitalized cost of its losses over its life, and optionally installation and maintenance.

### Why is A bigger than B?

No-load losses run 8,760 hours a year at full value. Load losses scale with the square of loading, so at partial load they count for less.

### Is a more efficient transformer worth it?

When the capitalized loss savings exceed the price premium, yes. TOC tells you.

### What loading should I assume for B?

Use the root-mean-square loading from measured or expected demand data; 35–50% is common for buildings.

### Do Canadian regulations already require efficient transformers?

Yes, there are minimum efficiency rules for dry-type and some liquid-filled units. Loss evaluation shows whether going beyond the minimum pays.
