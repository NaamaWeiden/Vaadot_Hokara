import type { AvailableCandidate } from './candidates'

// One row of the server's UnitCommittee entity: a unit and one of its committees.
// A unit appears in several rows, once per committee. The field names are the server's.
export interface UnitCommitteeRow {
  unitId: string
  unitName: string
  committeeYv: string
  committeeName: string
}

// One row returned by the server's GetUserUnits function import.
// Objid + Otype identify the unit (sent back to the server), Stext is the unit name (shown to the user).
export interface UserUnit {
  Objid: string
  Otype: string
  Stext: string
}

// One row returned by the server's GetDomainValues function import.
// Code is what is saved (e.g. "01"), Text is shown to the user (e.g. "דרגה").
export interface DomainOption {
  Code: string
  Text: string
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

// A committee manager/viewer - found by the same people search as the candidates, so it has the same fields
export type CommitteePerson = Pick<AvailableCandidate, 'pernr' | 'name' | 'avatar'>

// The committee (leaf node) currently selected in the sidebar tree
// TODO: the optional fields are based on the edit-committee popup design.
// Update them once the server defines the real committee structure.
export interface Committee {
  key: string
  name: string
  // Code of the unit the committee belongs to (the server's unit id / Objid) - what the form edits and saves
  unitId: string
  // Name of that unit - for display only, always matches unitId
  unit: string
  // Object type of that unit (the server's Otype) - always matches unitId
  unitOtype?: string
  // The committee type's object id - sent to the server as YP
  type?: string
  startDate?: string
  endDate?: string
  managers?: CommitteePerson[]
  viewers?: CommitteePerson[]
  // Codes (DomainOption.Code) of the columns shown in the candidates table (up to 10)
  displayColumns?: string[]
}

// The editable draft used by the create/edit committee popup.
// Every field is required so each input always has a value, and there is no key since a new committee has none yet.
export type CommitteeForm = Required<Omit<Committee, 'key'>>

// The body sent to the server to create a committee (a deep insert to CommitteeSet).
// The field names are the server's. CommitteePernrs is the navigation property to CommitteePernr -
// the server reads it into the COMMITTEEPERNRS table of its deep structure.
export interface CommitteePayload {
  YP: string
  UNIT_OBJID: string
  UNIT_OTYPE: string
  // Edm.DateTime - "YYYY-MM-DDT00:00:00"
  END_DATE: string
  // The selected column codes joined by ',' (e.g. "01,02,03") - the server splits them back
  QUERIES: string
  DESCRIPTION: string
  CommitteePernrs: { Pernr: string }[]
}
