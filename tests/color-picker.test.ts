import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';

import UColorPicker from '../src/UColorPicker.vue';

enableAutoUnmount(afterEach);

describe('UColorPicker', () => {
  it('内联面板显示色板、色相与预设', () => {
    const wrapper = mount(UColorPicker, {
      props: { inline: true, modelValue: '#ff0000' },
    });
    expect(wrapper.find('.u-color-panel__sv').exists()).toBe(true);
    expect((wrapper.find('.u-color-panel__hex').element as HTMLInputElement).value).toBe('#ff0000');
    expect(wrapper.findAll('.u-color-panel__preset').length).toBeGreaterThan(0);
  });

  it('点击预设发出更新与 change', async () => {
    const wrapper = mount(UColorPicker, {
      props: { inline: true, modelValue: '#ff0000' },
    });
    await wrapper.findAll('.u-color-panel__preset')[1]!.trigger('click');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#0ea5e9']);
    expect(wrapper.emitted('change')?.at(-1)).toEqual(['#0ea5e9']);
  });

  it('输入合法 hex 后更新值', async () => {
    const wrapper = mount(UColorPicker, {
      props: { inline: true, modelValue: '#ff0000' },
    });
    const input = wrapper.find('.u-color-panel__hex');
    await input.setValue('#00ff00');
    await input.trigger('change');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#00ff00']);
  });

  it('输入非法值时不发出更新并恢复原值', async () => {
    const wrapper = mount(UColorPicker, {
      props: { inline: true, modelValue: '#ff0000' },
    });
    const input = wrapper.find('.u-color-panel__hex');
    await input.setValue('not-a-color');
    await input.trigger('change');
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect((input.element as HTMLInputElement).value).toBe('#ff0000');
  });

  it('触发器展示当前颜色并在点击后展开', async () => {
    const wrapper = mount(UColorPicker, {
      props: { modelValue: '#5e6ad2' },
      attachTo: document.body,
    });
    const trigger = wrapper.find('.u-color-picker__trigger');
    expect(trigger.text()).toContain('#5e6ad2');
    await trigger.trigger('click');
    expect(trigger.attributes('aria-expanded')).toBe('true');
    wrapper.unmount();
  });

  it('禁用时不可展开', async () => {
    const wrapper = mount(UColorPicker, {
      props: { modelValue: '#5e6ad2', disabled: true },
      attachTo: document.body,
    });
    await wrapper.find('.u-color-picker__trigger').trigger('click');
    expect(wrapper.find('.u-color-picker__trigger').attributes('aria-expanded')).toBe('false');
    wrapper.unmount();
  });

  it('暴露内部 popover 并合并配置', async () => {
    const wrapper = mount(UColorPicker, {
      props: {
        modelValue: '#5e6ad2',
        subComponents: { popover: { props: { placement: 'top' } } },
      },
      attachTo: document.body,
    });
    await nextTick();
    const exposed = wrapper.vm as unknown as {
      subComponents: { popover: unknown };
    };
    expect(exposed.subComponents.popover).toBeTruthy();
    wrapper.unmount();
  });
});
