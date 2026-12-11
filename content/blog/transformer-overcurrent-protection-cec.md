---
title: Transformer Overcurrent Protection under the Canadian Electrical Code
seoTitle: Transformer Primary and Secondary Protection (CE Code)
description: How to size primary and secondary overcurrent protection and conductors for dry-type transformers rated 750 V or less under the Canadian Electrical Code (the 125% and 300% rules), with a worked 75 kVA 600–208Y/120 V example and inrush checks.
date: 2026-12-12
category: codes-standards
keywords: transformer overcurrent protection CEC, transformer primary breaker size, transformer secondary protection Canada, rule 26-254, 125% transformer protection, 300% primary protection transformer, 75 kVA transformer breaker size, dry type transformer protection Canada
related: Transformer full-load current chart | /blog/transformer-full-load-current-chart; Transformer inrush current | /blog/transformer-inrush-current; 600V to 208V transformer guide | /blog/600v-to-208v-transformer; Selective coordination | /blog/selective-coordination-explained
cta: Browse 600V dry-type transformers | /products/transformers/dry-type-lv/standard
---

**Under the Canadian Electrical Code, a dry-type transformer rated 750 V or less can be protected by a primary overcurrent device rated at no more than 125% of the transformer's rated primary current. If the secondary also has an overcurrent device rated at no more than 125% of rated secondary current, the primary device may go up to 300%. Where 125% doesn't match a standard rating, the next higher standard rating is generally allowed, provided the conductors are still protected.** Conductors connected to the transformer must be rated for at least 125% of its rated current. Check the inrush current against the primary breaker so it doesn't trip on energizing.

## Key takeaways

- Primary-only protection: at most 125% of rated primary current.
- Primary and secondary protection: secondary at most 125%, primary up to 300%.
- Primary and secondary conductors: ampacity at least 125% of rated current.
- Rule numbers vary between editions (Rule 26-254 in recent ones). Confirm them in the edition in force and with ESA.

## The rules in a table

| Arrangement | Primary device | Secondary device | Conductors |
|---|---|---|---|
| Primary protection only | ≤ 125% of rated primary current (next standard size where permitted) | Not required by the transformer rule (but feeders and panels need their own protection) | ≥ 125% of rated current |
| Primary and secondary protection | ≤ 300% of rated primary current | ≤ 125% of rated secondary current | ≥ 125% of rated current |

Medium-voltage transformers and liquid-filled units have different rules. These notes cover dry-type transformers rated 750 V or less.

## Worked example: 75 kVA, 600 V delta to 208Y/120 V

**Rated currents**

- Primary: 75,000 ÷ (1.732 × 600) = **72.2 A**
- Secondary: 75,000 ÷ (1.732 × 208) = **208.2 A**

See the [full-load current chart](/blog/transformer-full-load-current-chart).

**Option A: primary protection only**

- 125% × 72.2 = 90.2 A → a 90 A primary breaker
- Primary conductors rated ≥ 90.2 A; secondary conductors ≥ 260 A
- The secondary panel still needs a main or must be protected as the code requires for panelboards

**Option B: primary and secondary protection**

- Secondary: 125% × 208.2 = 260 A → a 250 A secondary main (at or below 125%)
- Primary: up to 300% × 72.2 = 216.6 A → a 200 A primary breaker is allowed
- Conductors still ≥ 125% of the rated currents, and protected by their devices

Option B gives more room for inrush and lets the secondary main protect the panel. Option A is simpler where the panel has its own main.

## Inrush current: the practical check

Energizing a transformer draws a brief inrush current, often around 8–12 times rated current for the first few cycles. A primary breaker sized tightly at 125% can trip on its instantaneous setting.

For the 75 kVA example, an inrush of 12 × 72.2 A ≈ 870 A peak could exceed the instantaneous pickup of a 90 A thermal-magnetic breaker. Options:

- A breaker with an adjustable or higher instantaneous setting
- Option B (larger primary device with secondary protection)
- Low-inrush transformer designs

See [transformer inrush current](/blog/transformer-inrush-current).

## Standard ratings

Commonly used standard fuse and breaker ratings include 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200, 225, 250, 300, 350 and 400 A. Check the code's table of standard ratings and the manufacturer's range.

## Coordination and arc flash

Protection sizing also affects:

- **Selective coordination:** the secondary main should trip before the primary device on a secondary fault. See [selective coordination](/blog/selective-coordination-explained).
- **Arc flash:** a secondary main lowers incident energy at the secondary panel, because the primary device sees the fault reduced by the transformer ratio and often clears slowly. See [arc flash studies](/blog/arc-flash-study-ontario).

## Common mistakes

- Using the secondary current to size the primary breaker
- Forgetting the conductors must be rated at least 125%
- Sizing the primary at 300% without a secondary device at ≤ 125%
- Ignoring inrush and getting nuisance trips at energization
- Assuming the NEC rules apply. Canadian rules differ, so use the CE Code.

## Sources

- [IAEI: overcurrent protection and conductor sizing for dry-type transformers](https://iaeimagazine.org/columns/canadian/overcurrent-o-c-protection-and-conductor-sizing-for-the-dry-type-transformers/)
- [ESA: Ontario Electrical Safety Code](https://esasafe.com/role/oesc/)

## Frequently asked questions

### What size breaker do I need for a 75 kVA transformer at 600 V?

With primary-only protection, 90 A (125% of 72.2 A). With a 250 A secondary main, up to 200 A on the primary is allowed.

### Does a transformer need secondary protection?

Not always under the transformer rule, but the secondary conductors and panel must be protected. A secondary main is often the simplest way.

### Can I round up to the next breaker size?

Generally yes, where 125% doesn't match a standard rating, as long as the conductors are protected. Check the edition in force.

### Why does my transformer breaker trip when I switch it on?

Inrush current. The breaker's instantaneous trip may be too low. Use an adjustable breaker, a larger device under the 300% option, or a low-inrush design.

### Do these rules apply to medium-voltage transformers?

No. Transformers over 750 V have separate rules and are usually protected by fuses or relays.

### Do the NEC 125% and 250% rules apply in Canada?

No. Use the Canadian Electrical Code; its percentages and conditions differ.
