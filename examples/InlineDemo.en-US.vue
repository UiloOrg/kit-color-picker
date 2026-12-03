<script setup lang="ts">
import { ref } from 'vue';

import { UColorPicker } from '@uilo/kit-color-picker';

const color = ref('#0ea5e9');
</script>

<template>
  <UColorPicker v-model="color" inline label="Brand color" />
</template>
