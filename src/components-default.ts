import type { Props as ColorPanelProps, Emits as ColorPanelEmits } from './ColorPanel.vue';
import type { Props as UColorPickerProps, Emits as UColorPickerEmits } from './UColorPicker.vue';
import type { UiloComponentDefault } from '@uilo/kit-config';

declare module '@uilo/kit-config' {
  interface UiloComponentDefaults {
    ColorPanel?: UiloComponentDefault<ColorPanelProps, ColorPanelEmits, object>;
    UColorPicker?: UiloComponentDefault<UColorPickerProps, UColorPickerEmits, object>;
  }
}
