import apiClient from './apiClient'
import type { CommitteePayload, DomainOption } from '@/types/treeTypes'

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

// Creates a committee on the server - a deep insert: the committee and its managers (CommitteePernrs) in one call.
export const createCommittee = async (payload: CommitteePayload): Promise<void> => {
  if (USE_MOCK) {
    return new Promise((resolve) => setTimeout(resolve, 500))
  }

  try {
    await apiClient.post('/CommitteeSet', payload)
  } catch (error) {
    console.error('Failed to create committee in SAP.', error)
    throw error
  }
}
