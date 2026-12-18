import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';

import { UColorPicker } from '../src';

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

  it('modelValue 变化时同步内部值与输入框', async () => {
    const wrapper = mount(UColorPicker, {
      props: { inline: true, modelValue: '#ff0000' },
    });
    await wrapper.setProps({ modelValue: '#00ff00' });
    await nextTick();
    expect((wrapper.find('.u-color-panel__hex').element as HTMLInputElement).value).toBe('#00ff00');
  });

  it('色相输入覆盖各色相分段', async () => {
    const wrapper = mount(UColorPicker, {
      props: { inline: true, modelValue: '#ff0000' },
    });
    const hue = wrapper.find('.u-color-panel__hue-input');
    for (const value of [30, 90, 150, 210, 270, 330]) {
      await hue.setValue(String(value));
    }
    expect(wrapper.emitted('change')?.length).toBeGreaterThanOrEqual(6);
  });

  it('拖动色板提交饱和度与明度', async () => {
    const wrapper = mount(UColorPicker, {
      props: { inline: true, modelValue: '#ff0000' },
    });
    const sv = wrapper.find('.u-color-panel__sv');
    const element = sv.element as HTMLElement;
    element.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 100, height: 100, right: 100, bottom: 100 }) as DOMRect;
    Object.defineProperty(element, 'setPointerCapture', {
      value: vi.fn(),
      configurable: true,
    });
    element.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        pointerId: 1,
        clientX: 75,
        clientY: 25,
      }),
    );
    await nextTick();
    element.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        pointerId: 1,
        clientX: 30,
        clientY: 70,
      }),
    );
    await nextTick();
    element.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 1 }));
    await nextTick();
    expect(wrapper.emitted('change')?.length).toBeGreaterThan(0);
  });

  it('三位十六进制输入展开为六位提交', async () => {
    const wrapper = mount(UColorPicker, {
      props: { inline: true, modelValue: '#ff0000' },
    });
    const input = wrapper.find('.u-color-panel__hex');
    await input.setValue('#abc');
    await input.trigger('change');
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#aabbcc']);
  });

  it('Esc 关闭弹出面板', async () => {
    const wrapper = mount(UColorPicker, {
      props: { modelValue: '#5e6ad2' },
      attachTo: document.body,
    });
    await wrapper.find('.u-color-picker__trigger').trigger('click');
    const panel = await vi.waitFor(() => {
      const element = document.querySelector<HTMLElement>('.u-color-panel');
      expect(element).not.toBeNull();
      return element!;
    });
    panel.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(wrapper.find('.u-color-picker__trigger').attributes('aria-expanded')).toBe('false');
    wrapper.unmount();
  });

  it('实例 open/close 遵循禁用状态', async () => {
    const disabled = mount(UColorPicker, {
      props: { modelValue: '#5e6ad2', disabled: true },
      attachTo: document.body,
    });
    const disabledVm = disabled.vm as unknown as { open: () => void };
    disabledVm.open();
    await nextTick();
    expect(disabled.find('.u-color-picker__trigger').attributes('aria-expanded')).toBe('false');
    disabled.unmount();

    const wrapper = mount(UColorPicker, {
      props: { modelValue: '#5e6ad2' },
      attachTo: document.body,
    });
    const vm = wrapper.vm as unknown as { open: () => void; close: () => void };
    vm.open();
    await nextTick();
    expect(wrapper.find('.u-color-picker__trigger').attributes('aria-expanded')).toBe('true');
    vm.close();
    await nextTick();
    expect(wrapper.find('.u-color-picker__trigger').attributes('aria-expanded')).toBe('false');
    wrapper.unmount();
  });

  it('移动抽屉确认提交选中的颜色', async () => {
    const wrapper = mount(UColorPicker, {
      props: { modelValue: '#ff0000', mobileMode: 'sheet' },
      attachTo: document.body,
    });
    await wrapper.find('.u-color-picker__trigger').trigger('click');
    const drawer = await vi.waitFor(() => {
      const element = document.querySelector<HTMLElement>('.u-drawer');
      expect(element).not.toBeNull();
      return element!;
    });
    const preset = await vi.waitFor(() => {
      const element = drawer.querySelectorAll<HTMLElement>('.u-color-panel__preset')[1];
      expect(element).toBeTruthy();
      return element!;
    });
    preset.click();
    await nextTick();
    const confirm = drawer.querySelector<HTMLElement>('[data-uilo-drawer-action="confirm"]');
    expect(confirm).not.toBeNull();
    confirm!.click();
    await nextTick();
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['#0ea5e9']);
    expect(wrapper.find('.u-color-picker__trigger').attributes('aria-expanded')).toBe('false');
    wrapper.unmount();
  });

  it('移动抽屉取消不提交并恢复当前值', async () => {
    const wrapper = mount(UColorPicker, {
      props: { modelValue: '#ff0000', mobileMode: 'sheet' },
      attachTo: document.body,
    });
    await wrapper.find('.u-color-picker__trigger').trigger('click');
    const drawer = await vi.waitFor(() => {
      const element = document.querySelector<HTMLElement>('.u-drawer');
      expect(element).not.toBeNull();
      return element!;
    });
    const preset = await vi.waitFor(() => {
      const element = drawer.querySelectorAll<HTMLElement>('.u-color-panel__preset')[1];
      expect(element).toBeTruthy();
      return element!;
    });
    preset.click();
    await nextTick();
    const cancel = drawer.querySelector<HTMLElement>('[data-uilo-drawer-action="cancel"]');
    expect(cancel).not.toBeNull();
    cancel!.click();
    await nextTick();
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();
    expect(wrapper.find('.u-color-picker__trigger').attributes('aria-expanded')).toBe('false');
    wrapper.unmount();
  });
});
