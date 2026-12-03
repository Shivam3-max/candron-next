---
title: Power Factor Correction: How to Size Capacitors and Avoid Harmonic Problems
seoTitle: Power Factor Correction: Sizing Capacitors
description: What power factor is, why utilities penalize low power factor, how to calculate the kVAR of capacitors needed with a worked example, fixed vs automatic capacitor banks, where to install them, and why detuned banks are needed when drives and other harmonic loads are present.
date: 2026-12-03
category: switchgear
keywords: power factor correction, power factor correction capacitor sizing, kvar calculation, capacitor bank sizing, automatic capacitor bank, detuned capacitor bank, power factor penalty, improve power factor
related: kW to kVA converter | /resources/kw-kva-calculator; Harmonic & K-factor calculator | /resources/harmonic-calculator; Harmonic reactor calculator | /resources/harmonic-reactor-calculator; Switchboards | /products/switchboards
cta: Convert kW, kVA and power factor | /resources/kw-kva-calculator
---

**Power factor correction adds capacitors to an electrical system to supply the reactive power that motors and other inductive loads need, so the utility does not have to.** It raises the power factor towards 1.0, lowers the current drawn from the supply, frees capacity in transformers and cables, and can reduce or eliminate a utility's power factor or kVA-demand charges. The capacitor size in kVAR is:

**kVAR = kW × (tan φ₁ − tan φ₂)**

where φ₁ is the present power factor angle and φ₂ is the target.

## What power factor is

| Term | Unit | Meaning |
|---|---|---|
| Real power | kW | Power that does work: heat, motion, light |
| Reactive power | kVAR | Power that builds magnetic fields in motors and transformers, shuttling back and forth |
| Apparent power | kVA | What the supply actually delivers: √(kW² + kVAR²) |
| Power factor | — | kW ÷ kVA |

A plant drawing 500 kW at 0.78 power factor needs about 641 kVA from the supply. At 0.95 power factor, the same 500 kW needs only 526 kVA, about 18% less current. Our [kW to kVA converter](/resources/kw-kva-calculator) does this conversion.

## Why it matters to your bill and your equipment

- **Utility charges.** Many Canadian utilities bill larger customers on kVA demand, or apply a power-factor adjustment when power factor falls below a threshold (often 90%). Check your rate schedule.
- **Capacity.** Lower current frees capacity in transformers, switchboards and cables, which can delay an upgrade.
- **Losses and voltage drop.** Lower current means lower I²R losses and better voltage at the loads.

## Worked example

A plant runs at **500 kW** with a power factor of **0.78** and wants to reach **0.95**.

- φ₁ = arccos 0.78 = 38.7°, tan φ₁ = 0.802
- φ₂ = arccos 0.95 = 18.2°, tan φ₂ = 0.329
- kVAR = 500 × (0.802 − 0.329) = **about 237 kVAR**

A 250 kVAR automatic bank, in steps, would bring the plant to roughly 0.95 across its load range.

## Fixed vs automatic banks

| Type | How it works | Best for |
|---|---|---|
| Fixed capacitors at the motor | Connected across a motor, switched with it | Large motors running steadily for long hours |
| Fixed bank | Always connected | Steady base loads |
| Automatic (stepped) bank | A controller switches capacitor steps on and off to hold a target power factor | Varying plant loads; the usual choice at the main switchboard |
| Medium-voltage bank | Capacitors at 4.16–27.6 kV | Large industrial sites with MV distribution |

Avoid **over-correction**. Leading power factor at light load can raise voltage and cause problems with generators. Automatic banks prevent that.

## Harmonics: the most common trap

Capacitors and the system's inductance form a resonant circuit. If that resonance lands near a harmonic produced by variable-frequency drives, UPS or other non-linear loads, the capacitors can **amplify harmonic currents and voltages**. The result is blown fuses, failed capacitors, overheated transformers and nuisance trips.

The fix is a **detuned (anti-resonance) bank**: each capacitor step has a series reactor that tunes the combination below the 5th harmonic (commonly around 4.2 times fundamental, often described as 7% detuning). The bank still corrects power factor, but can no longer resonate with the main harmonics.

If more than about 15–20% of your load is drives or other non-linear equipment, assume a detuned bank is needed and have a harmonic study done. Our [harmonic calculator](/resources/harmonic-calculator) estimates THD and K-factor from a harmonic spectrum.

## Where to install

| Location | Pros | Cons |
|---|---|---|
| At individual motors | Corrects at the source and reduces current in every cable | Many small units; motor must run for the capacitor to help |
| At distribution panels or MCCs | Good balance of cost and benefit | Less relief in upstream cables |
| At the main switchboard (automatic bank) | One bank, simple to control, targets the utility metering point | No reduction of current in internal feeders |

## Frequently asked questions

### How do I calculate the capacitor size for power factor correction?

Multiply real power in kW by the difference between the tangents of the present and target power factor angles: kVAR = kW × (tan φ₁ − tan φ₂).

### What is a good power factor?

Most facilities aim for 0.95 or higher. Many utility rates penalize or bill on kVA when power factor falls below about 0.90.

### Can power factor correction save money?

Yes, where the utility bills on kVA demand or charges for low power factor, and by freeing capacity that would otherwise need an upgrade. It does not reduce kWh consumption much.

### Why do capacitor banks fail with VFDs?

Harmonics from drives can resonate with the capacitors and overload them. Detuned banks with series reactors avoid this.

### What is a detuned capacitor bank?

A capacitor bank with a reactor in series with each step, tuned below the 5th harmonic, so it corrects power factor without amplifying harmonics.
