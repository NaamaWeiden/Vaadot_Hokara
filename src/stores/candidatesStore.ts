import { defineStore } from 'pinia'
import {
  getAvailableCandidates,
  getCommitteeCandidates,
  updateCandidateStatus,
} from '@/DL/candidates'
import { useNotificationStore } from '@/stores/notificationStore'
import { ISTAT_BY_STATUS } from '@/utils/candidates.utils'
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
    // The committee (YV) the candidates belong to - sent to the server when a status changes
    committeeYv: null as string | null,
    isLoading: false as boolean,
    // pernrs whose status change is being saved on the server. Such a candidate cannot be moved again
    // until the save ends, so each candidate has at most one request at a time: the server cannot get
    // them out of order, and a failure always goes back to the status the server has.
    // Not cleared when another committee is loaded - the request of the previous committee is still running.
    savingPernrs: new Set<string>(),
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
      this.committeeYv = committeeYv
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
      this.committeeYv = null
      this.isLoading = false
    },

    // Changes a candidate's status, which moves it to that status' group, and saves it on the server.
    // The candidate moves right away; if the server fails, it goes back and the server's error is shown.
    // Resolves to the previous status (so the move can be undone) once the server saved the change.
    // Resolves to null when there is nothing to report: unknown candidate or status, the same status,
    // the candidate's previous change is still being saved, a server error,
    // or another committee was loaded meanwhile.
    async moveCandidate(pernr: string, toStatus: string): Promise<CandidateStatus | null> {
      // toStatus comes from the UI (drop zone / menu) as a plain string - accept only a known status
      const target = CANDIDATE_STATUSES.find((status) => status.id === toStatus)
      const candidate = this.candidates.find((c) => c.pernr === pernr)
      const committeeYv = this.committeeYv
      if (
        !target ||
        !candidate ||
        !committeeYv ||
        candidate.status === target.id ||
        this.savingPernrs.has(pernr)
      ) {
        return null
      }

      const fromStatus = candidate.status
      candidate.status = target.id
      this.savingPernrs.add(pernr)
      const loadId = candidatesLoadId

      try {
        await updateCandidateStatus({
          Pernr: pernr,
          Yv: committeeYv,
          Istat: ISTAT_BY_STATUS[target.id],
        })
        // After another committee was loaded, an undo message would belong to a list that is no longer shown
        return loadId === candidatesLoadId ? fromStatus : null
      } catch (err) {
        console.error('Failed to update the candidate status on the server', err)
        // After another committee was loaded, candidate is an object that is no longer shown, so this is harmless
        candidate.status = fromStatus
        useNotificationStore().error(err)
        return null
      } finally {
        this.savingPernrs.delete(pernr)
      }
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
