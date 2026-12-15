<template>
  <!--
    Searches people on the server (see useCandidateSearch) and keeps the chosen ones as chips.
    no-filter: the server already filtered the results - Vuetify must not filter them again by the typed text
    (a pernr search would not match the names). return-object: the chips keep showing people that are
    not in the current results, like the ones a committee being edited already has.
  -->
  <v-autocomplete
    v-model:search="search"
    v-model:menu="menu"
    :model-value="modelValue"
    :items="people"
    :loading="isLoading"
    :placeholder="t('committee.form.placeholders.searchPeople')"
    :hide-no-data="!showNoResults"
    item-title="name"
    item-value="pernr"
    append-inner-icon="mdi-account-search-outline"
    no-filter
    return-object
    multiple
    chips
    closable-chips
    hide-selected
    clear-on-select
    @update:model-value="onUpdate"
  >
    <template #item="{ props: itemProps, item }">
      <v-list-item v-bind="itemProps" :subtitle="item.raw.pernr">
        <template #prepend>
          <v-avatar size="25">
            <v-img v-if="item.raw.avatar" :src="item.raw.avatar" alt="">
              <template #error>
                <v-icon size="25" color="blue-lighten-4">mdi-account-circle</v-icon>
              </template>
            </v-img>
            <v-icon v-else size="25" color="blue-lighten-4">mdi-account-circle</v-icon>
          </v-avatar>
        </template>
      </v-list-item>
    </template>

    <template #no-data>
      <div class="people-search__empty py-3 px-3 text-center">{{ t('noResults') }}</div>
    </template>
  </v-autocomplete>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useCandidateSearch } from '@/composables/useCandidateSearch'
import type { CommitteePerson } from '@/types/treeTypes'

defineProps<{
  modelValue: CommitteePerson[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: CommitteePerson[]): void
}>()

const { t } = useI18n()

const { search, isLoading, results, showNoResults } = useCandidateSearch()

// The list holds the same type as the chips, so Vuetify treats results and chosen people alike
const people = computed<CommitteePerson[]>(() => results.value)

const menu = ref(false)

// Vuetify opens the list by itself only when results arrive, so "no results" (an empty list) is opened here
watch(showNoResults, (show) => {
  if (show) menu.value = true
})

// The search results have more fields (unit, rank...) - only the person's own fields are kept
function onUpdate(chosen: readonly CommitteePerson[]) {
  emit(
    'update:modelValue',
    chosen.map(({ pernr, name, avatar }) => ({ pernr, name, avatar }))
  )
}
</script>

<style scoped>
.people-search__empty {
  font-size: var(--font-size-sm);
  color: var(--color-text-light);
}
</style>
