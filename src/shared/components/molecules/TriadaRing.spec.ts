import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import TriadaRing from './TriadaRing.vue';

type RingBuckets = InstanceType<typeof TriadaRing>['$props']['buckets'];

function ringStyle(buckets: RingBuckets): string {
  return mount(TriadaRing, { props: { buckets } }).find('.triad-ring-fill').attributes('style')!;
}

describe('TriadaRing', () => {
  it('lights each segment in proportion to what was spent of its allocation', () => {
    expect(ringStyle([{ group: 'needs', allocated: 100, spent: 50 }])).toContain(
      'var(--t-needs) 0% 49.825%',
    );
  });

  it('fills a segment like the group bar when there is spending without an allocation', () => {
    const style = ringStyle([
      { group: 'needs', allocated: 0, spent: 2500 },
      { group: 'wants', allocated: 0, spent: 0 },
      { group: 'savings', allocated: 0, spent: 0 },
    ]);

    expect(style).toContain(`var(--t-needs) 0% ${100 / 3 - 0.35}%`);
  });
});
