---
title: Surge Protective Devices: Type 1 vs Type 2 vs Type 3 and Where to Install Them
seoTitle: Surge Protective Devices: Type 1 vs Type 2
description: What Type 1, Type 2 and Type 3 surge protective devices (SPDs) are, where each one goes in a building's electrical system, the ratings that matter (MCOV, VPR, nominal discharge current, SCCR), and how a layered, coordinated surge protection scheme works.
date: 2026-12-03
category: switchgear
keywords: surge protective device, SPD type 1 vs type 2, type 1 SPD, type 2 SPD, surge protection switchboard, SPD MCOV, VPR rating, whole building surge protection
related: Switchboards | /products/switchboards; Service-entrance switchboards | /products/switchboards/main-breaker; Power distribution units | /products/power-distribution-units; Why transformers fail | /blog/why-transformers-fail
cta: Specify SPDs in a switchboard | /products/switchboards
---

**Surge protective devices (SPDs) divert short, high-energy voltage spikes, from lightning or from switching, to ground before they reach sensitive equipment. They are grouped by where they may be installed. Type 1 can go on the line side of the service main, Type 2 on the load side of the main (switchboards and panelboards), and Type 3 at the point of use, at least about 10 m of conductor from the panel.** The best protection is layered: a Type 1 or Type 2 at the service, Type 2 at distribution panels, and Type 3 at critical equipment.

## The three types

| Type | Where it can be installed | Typical use |
|---|---|---|
| Type 1 | Between the utility transformer secondary and the service main, or on the load side; no external overcurrent device needed | Service entrance, especially with overhead supply or high lightning exposure |
| Type 2 | Load side of the service main overcurrent device | Main switchboards, distribution panels, MCCs |
| Type 3 | Point of use, at least about 10 m of conductor from the electrical panel | Plug-in strips and receptacle-level protection for electronics |
| Type 4 / 5 | Components and modules used inside other devices | Built into equipment, not chosen separately |

In Canada, SPDs are certified to the CSA C22.2 No. 269 series. The North American equivalent is UL 1449.

## Ratings that matter

| Rating | What it means | What to look for |
|---|---|---|
| MCOV (maximum continuous operating voltage) | The highest voltage the SPD can see continuously without conducting | Must suit the system voltage and grounding (e.g. 347/600 V wye, or ungrounded delta) |
| VPR (voltage protection rating) | The let-through voltage measured in a standard test | Lower is better for the protected equipment |
| Nominal discharge current (I<sub>n</sub>) | The surge current it can withstand repeatedly | Often 10 kA or 20 kA for service-entrance devices |
| Surge current per phase | The total surge capacity | Higher at the service entrance (often 200–300 kA per phase), lower downstream |
| SCCR | The short-circuit current the SPD can safely withstand | At least the available fault current where it is installed |
| Modes of protection | L-N, L-G, N-G, L-L | Depends on system configuration |

**Match the SPD to the system.** An SPD for a 347/600 V grounded wye system is different from one for a 600 V ungrounded or high-resistance grounded delta system. The wrong MCOV can cause the SPD to fail as soon as it is energized, or during a ground fault.

## Layered (cascaded) protection

1. **Service entrance:** a Type 1 or Type 2 SPD with high surge capacity, to take the bulk of external surges.
2. **Distribution:** Type 2 SPDs at panels feeding sensitive loads, to catch surges that get through and internally generated switching transients.
3. **Point of use:** Type 3 devices at critical electronics.

Most damaging surges are actually **generated inside the building**: motors, drives, elevators and HVAC switching on and off. That is why downstream protection matters even when the service has an SPD.

## Installation makes or breaks performance

- **Keep the leads short and straight.** Every extra length of lead adds let-through voltage. Integral SPDs built into the switchboard, with short bus connections, perform better than a box mounted metres away.
- **Use the right overcurrent protection** where the SPD type requires it, per the maker's instructions.
- **Check the indicator lights or alarm contacts.** SPDs wear with each surge and eventually need replacing. Monitored units can alarm to the BMS.
- **Bond properly** to the grounding electrode system. An SPD can only divert surges to a good ground.

## Specifying an SPD in a switchboard

- Type (1 or 2), system voltage and configuration
- Surge current per phase and nominal discharge current
- VPR for each mode
- SCCR at least equal to the available fault current
- Integral (built into the switchboard) or external
- Status indication, alarm contacts and surge counter

Surge protection can be built into new [switchboards](/products/switchboards) and [power distribution units](/products/power-distribution-units), which keeps the leads short and the installation tidy.

## Frequently asked questions

### What is the difference between a Type 1 and Type 2 SPD?

A Type 1 SPD can be installed on the line side of the service main and is tested for direct lightning-type surges. A Type 2 SPD goes on the load side of the main, in switchboards and panelboards.

### Do I need surge protection if I already have it at the service?

Often, yes. Many surges are created inside the building by motors and switching. Type 2 SPDs at distribution panels and Type 3 at sensitive equipment add protection.

### What is MCOV on an SPD?

The maximum continuous operating voltage: the highest voltage the SPD can withstand indefinitely without conducting. It must match the system voltage and grounding.

### How long do surge protective devices last?

They degrade with each surge they absorb. Many last years, but a large surge can use one up. Status indicators or alarms tell you when to replace it.

### Does lead length matter for SPDs?

Yes. Long leads add inductance and raise the let-through voltage, so keep them as short and straight as possible.
