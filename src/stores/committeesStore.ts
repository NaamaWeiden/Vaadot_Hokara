import { defineStore } from 'pinia'
import { createCommittee, getDomainValues } from '@/DL/committees'
import { useNotificationStore } from '@/stores/notificationStore'
import { toCommitteePayload } from '@/utils/committees.utils'
import type { CommitteeForm, DomainOption } from '@/types/treeTypes'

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

    // Creates a new committee on the server.
    // Returns true when it was saved, false when the save failed (the error message is already shown).
    async create(form: CommitteeForm): Promise<boolean> {
      this.isSaving = true
      try {
        await createCommittee(toCommitteePayload(form))
        return true
      } catch (err) {
        console.error('Failed to create committee', err)
        useNotificationStore().error(err)
        return false
      } finally {
        this.isSaving = false
      }
    },
  },
})
