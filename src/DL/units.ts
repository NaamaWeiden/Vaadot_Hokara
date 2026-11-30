import apiClient from './apiClient'
import type { UnitCommitteeRow } from '@/types/treeTypes'

import mockUnitCommittees from '@/mock/tree.json'

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// The whole units + committees table in one flat list - each row is a unit and one of its committees
export const getUnitCommittees = async (): Promise<UnitCommitteeRow[]> => {
  if (USE_MOCK) {
    return new Promise((resolve) =>
      setTimeout(() => resolve(mockUnitCommittees as UnitCommitteeRow[]), 500)
    )
  }

  try {
    const response = await apiClient.get('/UnitCommitteeSet')
    return response.data as UnitCommitteeRow[]
  } catch (error) {
    console.error('Failed to fetch UnitCommitteeSet from SAP.', error)
    throw error
  }
}
