---
title: Main-Tie-Main Switchboards Explained: How They Work and When You Need One
seoTitle: Main-Tie-Main Switchboards Explained
description: How a main-tie-main (MTM) switchboard or switchgear lineup works, normal and transfer operating modes, the two-out-of-three interlock, manual vs automatic and open vs closed transition, ground-fault protection on double-ended systems, and what to specify.
date: 2026-12-03
category: switchgear
keywords: main tie main, main-tie-main switchboard, main tie main configuration, double ended substation, tie breaker, main tie main transfer scheme, two out of three interlock
related: Main-tie-main switchboards | /products/switchboards/main-tie-main; Unit substation transformers | /products/transformers/substation/unit; Automatic transfer switches explained | /blog/automatic-transfer-switch-guide; How to read a single-line diagram | /blog/how-to-read-a-single-line-diagram
cta: See main-tie-main switchboards | /products/switchboards/main-tie-main
---

**A main-tie-main (MTM) lineup has two main breakers, each fed from its own source, and a normally open tie breaker between the two halves of the bus.** In normal operation each main feeds its own half. If one source is lost, that main opens and the tie closes, so the remaining source picks up both halves. It gives a building or plant a second path for power, so a transformer failure, utility outage or maintenance on one side does not shut everything down.

When each source is a transformer, the arrangement is often called a **double-ended substation**.

## How it operates

| Mode | Main 1 | Tie | Main 2 | Result |
|---|---|---|---|---|
| Normal | Closed | Open | Closed | Each source feeds its own bus |
| Source 1 lost | Open | Closed | Closed | Source 2 feeds both buses |
| Source 2 lost | Closed | Closed | Open | Source 1 feeds both buses |
| Maintenance on one side | Open on that side | Closed | Closed on the other | One source carries the load while the other side is worked on |

### The two-out-of-three rule

In most MTM schemes, **only two of the three breakers may be closed at once**. That prevents both sources from being paralleled through the tie, which would raise fault current and can create circulating currents if the sources are not identical. The rule is enforced by electrical interlocks, key interlocks (such as Kirk keys), or both.

Some systems allow a **momentary closed transition**, briefly closing all three for a "make-before-break" transfer back to normal. That needs sources in sync, protection that allows it and, where a utility supplies both feeds, the utility's agreement.

## Manual or automatic transfer

- **Manual:** an operator opens the failed main and closes the tie. This is simple and inexpensive, but power stays off until someone acts.
- **Automatic (throw-over):** a controller detects loss of voltage on one source, opens that main and closes the tie after a short delay. It transfers back automatically or manually when the source returns.
- **Automatic with closed-transition retransfer:** returns to normal without a second outage, with the conditions above.

Automatic schemes need electrically operated breakers, voltage sensing on both sources, a controller (often a PLC or dedicated transfer relay) and reliable control power, usually a battery-backed DC supply.

## Sizing the mains and tie

Each source and each main must be able to carry the **whole load** when the other source is out. A common design loads each transformer to no more than about half its rating in normal operation, so one can carry both halves. If that is too expensive, a **load-shedding** scheme drops non-essential feeders during a transfer.

The **tie breaker** is usually rated the same as the mains.

## Ground-fault protection on an MTM system

Where ground-fault protection is required (in Canada, typically on larger solidly grounded services at 347/600 V), a double-ended system needs a **modified differential ground-fault** scheme. Neutral current can flow between the two halves through the tie, so simple residual sensing on each main can trip falsely or miss faults. The CT arrangement, neutral connections and breaker trip units must be designed together. See [ground-fault protection](/blog/ground-fault-protection-services-canada).

## Where MTM is used

- Hospitals, data centres and labs that cannot tolerate a long outage
- Industrial plants with critical processes
- Large commercial buildings with two utility feeds
- Unit substations fed from two medium-voltage sources

## What to specify

- Source arrangement: two utility feeds, two transformers, or utility and generator
- Voltage, bus rating, short-circuit rating and breaker types (fixed or draw-out)
- Transfer mode (manual, automatic, closed-transition retransfer) and timing
- Interlocking method (electrical, key, or both)
- Ground-fault scheme, if required
- Load shedding, if one source cannot carry the full load
- Control power and metering on each main

Our [main-tie-main switchboards](/products/switchboards/main-tie-main) can be configured with any of these schemes.

## Frequently asked questions

### What is a main-tie-main?

A switchboard or switchgear lineup with two mains and a normally open tie breaker, so either source can feed the whole bus if the other is lost.

### Why can't all three breakers be closed at the same time?

Closing both mains and the tie parallels the two sources. That raises fault current and can cause circulating current, so most schemes allow only two of the three breakers to be closed.

### Is a main-tie-main the same as a transfer switch?

It does a similar job, moving load between sources, but with three circuit breakers in a switchboard lineup rather than a single transfer switch. It usually covers larger loads and two utility or transformer sources.

### How big should each transformer be in a double-ended substation?

Large enough to carry the full load on its own when the other is out of service, unless a load-shedding scheme drops some loads during a transfer.
