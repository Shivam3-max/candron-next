---
title: Insulation Resistance (Megger) Testing: Test Voltages, Minimum Values and How to Read Results
seoTitle: Megger Testing: Voltages and Minimum Values
description: How an insulation resistance (megger) test works, which DC test voltage to use for 600 V, 5 kV and 15 kV equipment, typical minimum values, temperature correction, polarization index and dielectric absorption ratio, and a step-by-step safe test procedure.
date: 2026-12-03
category: testing-maintenance
keywords: megger test, insulation resistance test, megger test values, insulation resistance test voltage, polarization index, minimum insulation resistance, megger test procedure, IR test switchgear cable transformer
related: Transformer testing services | /testing; Transformer testing types | /blog/transformer-testing-types; NETA acceptance and maintenance testing | /blog/neta-acceptance-testing-explained; FAT & commissioning pack | /resources/fat-commissioning-pack
cta: Book insulation resistance testing | /testing
---

**An insulation resistance test, often called a "megger" test after the instrument brand, applies a steady DC voltage across insulation and measures the tiny leakage current to calculate resistance in megohms (MΩ) or gigohms (GΩ).** High readings mean clean, dry, healthy insulation. Low or falling readings point to moisture, contamination or damage. It is the most common electrical test on cables, switchgear, transformers and motors, done at acceptance, before energization and in routine maintenance.

## Choosing the test voltage

The DC test voltage depends on the equipment's rated voltage. Typical values, from the insulation resistance table used in NETA acceptance and maintenance testing (Table 100.1, electrical apparatus and systems other than rotating machinery), are:

| Nominal equipment rating | Minimum DC test voltage | Recommended minimum insulation resistance |
|---|---|---|
| 250 V | 500 V | 25 MΩ |
| 600 V | 1,000 V | 100 MΩ |
| 5,000 V | 2,500 V | 1,000 MΩ |
| 15,000 V | 2,500 V | 5,000 MΩ |
| 34,500 V and above | 5,000 V | 100,000 MΩ |

The table differs slightly between editions. Recent editions add intermediate ratings, such as 1,000, 2,500, 8,000 and 25,000 V, and some list a higher minimum at 5,000 V. Use the table in the NETA edition your project specification cites, and the manufacturer's values for motors, transformers and cables. **Trends matter more than a single number.** A reading that has dropped sharply since the last test deserves attention even if it is above the minimum.

## Temperature correction

Insulation resistance drops as temperature rises, roughly halving for every 10 °C increase for many insulation systems. To compare readings over time, **correct them to a common base temperature** (commonly 20 °C) using the correction factors for that insulation type, and always record the temperature with the reading.

## Time-resistance tests: PI and DAR

Readings rise over the first minutes as the insulation charges. The ratio between readings tells you about insulation quality independent of size and temperature:

| Index | Calculation | Healthy result (typical) | Concern |
|---|---|---|---|
| Dielectric absorption ratio (DAR) | 60-second reading ÷ 30-second reading | Above about 1.4 | Near 1.0 |
| Polarization index (PI) | 10-minute reading ÷ 1-minute reading | Around 2 or higher | Below about 1.5, or near 1.0 |

A PI near 1.0 suggests moisture or contamination: the leakage current is steady rather than falling as the insulation polarizes. For modern insulation with very high readings (above several gigohms), PI can be less meaningful, so the absolute value counts more.

## How to run a test safely

1. **De-energize, lock out and verify** absence of voltage. Follow your CSA Z462 procedures.
2. **Isolate the item** from other equipment, including surge arresters, VTs, control wiring and electronics that could be damaged or distort the reading.
3. **Clean and dry** the insulation surfaces where possible.
4. **Connect the tester:** line lead to the conductor, earth lead to ground or the other winding, guard lead to remove surface leakage if needed.
5. **Apply the test voltage** for the set time (1 minute for a spot reading, 10 minutes for PI).
6. **Record** reading, voltage, time, temperature and humidity.
7. **Discharge** the item for at least as long as the test was applied, or longer for large cables and transformers. Insulation can hold a dangerous charge.

## What to test

| Equipment | Typical connections |
|---|---|
| Switchgear bus | Each phase to the other phases and ground, with breakers open and closed as specified |
| Cables | Each conductor to the others and to the shield or ground |
| Transformers | HV to LV + ground, LV to HV + ground, HV to LV, with windings shorted on themselves |
| Motors | All windings to frame |

For transformers, add turns ratio, winding resistance and power factor testing. See [transformer testing types](/blog/transformer-testing-types).

## Frequently asked questions

### What is a good megger reading?

It depends on the equipment and voltage. For 600 V class equipment, a common acceptance minimum is 100 MΩ at 1,000 V DC; for 5–15 kV equipment it is much higher. The trend over time matters most.

### What voltage should I megger 600 V equipment at?

Typically 1,000 V DC for equipment rated 251–600 V.

### What does a low polarization index mean?

A PI close to 1.0 usually points to moisture or contamination in the insulation. A PI around 2 or more generally indicates dry, healthy insulation.

### Can a megger test damage equipment?

It can damage electronics, VFDs, surge arresters and control devices if they are not disconnected, and it can overstress aged insulation if the voltage is too high. Isolate sensitive devices and use the correct test voltage.

### Why do I need to discharge after a megger test?

Insulation acts like a capacitor and can hold a dangerous charge after the test. Ground it for at least as long as the test voltage was applied.
