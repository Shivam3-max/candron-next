# Product configurator: research and design notes

Research date: 2 December 2026. This is the background for `/configurator` and the home-page hero configurator. Competitor findings are from the public pages linked below. Where a page could not be opened, that is said rather than guessed.

## 1. What other configurators do

### Rex Power Magnetics (the main reference)

- Pages:
  - Product Configurator: https://www.rexpowermagnetics.com/resources/product-configurator/
  - Part Number Builder: https://www.rexpowermagnetics.com/resources/part-number-builder/
  - Quote cart: https://www.rexpowermagnetics.com/request-quote/
- Standard product search:
  - You pick a product type: autotransformer, CPT, drive isolation, encapsulated, general-purpose isolation, industrial control, K-factor, line reactor, mini power center, motor-starting autotransformer, and others.
  - You then filter on phase, conductor, frequency, kVA/VA, primary and secondary V, efficiency compliance, temperature rise, K-factor, shield, voltage class and enclosure.
  - Results link to spec sheets, drawings and manuals, and can go into a quote basket.
- Custom configuration:
  - One long conditional form covering power and distribution transformers (to 44 kV), harmonic-mitigating, encapsulated, reactors, grounding transformers and snubbers.
  - Fields include phase, frequency, kVA (mostly free text), system grounding, primary and secondary BIL, arresters, temperature rise (150/115/80), connection and phase shift, Cu/Al, VPI or cast coil, efficiency ("DOE 2016/NRCan 2019" or exempt), K-factor (1, 4, 9, 13, 20), electrostatic shield and enclosure (Type 1, 2, 3R, 4, 4X, 12).
  - Every configuration ends with notes and a file upload, then "Add to cart".
- Part Number Builder: builds a live part number you can copy, look up or download a drawing PDF for. It warns that "not every combination … is necessarily a standard or available product".
- Gaps we saw:
  - No live summary.
  - kVA and voltage are free text, so off-ladder ratings and voltages without Δ/Y get through.
  - Invalid combinations are warned about, not blocked.
  - No lead time and nothing to share.
  - Transformers and reactors only: no switchgear, padmount, load banks or e-houses.

### Hammond Power Solutions (HPS)

