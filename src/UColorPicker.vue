<script lang="ts">
import type { PopoverEmits, PopoverProps } from '@uilo/kit-popover';
import type { DrawerEmits, MobileDrawerProps } from '@uilo/kit-drawer';
import type { EventHandlers } from '@uilo/kit-sub-components';
import type { ComponentPublicInstance } from 'vue';

/**
 * 颜色选择器尺寸。
 * @en Color picker size.
 */
export type ColorPickerSize = 'sm' | 'md' | 'lg';

/**
 * 内部 popover 配置。
 * @en Internal popover configuration.
 */
export interface ColorPickerPopoverPart {
  /**
   * popover props。
   * @en Popover props.
   */
  props?: Partial<PopoverProps>;
  /**
   * popover 事件。
   * @en Popover events.
   */
  events?: EventHandlers<PopoverEmits>;
}

/**
 * 内部抽屉配置。
 * @en Internal drawer configuration.
 */
export interface ColorPickerDrawerPart {
  props?: Partial<MobileDrawerProps>;
  events?: EventHandlers<DrawerEmits>;
}

/**
 * 内部组件配置。
 * @en Internal component configuration.
 */
export interface SubComponents {
  /**
   * 内部 popover。
   * @en Internal popover.
   */
  popover?: ColorPickerPopoverPart;
  /**
   * 内部抽屉。
   * @en Internal drawer.
   */
  drawer?: ColorPickerDrawerPart;
}

/** 颜色选择器属性。 */
export interface Props {
  /**
   * 颜色值（hex）。
   * @default undefined
   */
  modelValue?: string;
  /**
   * 非受控初始颜色。
   * @default '#5e6ad2'
   */
  defaultValue?: string;
  /**
   * 控件尺寸。
   * @default 'md'
   */
  size?: ColorPickerSize;
  /**
   * 是否禁用。
   * @default false
   */
  disabled?: boolean;
  /**
   * 内联渲染面板，用于文档或嵌入式预览。
   * @default false
   */
  inline?: boolean;
  /**
   * 触发器是否显示颜色值。
   * @default true
   */
  showValue?: boolean;
  /**
   * 预设颜色。
   * @default 品牌色与常用语义色
   * @defaultEn Brand and common semantic colors
   */
  presets?: string[];
  /** 可访问名称。 */
  label?: string;
  /**
   * 浮层出现位置。
   * @default 'bottom'
   */
  placement?: Placement;
  /** 挂载位置；默认使用全局 overlay 容器。 */
  appendTo?: OverlayTarget;
  /**
   * 移动面板模式；`auto` 按输入能力切换。
   * @default 'auto'
   * @en Mobile panel mode; `auto` follows the input capability.
   */
  mobileMode?: 'auto' | 'popover' | 'sheet';
  /** 内部组件配置。 */
  subComponents?: SubComponents;
}

/** 颜色选择器事件。 */
export interface Emits {
  /** 颜色值变化。 */
  'update:modelValue': [value: string];
  /** 颜色确认变化。 */
  change: [value: string];
}

/** 颜色选择器实例方法。 */
export interface Expose {
  /** 打开浮层。 */
  open: () => void;
  /** 关闭浮层。 */
  close: () => void;
  /** 内部组件实例。 */
  subComponents: { popover: ComponentPublicInstance | null };
}
</script>

<script setup lang="ts">
import { useComponentProps, useComponentSize } from '@uilo/kit-config';
import { UDrawerActions, UDrawerMobile, useMobileDrawer } from '@uilo/kit-drawer';
import { UPopover } from '@uilo/kit-popover';
import { mergeSubEvents, mergeSubProps } from '@uilo/kit-sub-components';
import { computed, reactive, ref, watch } from 'vue';

import ColorPanel from './ColorPanel.vue';
import { normalizeHex } from './color';

import type { OverlayTarget, Placement } from '@uilo/kit-overlay';

const rawProps = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  appendTo: undefined,
  defaultValue: '#5e6ad2',
  size: 'md',
  disabled: false,
  inline: false,
  showValue: true,
  presets: () => [
    '#5e6ad2',
    '#0ea5e9',
    '#10b981',
    '#f59e0b',
    '#ef4444',
    '#8b5cf6',
    '#64748b',
    '#0f172a',
  ],
  label: '',
  placement: 'bottom',
  mobileMode: undefined,
  subComponents: () => ({}),
});
const emit = defineEmits<Emits>();
const props = useComponentProps('UColorPicker', rawProps);
const resolvedSize = useComponentSize(props, ['sm', 'md', 'lg'], 'UColorPicker');
const open = ref(false);
const { isSheet, sheetOpen, popoverOpen } = useMobileDrawer({
  open: () => open.value,
  mode: () => props.mobileMode,
});
const inner = ref(normalizeHex(props.defaultValue));
const current = computed(() => normalizeHex(props.modelValue ?? inner.value));
const sheetValue = ref(current.value);

watch(open, (value) => {
  if (value) sheetValue.value = current.value;
});

watch(
  () => props.modelValue,
  (value) => {
    if (value !== undefined) inner.value = normalizeHex(value);
  },
);

