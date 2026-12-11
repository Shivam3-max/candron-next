---
title: ANSI Device Numbers Explained: 50, 51, 52, 86, 87 and the Rest
seoTitle: ANSI Device Numbers for Protective Relays (Chart)
description: What ANSI/IEEE C37.2 device numbers mean on single-lines and relay schedules, a chart of the most common numbers (50, 51, 52, 27, 59, 81, 86, 87 and more), suffixes like N, G and T, and typical protection schemes for transformers, feeders and DER interconnections.
date: 2026-12-12
category: switchgear
keywords: ANSI device numbers, IEEE C37.2 device numbers, 50 51 relay, 87T differential, 86 lockout relay, 52 breaker, ANSI 27 59 81, protective relay numbers chart
related: How to read a single-line diagram | /blog/how-to-read-a-single-line-diagram; Metal-clad vs metal-enclosed switchgear | /blog/metal-clad-vs-metal-enclosed-switchgear; Selective coordination | /blog/selective-coordination-explained; Customer-owned substations | /blog/customer-owned-substation-ontario
cta: See metal-clad switchgear | /products/switchgear/metal-clad
---

**ANSI device numbers, defined in IEEE C37.2, are the shorthand for protective and control functions on single-line diagrams and relay schedules. 52 is an AC circuit breaker, 50 is instantaneous overcurrent, 51 is time overcurrent, 86 is a lockout relay and 87 is differential protection.** Suffixes add detail: N for neutral, G for ground, T for transformer and B for bus. One modern multifunction relay often provides a dozen of these functions at once.

## Key takeaways

- The numbers describe functions, not products. A single relay can be "50/51/50N/51N/27/59/81".
- Suffixes add the location or quantity: 87T (transformer differential), 51G (ground time overcurrent), 81U (underfrequency).
- Typical schemes: feeders 50/51 + 50N/51N; large transformers add 87T and 63; generators and DER add 27, 59, 81, 32 and 25.
- Read them on the [single-line diagram](/blog/how-to-read-a-single-line-diagram) and in the relay settings.

## The most common device numbers

| No. | Function | Where you see it |
|---|---|---|
| 25 | Synchronism check | Generator, DER and tie breakers |
| 26 | Apparatus thermal device (e.g. top-oil temperature) | Liquid-filled transformers |
| 27 | Undervoltage | Motors, transfer schemes, DER |
| 32 | Directional power (reverse power) | Generators, non-export DER |
| 46 | Negative-sequence (phase unbalance) current | Motors, generators |
| 47 | Phase-sequence or phase-balance voltage | Motors, transfer schemes |
| 49 | Thermal (winding temperature or thermal model) | Transformers, motors |
| 50 | Instantaneous overcurrent | Feeders, transformers, motors |
| 51 | AC time overcurrent | Feeders, transformers, mains |
| 52 | AC circuit breaker | Every breaker on a single-line |
| 59 | Overvoltage | DER, capacitor banks, generators |
| 62 | Time-delay relay | Control schemes |
| 63 | Pressure (sudden pressure relay) | Liquid-filled transformers |
| 67 | Directional overcurrent | Parallel sources, ties, DER |
| 71 | Liquid level | Transformers |
| 79 | Reclosing | Overhead feeders |
| 81 | Frequency (81O over, 81U under) | DER, generators, load shedding |
| 86 | Lockout relay | Trips and blocks closing until reset |
| 87 | Differential | Transformers (87T), buses (87B), generators (87G) |
| 89 | Line or disconnect switch | Load-break and isolating switches |
| 94 | Tripping relay | Trip circuits |

## Common suffixes

| Suffix | Meaning | Example |
|---|---|---|
| N | Neutral (residual) current | 51N |
| G | Ground (from a ground CT or neutral CT) | 50G |
| T | Transformer | 87T |
| B | Bus | 87B |
| P / S | Primary / secondary | 51P |
| O / U | Over / under | 81O, 81U |
| V | Voltage-restrained or controlled | 51V |

## Typical protection schemes

**Feeder breaker (medium or low voltage):** 52 with 50/51 phase and 50N/51N or 50G/51G ground protection.

**Transformer at a customer-owned substation:**

| Size | Typical protection |
|---|---|
| Smaller units | Primary fuses or 50/51 + 50N/51N on the primary breaker |
| Larger units | Add 87T differential, 63 sudden pressure, 26/49 temperature, 71 liquid level, all tripping an 86 lockout |

See [customer-owned substations](/blog/customer-owned-substation-ontario) and [transformer gauges and protective devices](/blog/transformer-gauges-and-protective-devices).

**Generator or DER interconnection:** 27/59 under and overvoltage, 81O/81U frequency, 32 reverse power (non-export), 25 sync check, 59N or 51N ground protection, and 67 directional overcurrent where needed. The utility sets the required functions and settings. See [battery energy storage in Ontario](/blog/battery-energy-storage-electrical-ontario).

**Motor:** 49 thermal, 50/51, 46 unbalance, 50G ground, 27 undervoltage.

## Worked example: reading a relay schedule

A single-line shows a 27.6 kV main breaker with "52-M" and a relay labelled "50/51, 50N/51N, 27, 59, 81O/U, 86". It means:

- **52-M:** the main circuit breaker
- **50/51:** phase instantaneous and time overcurrent trip the breaker on faults and overloads
- **50N/51N:** residual ground fault protection
- **27/59:** under and overvoltage
- **81O/U:** over and underfrequency, often a utility requirement where the site has generation
- **86:** a lockout relay that trips 52-M and blocks reclosing until someone investigates and resets it

## Common mistakes

- Reading "51" as a breaker. It's a protective function; 52 is the breaker.
- Confusing 50N (residual, calculated from phase CTs) with 50G (a dedicated ground or neutral CT)
- Leaving an 86 lockout out of the scheme on large transformers, so they auto-reclose into an internal fault
- Forgetting the relay settings must be coordinated and tested. See [NETA acceptance testing](/blog/neta-acceptance-testing-explained).

## Frequently asked questions

### What does ANSI 50/51 mean?

Instantaneous (50) and time (51) overcurrent protection, usually provided by one relay.

### What is an 86 lockout relay?

A relay that trips the breaker and blocks it from closing until someone resets it by hand, used after serious faults such as transformer differential trips.

### What is 87T protection?

Transformer differential protection: it compares current in and out of the transformer and trips fast on internal faults.

### What does 52 mean on a single-line?

An AC circuit breaker. 52a and 52b are its auxiliary contacts.

### What standard defines the device numbers?

IEEE C37.2, Standard for Electrical Power System Device Function Numbers.

### What do 81O and 81U protect against?

Over and underfrequency. They disconnect generation or shed load when frequency moves outside set limits.
