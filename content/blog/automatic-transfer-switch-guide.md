---
title: Automatic Transfer Switches Explained: Open, Closed and Delayed Transition
seoTitle: Automatic Transfer Switches: Types Explained
description: How an automatic transfer switch (ATS) moves load between the utility and a generator, the difference between open, delayed and closed transition, bypass-isolation and service-entrance ATS, how to size one, and what CSA and the CEC expect.
date: 2026-12-03
category: switchgear
keywords: automatic transfer switch, ATS open transition vs closed transition, how does an automatic transfer switch work, bypass isolation transfer switch, service entrance transfer switch, transfer switch sizing, ATS generator Canada
related: Automatic transfer switches | /products/switchboards/transfer-switch; Main-tie-main switchboards | /products/switchboards/main-tie-main; CSA C282 generator testing | /blog/csa-c282-generator-testing-requirements; Generator load bank testing | /blog/generator-load-bank-testing
cta: See automatic transfer switches | /products/switchboards/transfer-switch
---

**An automatic transfer switch (ATS) watches the normal (utility) supply and, when it fails or goes out of tolerance, starts the generator and transfers the load to it, then transfers back when the utility returns.** The main choice is *how* it transfers. An **open-transition** switch breaks the load from one source before making to the other. A **closed-transition** switch briefly connects both so the load never sees an interruption. A **delayed-transition** switch pauses in a neutral position so motors and transformers can de-energize first.

## How an ATS works

1. **Sensing.** The controller monitors utility voltage and frequency on all phases.
2. **Start signal.** If the supply fails or drops out of tolerance for longer than a short delay (to ignore momentary dips), the ATS signals the generator to start.
3. **Transfer.** When the generator reaches rated voltage and frequency, the ATS transfers the load. Emergency loads are typically required to be on generator power within seconds; check the code and standard that apply, such as CSA C282.
4. **Retransfer.** When the utility is back and stable for a set time, the ATS transfers back.
5. **Cooldown.** The generator runs unloaded for a few minutes, then stops.

## Transition types

| Type | How it transfers | Interruption to load | Typical use |
|---|---|---|---|
| Open transition (break-before-make) | Disconnects from one source, then connects to the other | Brief outage, usually under a second when both sources are available | Most standby and emergency systems |
| Delayed transition | Opens, pauses in a neutral (off) position, then closes to the other source | A set delay, often 1–10 s | Large motor loads, transformers, drives |
| Closed transition (make-before-break) | Briefly parallels both sources (typically under 100 ms) before opening one | None on planned transfers | Hospitals, data centres, critical processes; mainly for retransfer and testing |
| Soft-load closed transition | Parallels for longer and ramps load between sources | None | Peak shaving, large generators, utility-approved paralleling |

**Why delayed transition matters.** When a switch flips quickly between two sources that are out of phase, motors still spinning can produce damaging current and torque spikes. A short pause lets the motor fields decay.

**Closed transition needs utility approval.** Paralleling a generator with the grid, even briefly, normally requires the utility's permission and extra protection to make sure the generator never feeds back onto the grid.

## Other options to specify

- **Bypass-isolation ATS:** a second set of contacts lets you bypass the ATS and draw out the transfer mechanism for maintenance, without interrupting power. Common for life-safety and critical loads.
- **Service-entrance rated ATS:** includes the main disconnect and overcurrent protection, so it can be installed as the service equipment.
- **Number of poles:** 3-pole (solid neutral) or 4-pole (switched neutral). A switched neutral is often needed where ground-fault protection is used, or where the generator is a separately derived system.
- **Programmed features:** exercise timers, load shedding, in-phase monitors, remote annunciation and communications.

## Sizing an ATS

- **Continuous current:** at least the full-load current of the loads it serves, at the system voltage. See the [full-load current chart](/blog/transformer-full-load-current-chart).
- **Withstand and closing rating (WCR):** the ATS must withstand the available fault current for the time the upstream device takes to clear it. Match the rating to the upstream breaker or fuse.
- **Load type:** motor-heavy, tungsten or mixed loads affect rating and transition choice.
- **Voltage and frequency:** 600 V, 480 V or 208 V, three-phase, 60 Hz.

## Codes and standards in Canada

- **CSA C22.2 No. 178.1** — transfer switch equipment (UL 1008 in the US)
- **CSA C282** — emergency electrical power supply for buildings, including transfer time and testing. See [CSA C282 generator testing](/blog/csa-c282-generator-testing-requirements).
- **Canadian Electrical Code** — rules for emergency, legally required and optional standby systems, including separation of emergency circuits

Test transfer switches under load as part of the generator program, ideally with a [load bank](/products/load-banks) when the building load is too small to exercise the generator properly.

## Frequently asked questions

### How does an automatic transfer switch know when to switch?

It continuously monitors the utility voltage and frequency. When they fall outside set limits for longer than a short time delay, it starts the generator and transfers.

### What is the difference between open and closed transition?

Open transition disconnects from one source before connecting to the other, causing a brief interruption. Closed transition briefly connects both sources so the load is never interrupted.

### Do I need a 4-pole transfer switch?

Often, when the generator is a separately derived system or when ground-fault protection would otherwise see false currents through the neutral. Your engineer decides based on the grounding design.

### How long does an ATS take to transfer?

The switching itself takes a fraction of a second, but the total time includes the generator start. Emergency systems in Canada are typically required to pick up the load within seconds. Check CSA C282 and the CEC for your building.

### What size transfer switch do I need?

At least the full-load current of the connected loads, with a withstand rating at least equal to the available fault current at its location.
