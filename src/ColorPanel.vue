<script lang="ts">
/**
 * 颜色面板属性。
 * @en Color panel props.
 */
export interface Props {
  /** 当前颜色（hex）。 */
  value: string;
  /** 预设颜色。 */
  presets?: string[];
  /** 是否禁用。 */
  disabled?: boolean;
  /** 十六进制输入的无障碍名称。 */
  hexLabel?: string;
  /** 色相滑块的无障碍名称。 */
  hueLabel?: string;
}

/** 颜色面板事件。 */
export interface Emits {
  /** 颜色变化。 */
  change: [value: string];
  /** 请求关闭。 */
  close: [];
}
</script>

<script setup lang="ts">
import { useComponentProps } from '@uilo/kit-config';
import { computed, reactive, ref, watch } from 'vue';

import { clampChannel, hexToRgb, normalizeHex, rgbToHex } from './color';

interface Hsv {
  h: number;
  s: number;
  v: number;
}

const rawProps = withDefaults(defineProps<Props>(), {
  presets: () => [],
  disabled: false,
  hexLabel: 'Hex color',
  hueLabel: 'Hue',
});
const emit = defineEmits<Emits>();
const props = useComponentProps('ColorPanel', rawProps);
const rgbToHsv = ({ r, g, b }: { r: number; g: number; b: number }): Hsv => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let hue = 0;
  if (delta !== 0) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return { h: hue, s: max === 0 ? 0 : delta / max, v: max };
};

const hsvToRgb = ({ h, s, v }: Hsv): { r: number; g: number; b: number } => {
  const chroma = v * s;
  const segment = h / 60;
  const second = chroma * (1 - Math.abs((segment % 2) - 1));
  let red = 0;
  let green = 0;
  let blue = 0;
  if (segment >= 0 && segment < 1) [red, green] = [chroma, second];
  else if (segment < 2) [red, green] = [second, chroma];
  else if (segment < 3) [green, blue] = [chroma, second];
  else if (segment < 4) [green, blue] = [second, chroma];
  else if (segment < 5) [red, blue] = [second, chroma];
  else [red, blue] = [chroma, second];
  const offset = v - chroma;
  return { r: (red + offset) * 255, g: (green + offset) * 255, b: (blue + offset) * 255 };
};

const hsv = reactive<Hsv>({ h: 0, s: 0, v: 0 });
const hexText = ref(normalizeHex(props.value));

const sync = (): void => {
  hexText.value = normalizeHex(props.value);
  const rgb = hexToRgb(props.value);
  if (rgb) Object.assign(hsv, rgbToHsv(rgb));
};

sync();
watch(
  () => props.value,
  () => sync(),
);

const emitChange = (value: string): void => emit('change', value);
const commitHsv = (): void => emitChange(rgbToHex(hsvToRgb(hsv)));

const svBackground = computed(
  () =>
    `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${Math.round(hsv.h)} 100% 50%))`,
);
const hueBackground = 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)';
const thumbStyle = computed(() => ({
  left: `${hsv.s * 100}%`,
  top: `${(1 - hsv.v) * 100}%`,
}));

const svEl = ref<HTMLElement | null>(null);
let dragging = false;

const updateFromPointer = (event: PointerEvent): void => {
  const element = svEl.value;
  if (!element) return;
  const rect = element.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  hsv.s = clampChannel((event.clientX - rect.left) / rect.width, 0, 1);
  hsv.v = 1 - clampChannel((event.clientY - rect.top) / rect.height, 0, 1);
  commitHsv();
};

const onSvPointerDown = (event: PointerEvent): void => {
  if (props.disabled) return;
  dragging = true;
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
  updateFromPointer(event);
};

const onSvPointerMove = (event: PointerEvent): void => {
  if (dragging) updateFromPointer(event);
};

const onSvPointerUp = (): void => {
  dragging = false;
};

const onHueInput = (event: Event): void => {
  hsv.h = Number((event.target as HTMLInputElement).value);
  commitHsv();
};

const onHexInput = (event: Event): void => {
  hexText.value = (event.target as HTMLInputElement).value;
};

const onHexCommit = (): void => {
  const rgb = hexToRgb(hexText.value);
  if (!rgb) {
    hexText.value = normalizeHex(props.value);
    return;
  }
  emitChange(rgbToHex(rgb));
};

const pickPreset = (value: string): void => {
  if (props.disabled) return;
  emitChange(normalizeHex(value));
};
</script>

