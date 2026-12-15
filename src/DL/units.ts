import apiClient from './apiClient'
import type { UnitCommitteeRow, UserUnit } from '@/types/treeTypes'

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

// The units the user can pick in the committee form - calls the server's GetUserUnits function import.
// Each row holds the unit code and type (Objid, Otype) and the unit name (Stext).
export const getUserUnits = async (): Promise<UserUnit[]> => {
  if (USE_MOCK) {
    // Simulates the server (inline, so no new mock file is needed).
    // The codes match the unitId values in mock/tree.json, so editing a mock committee shows its unit as selected.
    const mockUserUnits: UserUnit[] = [
      { Objid: '10000003', Otype: 'O', Stext: 'פיקוד תקשוב' },
      { Objid: '10000002', Otype: 'O', Stext: 'פיקוד צפון' },
      { Objid: '10000004', Otype: 'O', Stext: 'פיקוד מרכז' },
      { Objid: '10000001', Otype: 'O', Stext: 'פיקוד דרום' },
    ]
    return new Promise((resolve) => setTimeout(() => resolve(mockUserUnits), 500))
  }

  try {
    // IvGetText = true: the function import also returns the unit names (Stext)
    const response = await apiClient.get('/GetUserUnits', {
      params: { IvGetText: true }
    })
    return response.data as UserUnit[]
  } catch (error) {
    console.error('Failed to fetch GetUserUnits from SAP.', error)
    throw error
  }
}
