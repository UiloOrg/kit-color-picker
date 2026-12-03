<script setup lang="ts">
import { ref } from 'vue';

import { UColorPicker } from '@uilo/kit-color-picker';

const color = ref('#5e6ad2');
</script>

<template>
  <div class="demo">
    <UColorPicker v-model="color" label="Brand color" />
    <code>{{ color }}</code>
  </div>
</template>

<style scoped>
.demo {
  display: flex;
  align-items: center;
  gap: var(--uilo-space-3);
}

code {
  color: var(--uilo-color-text-secondary);
  font-family: var(--uilo-font-mono);
  font-size: var(--uilo-font-size-12);
}
</style>
