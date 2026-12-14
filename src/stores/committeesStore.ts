import { defineStore } from 'pinia'
import { getDomainValues, saveCommittee } from '@/DL/committees'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Committee, DomainOption } from '@/types/treeTypes'

export const useCommitteesStore = defineStore('committees', {
  state: () => ({
    isSaving: false as boolean,
    // The options of the "fields to display" dropdown in the committee form
    displayColumnOptions: [] as DomainOption[],
    isLoadingDisplayColumnOptions: false as boolean,
  }),

  actions: {
    // The list rarely changes, so it is loaded from the server only once (when it is still empty)
    async loadDisplayColumnOptions() {
      if (this.isLoadingDisplayColumnOptions || this.displayColumnOptions.length) return

      this.isLoadingDisplayColumnOptions = true
      try {
        this.displayColumnOptions = await getDomainValues()
      } catch (err) {
        console.error('Failed to load display column options from server', err)
        useNotificationStore().error(err)
      } finally {
        this.isLoadingDisplayColumnOptions = false
      }
    },

    // Creates or updates a committee on the server.
    // Returns the saved committee, or null when the save failed (the error message is already shown).
    async save(committee: Committee): Promise<Committee | null> {
      this.isSaving = true
      try {
        return await saveCommittee(committee)
      } catch (err) {
        console.error('Failed to save committee', err)
        useNotificationStore().error(err)
        return null
      } finally {
        this.isSaving = false
      }
    },
  },
})
