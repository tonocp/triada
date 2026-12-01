import { i18n } from '@/shared/i18n';
import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import GroupDisplay from './GroupDisplay.vue';

type CardProps = InstanceType<typeof GroupDisplay>['$props'];

function mountCard(interactive: boolean, props: Partial<CardProps> = {}) {
  return mount(GroupDisplay, {
    props: { group: 'needs', allocated: 10000, spent: 2500, interactive, ...props },
    global: { plugins: [i18n] },
  });
}

function cells(wrapper: ReturnType<typeof mountCard>): string[] {
  return wrapper
    .findAll('.amount-cell')
    .map((cell) => `${cell.find('.amount-label').text()} ${cell.find('.amount-value').text()}`);
}

describe('GroupDisplay', () => {
  it('selects the group on click and on a fresh Enter press', async () => {
    const wrapper = mountCard(true);

    await wrapper.trigger('click');
    await wrapper.trigger('keydown', { key: 'Enter' });

    expect(wrapper.emitted('select')).toEqual([['needs'], ['needs']]);
  });

  it('selects the group on Space like a native button', async () => {
    const wrapper = mountCard(true);

    await wrapper.trigger('keydown', { key: ' ' });
    await wrapper.trigger('keydown', { key: ' ', repeat: true });

    expect(wrapper.emitted('select')).toEqual([['needs']]);
  });

  it('lets Space scroll the page when the card is not interactive', async () => {
    const wrapper = mountCard(false);
    const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true });

    wrapper.element.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(wrapper.emitted('select')).toBeUndefined();
  });

  it('ignores a held Enter that carried over from another control', async () => {
    const wrapper = mountCard(true);

    await wrapper.trigger('keydown', { key: 'Enter', repeat: true });

    expect(wrapper.emitted('select')).toBeUndefined();
  });

  it('is neither focusable nor selectable when not interactive', async () => {
    const wrapper = mountCard(false);

    await wrapper.trigger('click');

    expect(wrapper.attributes('tabindex')).toBeUndefined();
    expect(wrapper.attributes('id')).toBe('group-card-needs');
    expect(wrapper.emitted('select')).toBeUndefined();
  });

  it('shows what is left of an expense allocation', () => {
    const wrapper = mountCard(false);

    expect(wrapper.find('.group-percentage').text()).toBe('25%');
    expect(cells(wrapper)).toEqual(['Asignado 100,00 €', 'Gastado 25,00 €', 'Restante 75,00 €']);
  });

  it('shows the excess of an overspent expense group', () => {
    const wrapper = mountCard(false, { allocated: 0 });

    expect(wrapper.find('.group-percentage').text()).toBe('Sin asignación');
    expect(cells(wrapper)[2]).toBe('Exceso 25,00 €');
    expect(wrapper.classes()).toContain('is-over');
  });

  it('presents savings below the goal as what is left to contribute without flagging it', () => {
    const wrapper = mountCard(false, { group: 'savings', allocated: 5000, spent: 2000 });

    expect(cells(wrapper)).toEqual(['Objetivo 50,00 €', 'Aportado 20,00 €', 'Por aportar 30,00 €']);
    expect(wrapper.find('.amount-value--flag').exists()).toBe(false);
    expect(wrapper.classes()).toContain('is-ok');
  });

  it('marks savings that reach the goal as met', () => {
    const wrapper = mountCard(false, { group: 'savings', allocated: 5000, spent: 5000 });

    expect(wrapper.find('.group-percentage').text()).toBe('100%');
    expect(cells(wrapper)[2]).toBe('Por aportar 0,00 €');
    expect(wrapper.classes()).toContain('is-met');
  });

  it('relabels the amounts when the card switches group', async () => {
    const wrapper = mountCard(false);

    await wrapper.setProps({ group: 'savings' });

    expect(cells(wrapper)).toEqual([
      'Objetivo 100,00 €',
      'Aportado 25,00 €',
      'Por aportar 75,00 €',
    ]);
  });

  it('shows saving above the goal as extra with its real percentage', () => {
    const wrapper = mountCard(false, { group: 'savings', allocated: 5000, spent: 6000 });

    expect(wrapper.find('.group-percentage').text()).toBe('120%');
    expect(cells(wrapper)).toEqual(['Objetivo 50,00 €', 'Aportado 60,00 €', 'Extra 10,00 €']);
    expect(wrapper.classes()).not.toContain('is-over');
  });

  it('shows saving without a goal as extra', () => {
    const wrapper = mountCard(false, { group: 'savings', allocated: 0 });

    expect(wrapper.find('.group-percentage').text()).toBe('Sin asignación');
    expect(cells(wrapper)).toEqual(['Objetivo 0,00 €', 'Aportado 25,00 €', 'Extra 25,00 €']);
  });

  it('flags a saving just short of the goal instead of rounding it up', () => {
    const wrapper = mountCard(false, { group: 'savings', allocated: 5000, spent: 4980 });

    expect(wrapper.find('.group-percentage').text()).toBe('<100%');
  });
});
