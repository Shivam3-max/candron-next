---
title: Ground-Fault Protection on Large Services in Canada: When It Is Required and How It Works
seoTitle: Ground-Fault Protection on Services in Canada
description: Why large solidly grounded 347/600 V services need equipment ground-fault protection, when the Canadian Electrical Code requires it, residual, zero-sequence and source-ground sensing, settings and coordination, double-ended systems and performance testing.
date: 2026-12-03
category: codes-standards
keywords: ground fault protection CEC, ground fault protection 1000 A service, equipment ground fault protection, GFP 347/600V, ground fault relay, zero sequence ground fault, ground fault protection testing, residual ground fault sensing
related: Service-entrance switchboards | /products/switchboards/main-breaker; Main-tie-main switchboards | /blog/main-tie-main-switchboard; Solidly grounded vs high-resistance grounding | /blog/solidly-grounded-vs-high-resistance-grounding; MCCB vs ICCB vs power circuit breakers | /blog/mccb-vs-iccb-vs-power-circuit-breaker
cta: See service-entrance switchboards | /products/switchboards/main-breaker
---

**Equipment ground-fault protection (GFP) trips a service or feeder when current leaks to ground, at levels far below what a normal breaker would see as an overcurrent.** On solidly grounded wye systems above 150 V to ground, such as Canada's common 347/600 V, an arcing ground fault can burn for a long time at a current too low to trip the main breaker, destroying switchgear and starting fires. That is why the Canadian Electrical Code requires ground-fault protection on larger services and feeders at these voltages. A common threshold is equipment rated 1,000 A or more; check the rule in the edition your inspector enforces.

## Why arcing ground faults are dangerous

A bolted ground fault draws enormous current and trips quickly. An **arcing** ground fault is different. The arc has impedance, so the current may be only a fraction of the available fault current, often below the main breaker's pickup. On 347/600 V systems the voltage is high enough to sustain the arc, which can burn through bus and enclosures. Ground-fault protection detects the leakage directly and trips before that damage builds up.

At 120/208 V, arcs tend to self-extinguish, which is why the requirement focuses on systems above 150 V to ground.

## When it is required

The CEC requires ground-fault protection on:

- **Services** that are solidly grounded wye, more than 150 V to ground but not more than 750 V phase-to-phase, and rated at or above the code threshold
- Certain **feeders** in the same conditions, depending on the rule and the edition

It is **not** typically required on ungrounded or high-resistance grounded systems, where a single ground fault does not create high current. See [solidly grounded vs high-resistance grounding](/blog/solidly-grounded-vs-high-resistance-grounding). Some installations, such as fire pumps, have specific exceptions. Confirm the exact requirements with your engineer and the authority having jurisdiction.

## How ground faults are detected

| Method | How it works | Typical use |
|---|---|---|
| Residual sensing | The trip unit adds the phase currents (and neutral, on 4-wire systems); any imbalance is ground current | Breakers with electronic LSIG trip units |
| Zero-sequence sensing | One CT encircles all phase conductors (and neutral); ground current produces an output | Fusible switches, feeders, external ground-fault relays |
| Source (ground-return) sensing | A CT on the transformer neutral-to-ground bond measures current returning to the source | Single-ended services and some double-ended schemes |

## Settings and coordination

- **Pickup:** the ground current at which it operates. Codes cap the maximum pickup (commonly 1,200 A) and maximum time delay at high currents. Practical settings are often much lower.
- **Time delay:** a short delay lets downstream feeder ground-fault protection or breakers clear first.
- **Coordination:** without feeder GFP, the main's ground-fault protection can trip the whole building for a fault on one branch. Adding GFP on feeders, with the main set above and slower, keeps outages local. See [selective coordination](/blog/selective-coordination-explained).

## Double-ended (main-tie-main) systems

With two sources and a tie, neutral current can flow between the two halves. Simple residual sensing on each main can then trip falsely or miss real faults. Double-ended systems need a **modified differential ground-fault** scheme that combines CTs on the mains, tie and neutrals. It has to be designed and tested as a system. See [main-tie-main switchboards](/blog/main-tie-main-switchboard).

## Performance testing

Ground-fault protection must be **performance tested** when first installed, by injecting current to confirm it trips at the set pickup and time, and that the neutral is bonded only where intended. A misplaced neutral-to-ground bond downstream is the most common cause of nuisance trips or protection that never trips. Record the results and the settings, and re-test periodically as part of maintenance.

## Frequently asked questions

### When is ground-fault protection required in Canada?

Generally on solidly grounded wye services and certain feeders above 150 V to ground and up to 750 V phase-to-phase, at or above the rating threshold in the CEC (commonly 1,000 A). Check the edition your inspector enforces.

### Why is ground-fault protection needed at 600 V but not 208 V?

At 347/600 V, arcing ground faults can sustain themselves at currents too low to trip the main breaker. At 120/208 V they tend to self-extinguish.

### What is a ground-fault pickup setting?

The level of ground current at which the protection operates. Codes set a maximum, and engineers usually choose a lower value that still coordinates with downstream devices.

### Why does my ground-fault protection trip with no fault?

Often because of an extra neutral-to-ground bond downstream, a shared neutral, or wiring errors in the sensing circuit. Performance testing and checking the neutral bonding usually find it.

### Is ground-fault protection the same as a GFCI?

No. A GFCI protects people from shock at about 5 mA on branch circuits. Equipment ground-fault protection protects equipment and prevents fires at hundreds of amps on services and feeders.
