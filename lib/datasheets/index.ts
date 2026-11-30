/**
 * Every published data sheet. Range pages (hub, family, product) and the contact page link to these.
 * Kept free of the sheet definitions themselves, so the client-side contact page stays small;
 * each data-sheet page imports its own definition (e.g. LIQUID_SHEET from ./liquid-filled).
 */
export interface SheetLink {
  href: string
  /** Button text, e.g. "Configure a liquid-filled transformer" */
  label: string
  /** Short name for lists, e.g. "Liquid-filled transformers" */
  short: string
  /** RangeDef.id the sheet belongs to, so that range's pages show the button */
  rangeId: string
}

export const DATA_SHEETS: SheetLink[] = [
  {
    href: '/products/transformers/liquid-filled/data-sheet',
    label: 'Configure a liquid-filled transformer',
    short: 'Liquid-filled transformers',
    rangeId: 'liquid',
  },
]

export const sheetForRange = (rangeId: string) => DATA_SHEETS.find(d => d.rangeId === rangeId)
