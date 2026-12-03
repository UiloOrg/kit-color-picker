<script setup lang="ts">
import { UColorPicker } from '@uilo/kit-color-picker';
</script>

<template>
  <div class="gallery-demo">
    <UColorPicker inline model-value="#5e6ad2" label="Brand color" />
  </div>
</template>

<style scoped>
.gallery-demo {
  box-sizing: border-box;
  padding: var(--uilo-space-1);
}
</style>
