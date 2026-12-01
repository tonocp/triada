<template>
  <div
    class="group-display"
    :class="{
      'group-display--interactive': interactive,
      'is-warn': progress.state === 'warn',
      'is-over': progress.state === 'over',
    }"
    :id="groupCardId(group)"
    :data-group="group"
    :role="interactive ? 'button' : undefined"
    :tabindex="interactive ? 0 : undefined"
    @click="onSelect"
    @keydown.enter.prevent="!$event.repeat && onSelect()"
    @keydown.space="onSpace"
  >
    <div class="group-header">
      <span class="group-icon-tile">
        <i :class="groupIcon" aria-hidden="true"></i>
      </span>
      <span class="group-label">{{ groupLabel }}</span>
      <span class="group-percentage">{{ percentageLabel }}</span>
    </div>

    <div class="group-bar">
      <div class="group-bar-fill" :style="{ width: `${progress.width}%` }"></div>
    </div>

    <div class="group-amounts">
      <div class="amount-cell">
        <span class="amount-label">{{ t('dashboard.allocated') }}</span>
        <span class="amount-value">{{ formatCurrencyValue(allocated) }}</span>
      </div>
      <div class="amount-cell">
        <span class="amount-label">{{
          t(group === 'savings' ? 'dashboard.saved' : 'dashboard.spent')
        }}</span>
        <span class="amount-value">{{ formatCurrencyValue(spent) }}</span>
      </div>
      <div class="amount-cell">
        <span class="amount-label">{{ t(`dashboard.${progress.balance.kind}`) }}</span>
        <span class="amount-value amount-value--flag">{{
          formatCurrencyValue(progress.balance.amount)
        }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { GroupType } from '@/domain/entities';
import { useCurrency } from '@/shared/composables/useCurrency';
import { budgetProgress } from '@/shared/utils/budgetProgress';
import { groupCardId } from '@/shared/utils/groupCard';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const GROUP_ICONS: Record<GroupType, string> = {
  needs: 'pi pi-home',
  wants: 'pi pi-shopping-bag',
  savings: 'pi pi-wallet',
};

const { t } = useI18n();
const { formatCurrency: formatCurrencyValue } = useCurrency();

const props = defineProps<{
  group: GroupType;
  allocated: number;
  spent: number;
  interactive?: boolean;
}>();

const emit = defineEmits<{
  select: [group: GroupType];
}>();

function onSelect(): void {
  if (!props.interactive) {
    return;
  }

  emit('select', props.group);
}

function onSpace(event: KeyboardEvent): void {
  if (!props.interactive) return;
  event.preventDefault();
  if (!event.repeat) emit('select', props.group);
}

const groupIcon = GROUP_ICONS[props.group];
const groupLabel = computed(() => t(`groups.${props.group}`));
const progress = computed(() => budgetProgress(props));
const percentageLabel = computed(() => {
  if (progress.value.percent === null) return t('dashboard.unallocated');
  if (progress.value.nearLimit === 'above') return '>100%';
  if (progress.value.nearLimit === 'below') return '<100%';
  return `${progress.value.percent}%`;
});
</script>

<style scoped>
.group-display {
  padding: 0.9rem;
  border-radius: var(--t-r-md);
  background: var(--t-surface);
  border: 1.5px solid var(--t-border);
  box-shadow: var(--t-shadow-hard-sm);
  margin-bottom: 0.75rem;
  --status: var(--group-color);
  --status-soft: var(--group-tint);
  --remaining-color: var(--t-ok);
}
.group-display.is-warn {
  --status: var(--t-warn);
  --status-soft: var(--t-warn);
  --remaining-color: var(--t-warn);
}
.group-display.is-over {
  --status: var(--t-over);
  --status-soft: var(--t-over-strong);
  --remaining-color: var(--t-over-strong);
}

.group-display--interactive {
  cursor: pointer;
}

.group-display:focus-visible,
.group-display[data-targeted]:focus {
  outline: 2px solid var(--t-accent);
  outline-offset: 2px;
}

.group-header {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.7rem;
}

.group-icon-tile {
  width: 2.1rem;
  height: 2.1rem;
  border-radius: var(--t-r-sm);
  border: 1.5px solid var(--t-border);
  background: var(--group-tint);
  color: var(--group-color);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  font-size: 1rem;
}

.group-label {
  flex: 1;
  font-weight: 700;
  font-size: 0.9rem;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.group-percentage {
  font-size: 0.7rem;
  font-weight: 700;
  border: 1.5px solid var(--t-border);
  border-radius: var(--t-r-pill);
  padding: 0.1rem 0.45rem;
  font-variant-numeric: tabular-nums;
  background: var(--status-soft);
  color: var(--t-ink);
  text-align: center;
}
.is-over .group-percentage {
  color: #fff;
}

.group-bar {
  height: 0.55rem;
  border: 1.5px solid var(--t-border);
  border-radius: var(--t-r-pill);
  background: var(--t-bg);
  overflow: hidden;
  margin-bottom: 0.7rem;
}

.group-bar-fill {
  height: 100%;
  background: var(--status);
  transition: width 0.3s ease;
}

.group-amounts {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
}

.amount-cell {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.amount-label {
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--t-ink-faint);
}

.amount-value {
  font-size: 0.82rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.amount-value--flag {
  color: var(--remaining-color);
}
</style>
