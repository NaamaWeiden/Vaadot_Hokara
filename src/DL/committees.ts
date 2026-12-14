import apiClient from './apiClient'
import type { Committee, DomainOption } from '@/types/treeTypes'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// The columns the user can pick in the committee form ("fields to display") - calls the server's
// GetDomainValues function import. Each row holds a code (saved) and a text (shown).
export const getDomainValues = async (): Promise<DomainOption[]> => {
  if (USE_MOCK) {
    const mockDomainValues: DomainOption[] = [
      { Code: '01', Text: 'דרגה' },
      { Code: '02', Text: 'פיקוד' },
      { Code: '03', Text: 'סו"ש' },
      { Code: '04', Text: 'מצב שירות' },
    ]
    return new Promise((resolve) => setTimeout(() => resolve(mockDomainValues), 500))
  }

  try {
    const response = await apiClient.get('/GetDomainValues')
    return response.data as DomainOption[]
  } catch (error) {
    console.error('Failed to fetch GetDomainValues from SAP.', error)
    throw error
  }
}

// Creates or updates a committee - the server decides by the key: an empty key = a new committee.
// Returns the committee as the server saved it (a new committee comes back with its new key).
// TODO: replace CommitteeSet and the field names with the real ones once the service exists,
// and check the format the server expects for the lists (managers, viewers, displayColumns) and the dates.
export const saveCommittee = async (committee: Committee): Promise<Committee> => {
  if (USE_MOCK) {
    // Simulates the server: a new committee gets a key
    return new Promise((resolve) =>
      setTimeout(() => resolve({ ...committee, key: committee.key || `mock-${Date.now()}` }), 500)
    )
  }

  try {
    const response = await apiClient.post('/CommitteeSet', committee)
    // apiClient returns the body as an array. With no body, the committee that was sent is kept.
    return (response.data as Committee[])[0] ?? committee
  } catch (error) {
    console.error('Failed to save committee in SAP.', error)
    throw error
  }
}
