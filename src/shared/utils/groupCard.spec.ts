import { afterEach, describe, expect, it, vi } from 'vitest';
import { focusGroupCard } from './groupCard';

function renderCard(attributes = ''): HTMLElement {
  document.body.innerHTML = `<div id="group-card-needs" ${attributes}></div>`;
  const card = document.getElementById('group-card-needs')!;
  card.scrollIntoView = vi.fn();
  return card;
}

describe('focusGroupCard', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('focuses, centers and highlights the card until it loses focus', () => {
    const card = renderCard();

    focusGroupCard('needs');

    expect(document.activeElement).toBe(card);
    expect(card.scrollIntoView).toHaveBeenCalledWith({ block: 'center' });
    expect(card.hasAttribute('data-targeted')).toBe(true);

    card.className = 'group-display is-over';
    expect(card.hasAttribute('data-targeted')).toBe(true);

    card.blur();
    expect(card.hasAttribute('data-targeted')).toBe(false);
    expect(card.hasAttribute('tabindex')).toBe(false);
  });

  it('keeps the tab stop of a card that is already keyboard reachable', () => {
    const card = renderCard('tabindex="0"');

    focusGroupCard('needs');
    expect(document.activeElement).toBe(card);

    card.blur();
    expect(card.getAttribute('tabindex')).toBe('0');
  });

  it('does nothing when the card is not rendered', () => {
    expect(() => focusGroupCard('savings')).not.toThrow();
  });
});