<template>
  <div class="u-color-panel" :class="{ 'is-disabled': disabled }" @keydown.esc="emit('close')">
    <div
      ref="svEl"
      class="u-color-panel__sv"
      :style="{ background: svBackground }"
      @pointerdown="onSvPointerDown"
      @pointermove="onSvPointerMove"
      @pointerup="onSvPointerUp"
      @pointercancel="onSvPointerUp"
    >
      <span class="u-color-panel__thumb" :style="thumbStyle" />
    </div>
    <div class="u-color-panel__hue" :style="{ background: hueBackground }">
      <input
        class="u-color-panel__hue-input"
        type="range"
        min="0"
        max="359"
        :value="Math.round(hsv.h)"
        :disabled="disabled"
        :aria-label="hueLabel"
        @input="onHueInput"
      />
    </div>
    <div class="u-color-panel__fields">
      <span class="u-color-panel__preview" :style="{ background: hexText }" />
      <input
        class="u-color-panel__hex"
        :value="hexText"
        :disabled="disabled"
        :aria-label="hexLabel"
        spellcheck="false"
        autocomplete="off"
        @input="onHexInput"
        @change="onHexCommit"
        @keydown.enter="onHexCommit"
      />
    </div>
    <div v-if="presets.length" class="u-color-panel__presets">
      <button
        v-for="preset in presets"
        :key="preset"
        type="button"
        class="u-color-panel__preset"
        :style="{ background: preset }"
        :disabled="disabled"
        :aria-label="preset"
        :title="preset"
        @click="pickPreset(preset)"
      />
    </div>
  </div>
</template>

<style scoped>
.u-color-panel {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  width: var(--uilo-size-220);
  color: var(--uilo-color-text-primary);
  font-family: var(--uilo-font-sans);
}

.u-color-panel.is-disabled {
  opacity: 0.6;
}

.u-color-panel__sv {
  position: relative;
  width: 100%;
  height: var(--uilo-size-132);
  cursor: crosshair;
  border-radius: var(--uilo-radius-sm);
  touch-action: none;
}

.u-color-panel__thumb {
  position: absolute;
  width: var(--uilo-size-12);
  height: var(--uilo-size-12);
  background: transparent;

  /* 选中环固定白色，保证在任意色板上可见 */
  border: var(--uilo-border-width-strong) solid var(--uilo-color-white);
  border-radius: var(--uilo-radius-full);
  box-shadow: var(--uilo-shadow-sm);
  transform: translate(-50%, -50%);
  pointer-events: none;
}

.u-color-panel__hue {
  position: relative;
  height: var(--uilo-size-12);
  border-radius: var(--uilo-radius-full);
}

.u-color-panel__hue-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: var(--uilo-size-12);
  margin: 0;
  appearance: none;
  cursor: pointer;
  background: transparent;
  border-radius: var(--uilo-radius-full);
}

.u-color-panel__hue-input::-webkit-slider-thumb {
  width: var(--uilo-size-16);
  height: var(--uilo-size-16);
  appearance: none;
  cursor: pointer;
  background: var(--uilo-color-bg-surface);
  border: var(--uilo-border-width-strong) solid var(--uilo-color-border-strong);
  border-radius: var(--uilo-radius-full);
  box-shadow: var(--uilo-shadow-sm);
}

.u-color-panel__hue-input::-moz-range-thumb {
  width: var(--uilo-size-16);
  height: var(--uilo-size-16);
  cursor: pointer;
  background: var(--uilo-color-bg-surface);
  border: var(--uilo-border-width-strong) solid var(--uilo-color-border-strong);
  border-radius: var(--uilo-radius-full);
  box-shadow: var(--uilo-shadow-sm);
}

.u-color-panel__fields {
  display: flex;
  align-items: center;
  gap: var(--uilo-space-2);
}

.u-color-panel__preview {
  flex: none;
  width: var(--uilo-size-28);
  height: var(--uilo-size-28);
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-default);
  border-radius: var(--uilo-radius-sm);
}

.u-color-panel__hex {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  min-height: max(var(--uilo-size-28), var(--uilo-control-height-touch-min));
  padding: 0 var(--uilo-space-2);
  color: var(--uilo-color-text-primary);
  font-family: var(--uilo-font-mono);
  font-size: max(var(--uilo-font-size-12), var(--uilo-font-size-input-md));
  background: var(--uilo-color-bg-surface);
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-input);
  border-radius: var(--uilo-radius-sm);
  outline: none;
}

.u-color-panel__hex:focus {
  border-color: var(--uilo-color-border-strong);
}

.u-color-panel__presets {
  display: flex;
  flex-wrap: wrap;
  gap: var(--uilo-space-1);
}

.u-color-panel__preset {
  width: var(--uilo-size-18);
  height: var(--uilo-size-18);
  padding: 0;
  cursor: pointer;
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-default);
  border-radius: var(--uilo-radius-sm);
}

@media (pointer: coarse), (width <= 640px) {
  .u-color-panel {
    width: 100%;
    max-width: 100%;
  }

  .u-color-panel__preset {
    position: relative;
    width: var(--uilo-size-32);
    height: var(--uilo-size-32);
  }

  .u-color-panel__preset::after {
    position: absolute;
    inset: calc((var(--uilo-size-32) - var(--uilo-control-height-touch-min)) / 2);
    content: '';
  }

  .u-color-panel__preview {
    width: var(--uilo-control-height-touch-min);
    height: var(--uilo-control-height-touch-min);
  }

  .u-color-panel__hue-input {
    height: var(--uilo-size-24);
  }

  .u-color-panel__hue-input::-webkit-slider-thumb,
  .u-color-panel__hue-input::-moz-range-thumb {
    width: var(--uilo-size-24);
    height: var(--uilo-size-24);
  }
}
</style>
