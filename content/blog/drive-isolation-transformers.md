---
title: Drive Isolation Transformers: What They Do and How to Size One for a VFD
seoTitle: Drive Isolation Transformers for VFDs
description: Why variable-frequency drives are often fed through a drive isolation transformer, what makes it different from a standard dry-type (harmonic duty, electrostatic shield, mechanical bracing), typical ratings by motor horsepower, and how it compares with a line reactor.
date: 2026-12-03
category: transformers
keywords: drive isolation transformer, VFD isolation transformer, drive isolation transformer sizing, drive isolation transformer vs line reactor, transformer for variable frequency drive, 6 pulse drive transformer, phase shifting transformer 12 pulse
related: Drive isolation transformers | /products/transformers/dry-type-lv/drive-isolation; Line and load reactors | /products/transformers/dry-type/reactors/line-load-reactor; Harmonic reactor calculator | /resources/harmonic-reactor-calculator; K-factor transformers explained | /blog/k-factor-transformers-explained
cta: See drive isolation transformers | /products/transformers/dry-type-lv/drive-isolation
---

**A drive isolation transformer (DIT) is a dry-type isolation transformer built specifically to feed AC or DC variable-frequency drives. It is designed for the harmonic currents, high mechanical stress and frequent load cycling that drives create, and it usually has an electrostatic shield between windings.** It isolates the drive from the supply system: limiting fault current and common-mode voltage, reducing harmonics passed back to the supply, letting you match the drive's input voltage, and creating a separately derived ground for the drive system.

## Why drives are hard on ordinary transformers

A standard six-pulse drive draws current in short pulses rather than a smooth sine wave. That creates:

- **Harmonic currents** (5th, 7th, 11th, 13th…) that add eddy-current and stray losses, so a standard transformer runs hotter than its kVA suggests
- **DC components and unbalance** from SCR-controlled drives
- **Mechanical stress** from repeated current surges and fast load changes
- **Fast voltage transients** that couple between windings

A drive isolation transformer is rated and braced for that duty, with extra thermal margin for harmonic losses.

## What a drive isolation transformer does for the system

| Benefit | How |
|---|---|
| Limits fault current at the drive | Transformer impedance limits available fault current, protecting drive semiconductors |
| Reduces harmonic distortion on the supply | Its impedance acts like a line reactor; phase-shifted pairs can cancel harmonics |
| Blocks common-mode voltage and noise | The electrostatic shield diverts high-frequency noise to ground |
| Matches voltage | Feeds a 480 V drive from a 600 V supply, or medium voltage to a drive's input |
| Separates grounding | Creates a separately derived system for the drive, with its own neutral-to-ground bond |
| Protects the supply from drive faults | Drive faults stay on the secondary side |

## Typical ratings by motor size

Drive isolation transformers are commonly offered in standard kVA ratings matched to motor horsepower. Typical pairings for six-pulse drives are below. Always confirm against the drive maker's recommendation, which accounts for efficiency, power factor and duty.

| Motor (HP) | Typical DIT rating (kVA) |
|---|---|
| 10 | 15 |
| 20 | 27 |
| 30 | 40 |
| 40 | 51 |
| 50 | 63 |
| 75 | 93 |
| 100 | 118 |
| 150 | 175 |
| 200 | 220 |
| 250 | 275 |
| 300 | 330 |
| 400 | 440 |
| 500 | 550 |

The rating runs above the motor horsepower because of motor and drive losses, power factor and harmonic heating. Our [HP to kVA calculator](/resources/hp-kva-calculator) shows the basic conversion.

## Drive isolation transformer vs line reactor

| | Drive isolation transformer | Line reactor |
|---|---|---|
| Voltage change | Yes, any ratio | No |
| Isolation and separate ground | Yes | No |
| Common-mode noise reduction | Yes, with a shield | Limited |
| Harmonic reduction | Similar to a reactor of the same impedance | Typically 3% or 5% impedance |
| Cost and size | Higher | Much lower |

If the drive's input voltage already matches the supply and isolation is not needed, a 3% or 5% **line reactor** is often enough to reduce harmonics and protect the drive. See our [harmonic reactor calculator](/resources/harmonic-reactor-calculator). Choose a drive isolation transformer when you also need a voltage change, isolation, a new ground reference, or lower available fault current.

## Phase-shifting transformers for 12- and 18-pulse drives

Larger drives often use **12-pulse or 18-pulse** front ends fed from a transformer with two or three secondaries phase-shifted by 30° or 20°. The phase shift cancels the dominant 5th and 7th harmonics (and more on 18-pulse), cutting input current distortion substantially. These transformers are designed with the drive as a matched set, so specify them together.

## What to put in the specification

- Drive type (six-pulse, 12-pulse, 18-pulse, active front end) and the drive maker's recommended rating
- Primary and secondary voltages, and the number of secondaries for multi-pulse drives
- Electrostatic shield
- Temperature rise and insulation class (115 °C or 80 °C rise gives more margin)
- Impedance, often specified to suit the drive maker's minimum
- Enclosure, temperature monitoring and cooling-fan requirements

## Frequently asked questions

### Do I need a drive isolation transformer for every VFD?

No. Many drives work well with a line reactor or built-in DC link choke. A drive isolation transformer is used when you also need a voltage change, isolation, lower fault current or a separate ground.

### What size drive isolation transformer do I need for a 100 HP motor?

Typically about 118 kVA for a six-pulse drive, but follow the drive maker's recommendation for your drive and duty.

### Can I use a standard dry-type transformer for a VFD?

Only with derating for harmonic heating, such as a K-rated transformer. A purpose-built drive isolation transformer is designed for drive duty and usually includes a shield.

### What is the electrostatic shield for?

It is a grounded metal foil between the windings that diverts high-frequency noise and common-mode voltage to ground instead of passing it between primary and secondary.
