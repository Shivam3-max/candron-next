import { LIQUID_SHEET } from './liquid-filled'
import type { SheetDef } from './types'

/**
 * Sheet definitions by id. Definitions hold functions (conditional rows), which cannot be passed
 * from a server page to the client DataSheet, so pages pass the id and DataSheet looks it up here.
 */
export const SHEETS: Record<string, SheetDef> = {
  [LIQUID_SHEET.id]: LIQUID_SHEET,
}
