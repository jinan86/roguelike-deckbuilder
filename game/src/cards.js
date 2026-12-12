// Card definitions for Ember Atlas. Every card is plain data; combat.js
// interprets the `fx` effect bag, so adding a card never needs engine code.
//
// fx keys: dmg, hits, block, draw, energy, poison, exposed (takes +50% damage),
// frail (deals -25% damage), might (permanent +damage this combat), heal,
// blockDmg (deal damage equal to your current Block), exhaustSelf.

export const CARDS = {
  // ---- starter kit ----
  spark_strike: { name: 'Spark Strike', art: '🔥', type: 'attack', rarity: 'starter', cost: 1, target: 'enemy',
    text: 'Deal 6 damage.', fx: { dmg: 6 }, up: { text: 'Deal 9 damage.', fx: { dmg: 9 } } },
  canvas_guard: { name: 'Canvas Guard', art: '🛡️', type: 'skill', rarity: 'starter', cost: 1, target: 'none',
    text: 'Gain 5 Block.', fx: { block: 5 }, up: { text: 'Gain 8 Block.', fx: { block: 8 } } },
  ink_dart: { name: 'Ink Dart', art: '🖋️', type: 'attack', rarity: 'starter', cost: 0, target: 'enemy',
    text: 'Deal 3 damage. Draw 1 card.', fx: { dmg: 3, draw: 1 }, up: { text: 'Deal 5 damage. Draw 1 card.', fx: { dmg: 5, draw: 1 } } },

  // ---- commons ----
  twin_flares: { name: 'Twin Flares', art: '✨', type: 'attack', rarity: 'common', cost: 1, target: 'enemy',
    text: 'Deal 4 damage twice.', fx: { dmg: 4, hits: 2 }, up: { text: 'Deal 5 damage twice.', fx: { dmg: 5, hits: 2 } } },
  ash_veil: { name: 'Ash Veil', art: '🌫️', type: 'skill', rarity: 'common', cost: 1, target: 'none',
    text: 'Gain 7 Block. Apply 1 Frail to ALL enemies.', fx: { block: 7, frailAll: 1 }, up: { text: 'Gain 10 Block. Apply 1 Frail to ALL enemies.', fx: { block: 10, frailAll: 1 } } },
  venom_quill: { name: 'Venom Quill', art: '🦂', type: 'attack', rarity: 'common', cost: 1, target: 'enemy',
    text: 'Deal 4 damage. Apply 3 Venom.', fx: { dmg: 4, poison: 3 }, up: { text: 'Deal 6 damage. Apply 4 Venom.', fx: { dmg: 6, poison: 4 } } },
  survey: { name: 'Survey the Ash', art: '🧭', type: 'skill', rarity: 'common', cost: 1, target: 'none',
    text: 'Draw 2 cards.', fx: { draw: 2 }, up: { text: 'Draw 3 cards.', fx: { draw: 3 } } },
  coal_toss: { name: 'Coal Toss', art: '🪨', type: 'attack', rarity: 'common', cost: 1, target: 'all',
    text: 'Deal 5 damage to ALL enemies.', fx: { dmg: 5 }, up: { text: 'Deal 8 damage to ALL enemies.', fx: { dmg: 8 } } },
  second_wind: { name: 'Second Wind', art: '🍃', type: 'skill', rarity: 'common', cost: 0, target: 'none',
    text: 'Gain 4 Block.', fx: { block: 4 }, up: { text: 'Gain 7 Block.', fx: { block: 7 } } },
  expose_seam: { name: 'Expose the Seam', art: '🎯', type: 'skill', rarity: 'common', cost: 1, target: 'enemy',
    text: 'Apply 2 Exposed.', fx: { exposed: 2 }, up: { text: 'Apply 3 Exposed.', fx: { exposed: 3 } } },
  cinder_step: { name: 'Cinder Step', art: '👣', type: 'skill', rarity: 'common', cost: 0, target: 'none',
    text: 'Gain 1 Energy. Exhaust.', fx: { energy: 1, exhaustSelf: true }, up: { text: 'Gain 2 Energy. Exhaust.', fx: { energy: 2, exhaustSelf: true } } },

  // ---- uncommons ----
  kiln_wall: { name: 'Kiln Wall', art: '🧱', type: 'skill', rarity: 'uncommon', cost: 2, target: 'none',
    text: 'Gain 14 Block.', fx: { block: 14 }, up: { text: 'Gain 19 Block.', fx: { block: 19 } } },
  bulwark_slam: { name: 'Bulwark Slam', art: '🏰', type: 'attack', rarity: 'uncommon', cost: 1, target: 'enemy',
    text: 'Deal damage equal to your Block.', fx: { blockDmg: true }, up: { text: 'Deal damage equal to your Block. Draw 1.', fx: { blockDmg: true, draw: 1 } } },
  venom_rain: { name: 'Venom Rain', art: '☔', type: 'skill', rarity: 'uncommon', cost: 1, target: 'all',
    text: 'Apply 4 Venom to ALL enemies.', fx: { poison: 4 }, up: { text: 'Apply 6 Venom to ALL enemies.', fx: { poison: 6 } } },
  stoke: { name: 'Stoke the Forge', art: '⚒️', type: 'power', rarity: 'uncommon', cost: 1, target: 'none',
    text: 'Gain 2 Might. (Attacks deal +2 damage.)', fx: { might: 2 }, up: { text: 'Gain 3 Might.', fx: { might: 3 } } },
  flurry_pages: { name: 'Flurry of Pages', art: '📄', type: 'attack', rarity: 'uncommon', cost: 2, target: 'enemy',
    text: 'Deal 3 damage 4 times.', fx: { dmg: 3, hits: 4 }, up: { text: 'Deal 4 damage 4 times.', fx: { dmg: 4, hits: 4 } } },
  ember_draught: { name: 'Ember Draught', art: '🧪', type: 'skill', rarity: 'uncommon', cost: 1, target: 'none',
    text: 'Heal 6 HP. Draw 1 card. Exhaust.', fx: { heal: 6, draw: 1, exhaustSelf: true }, up: { text: 'Heal 10 HP. Draw 1 card. Exhaust.', fx: { heal: 10, draw: 1, exhaustSelf: true } } },
  backdraft: { name: 'Backdraft', art: '🌪️', type: 'attack', rarity: 'uncommon', cost: 1, target: 'enemy',
    text: 'Deal 8 damage. Draw 1 card.', fx: { dmg: 8, draw: 1 }, up: { text: 'Deal 11 damage. Draw 1 card.', fx: { dmg: 11, draw: 1 } } },
  glass_dagger: { name: 'Glass Dagger', art: '🗡️', type: 'attack', rarity: 'uncommon', cost: 0, target: 'enemy',
    text: 'Deal 7 damage. Exhaust.', fx: { dmg: 7, exhaustSelf: true }, up: { text: 'Deal 11 damage. Exhaust.', fx: { dmg: 11, exhaustSelf: true } } },

  // ---- rares ----
  atlas_unbound: { name: 'Atlas Unbound', art: '🗺️', type: 'power', rarity: 'rare', cost: 2, target: 'none',
    text: 'Gain 2 Might and 10 Block. Draw 2 cards.', fx: { might: 2, block: 10, draw: 2 }, up: { text: 'Gain 3 Might and 14 Block. Draw 2 cards.', fx: { might: 3, block: 14, draw: 2 } } },
  pyroclast: { name: 'Pyroclast', art: '🌋', type: 'attack', rarity: 'rare', cost: 2, target: 'all',
    text: 'Deal 14 damage to ALL enemies.', fx: { dmg: 14 }, up: { text: 'Deal 19 damage to ALL enemies.', fx: { dmg: 19 } } },
  heart_of_coals: { name: 'Heart of Coals', art: '❤️‍🔥', type: 'power', rarity: 'rare', cost: 1, target: 'none',
    text: 'Gain 1 Energy. Draw 2 cards. Exhaust.', fx: { energy: 1, draw: 2, exhaustSelf: true }, up: { text: 'Gain 2 Energy. Draw 2 cards. Exhaust.', fx: { energy: 2, draw: 2, exhaustSelf: true } } },
  final_chapter: { name: 'The Final Chapter', art: '📕', type: 'attack', rarity: 'rare', cost: 3, target: 'enemy',
    text: 'Deal 26 damage. Apply 2 Exposed.', fx: { dmg: 26, exposed: 2 }, up: { text: 'Deal 34 damage. Apply 2 Exposed.', fx: { dmg: 34, exposed: 2 } } },
  aegis_of_pages: { name: 'Aegis of Pages', art: '📚', type: 'skill', rarity: 'rare', cost: 2, target: 'none',
    text: 'Gain 12 Block. Draw 2 cards.', fx: { block: 12, draw: 2 }, up: { text: 'Gain 16 Block. Draw 3 cards.', fx: { block: 16, draw: 3 } } },
  scorpion_king: { name: 'Scorpion King', art: '👑', type: 'attack', rarity: 'rare', cost: 2, target: 'enemy',
    text: 'Deal 9 damage. Apply 7 Venom.', fx: { dmg: 9, poison: 7 }, up: { text: 'Deal 12 damage. Apply 9 Venom.', fx: { dmg: 12, poison: 9 } } },
};

export function cardDef(instance) {
  const base = CARDS[instance.id];
  if (!instance.upgraded || !base.up) return base;
  return { ...base, text: base.up.text, fx: base.up.fx, name: base.name + '+' };
}

export function starterDeck() {
  const ids = [
    'spark_strike', 'spark_strike', 'spark_strike', 'spark_strike',
    'canvas_guard', 'canvas_guard', 'canvas_guard', 'canvas_guard',
    'ink_dart', 'ink_dart',
  ];
  return ids.map((id) => ({ id, upgraded: false }));
}

export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

export function rollRewardCards(rng, count = 3) {
  const picks = [];
  const used = new Set();
  let guard = 0;
  while (picks.length < count && guard++ < 200) {
    const roll = rng();
    const rarity = roll < 0.55 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === rarity && !used.has(id));
    if (!pool.length) continue;
    const id = pool[Math.floor(rng() * pool.length)];
    used.add(id);
    picks.push({ id, upgraded: false });
  }
  return picks;
}

export function cardPrice(instance) {
  const rarity = CARDS[instance.id].rarity;
  return rarity === 'rare' ? 150 : rarity === 'uncommon' ? 95 : 55;
}
