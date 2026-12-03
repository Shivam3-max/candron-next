---
title: What Is a Motor Control Centre (MCC)? Construction, Wiring Types and How to Specify One
seoTitle: What Is a Motor Control Centre (MCC)?
description: How a motor control centre works, what goes in an MCC bucket (starters, drives, feeders), how it differs from a switchboard, NEMA wiring classes and types (Class I/II, Type A/B/C), intelligent MCCs, arc-resistant options and a specification checklist.
date: 2026-12-03
category: switchgear
keywords: motor control centre, motor control center, MCC vs switchboard, MCC bucket, NEMA class II type B MCC, intelligent motor control center, MCC specification, CSA C22.2 No. 254
related: Motor control centres | /products/control-panels/mcc; Drive isolation transformers | /blog/drive-isolation-transformers; Switchboard vs switchgear vs panelboard | /blog/switchboard-vs-switchgear-vs-panelboard; HP to kVA calculator | /resources/hp-kva-calculator
cta: See motor control centres | /products/control-panels/mcc
---

**A motor control centre (MCC) is a lineup of vertical sections with a common power bus, where each section holds removable plug-in units ("buckets") that each control and protect one motor or feeder.** A bucket typically contains a disconnect (breaker or fused switch), a starter or variable-frequency drive, overload protection and control wiring. Grouping all the motor controls in one assembly saves space, simplifies wiring and makes maintenance faster: a faulty bucket can be unplugged and replaced in minutes.

MCCs are standard in water and wastewater plants, mining, oil and gas, manufacturing, HVAC plant rooms and anywhere with many motors.

## What is inside

| Part | Role |
|---|---|
| Horizontal bus | Main power bus across the top or middle of the lineup |
| Vertical bus | Feeds the buckets in each section |
| Buckets (units) | Plug-in compartments, each with a disconnect, starter or drive, and controls |
| Wireways | Space for field wiring between buckets and terminal blocks |
| Incoming section | Main breaker, main lugs or fused switch for the incoming feeder |
| Ground bus and neutral | Equipment grounding and, where needed, neutral distribution |

Common bucket types: full-voltage non-reversing (FVNR) and reversing starters, two-speed starters, soft starters, VFDs, feeder breakers for panels, and control power transformers.

## MCC vs switchboard

| | Motor control centre | Switchboard |
|---|---|---|
| Main purpose | Control and protect motors | Distribute power to feeders and panels |
| Contents | Starters, drives, overloads, controls | Breakers and switches, metering |
| Units | Plug-in, withdrawable buckets | Fixed or bolted devices (draw-out in switchgear) |
| Control wiring | Extensive, with interlocks and I/O | Minimal |
| Typical rating | Up to a few thousand amps at 600 V | Up to 4,000–6,000 A at 600 V |

## NEMA wiring classes and types

MCC specifications usually call for a **class** (how the units are interconnected) and a **type** (how field wiring is terminated):

| Class | Meaning |
|---|---|
| Class I | Independent units; no wiring between units supplied by the maker |
| Class II | Units interconnected and interlocked by the maker (for example sequencing between motors) |

| Type | Field wiring |
|---|---|
| Type A | Wires go directly to the devices in each unit; no terminal blocks |
| Type B | Control wiring to unit terminal blocks; power wiring to the starter (B-d) or to power terminal blocks (B-t) |
| Type C | All control and power wiring to master terminal boards in each section |

**Class I, Type B** is the most common choice. Type C is used when the field wiring needs to be done before the units are installed, or for easier testing.

## Intelligent MCCs

An **intelligent MCC** adds a communication network (EtherNet/IP, Modbus TCP, PROFINET or DeviceNet) linking the starters, drives and overload relays to the control system. You get motor current, faults, run hours and diagnostics without hard-wiring every signal, which cuts wiring and helps with predictive maintenance.

## Safety features

- **Arc-resistant MCCs**, tested to direct arc energy away from operators
- **Remote racking and remote operation** of buckets, so people stay outside the arc-flash boundary
- **Finger-safe and isolated bus**, automatic shutters over the vertical bus when a bucket is withdrawn
- **Door interlocks** that prevent opening a unit while energized

See [arc flash and CSA Z462](/blog/arc-flash-csa-z462).

## Specification checklist

- Voltage, phases and frequency (often 600 V, 3-phase, 60 Hz in Canada)
- Main bus rating and short-circuit rating
- Incoming: main breaker, main lugs or fused switch; top or bottom entry
- Bucket schedule: each motor's HP, starter type, control voltage and options
- NEMA class and type
- Communications (intelligent MCC) and protocol
- Enclosure type, front-only or back-to-back, cable entry
- Arc-resistant construction and remote racking, if required
- Spare buckets and spaces for future units
- Certification: CSA C22.2 No. 254 (MCCs) or UL 845

Use our [HP to kVA calculator](/resources/hp-kva-calculator) to check the transformer and feeder that will supply the MCC.

## Frequently asked questions

### What is the difference between an MCC and a VFD?

An MCC is an assembly that houses many motor controllers. A VFD is one type of controller, which can be installed inside an MCC bucket or mounted separately.

### What is an MCC bucket?

A removable plug-in unit within an MCC section that contains the disconnect, starter or drive, overload protection and control wiring for one motor or feeder.

### What does Class I Type B mean for an MCC?

Class I means the units are independent, with no wiring between them supplied by the maker. Type B means field control wiring terminates on terminal blocks in each unit.

### When should I use an MCC instead of individual starters?

When you have many motors in one area. An MCC saves space and wiring and makes maintenance faster than scattered individual starters.

### Can an MCC be arc-resistant?

Yes. Arc-resistant MCCs are tested to contain and direct the energy of an internal arc away from people in front of the equipment.
