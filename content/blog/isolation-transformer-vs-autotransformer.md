---
title: Isolation Transformer vs Autotransformer: Differences and When to Use Each
seoTitle: Isolation Transformer vs Autotransformer
description: How isolation transformers and autotransformers differ — windings, size, cost, efficiency, grounding, fault and noise isolation — with a sizing comparison for a 600 V to 480 V example and clear rules for when each one is the right choice.
date: 2026-12-03
category: transformers
keywords: isolation transformer vs autotransformer, autotransformer vs isolation transformer, what is an isolation transformer, autotransformer advantages disadvantages, separately derived system, 600 to 480 autotransformer, two winding transformer
related: Isolation transformers | /products/transformers/dry-type-lv/isolation; Dry-type autotransformers | /products/transformers/dry-type-lv/autotransformer; Buck-boost transformers | /blog/buck-boost-transformers; Drive isolation transformers | /blog/drive-isolation-transformers
cta: Compare isolation transformers | /products/transformers/dry-type-lv/isolation
---

**An isolation transformer has separate primary and secondary windings with no electrical connection between them, so energy passes only through the magnetic core. An autotransformer uses a single winding that is shared by the primary and secondary, so the two sides are electrically connected.** Autotransformers are smaller, lighter, cheaper and more efficient for small voltage changes. Isolation transformers create a new, separately derived system with its own neutral and ground, and they block noise, ground faults and common-mode disturbances from passing through.

## Side-by-side comparison

| | Isolation transformer | Autotransformer |
|---|---|---|
| Windings | Two separate windings | One winding with a tap |
| Electrical connection between sides | None | Yes, shared winding |
| New neutral / ground reference | Yes (separately derived system) | No; follows the supply |
| Size and weight for the same load | Larger | Much smaller for small voltage ratios |
| Cost | Higher | Lower |
| Efficiency | High | Higher |
| Impedance and fault current | Normal | Lower impedance, so higher let-through fault current |
| Blocks noise, ground faults, common-mode voltage | Yes, especially with an electrostatic shield | No |
| Best for | Large voltage changes, new 4-wire systems, sensitive loads, drives | Small changes between similar voltages |

## Why an autotransformer is so much smaller

Only part of the power in an autotransformer is actually transformed. The rest flows straight through the shared winding. The physical size depends on the ratio of the two voltages:

**Equivalent two-winding size ≈ load kVA × (1 − V<sub>low</sub> ÷ V<sub>high</sub>)**

### Example: 600 V to 480 V for imported equipment

A 150 kVA load of US machinery rated 480 V must run from a Canadian 600 V system.

- **Isolation transformer:** a full 150 kVA unit.
- **Autotransformer:** 150 × (1 − 480 ÷ 600) = 150 × 0.2 = **30 kVA equivalent** of core and coil, so a much smaller, cheaper unit, nameplated for the 150 kVA it serves.

For close voltages like 600/480 V, an autotransformer is often the economical choice, as long as the downsides below are acceptable. Our article on [600 V to 480 V transformers](/blog/600v-to-480v-transformer) covers that case in detail.

As the ratio grows, the advantage shrinks. From 600 V to 208 V, an autotransformer would save little, and it would carry the supply's disturbances straight to the load. That job is done by an isolation transformer.

## What you give up with an autotransformer

- **No isolation.** A fault or surge on the supply side appears on the load side.
- **No new neutral.** You cannot create a 4-wire grounded wye system from a 3-wire delta supply. If the supply is ungrounded or resistance-grounded, the load sees the same.
- **Higher fault current.** Lower effective impedance means downstream equipment must withstand more fault current.
- **Code limits.** The Canadian Electrical Code restricts how autotransformers may be used, especially where a grounded conductor or a new neutral is involved. Check with the engineer of record.

## When to choose an isolation transformer

- Large voltage changes: 600 V to 208Y/120 V, or medium voltage to 600 V
- When a new grounded neutral is needed for 120 V or 347 V loads
- Variable-frequency drives, where a **drive isolation transformer** limits harmonics, common-mode voltage and fault current reaching the drive. See [drive isolation transformers](/blog/drive-isolation-transformers).
- Sensitive electronics, labs and medical equipment that benefit from an electrostatic shield
- Separating a facility's ground system from a supply with poor power quality

## When an autotransformer makes sense

- Close voltages: 600 V to 480 V, 480 V to 600 V, small corrections with [buck-boost units](/blog/buck-boost-transformers)
- Motor starting (reduced-voltage autotransformer starters)
- Where size, weight and losses matter more than isolation, and the grounding arrangement allows it

## Frequently asked questions

### Is a regular dry-type transformer an isolation transformer?

Yes. A standard two-winding transformer, such as 600 V delta to 208Y/120 V, is an isolation transformer because its primary and secondary are not electrically connected.

### Why use an autotransformer instead of an isolation transformer?

For small voltage changes it is much smaller, lighter, cheaper and more efficient, because only part of the power is transformed.

### Does an isolation transformer protect against surges?

It reduces common-mode noise and blocks ground faults from passing through, especially with an electrostatic shield. Fast surges can still couple through, so surge protection is still recommended.

### Can an autotransformer create a neutral?

No. It shares the supply's grounding arrangement. To create a new grounded neutral you need an isolation transformer, or a grounding transformer in some systems.

### What is a separately derived system?

A system whose power comes from a source, such as an isolation transformer, with no direct electrical connection to the supply conductors. It has its own neutral-to-ground bond.
