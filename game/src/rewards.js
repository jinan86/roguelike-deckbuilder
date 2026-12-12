// Relics, shop stock and mystery events — the between-fights economy.
import { rollRewardCards, cardPrice } from './cards.js';

export const RELICS = {
  ember_heart: { name: 'Ember Heart', art: '❤️‍🔥', text: '+12 Max HP, heal 12.' },
  tide_charm: { name: 'Tide Charm', art: '🌊', text: '+1 Energy on the first turn of each combat.' },
  thorn_sigil: { name: 'Thorn Sigil', art: '🌵', text: 'Attackers take 3 damage back.' },
  gold_compass: { name: 'Gold Compass', art: '🧭', text: '+50% gold from battles.' },
  ash_vial: { name: 'Ash Vial', art: '⚗️', text: 'Heal 5 HP after each combat.' },
  stone_petal: { name: 'Stone Petal', art: '🌸', text: 'Start each combat with 9 Block.' },
  scorpion_lens: { name: 'Scorpion Lens', art: '🔍', text: 'Your Venom applies +2 extra.' },
};

export function unownedRelics(owned) {
  return Object.keys(RELICS).filter((id) => !owned.includes(id));
}

export function rollRelic(rng, owned) {
  const pool = unownedRelics(owned);
  return pool.length ? pool[Math.floor(rng() * pool.length)] : null;
}

export function goldReward(rng, kind, owned) {
  let gold = kind === 'elite' ? 55 + Math.floor(rng() * 30)
    : kind === 'boss' ? 120
    : 18 + Math.floor(rng() * 22);
  if (owned.includes('gold_compass')) gold = Math.floor(gold * 1.5);
  return gold;
}

export function makeShopStock(rng, ownedRelics) {
  const cards = rollRewardCards(rng, 3).map((card) => ({ card, price: cardPrice(card), sold: false }));
  const relicId = rollRelic(rng, ownedRelics);
  return {
    cards,
    relic: relicId ? { id: relicId, price: 160, sold: false } : null,
    heal: { price: 45, sold: false },
    remove: { price: 70, sold: false },
  };
}

export const EVENTS = [
  { id: 'shrine', art: '⛩️', title: 'Shrine of Loose Pages',
    text: 'Loose atlas pages flutter around a stone shrine. One page hums with your name on it.',
    choices: [
      { label: 'Take the page', hint: 'Add a random rare card to your deck', effect: 'rare_card' },
      { label: 'Burn the page', hint: 'Heal 14 HP', effect: 'heal14' },
      { label: 'Walk away', hint: 'Nothing happens', effect: 'nothing' },
    ] },
  { id: 'gambler', art: '🎲', title: 'The Ash Gambler',
    text: 'A soot-covered gambler rattles ember dice. “Double or ash, cartographer?”',
    choices: [
      { label: 'Bet 40 gold', hint: '50% chance to win 90 gold', effect: 'gamble' },
      { label: 'Trade a memory', hint: 'Lose 6 HP, gain a relic', effect: 'blood_relic' },
      { label: 'Decline politely', hint: 'Nothing happens', effect: 'nothing' },
    ] },
  { id: 'forge', art: '⚒️', title: 'Abandoned Kiln-Forge',
    text: 'The forge still breathes. It could temper one of your cards — or melt one down for gold.',
    choices: [
      { label: 'Temper a card', hint: 'Upgrade a random card', effect: 'upgrade_random' },
      { label: 'Melt a card', hint: 'Remove a random card, gain 60 gold', effect: 'melt' },
      { label: 'Rest by the warmth', hint: 'Heal 10 HP', effect: 'heal10' },
    ] },
  { id: 'fountain', art: '⛲', title: 'Ink Fountain',
    text: 'Black ink bubbles up, smelling of rain. Drinking deep might rewrite something in you.',
    choices: [
      { label: 'Drink deep', hint: '+6 Max HP', effect: 'maxhp6' },
      { label: 'Fill a flask', hint: 'Gain 50 gold (sold later)', effect: 'gold50' },
      { label: 'Splash your face', hint: 'Heal 8 HP', effect: 'heal8' },
    ] },
];