const commit = (value: string): void => {
  const next = normalizeHex(value);
  if (!/^#[0-9a-f]{6}$/i.test(next) || next === current.value) return;
  inner.value = next;
  emit('update:modelValue', next);
  emit('change', next);
};

const confirmSheet = (): void => {
  commit(sheetValue.value);
  close();
};

const cancelSheet = (): void => {
  sheetValue.value = current.value;
  close();
};

const onOpenChange = (next: boolean): void => {
  if (!props.disabled) open.value = next;
};

const popoverRef = ref<ComponentPublicInstance | null>(null);
const popoverProps = computed<Partial<PopoverProps>>(() =>
  mergeSubProps(props.subComponents?.popover?.props ?? {}, {
    open: popoverOpen.value,
    appendTo: props.appendTo,
    placement: props.placement,
    label: props.label || current.value,
  }),
);
const drawerProps = computed<MobileDrawerProps>(
  () =>
    mergeSubProps(props.subComponents?.drawer?.props ?? {}, {
      open: sheetOpen.value,
      title: props.label || current.value,
    }) as MobileDrawerProps,
);
const popoverEvents = computed(() =>
  mergeSubEvents(props.subComponents?.popover?.events, {
    'update:open': onOpenChange,
  }),
);

const close = (): void => {
  open.value = false;
};

const exposedSubComponents = reactive<Expose['subComponents']>({ popover: null });
watch(
  popoverRef,
  (value) => {
    exposedSubComponents.popover = value;
  },
  { immediate: true },
);

const exposed: Expose = {
  open: () => {
    if (!props.disabled) open.value = true;
  },
  close,
  subComponents: exposedSubComponents,
};
defineExpose(exposed);
</script>

<template>
  <UPopover v-if="!inline" ref="popoverRef" v-bind="popoverProps" v-on="popoverEvents">
    <button
      type="button"
      class="u-color-picker__trigger"
      :class="[
        `u-color-picker__trigger--${resolvedSize}`,
        { 'is-disabled': disabled, 'is-open': open },
      ]"
      :disabled="disabled"
      :aria-label="label || current"
      :aria-expanded="open"
    >
      <span class="u-color-picker__swatch" :style="{ background: current }" />
      <span v-if="showValue" class="u-color-picker__value">{{ current }}</span>
      <svg class="u-color-picker__chevron" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
    <template #content>
      <ColorPanel
        :value="current"
        :presets="presets"
        :disabled="disabled"
        :hex-label="label ? `${label} hex` : undefined"
        :hue-label="label ? `${label} hue` : undefined"
        @change="commit"
        @close="close"
      />
    </template>
  </UPopover>
  <UDrawerMobile v-if="!inline && isSheet" v-bind="drawerProps" @update:open="onOpenChange">
    <div class="u-color-picker__sheet">
      <ColorPanel
        :value="sheetValue"
        :presets="presets"
        :disabled="disabled"
        :hex-label="label ? `${label} hex` : undefined"
        :hue-label="label ? `${label} hue` : undefined"
        @change="sheetValue = $event"
        @close="close"
      />
    </div>
    <template #footer>
      <UDrawerActions show-confirm @cancel="cancelSheet" @confirm="confirmSheet" />
    </template>
  </UDrawerMobile>
  <div v-if="inline" class="u-color-picker__inline">
    <ColorPanel
      :value="current"
      :presets="presets"
      :disabled="disabled"
      :hex-label="label ? `${label} hex` : undefined"
      :hue-label="label ? `${label} hue` : undefined"
      @change="commit"
    />
  </div>
</template>

<style scoped>
.u-color-picker__trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--uilo-space-2);
  box-sizing: border-box;
  min-height: max(var(--uilo-control-height-md), var(--uilo-control-height-touch-min));
  padding: 0 var(--uilo-space-2);
  color: var(--uilo-color-text-primary);
  font: inherit;
  font-size: var(--uilo-font-size-12);
  cursor: pointer;
  background: var(--uilo-color-bg-surface);
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-input);
  border-radius: var(--uilo-radius-md);
  transition:
    border-color var(--uilo-duration-fast) var(--uilo-ease-out),
    box-shadow var(--uilo-duration-fast) var(--uilo-ease-out);
}

.u-color-picker__trigger--sm {
  min-height: max(var(--uilo-control-height-sm), var(--uilo-control-height-touch-min));
}

.u-color-picker__trigger--lg {
  min-height: max(var(--uilo-control-height-lg), var(--uilo-control-height-touch-min));
}

.u-color-picker__trigger:hover {
  border-color: var(--uilo-color-border-strong);
}

.u-color-picker__trigger.is-open {
  border-color: var(--uilo-color-border-strong);
}

.u-color-picker__trigger:focus-visible {
  border-color: var(--uilo-color-border-strong);
}

.u-color-picker__trigger.is-disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.u-color-picker__swatch {
  flex: none;
  width: var(--uilo-size-18);
  height: var(--uilo-size-18);
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-default);
  border-radius: var(--uilo-radius-sm);
}

.u-color-picker__value {
  font-family: var(--uilo-font-mono);
  white-space: nowrap;
}

.u-color-picker__chevron {
  flex: none;
  width: var(--uilo-size-14);
  height: var(--uilo-size-14);
  color: var(--uilo-color-text-muted);
}

.u-color-picker__chevron path {
  fill: none;
  stroke: currentcolor;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-width: 2;
}

.u-color-picker__inline {
  box-sizing: border-box;
  width: fit-content;
  max-width: 100%;
  padding: var(--uilo-space-2);
  background: var(--uilo-color-bg-raised);
  border: var(--uilo-border-width-hairline) solid var(--uilo-color-border-default);
  border-radius: var(--uilo-radius-md);
  box-shadow: var(--uilo-shadow-md);
}

@media (pointer: coarse) {
  .u-color-picker__sheet {
    padding: var(--uilo-space-6);
  }

  .u-color-picker__inline {
    width: 100%;
  }
}

:global(html[data-uilo-touch] .u-color-picker__sheet) {
  padding: var(--uilo-space-6);
}

:global(html[data-uilo-touch] .u-color-picker__inline) {
  width: 100%;
}
</style>
