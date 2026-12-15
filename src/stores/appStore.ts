import { defineStore } from 'pinia'

export const useAppStore = defineStore('app', {
  state: () => ({
    isLoadingInitialData: false as boolean,
    isUnauthorized: false as boolean,
  }),

  actions: {
    // Add here any server calls the app needs before the first page is shown.
    // A 403 from these calls shows the "unauthorized" popup in App.vue.
    async loadInitialData() {
      if (this.isLoadingInitialData) return

      this.isLoadingInitialData = true
      try {
        // e.g. await getSomething()
      } catch (err: any) {
        if (err?.response?.status === 403) {
          this.isUnauthorized = true
        }
        console.error('Failed to load initial data from server', err)
      } finally {
        this.isLoadingInitialData = false
      }
    },

    // Initialize on app load
    async initialize() {
      await this.loadInitialData()
    },
  },
})
