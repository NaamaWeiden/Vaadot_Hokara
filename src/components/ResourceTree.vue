<template>
  <div class="resource-tree w-100">
    <ResourceTreeNode
      v-for="unit in filteredUnits"
      :key="unit.unitId"
      :unit="unit"
      :selectedKey="selectedKey"
      :search="search"
      @select-unit="onSelectUnit"
      @select-committee="onSelectCommittee"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import ResourceTreeNode from './ResourceTreeNode.vue'
import type { UnitGroup, UnitCommittee, Committee } from '@/types/treeTypes'
import { useUnitsStore } from '@/stores/unitsStore'

const props = defineProps({
  search: { type: String, default: '' }
})

const emit = defineEmits<{
  (e: 'select-committee', committee: Committee | null): void
}>()

// The units are loaded into the store by the page (HomePage)
const unitsStore = useUnitsStore()

// "unit:<id>" or "committee:<id>" - the prefix prevents a unit and a committee with the same id from clashing
const selectedKey = ref('')

const isSearching = computed(() => props.search !== '')

// Clicking a unit only highlights it and clears the selected committee
function onSelectUnit(unit: UnitGroup) {
  selectedKey.value = `unit:${unit.unitId}`
  emit('select-committee', null)
}

function onSelectCommittee(unit: UnitGroup, committee: UnitCommittee) {
  selectedKey.value = `committee:${committee.committeeYv}`
  emit('select-committee', {
    key: committee.committeeYv,
    name: committee.committeeName,
    unitId: unit.unitId,
    unit: unit.unitName,
  })
}

const filteredUnits = computed<UnitGroup[]>(() => {
  if (!isSearching.value) return unitsStore.units

  const searchText = props.search.toLowerCase()

  return unitsStore.units.flatMap((unit) => {
    // Unit name matches: keep the unit with all of its committees
    if (unit.unitName.toLowerCase().includes(searchText)) return [unit]

    // Otherwise keep only the matching committees, and drop the unit if none match
    const committees = unit.committees.filter((c) => c.committeeName.toLowerCase().includes(searchText))
    return committees.length ? [{ ...unit, committees }] : []
  })
})
</script>

<style scoped>
.resource-tree {
  width: 100%;
  display: flex;
  flex-direction: column;
}
</style>
