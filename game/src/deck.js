// Draw / discard / exhaust pile mechanics. Piles are plain arrays of card
// instances ({id, upgraded}); the top of the draw pile is the array end.

export function shuffle(pile, rng) {
  for (let i = pile.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pile[i], pile[j]] = [pile[j], pile[i]];
  }
  return pile;
}

export function drawCards(combat, count, rng) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) break;
      combat.drawPile = shuffle(combat.discardPile.splice(0), rng);
      combat.log.push('🔀 Discard pile shuffled into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
    drawn++;
  }
  return drawn;
}

export function discardHand(combat) {
  combat.discardPile.push(...combat.hand.splice(0));
}
