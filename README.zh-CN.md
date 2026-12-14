<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/uilo-kit-lockup-dark.svg" />
    <img src="./assets/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# UColorPicker 颜色选择器

[English](https://github.com/UiloOrg/kit-color-picker/blob/main/README.md) | 简体中文

> 自动生成，请修改组件 `<script>` 块的 TSDoc、`src/i18n/*.json` 文案或 `package.json` 的 `uilo` 后运行 `pnpm docs:gen`。

可视化选择颜色，支持色板拖动、色相调节、十六进制输入与预设色。

- 分类：表单
- 起始版本：0.1.0
- 仓库：[UiloOrg/kit-color-picker](https://github.com/UiloOrg/kit-color-picker)
- 文档：[uiloorg.github.io/kit/zh-CN/components/color-picker](https://uiloorg.github.io/kit/zh-CN/components/color-picker)

## 安装

```bash
pnpm add @uilo/kit-color-picker
```

## 使用

```ts
import { UColorPicker } from '@uilo/kit-color-picker';
```

## 示例

### 基础用法

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UColorPicker } from '@uilo/kit-color-picker';

const color = ref('#5e6ad2');
</script>

<template>
  <div class="demo">
    <UColorPicker v-model="color" label="主题色" />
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
```

### 内联面板

```vue
<script setup lang="ts">
import { ref } from 'vue';

import { UColorPicker } from '@uilo/kit-color-picker';

const color = ref('#0ea5e9');
</script>

<template>
  <UColorPicker v-model="color" inline label="主题色" />
</template>
```

## API

### 属性

| 属性             | 类型                             | 默认值                                                                                     | 说明                                  |
| ---------------- | -------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------- |
| `modelValue?`    | `string`                         | `—`                                                                                        | 颜色值（hex）。                       |
| `defaultValue?`  | `string`                         | `'#5e6ad2'`                                                                                | 非受控初始颜色。                      |
| `size?`          | `ColorPickerSize`                | `'md'`                                                                                     | 控件尺寸。                            |
| `disabled?`      | `boolean`                        | `false`                                                                                    | 是否禁用。                            |
| `inline?`        | `boolean`                        | `false`                                                                                    | 内联渲染面板，用于文档或嵌入式预览。  |
| `showValue?`     | `boolean`                        | `true`                                                                                     | 触发器是否显示颜色值。                |
| `presets?`       | `string[]`                       | `['#5e6ad2', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b', '#0f172a']` | 预设颜色。                            |
| `label?`         | `string`                         | `''`                                                                                       | 可访问名称。                          |
| `placement?`     | `Placement`                      | `'bottom'`                                                                                 | 浮层出现位置。                        |
| `appendTo?`      | `OverlayTarget`                  | `—`                                                                                        | 挂载位置；默认使用全局 overlay 容器。 |
| `mobileMode?`    | `'auto' \| 'popover' \| 'sheet'` | `—`                                                                                        | 移动面板模式；`auto` 按输入能力切换。 |
| `subComponents?` | `SubComponents`                  | `{}`                                                                                       | 内部组件配置。                        |

### 事件

| 事件                | 参数              | 说明           |
| ------------------- | ----------------- | -------------- |
| `update:modelValue` | `[value: string]` | 颜色值变化。   |
| `change`            | `[value: string]` | 颜色确认变化。 |

### 实例方法

| 方法            | 类型                                           | 说明           |
| --------------- | ---------------------------------------------- | -------------- |
| `open`          | `() => void`                                   | 打开浮层。     |
| `close`         | `() => void`                                   | 关闭浮层。     |
| `subComponents` | `{ popover: ComponentPublicInstance \| null }` | 内部组件实例。 |

### 类型定义

#### `ColorPickerSize`

颜色选择器尺寸。

```ts
'sm' | 'md' | 'lg';
```

#### `SubComponents`

内部组件配置。

| 字段       | 类型                     | 默认值 | 说明           |
| ---------- | ------------------------ | ------ | -------------- |
| `popover?` | `ColorPickerPopoverPart` | `—`    | 内部 popover。 |
| `drawer?`  | `ColorPickerDrawerPart`  | `—`    | 内部抽屉。     |

#### `ColorPickerPopoverPart`

内部 popover 配置。

| 字段      | 类型                          | 默认值 | 说明            |
| --------- | ----------------------------- | ------ | --------------- |
| `props?`  | `Partial<PopoverProps>`       | `—`    | popover props。 |
| `events?` | `EventHandlers<PopoverEmits>` | `—`    | popover 事件。  |

#### `ColorPickerDrawerPart`

内部抽屉配置。

| 字段      | 类型                         | 默认值 | 说明 |
| --------- | ---------------------------- | ------ | ---- |
| `props?`  | `Partial<MobileDrawerProps>` | `—`    | —    |
| `events?` | `EventHandlers<DrawerEmits>` | `—`    | —    |
