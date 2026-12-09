import { defineStore } from 'pinia'
import { getAvailableCandidates, getCommitteeCandidates } from '@/DL/candidates'
import { useNotificationStore } from '@/stores/notificationStore'
import type {
  AvailableCandidate,
  Candidate,
  CandidateGroup,
  CandidateStatus,
} from '@/types/candidates'

// The table groups, in display order. The server sends only each candidate's status, not the groups.
export const CANDIDATE_STATUSES: { id: CandidateStatus; titleKey: string }[] = [
  { id: 'summarized', titleKey: 'candidates.status.summarized' },
  { id: 'planning', titleKey: 'candidates.status.planning' },
  { id: 'rejected', titleKey: 'candidates.status.rejected' },
]

// The status of a candidate added to the committee
const ADD_TO_COMMITTEE_STATUS: CandidateStatus = 'planning'

// Id of the latest people search - an older response that arrives late is ignored
let availableSearchId = 0

// Id of the latest candidates load - the response of a committee that is no longer selected is ignored
let candidatesLoadId = 0

export const useCandidatesStore = defineStore('candidates', {
  state: () => ({
    // The selected committee's candidates, as the server returns them (one flat list)
    candidates: [] as Candidate[],
    isLoading: false as boolean,
    // Results of the people search, shared by every search field (see useCandidateSearch)
    availableCandidates: [] as AvailableCandidate[],
    // The term availableCandidates belong to - set when a response arrives (null = no search yet)
    availableSearchTerm: null as string | null,
  }),

  getters: {
    // One group per status, even when it has no candidates (the table always shows every group header)
    groups: (state): CandidateGroup[] =>
      CANDIDATE_STATUSES.map((status) => ({
        ...status,
        candidates: state.candidates.filter((candidate) => candidate.status === status.id),
      })),
  },

  actions: {
    // Loads the candidates of the committee with this key (committeeYv).
    // Selecting another committee while a load is running starts a new load, and the old response is ignored.
    async loadCandidates(committeeYv: string) {
      const loadId = ++candidatesLoadId
      // Empty right away, so the previous committee's candidates are not shown under the loader
      this.candidates = []
      this.isLoading = true
      try {
        const candidates = await getCommitteeCandidates(committeeYv)
        if (loadId !== candidatesLoadId) return

        this.candidates = candidates
      } catch (err) {
        if (loadId !== candidatesLoadId) return
        console.error('Failed to load candidates from server', err)
        useNotificationStore().error(err)
      } finally {
        // Only the latest load ends the loading - an old one must not hide the loader of the current one
        if (loadId === candidatesLoadId) this.isLoading = false
      }
    },

    // No committee is selected: drops the candidates and the response of a load that is still running
    clearCandidates() {
      candidatesLoadId++
      this.candidates = []
      this.isLoading = false
    },

    // Changes a candidate's status, which moves it to that status' group.
    // Returns the previous status, so the move can be undone.
    // Returns null when nothing changed (unknown candidate or status, or the same status).
    // TODO: call the server once the service exists - for now the change is kept in memory only
    moveCandidate(pernr: string, toStatus: string): CandidateStatus | null {
      // toStatus comes from the UI (drop zone / menu) as a plain string - accept only a known status
      const target = CANDIDATE_STATUSES.find((status) => status.id === toStatus)
      const candidate = this.candidates.find((c) => c.pernr === pernr)
      if (!target || !candidate || candidate.status === target.id) return null

      const fromStatus = candidate.status
      candidate.status = target.id
      return fromStatus
    },

    async searchAvailableCandidates(searchTerm: string) {
      const searchId = ++availableSearchId
      try {
        const candidates = await getAvailableCandidates(searchTerm)
        if (searchId !== availableSearchId) return

        this.availableCandidates = candidates
        this.availableSearchTerm = searchTerm
      } catch (err) {
        if (searchId !== availableSearchId) return
        this.availableCandidates = []
        this.availableSearchTerm = searchTerm
        console.error('Failed to search people', err)
        useNotificationStore().error(err)
      }
    },

    clearAvailableCandidates() {
      // Also drops the response of a search that is still running
      availableSearchId++
      this.availableCandidates = []
      this.availableSearchTerm = null
    },

    // TODO: call the server once the service exists - for now the change is kept in memory only
    addCandidateToCommittee(candidate: AvailableCandidate): boolean {
      const alreadyInCommittee = this.candidates.some((c) => c.pernr === candidate.pernr)
      if (!alreadyInCommittee) {
        this.candidates.unshift({ ...candidate, status: ADD_TO_COMMITTEE_STATUS })
      }

      this.availableCandidates = this.availableCandidates.filter((c) => c.pernr !== candidate.pernr)
      return !alreadyInCommittee
    },
  },
})
