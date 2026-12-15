import apiClient from './apiClient'
import type {
  AvailableCandidate,
  Candidate,
  CandidateStatusPayload,
  SoldierRow,
} from '@/types/candidates'
import { toCandidate } from '@/utils/candidates.utils'

import mockCandidates from '@/mock/candidates.json'
import mockAvailableCandidates from '@/mock/availableCandidates.json'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// OData string literals escape a single quote by doubling it
const toODataString = (value: string) => `'${value.replace(/'/g, "''")}'`

// All the candidates of one committee (committeeYv is the committee's key) in one flat list -
// each one has its own status
export const getCommitteeCandidates = async (committeeYv: string): Promise<Candidate[]> => {
  if (USE_MOCK) {
    // The mock holds a list per committee key; an unknown committee has no candidates
    const mock = mockCandidates as Record<string, Candidate[]>
    return new Promise((resolve) => setTimeout(() => resolve(mock[committeeYv] ?? []), 500))
  }

  try {
    // GetCommitteeSoldiers function import: YV is an Edm.String parameter, so it is sent quoted ('20000001')
    const response = await apiClient.get('/GetCommitteeSoldiers', {
      params: {
        YV: toODataString(committeeYv)
      }
    })
    return (response.data as SoldierRow[]).map(toCandidate)
  } catch (error) {
    console.error(`Failed to fetch the candidates of committee ${committeeYv} from SAP.`, error)
    throw error
  }
}

// Saves a candidate's new status in a committee on the server
// TODO: replace CandidateStatusSet with the real entity name once the service exists
export const updateCandidateStatus = async (payload: CandidateStatusPayload): Promise<void> => {
  if (USE_MOCK) {
    return new Promise((resolve) => setTimeout(resolve, 500))
  }

  try {
    await apiClient.post('/CandidateStatusSet', payload)
  } catch (error) {
    console.error(`Failed to update the status of candidate ${payload.Pernr} in SAP.`, error)
    throw error
  }
}

// People found on the server by searchTerm (a pernr or a name - the server decides which one it is).
// The one people search of the app: used by "add to committee" and by the committee popup (managers, viewers).
// TODO: replace AvailableCandidateSet and the $filter field name with the real ones once the service exists
export const getAvailableCandidates = async (searchTerm: string): Promise<AvailableCandidate[]> => {
  if (USE_MOCK) {
    // Simulates the server-side search on the mock list
    const term = searchTerm.toLowerCase()
    const pernrTerm = searchTerm.replace(/\s/g, '')
    const result = (mockAvailableCandidates as AvailableCandidate[]).filter(
      (candidate) =>
        candidate.name.toLowerCase().includes(term) || candidate.pernr.includes(pernrTerm)
    )
    return new Promise((resolve) => setTimeout(() => resolve(result), 500))
  }

  try {
    const response = await apiClient.get('/AvailableCandidateSet', {
      params: {
        $filter: `SearchTerm eq ${toODataString(searchTerm)}`
      }
    })
    return response.data as AvailableCandidate[]
  } catch (error) {
    console.error('Failed to fetch AvailableCandidateSet from SAP.', error)
    throw error
  }
}
