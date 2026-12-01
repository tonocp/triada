import type { GroupType } from '@/domain/entities';

export function groupCardId(group: GroupType): string {
  return `group-card-${group}`;
}

export function focusGroupCard(group: GroupType): void {
  const card = document.getElementById(groupCardId(group));
  if (!card) return;
  const temporaryTabStop = !card.hasAttribute('tabindex');
  if (temporaryTabStop) card.tabIndex = -1;
  card.dataset.targeted = '';
  card.addEventListener(
    'blur',
    () => {
      delete card.dataset.targeted;
      if (temporaryTabStop) card.removeAttribute('tabindex');
    },
    { once: true },
  );
  card.focus({ preventScroll: true });
  card.scrollIntoView({ block: 'center' });
}
