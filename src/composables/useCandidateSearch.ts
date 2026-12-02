import { computed, ref, watch } from 'vue'
import { watchDebounced } from '@vueuse/core'
import { useCandidatesStore } from '@/stores/candidatesStore'
import { getCandidateSearchTerm } from '@/utils/candidates.utils'
import type { AvailableCandidate } from '@/types/candidates'

const SEARCH_DEBOUNCE_MS = 300

// The people search (by pernr or name) of one search field: "add to committee", committee managers, committee viewers.
// Every field calls the same server search and shares the one results list in candidatesStore.
// Each field keeps its own typed text, and shows the results only when they answer its own term.
export function useCandidateSearch() {
  const candidatesStore = useCandidatesStore()

  // What the user typed in this field
  const search = ref('')

  // null while the input is too short to search (see getCandidateSearchTerm)
  const searchTerm = computed(() => getCandidateSearchTerm(search.value))

  // From the moment the term is long enough until its results arrive (the debounce wait + the server call).
  // The store sets availableSearchTerm only when a response arrives, so a different term means "not answered yet".
  const isLoading = computed(
    () => !!searchTerm.value && candidatesStore.availableSearchTerm !== searchTerm.value
  )

  // The shared results belong to this field only when they answer its term
  const results = computed<AvailableCandidate[]>(() =>
    searchTerm.value && !isLoading.value ? candidatesStore.availableCandidates : []
  )

  const showNoResults = computed(
    () => !!searchTerm.value && !isLoading.value && results.value.length === 0
  )

  // Below the threshold the results are cleared right away; above it the server is called once typing pauses
  watch(searchTerm, (term) => {
    if (!term) candidatesStore.clearAvailableCandidates()
  })

  watchDebounced(
    searchTerm,
    (term) => {
      if (term) candidatesStore.searchAvailableCandidates(term)
    },
    { debounce: SEARCH_DEBOUNCE_MS }
  )

  return { search, searchTerm, isLoading, results, showNoResults }
}
