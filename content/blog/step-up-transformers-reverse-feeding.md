---
title: Step-Up Transformers and Reverse Feeding Dry-Type Transformers
seoTitle: Step-Up Transformers and Reverse Feeding
description: How to step up 208 V to 480 V or 480 V to 600 V, and why reverse-feeding a standard step-down dry-type transformer causes inrush, compensated-winding, tap, neutral and grounding problems, with a worked example.
date: 2026-12-06
category: transformers
keywords: step up transformer 208 to 480, 480 to 600 step up transformer, reverse feeding dry type transformer, back feeding transformer, step up transformer Canada, 208V to 480V transformer, can you reverse feed a transformer, compensated windings
related: 600V to 480V transformers | /blog/600v-to-480v-transformer; Transformer inrush current | /blog/transformer-inrush-current; Delta vs wye transformers | /blog/delta-vs-wye-transformer; Grounding transformers | /products/transformers/dry-type-mv/grounding-transformer
cta: Browse the dry-type range | /products/transformers/dry-type
---

**A step-up transformer raises voltage, for example 208 V to 480 V to run US-built machinery in a 208 V building, or 480 V to 600 V. The best choice is a transformer designed and nameplated for step-up duty. A standard step-down dry-type transformer can sometimes be reverse-fed, but only with the manufacturer's approval and after dealing with higher inrush, compensated windings, taps, and the change in neutral and grounding.**

## Key takeaways

- Energizing from the low-voltage winding draws much higher inrush current. Breakers may trip.
- Small units often have compensated windings, so the output voltage comes out low when reverse-fed.
- A delta–wye unit reverse-fed becomes wye–delta. The input wye neutral must not be connected, and the output delta has no neutral.
- A purpose-built step-up unit avoids all of these problems for little or no extra cost.

## Common step-up applications in Canada

| Need | Typical solution |
|---|---|
| US machine (480 V) in a 208 V building | 208 V delta to 480Y/277 V step-up |
| 600 V equipment from a 480 V generator or source | 480 V delta to 600Y/347 V step-up |
| Solar or battery inverter to the grid | Inverter-duty step-up padmount. See [inverter-duty transformers](/blog/inverter-duty-transformers-solar-bess). |
| 480 V equipment in a 600 V building | Step-down instead. See [600 V to 480 V](/blog/600v-to-480v-transformer). |

## What goes wrong when you reverse-feed

**1. Inrush current.** In most dry-type designs the low-voltage winding sits closest to the core. Energizing from that inner winding produces a much higher inrush current than normal, which can trip the primary breaker or blow fuses. Size and set protection for it. See [inrush current](/blog/transformer-inrush-current).

**2. Compensated windings.** Many small dry-type units have slightly more secondary turns than the nominal ratio, so the output is correct under load. Reverse-fed, that compensation works against you: the output comes out a few percent low.

**3. Taps.** Taps are on the original primary, the high-voltage winding. Reverse-fed, they end up on the output side and change the output voltage instead of matching the input.

**4. Neutral and grounding.** A delta-primary, wye-secondary unit reverse-fed becomes wye-in, delta-out:

- The wye neutral on the input side should normally be left unconnected. Bonding it can make the transformer act as a grounding bank and carry fault and unbalance current.
- The output delta has no neutral, so no 277 V or 347 V loads, and the output system needs its own grounding means, such as a [grounding transformer](/products/transformers/dry-type-mv/grounding-transformer).

**5. Certification and nameplate.** Using a unit in a way its nameplate doesn't cover can raise questions at inspection. Get the manufacturer's written approval.

## Worked example: 208 V to 480 V for a 30 kVA machine

A plant in a 208 V building installs a US machine rated 480 V three-phase, 30 kVA.

- Input current at 208 V: 30,000 ÷ (1.732 × 208) = **83.3 A**
- Output current at 480 V: 30,000 ÷ (1.732 × 480) = **36.1 A**

**Option A, purpose-built step-up:** a 30 kVA, 208 V delta to 480Y/277 V transformer. Protection is sized for 83 A input with normal inrush. The output has a neutral and a normal system ground.

**Option B, reverse-feed a 480–208 V step-down:** possible only with the manufacturer's approval. You get higher inrush, a few percent low output if the windings are compensated, and a 480 V delta output with no neutral that needs separate grounding.

Option A is simpler and cleaner at inspection. Use the [kVA calculator](/resources/kva-calculator) to check the size.

## Frequently asked questions

### Can you reverse feed a dry-type transformer?

Sometimes, with the manufacturer's approval, after dealing with inrush, compensated windings, taps and grounding. A purpose-built step-up unit is better.

### Is a step-up transformer different from a step-down?

Electrically it's the same device, but the design, winding arrangement, taps, compensation and nameplate are set for the direction of power flow.

### What size step-up transformer do I need?

Size it to the load's kVA plus margin. Use the next standard size up, and check the inrush and the motor starting current.

### Can I use an autotransformer to step up 480 V to 600 V?

Often yes, and it's smaller and cheaper, but it provides no isolation and has limits on grounding. See [isolation transformer vs autotransformer](/blog/isolation-transformer-vs-autotransformer) and [buck-boost transformers](/blog/buck-boost-transformers).
