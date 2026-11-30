// One row of the server's UnitCommittee entity: a unit and one of its committees.
// A unit appears in several rows, once per committee. The field names are the server's.
export interface UnitCommitteeRow {
  unitId: string
  unitName: string
  committeeYv: string
  committeeName: string
}

// A committee inside a unit
export interface UnitCommittee {
  committeeYv: string
  committeeName: string
}

// A unit with all its committees, as displayed in the sidebar tree
export interface UnitGroup {
  unitId: string
  unitName: string
  committees: UnitCommittee[]
}

// The committee (leaf node) currently selected in the sidebar tree
// TODO: the optional fields are based on the edit-committee popup design.
// Update them once the server defines the real committee structure.
export interface Committee {
  key: string
  name: string
  // Label of the parent node in the tree (the command/unit the committee belongs to)
  unit: string
  type?: string
  startDate?: string
  endDate?: string
  managers?: string[]
  viewers?: string[]
  // Columns shown in the candidates table (up to 10)
  displayColumns?: string[]
}

// The editable draft used by the create/edit committee popup.
// Every field is required so each input always has a value, and there is no key since a new committee has none yet.
export type CommitteeForm = Required<Omit<Committee, 'key'>>
