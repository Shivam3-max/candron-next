---
title: Buck-Boost Transformers: How They Work and How to Size One
seoTitle: Buck-Boost Transformers: How to Size One
description: What a buck-boost transformer is, how it raises or lowers voltage by 5–20% as an autotransformer, how to size it from load current and boost voltage, with worked examples (208 V to 240 V, 480 V to 600 V), and when to use a full isolation transformer instead.
date: 2026-12-03
category: transformers
keywords: buck boost transformer, buck boost transformer sizing, 208 to 240 buck boost, buck boost transformer how it works, boost 208V to 230V, buck boost kVA calculation, low voltage correction transformer
related: Dry-type autotransformers | /products/transformers/dry-type-lv/autotransformer; Isolation transformer vs autotransformer | /blog/isolation-transformer-vs-autotransformer; 600 V to 480 V transformers | /blog/600v-to-480v-transformer; Transformer full-load current chart | /blog/transformer-full-load-current-chart
cta: See dry-type autotransformers | /products/transformers/dry-type-lv/autotransformer
---

**A buck-boost transformer is a small dry-type transformer that is wired as an autotransformer to raise ("boost") or lower ("buck") a supply voltage by a small amount, typically 5% to 20%.** Its low-voltage winding is connected in series with the supply, so it only handles the *difference* in voltage, not the whole load. That makes it much smaller and cheaper than a full transformer. A 0.75 kVA buck-boost unit can correct the voltage for a load of 7 kVA or more.

The classic use: equipment rated 240 V or 230 V installed where the supply is 208 V, or a supply that runs consistently low at the end of a long feeder.

## How it works

A buck-boost unit is a two-winding transformer, often with a 120/240 V primary and a 12/24 V or 16/32 V secondary. Connected normally it would be an isolation transformer. As a buck-boost, the secondary is connected **in series** with the line:

- **Boost:** the secondary voltage adds to the supply (208 V + 24 V ≈ 232 V).
- **Buck:** the secondary voltage subtracts from it (240 V − 24 V ≈ 216 V).

Because only the small series winding carries the voltage correction, the transformer's kVA rating is a small fraction of the load it serves.

## How to size a buck-boost transformer

1. **Find the supply voltage and the voltage the equipment needs.**
2. **Choose a connection** whose output is close to the target. Manufacturers' connection tables list the available combinations.
3. **Find the load current** at the output voltage (from the nameplate, or kVA × 1,000 ÷ volts).
4. **Calculate the required buck-boost rating:**

   **Buck-boost kVA = load current (A) × buck or boost voltage (V) ÷ 1,000**

5. **Select the next standard size** at or above that value.

### Example 1: 208 V supply, 240 V single-phase equipment

A 240 V single-phase heater draws 40 A. The supply is 208 V.

- A 24 V boost gives 208 + 24 = 232 V, within the equipment's tolerance.
- Rating: 40 A × 24 V ÷ 1,000 = **0.96 kVA**, so a **1 kVA** buck-boost unit.

The heater uses about 9.3 kVA (232 V × 40 A), but the transformer is only 1 kVA.

### Example 2: three-phase boost

For three-phase loads, two or three single-phase buck-boost units are connected together, depending on the system (open-delta or wye connections, set out in the manufacturer's tables).

A three-phase load rated 230 V draws 60 A, on a 208Y/120 V supply. In a wye arrangement using three units, each unit boosts the 120 V line-to-neutral voltage. A 12 V boost gives 132 V line-to-neutral, or about 229 V line-to-line. Each unit carries 60 A at 12 V: 60 × 12 ÷ 1,000 = **0.72 kVA each**, so three **0.75 kVA** units.

Always confirm the connection in the manufacturer's diagram. Three-phase buck-boost wiring is easy to get wrong.

## Advantages and limits

| Advantages | Limits |
|---|---|
| Small, light and inexpensive for the load served | No electrical isolation: a fault or surge on the supply reaches the load |
| Very efficient, because it only transforms the difference | Does not create a new neutral or ground reference |
| Easy to wall-mount close to the load | Only corrects voltage by roughly 5–20% |
| Can be reversed to buck or boost | Not suitable for building a new 4-wire system from a 3-wire one |

## When to use something else

- **Large voltage changes**, such as 600 V to 208 V, need a full isolation transformer.
- **Imported 480 V equipment on a 600 V supply** is a 20% change, at the edge of buck-boost range. It is usually done with a purpose-built [600 V to 480 V autotransformer](/blog/600v-to-480v-transformer) or an isolation transformer.
- **Noise-sensitive loads or drives** that need isolation from the supply call for an [isolation transformer](/blog/isolation-transformer-vs-autotransformer).
- **A supply that varies** (sometimes high, sometimes low) needs a voltage regulator, not a fixed buck-boost.
- **Code and listing.** Buck-boost units must be installed per the Canadian Electrical Code autotransformer rules, with overcurrent protection sized for the load. Confirm with your electrical engineer or inspector.

## Frequently asked questions

### Can a buck-boost transformer convert 208 V to 240 V?

Yes, approximately. A 24 V boost raises 208 V to about 232 V, which suits most equipment rated 230 or 240 V. Some connections give values closer to 240 V.

### How do I calculate buck-boost transformer size?

Multiply the load current by the buck or boost voltage and divide by 1,000 to get kVA. Then pick the next standard size up.

### Is a buck-boost transformer an isolation transformer?

It is built like one, but when connected as a buck-boost it works as an autotransformer, so there is no isolation between the supply and the load.

### Can I use a buck-boost transformer for three-phase?

Yes, by connecting two or three single-phase units according to the manufacturer's three-phase connection tables.

### Why is a buck-boost transformer so small?

It only carries the voltage difference. The rest of the power passes straight through the series connection without being transformed.
