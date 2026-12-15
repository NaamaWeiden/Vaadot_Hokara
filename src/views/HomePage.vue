<template>
  <div class="h-100">
    <v-navigation-drawer permanent location="right" :width="sidebarWidth">
      <right-sidebar
        @select-committee="selectedCommittee = $event"
        @create-committee="openCommitteePopup(null)"
      />
    </v-navigation-drawer>

    <v-main>
      <div class="page-content d-flex flex-column ga-3">
        <CommitteeHeader
          v-if="selectedCommittee"
          :committee="selectedCommittee"
          @edit="openCommitteePopup(selectedCommittee)"
        />
        <CandidatesTable
          v-if="selectedCommittee"
          :key="selectedCommittee.key"
          class="flex-1-1-0"
          :groups="candidatesStore.groups"
          :loading="candidatesStore.isLoading"
          :committee-key="selectedCommittee?.key"
          @move-candidate="moveCandidate"
        />
        <NoContent
          v-else
          class="flex-1-1-0"
          :text="t('selectCommitteePrompt')"
        />
      </div>
    </v-main>

    <CommitteeFormPopup
      v-model="isCommitteePopupOpen"
      :committee="editedCommittee"
      :saving="committeesStore.isSaving"
      @save="saveCommittee"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useDisplay } from 'vuetify'
import { useI18n } from 'vue-i18n'
import RightSidebar from '@/components/RightSidebar.vue'
import CandidatesTable from '@/components/CandidatesTable.vue'
import NoContent from '@/components/NoContent.vue'
import CommitteeHeader from '@/components/CommitteeHeader.vue'
import CommitteeFormPopup from '@/components/CommitteeFormPopup.vue'
import { CANDIDATE_STATUSES, useCandidatesStore } from '@/stores/candidatesStore'
import { useCommitteesStore } from '@/stores/committeesStore'
import { useUnitsStore } from '@/stores/unitsStore'
import { useNotificationStore } from '@/stores/notificationStore'
import type { Committee, CommitteeForm } from '@/types/treeTypes'

const { width } = useDisplay()
const { t } = useI18n()
const candidatesStore = useCandidatesStore()
const committeesStore = useCommitteesStore()
const unitsStore = useUnitsStore()
const notification = useNotificationStore()

const selectedCommittee = ref<Committee | null>(null)

const isCommitteePopupOpen = ref(false)
// The committee being edited in the popup; null = creating a new committee
const editedCommittee = ref<Committee | null>(null)

function openCommitteePopup(committee: Committee | null) {
  editedCommittee.value = committee
  isCommitteePopupOpen.value = true
}

// Creates a new committee on the server (the popup offers saving only when creating).
// On an error the store already shows the server's message and the popup stays open.
async function saveCommittee(form: CommitteeForm) {
  const created = await committeesStore.create(form)
  if (!created) return

  isCommitteePopupOpen.value = false
  // TODO: add the new committee to the sidebar tree once the tree comes from the server
  notification.success(t('notifications.committeeCreated', { name: form.name }))
}

// Once a move (by drag or by the row menu) is saved on the server, a success message offers to undo it.
// On a server error the store already moved the candidate back and showed the error.
async function moveCandidate(pernr: string, toStatus: string) {
  const candidate = candidatesStore.candidates.find((c) => c.pernr === pernr)
  const target = CANDIDATE_STATUSES.find((status) => status.id === toStatus)
  // The committee the move is made in - the undo applies only there
  const committeeYv = candidatesStore.committeeYv

  const fromStatus = await candidatesStore.moveCandidate(pernr, toStatus)
  if (!fromStatus || !candidate || !target) return

  notification.success(
    t('candidates.undo.message', { name: candidate.name, status: t(target.titleKey) }),
    {
      text: t('candidates.undo.action'),
      // Puts the candidate back in the status it came from - also saved on the server.
      // The message is closed when another committee is selected; this check does not rely on that.
      onClick: () => {
        if (candidatesStore.committeeYv === committeeYv) {
          candidatesStore.moveCandidate(pernr, fromStatus)
        }
      },
    }
  )
}

// Loads the candidates whenever another committee is selected in the sidebar.
// Watches only the key: saving the selected committee replaces the object but keeps the key, so nothing is reloaded.
watch(
  () => selectedCommittee.value?.key,
  (committeeKey) => {
    // The open "undo" message belongs to the previous committee - its candidate may also be in the new one
    if (notification.action) notification.close()

    if (committeeKey) candidatesStore.loadCandidates(committeeKey)
    else candidatesStore.clearCandidates()
  }
)

onMounted(() => {
  unitsStore.loadUnits()
})

// Determine responsive width (15vw, constrained to reasonable min/max)
// This ensures Vuetify's v-main layout logic correctly pads the main content
const sidebarWidth = computed(() => {
  return Math.max(250, Math.min(width.value * 0.15, 300))
})
</script>

<style scoped>
/* Vuetify natively handles v-main and v-navigation-drawer layout */
.v-main {
  height: 100%;
}

.page-content {
  height: 100vh;
  padding: 1rem;
  background: var(--color-bg-light);
}
</style>