- Their configurator (https://eportal.hammondpowersolutions.com/CPQConfig/CPQConfig?parttype=spec) redirects to an Infor CPQ cloud app that would not render for us, so its fields are not listed here.
- HPS describes it as building a part number from attributes. It can also cross-reference another manufacturer's part number to an HPS equivalent.
- Pricing and lead time sit behind the distributor portal.

### Eaton

- We found no public self-serve dry-type or padmount configurator. Eaton.com pages returned 403 to automated fetches.
- The public help pages of Eaton's internal Bid Manager quoting tool show the rules it enforces. Padmount help: https://bidmanager.eaton.com/BidManager/Help/Sales/en-US/TakeOff_Help_Files/Three_Phase_Pad_Mounted_Trans/PSD%20Three-Phase%20Pad-Mounted%20Transformers%20Help/PSD_Three-Phase_Pad-Mounted_Transformers_Help.htm
  - FM approval forces FR3 fluid.
  - Required padmount gauges step up with kVA.
  - Bayonet, cartridge, VFI or ELSP protection.
  - 2- or 4-position load-break switch.
  - Dry-type: 4X stainless only on encapsulated units.
  - Sound levels to NEMA ST 20, with −3 dB and −5 dB options.

### Schneider Electric / Square D

- EZ Selectors (https://www.se.com/ca/en/work/support/resources-and-tools/calculators-and-online-tools/ez-selectors) are click-to-answer guides for panelboards, transformers and breakers.
- The LV transformer selector asks, in order: product type, kVA, primary V, secondary V, accessories.
- The output is product links. We saw no spec sheet, export or share option.
- Custom designs go through a distributor-only quoting system.

### Siemens and ABB

- Siemens is moving its Industry Mall configurators to SiePortal. We found no public SIVACON switchboard configurator.
- ABB's MV Product Selection Tool builds an order code, then a cart, then an RFQ. We found no ABB dry-type or padmount configurator.

### Multi-product quote builders

- Giga Energy (https://www.gigaenergy.com/build-a-quote) covers padmounts and UL 891 switchboards.
  - It has no loop/radial feed, dead/live front, fusing, BIL, taps or impedance.
  - There is no 27.6 kV primary, and it lists 600Y/346 V where Canadian practice is 600Y/347 V.
  - It does no cross-field checks.
  - The delivery and price figures it shows did not change as we changed the choices.
- Maddox (https://www.maddox.com/build-a-quote) is a short lead form with free-text kVA and voltages.
- Avtron load-bank selector (https://avtronpower.com/load-banks/product-selector/) filters on load type, design, capacity and voltage. 600 V / 60 Hz, the Canadian norm, is not a listed voltage.
- ERMCO, Howard, Pioneer, Northern Transformer, Marcus, Polycast, Jefferson, Acme and Federal Pacific: we found no online configurator, only catalogues and quote forms.

## 2. Patterns across the tools

- **Two kinds of tool.**
  - Part-number builders (Rex, HPS, Schneider, ABB) are rule-based but limited to catalogue products.
  - Lead forms (Giga, Maddox, Avtron) are quick but carry little engineering content.
- **Validation is mostly implicit.** Fields hide or show by product, plus a disclaimer.
- **Outputs.**
  - Rex and HPS give a part number with a drawing.
  - Rex, ABB and Giga end in a cart or RFQ.
  - None produce a printable spec sheet of a custom configuration or a shareable link.
- **Coverage.** No one covers transformers, switchgear, load banks and e-houses in one flow.

## 3. What the CANDRON configurator does differently

The configurator only offers products and ratings CANDRON lists on candron.com: the range data in `lib/dry-type/*` and `lib/ranges/*`. Nothing outside the range is offered.

| Family | Range offered | Source |
|---|---|---|
| LV dry-type: general purpose, shielded isolation, drive isolation, K-factor, harmonic-mitigating, auto, encapsulated, mini power centre, hazardous location | 3 – 1,000 kVA, 1.2 kV class; per-design limits | `lib/dry-type/products-lv.ts` |
| MV dry-type: VPI, VPE, cast coil | 300 – 15,000 kVA, to 46 kV class | `lib/dry-type/products-mv.ts` |
| Padmount: distribution and inverter step-up | 10 – 250 kVA 1φ, 45 – 10,000 kVA 3φ, to 34.5 kV | `lib/ranges/liquid.ts` |
| Substation: unit substation and power | 300 kVA – 100 MVA, to 230 kV | `lib/ranges/liquid.ts` |
| LV switchboards and switchgear | 100 – 6,000 A, 600 V | `lib/ranges/dist.ts` |
| MV switchgear: metal-clad, arc-resistant, load-interrupter, pad-mounted, service entrance, metering | 2.4 – 38 kV, to 3,000 A | `lib/ranges/dist.ts` |
| Load banks: portable, stationary, R-L, trailer, containerized, DC, data-centre | 3 kW – 6 MW, to 13.8 kV | `lib/ranges/loadbanks.ts` |
| E-house | Integrated rooms | `lib/ranges/dist.ts` |

How each competitor gap is addressed:

1. **One flow for every family.** You pick the product once, then answer a short wizard of 3–5 steps plus Project and Review. Each step is a single question group, so phones are not stuck with one long form.
2. **One-tap standard choices instead of free text.**
   - Standard kVA ladders and paired Canadian voltages are offered: 600 V Δ, 600Y/347, 480Y/277, 208Y/120, 4.16, 13.8, 25, 27.6 and 34.5 kV GrdY.
   - BIL options follow the primary voltage class, with the standard value preselected.
   - Non-standard ratings go in the notes.
3. **Choices that don't fit are blocked, with the reason shown.**
   - Options that can't go with the current answers are greyed out, and the reason is printed under the group. Examples:
     - "225 – 750 kVA unavailable: above the encapsulated range (3 – 150 kVA)"
     - 4X only on encapsulated
     - single-phase padmounts only on GrdY systems
     - Buchholz relay only with a conservator
   - If an earlier answer later becomes invalid, it stays selected and turns amber, and sending is blocked until it is fixed.
4. **Engineering checks, as warnings and notes.**
   - Secondary current over about 4,000 A suggests a higher voltage or two units.
   - A harmonic-mitigating transformer with a delta secondary.
   - An autotransformer with a large ratio.
   - Ground-fault protection on 1,000 A+ services over 150 V to ground (CEC Rule 14-102).
   - AC control power on metal-clad gear.
   - An e-house with an MV supply but no MV gear.
   - Outdoor MV dry-type without heaters.
5. **Live spec panel.** It shows:
   - a one-line drawing (transformer with Δ/Y marks, bus with feeders, load bank, or e-house layout)
   - a configuration code
   - every answer
   - worked-out values: full-load amps, BIL, NEMA ST 20 sound limit, cooling class, fan rating, efficiency rule
   - the applicable CSA/UL/IEEE/NEMA standards
   - no lead time or price: both are confirmed by a CANDRON engineer on the quotation (owner's decision, 2 Dec 2026)
   
   On phones the panel becomes a bottom bar that opens as a sheet.
6. **Printable spec sheet.** "Print / save PDF" prints a branded one-page sheet: answers, worked values, standards, open checks and the one-line. "Copy as text" gives the same content as plain text.
7. **Shareable and resumable.** Every answer lives in the URL (`/configurator?f=padmount&kva=1500…`), so "Copy share link" reopens the exact configuration. The draft is also kept in the browser.
8. **Quote request for an engineer.**
   - The request goes through the existing `/api/contact` flow, with the plain-text spec as the `details` data sheet.
   - A share link is included, and up to 3 attachments (single-line, spec section).
   - The lead is tracked with `trackLead('configurator')`. No personal data goes to GA.
9. **Home-page hero entry.** A compact card in the hero lets visitors pick a family and two or three key ratings, then continue in the full configurator at the first unanswered step.

## 4. Ideas not built yet

- A project cart: several items in one RFQ, with checks across them. For example, transformer secondary matches switchboard voltage, main breaker sized from transformer FLA, and kAIC estimated from kVA and %Z.
- Polemount transformers, PDUs, remote power panels and control panels. They are in the range but not yet in the configurator.
- A cross-reference entry: type a competitor part number or upload a nameplate photo.
- Storing configurator submissions in `/admin/quotes` alongside inventory quote requests.
