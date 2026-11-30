/**
 * Customer data sheets ("configure your product") — one definition per product category.
 * A sheet is a list of parts (numbered H2 sections), each holding one or more tables of fields.
 * The renderer (components/datasheet/DataSheet.tsx) handles every field type, "Other" boxes,
 * conditional rows, the vector-group diagram, print, copy and submit; a new category only needs
 * a definition file and an entry in lib/datasheets/index.ts.
 */

export type Values = Record<string, string>

/** A plain option, or [stored value, label shown] */
export type Opt = string | [string, string]

export interface Field {
  /** Storage key; also used in the summary */
  k: string
  /** Label in the first column */
  l: string
  /** select (default), free text, date, or a fixed value that cannot be changed */
  t?: 'select' | 'text' | 'date' | 'fixed'
  o?: Opt[]
  /** Unit or note in the third column */
  u?: string
  ph?: string
  /** Value for a fixed field */
  v?: string
  /** Options computed from other answers (the vector group's phase displacement) */
  dyn?: 'clock'
  /** Only show the row when this returns true */
  show?: (s: Values) => boolean
}

export interface Table {
  id: string
  /** H3 above the table, for parts split into several tables */
  title?: string
  fields: Field[]
}

export interface Part {
  title: string
  hint?: string
  tables: Table[]
  /** Draw the vector-group diagram next to this part (uses fields hv, lv, clock, hvg, lvg) */
  vector?: boolean
}

export interface SheetDef {
  id: string
  /** "Three-Phase Liquid-Filled Transformer" */
  title: string
  /** "LIQUID-FILLED TRANSFORMER" — the small caps line under the title */
  kind: string
  /** Bump the version when field keys change, so old drafts are not misread */
  storageKey: string
  /** Project block at the top (two columns, no unit column) */
  header: Field[]
  parts: Part[]
  notesHint: string
  standards: Field[]
  signer: { name: string; title: string }
  footer: { left: string; right: string }
  /** Fields that must be chosen before the sheet can be sent */
  required: string[]
}

export const optValue = (o: Opt) => (Array.isArray(o) ? o[0] : o)
export const optLabel = (o: Opt) => (Array.isArray(o) ? o[1] : o)
export const isOther = (v?: string) => v === 'Other' || /specify/i.test(v ?? '')
