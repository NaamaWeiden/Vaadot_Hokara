// TODO: UI-stage types - align field names with the real OData $metadata once the service exists
export interface CandidateNote {
  text: string
  author: string
}

// The server sends the status as a code (SoldierRow.Istat) - toCandidate (utils/candidates.utils) maps it to these values
export type CandidateStatus = 'summarized' | 'planning' | 'rejected'

export interface Candidate {
  pernr: string
  name: string
  avatar: string
  unit: string
  rank: string
  // null while the server does not send the age
  age: number | null
  // Date as YYYYMMDD string (the format the existing SAP server uses for dates)
  tatash: string
  notes: CandidateNote[]
  // The status decides which group of the table the candidate is shown in
  status: CandidateStatus
}

// One row of the server's Solider entity, returned by the GetCommitteeSoldiers function import.
// The field names are the server's - toCandidate (utils/candidates.utils) converts each row to a Candidate.
export interface SoldierRow {
  Pernr: string
  // Unit code
  Orgeh: string
  // Unit name
  Stext: string
  // First name
  Vorna: string
  // Last name
  Nachn: string
  // Status code: '1' = planning, '2' = summarized, '5' = rejected (toCandidate maps it to CandidateStatus)
  Istat: string
}

// Sent to the server when a candidate's status changes (by drag, by the row menu or by undo)
// TODO: align the field names with the real entity once it exists
export interface CandidateStatusPayload {
  // The candidate
  Pernr: string
  // The committee the candidate is in
  Yv: string
  // The new status code (same codes as SoldierRow.Istat)
  Istat: string
}

// A candidate found in the "add to committee" search - not in the committee yet, so it has no status
export type AvailableCandidate = Omit<Candidate, 'status'>

// A group of the table: built in the client from the candidates' status (see candidatesStore)
export interface CandidateGroup {
  id: CandidateStatus
  // i18n key of the group title (the titles are fixed in the client)
  titleKey: string
  // TODO: the server does not send the total amount yet - decide where it comes from
  totalAmount?: number
  candidates: Candidate[]
}
