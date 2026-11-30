<template>
  <div class="tree-node">
    <!-- Unit row -->
    <div
      class="node-content d-flex align-center cursor-pointer my-1"
      :class="{ selected: isUnitSelected }"
      :style="{ marginRight: '0.5rem', marginLeft: '0.5rem', paddingRight: '1rem' }"
      @click="onUnitClick"
    >
      <div class="node-text text-truncate flex-grow-1">
        {{ unit.unitName }}
      </div>

      <div v-if="unit.committees.length" class="node-action" @click.stop="toggle">
        <v-icon size="small" :color="isUnitSelected ? 'white' : '#8C8FA7'">
          {{ isOpen ? 'mdi-chevron-up' : 'mdi-chevron-down' }}
        </v-icon>
      </div>
    </div>

    <!-- Committee rows -->
    <v-expand-transition>
      <div v-if="isOpen && unit.committees.length" class="node-children">
        <div
          v-for="committee in unit.committees"
          :key="committee.committeeYv"
          class="node-content d-flex align-center cursor-pointer my-1"
          :class="{ selected: selectedKey === `committee:${committee.committeeYv}` }"
          :style="{ marginRight: 'calc(0.5rem + 1.2rem)', marginLeft: '0.5rem', paddingRight: '1rem' }"
          @click="emit('select-committee', unit, committee)"
        >
          <div class="node-text text-truncate flex-grow-1">
            {{ committee.committeeName }}
          </div>
        </div>
      </div>
    </v-expand-transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { UnitGroup, UnitCommittee } from '@/types/treeTypes'

const props = defineProps<{
  unit: UnitGroup
  selectedKey: string
  // The current search text: every change reopens the unit so the matches are visible
  search: string
}>()

const emit = defineEmits<{
  (e: 'select-unit', unit: UnitGroup): void
  (e: 'select-committee', unit: UnitGroup, committee: UnitCommittee): void
}>()

const isOpen = ref(true)

watch(
  () => props.search,
  (search) => {
    if (search) isOpen.value = true
  }
)

const isUnitSelected = computed(() => props.selectedKey === `unit:${props.unit.unitId}`)

function onUnitClick() {
  emit('select-unit', props.unit)
  toggle()
}

function toggle() {
  isOpen.value = !isOpen.value
}
</script>

<style scoped>
.tree-node {
  width: 100%;
}

.node-content {
  height: 38px;
  padding-left: 1rem;
  border-radius: 6px;
  transition: background-color 0.2s;
  color: #e2e8f0;
}

.node-content:hover {
  background-color: rgba(255, 255, 255, 0.05);
}

.node-content.selected {
  background-color: var(--color-primary); /* Bright blue selected state */
  color: white;
}

.node-text {
  font-size: 0.95rem;
}

.node-action {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
}

.node-action:hover {
  background-color: rgba(255, 255, 255, 0.1);
}
</style>
