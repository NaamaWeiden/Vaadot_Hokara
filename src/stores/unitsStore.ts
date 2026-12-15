import { defineStore } from 'pinia'
import { getUnitCommittees, getUserUnits } from '@/DL/units'
import { useNotificationStore } from '@/stores/notificationStore'
import { groupByUnit } from '@/utils/tree.utils'
import type { UnitCommitteeRow, UnitGroup, UserUnit } from '@/types/treeTypes'

export const useUnitsStore = defineStore('units', {
  state: () => ({
    // The server's flat table: one row per unit + committee pair
    rows: [] as UnitCommitteeRow[],
    isLoading: false as boolean,
    // The units for the committee form dropdown (code + name), loaded when the popup opens
    userUnits: [] as UserUnit[],
    isLoadingUserUnits: false as boolean,
  }),

  getters: {
    // The rows grouped by unit, as the sidebar tree displays them
    units: (state): UnitGroup[] => groupByUnit(state.rows),
  },

  actions: {
    async loadUnits() {
      if (this.isLoading) return

      this.isLoading = true
      try {
        this.rows = await getUnitCommittees()
      } catch (err) {
        console.error('Failed to load units and committees from server', err)
        useNotificationStore().error(err)
      } finally {
        this.isLoading = false
      }
    },

    async loadUserUnits() {
      if (this.isLoadingUserUnits) return

      this.isLoadingUserUnits = true
      try {
        this.userUnits = await getUserUnits()
      } catch (err) {
        console.error('Failed to load user units from server', err)
        useNotificationStore().error(err)
      } finally {
        this.isLoadingUserUnits = false
      }
    },
  },
})
