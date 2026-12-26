/**
 * Product configurator (/configurator): one guided flow across every CANDRON product family.
 * Each family is plain data: steps of fields, rules that catch incompatible choices, and derived
 * values (full-load current, BIL, cooling class…) worked out from the answers.
 * The engine (./engine.ts) applies defaults, drops answers that no longer fit and builds the summary.
 */

/** Answers keyed by field. Multi-select answers are joined with "|". */
export type Values = Record<string, string>

export interface Opt {
  /** Stored value (short, URL-safe where possible) */
  v: string
  /** Label shown on the tile or chip */
  l: string
  /** One-line hint under a tile */
  d?: string
  /** Why this option can't be picked with the current answers. Present = disabled. */
  off?: string
}

export type FieldKind = 'tiles' | 'chips' | 'multi' | 'text' | 'textarea' | 'date'

export interface Field {
  k: string
  /** Label */
  l: string
  kind: FieldKind
  opts?: Opt[] | ((s: Values) => Opt[])
  /** Short help line under the label */
  help?: string
  ph?: string
  /** Default applied while the field is unanswered */
  def?: string | ((s: Values) => string | undefined)
  /** Must be answered before the request can be sent */
  req?: boolean
  show?: (s: Values) => boolean
  /** Label used in the summary and spec sheet when it differs from the question */
  sum?: string
  /** Chips that also take a typed number (e.g. a non-standard kVA) within the range given */
  custom?: (s: Values) => CustomRange | undefined
}

export interface CustomRange { min: number; max: number; unit: string }

export interface Step {
  id: string
  /** Short name for the step rail */
  t: string
  /** Question-style heading */
  h: string
  lead?: string
  fields: Field[]
}

export type IssueLevel = 'error' | 'warn' | 'note'

export interface Issue {
  level: IssueLevel
  msg: string
  /** Field the issue belongs to, so it can be shown inline and linked */
  k?: string
}

export interface Derived { l: string; v: string; note?: string }

export type Glyph = 'xfmr-dry' | 'xfmr-mv' | 'xfmr-pad' | 'xfmr-sub' | 'swbd' | 'mvsg' | 'loadbank' | 'ehouse'

/** What the live one-line drawing shows */
export type Diagram =
  | { kind: 'xfmr'; hv?: string; lv?: string; rating?: string; hvConn?: 'D' | 'Y' | 'A'; lvConn?: 'D' | 'Y' | 'A'; caption?: string }
  | { kind: 'bus'; source?: string; bus?: string; feeders: number; main?: string; caption?: string; mv?: boolean }
  | { kind: 'loadbank'; rating?: string; volts?: string; reactive: boolean; dc: boolean; caption?: string }
  | { kind: 'room'; blocks: string[]; caption?: string }

export interface Family {
  id: string
  name: string
  /** Short name for chips and the summary */
  short: string
  group: 'Transformers' | 'Distribution' | 'Testing & rooms'
  /** One-line range, from the product range data */
  range: string
  blurb: string
  glyph: Glyph
  /** Prefix of the configuration code */
  code: string
  steps: Step[]
  check?: (s: Values) => Issue[]
  derive?: (s: Values) => Derived[]
  standards: (s: Values) => string[]
  /** "75 kVA three-phase dry-type transformer" */
  headline: (s: Values) => string
  /** Configuration code segments, in order */
  codeParts: (s: Values) => (string | undefined)[]
  diagram: (s: Values) => Diagram
}
