import type { UnitCommitteeRow, UnitGroup } from '@/types/treeTypes'

// Turns the flat server table (one row per unit + committee pair) into a list of units,
// each holding its committees. Unit order follows the first appearance in the table.
export function groupByUnit(rows: UnitCommitteeRow[]): UnitGroup[] {
  const units = new Map<string, UnitGroup>()

  for (const row of rows) {
    let unit = units.get(row.unitId)
    if (!unit) {
      unit = { unitId: row.unitId, unitName: row.unitName, committees: [] }
      units.set(row.unitId, unit)
    }
    unit.committees.push({ committeeYv: row.committeeYv, committeeName: row.committeeName })
  }

  return [...units.values()]
}
