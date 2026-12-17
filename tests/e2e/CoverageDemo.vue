<script setup lang="ts">
import { ref } from 'vue';

import { UColorPicker, type ColorPickerExpose } from '@uilo/kit-color-picker';

import { normalizeHex } from '../../src/color';

const invalidColor = ref('red');
const exposeColor = ref('#5e6ad2');
const pickerRef = ref<ColorPickerExpose | null>(null);
const exposedText = ref('');
const normalizeOutput = ref('');

const openPicker = (): void => pickerRef.value?.open();
const closePicker = (): void => pickerRef.value?.close();
const readExpose = (): void => {
  const instance = pickerRef.value;
  if (!instance) {
    exposedText.value = 'missing';
    return;
  }
  exposedText.value = instance.subComponents.popover ? 'popover' : 'no-popover';
};
const setInvalidColor = (): void => {
  invalidColor.value = 'blue';
};
const runNormalize = (): void => {
  normalizeOutput.value = [normalizeHex('#abc'), normalizeHex('oops'), normalizeHex('')].join('|');
};
</script>

<template>
  <div class="color-picker-coverage-demo">
    <button id="picker-read" type="button" @click="readExpose">读取实例</button>
    <button id="picker-open" type="button" @click="openPicker">打开面板</button>
    <button id="picker-close" type="button" @click="closePicker">关闭面板</button>
    <button id="picker-invalid-value" type="button" @click="setInvalidColor">更新非法值</button>
    <button id="picker-normalize" type="button" @click="runNormalize">执行归一化</button>
    <span id="picker-exposed">{{ exposedText }}</span>
    <span id="picker-normalize-output">{{ normalizeOutput }}</span>
    <div id="invalid-picker">
      <UColorPicker v-model="invalidColor" label="非法颜色" />
    </div>
    <div id="expose-picker">
      <UColorPicker ref="pickerRef" v-model="exposeColor" label="暴露实例" />
    </div>
  </div>
</template>

<style scoped>
.color-picker-coverage-demo {
  display: grid;
  gap: var(--uilo-space-2);
  min-width: 0;
}
</style>
