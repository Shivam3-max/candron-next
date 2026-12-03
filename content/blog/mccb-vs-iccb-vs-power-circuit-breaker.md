---
title: Moulded-Case vs Insulated-Case vs Power Circuit Breakers: Choosing an LV Breaker
seoTitle: MCCB vs ICCB vs Power Circuit Breakers
description: The differences between moulded-case (MCCB), insulated-case (ICCB) and low-voltage power circuit breakers — standards, short-time ratings, maintainability, draw-out, 80% vs 100% rating — and which one belongs in panelboards, switchboards and LV switchgear.
date: 2026-12-03
category: switchgear
keywords: molded case vs insulated case circuit breaker, MCCB vs ICCB, low voltage power circuit breaker, insulated case circuit breaker, 100 percent rated breaker, short time rating breaker, ANSI C37.13 breaker
related: Low-voltage switchgear | /products/lv-switchgear; Switchboards | /products/switchboards; Switchboard vs switchgear vs panelboard | /blog/switchboard-vs-switchgear-vs-panelboard; Selective coordination explained | /blog/selective-coordination-explained
cta: See low-voltage switchgear | /products/lv-switchgear
---

**Low-voltage circuit breakers come in three classes. Moulded-case breakers (MCCBs) are sealed, compact and inexpensive, for panelboards and switchboard feeders. Insulated-case breakers (ICCBs) are larger, often draw-out, with stored-energy mechanisms and some short-time capability, for switchboard mains. Low-voltage power circuit breakers (LVPCBs) are fully maintainable, draw-out and built to carry fault current for a time without tripping.** That short-time withstand is what makes full selective coordination possible in LV switchgear.

## The three classes at a glance

| | Moulded-case (MCCB) | Insulated-case (ICCB) | LV power circuit breaker |
|---|---|---|---|
| Typical frame sizes | 15–2,500 A | 800–5,000 A | 800–6,000 A |
| Standards (North America) | CSA C22.2 No. 5 / UL 489 | CSA C22.2 No. 5 / UL 489 | ANSI C37.13 / UL 1066 |
| Construction | Sealed moulded housing | Moulded housing, larger, two-step stored-energy mechanism | Metal frame, open construction |
| Mounting | Fixed or plug-in | Fixed or draw-out | Draw-out (typical) |
| Maintainable | No; replace when worn | Limited | Yes; contacts and mechanism serviceable |
| Short-time withstand (holding through a fault without tripping) | Little or none | Moderate | High (typically 30 cycles) |
| Instantaneous trip | Built in, often fixed | Usually adjustable; may have an override | Can be turned off |
| Typical continuous rating | 80% (100% versions available) | Often 100% | 100% |
| Typical location | Panelboards, switchboard feeders | Switchboard mains and large feeders | LV switchgear mains, ties and feeders |
| Relative cost | Low | Medium | High |

## Why short-time rating matters

When a fault occurs downstream, you want only the breaker nearest the fault to trip. Upstream breakers should wait. A breaker can only wait if it can **withstand** the fault current for that time without being damaged.

- **Power circuit breakers** can typically carry their short-time current for 30 cycles (half a second), and their instantaneous trip can be switched off. That allows full **selective coordination**. See [selective coordination](/blog/selective-coordination-explained).
- **MCCBs** usually trip instantaneously at high fault currents to protect themselves, which limits how well they coordinate.
- **ICCBs** sit in between, with moderate short-time ratings and an instantaneous override that trips at very high currents regardless of settings.

For hospitals, data centres and other critical systems where selectivity is required, the main and feeder breakers are often power circuit breakers in LV switchgear.

## 80% vs 100% rated breakers

A standard breaker in an enclosure is generally applied so the **continuous load does not exceed 80%** of its rating. A **100%-rated** breaker, tested in its specified enclosure with suitable conductors, can carry its full rating continuously. 100% rating can let you use a smaller frame and smaller conductors for large continuous loads. Mains in switchboards and switchgear are often specified this way.

## Trip units

Modern breakers use electronic trip units with adjustable functions:

| Function | Letter | Purpose |
|---|---|---|
| Long time | L | Overload protection |
| Short time | S | Delayed fault protection, for coordination |
| Instantaneous | I | Immediate trip on high faults |
| Ground fault | G | Ground-fault protection |

"LSIG" means all four. Add arc-energy reduction features, such as a maintenance switch that temporarily speeds up tripping, to lower arc-flash energy during work. See [arc flash and CSA Z462](/blog/arc-flash-csa-z462).

## Which one where

| Equipment | Usual breaker type |
|---|---|
| Panelboard | MCCB (branch and main) |
| Distribution switchboard | MCCB feeders; ICCB or MCCB main |
| Service-entrance switchboard (large) | ICCB main, often 100% rated, with ground-fault protection |
| LV draw-out switchgear | LV power circuit breakers throughout |
| Critical systems needing selectivity | Power circuit breakers, or carefully coordinated ICCBs |

## Frequently asked questions

### What is the difference between a moulded-case and an insulated-case breaker?

Both are built to the same moulded-case standard, but insulated-case breakers are larger, often draw-out, with stored-energy mechanisms and some short-time withstand. Moulded-case breakers are compact and sealed.

### What is a power circuit breaker?

A low-voltage breaker built to ANSI C37.13 / UL 1066, with a metal frame, draw-out mounting, maintainable parts and high short-time withstand ratings. It is used in LV switchgear.

### What does 100% rated mean?

The breaker, in its specified enclosure, can carry its full rated current continuously. Standard breakers are applied at 80% of their rating for continuous loads.

### Why can't moulded-case breakers coordinate as well?

They usually trip instantaneously at high fault currents to protect themselves, so they cannot wait for a downstream breaker to clear a fault.
