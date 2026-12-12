// Enemy roster for Ember Atlas. `pattern` is the repeating intent cycle;
// intent kinds: attack, multi (hits x amt), defend, venom (poison on hero),
// hex (frail/exposed on hero), buff (gain might), summon-free by design.

export const ENEMIES = {
  ash_imp: { name: 'Ash Imp', art: '👺', hp: [24, 30], tier: 1,
    pattern: [{ kind: 'attack', amt: 7 }, { kind: 'attack', amt: 5 }, { kind: 'defend', amt: 6 }] },
  soot_bat: { name: 'Soot Bat', art: '🦇', hp: [18, 24], tier: 1,
    pattern: [{ kind: 'multi', amt: 3, hits: 2 }, { kind: 'attack', amt: 6 }] },
  cinder_toad: { name: 'Cinder Toad', art: '🐸', hp: [30, 38], tier: 1,
    pattern: [{ kind: 'venom', amt: 3 }, { kind: 'attack', amt: 8 }, { kind: 'defend', amt: 8 }] },
  paper_wraith: { name: 'Paper Wraith', art: '👻', hp: [26, 34], tier: 2,
    pattern: [{ kind: 'hex', amt: 1 }, { kind: 'attack', amt: 10 }, { kind: 'attack', amt: 7 }] },
  kiln_golem: { name: 'Kiln Golem', art: '🗿', hp: [52, 64], tier: 2,
    pattern: [{ kind: 'defend', amt: 12 }, { kind: 'attack', amt: 13 }, { kind: 'buff', amt: 2 }] },
  scorpion_scribe: { name: 'Scorpion Scribe', art: '🦂', hp: [34, 44], tier: 2,
    pattern: [{ kind: 'venom', amt: 4 }, { kind: 'multi', amt: 4, hits: 2 }, { kind: 'attack', amt: 9 }] },
  magma_knight: { name: 'Magma Knight', art: '♞', hp: [58, 70], tier: 3,
    pattern: [{ kind: 'attack', amt: 14 }, { kind: 'defend', amt: 14 }, { kind: 'multi', amt: 5, hits: 3 }] },
  ink_leviathan: { name: 'Ink Leviathan', art: '🐙', hp: [66, 80], tier: 3,
    pattern: [{ kind: 'hex', amt: 2 }, { kind: 'attack', amt: 12 }, { kind: 'venom', amt: 5 }, { kind: 'attack', amt: 16 }] },
  // Elites: bigger, meaner, always drop a relic.
  furnace_warden: { name: 'Furnace Warden', art: '🔱', hp: [92, 104], tier: 9, elite: true,
    pattern: [{ kind: 'buff', amt: 2 }, { kind: 'multi', amt: 6, hits: 2 }, { kind: 'attack', amt: 17 }, { kind: 'defend', amt: 16 }] },
  atlas_moth: { name: 'Atlas Moth', art: '🦋', hp: [84, 96], tier: 9, elite: true,
    pattern: [{ kind: 'venom', amt: 5 }, { kind: 'attack', amt: 15 }, { kind: 'hex', amt: 2 }, { kind: 'multi', amt: 5, hits: 3 }] },
  // The boss at the top of the burning atlas.
  cartographer: { name: 'The Ash Cartographer', art: '🗺️', hp: [168, 168], tier: 10, boss: true,
    pattern: [
      { kind: 'attack', amt: 16 }, { kind: 'venom', amt: 5 }, { kind: 'multi', amt: 6, hits: 3 },
      { kind: 'defend', amt: 20 }, { kind: 'buff', amt: 2 }, { kind: 'attack', amt: 22 },
    ] },
};

export function intentLabel(intent, might = 0) {
  switch (intent.kind) {
    case 'attack': return `⚔ Attack ${intent.amt + might}`;
    case 'multi': return `⚔ Attack ${intent.amt + might}×${intent.hits}`;
    case 'defend': return `🛡 Defend ${intent.amt}`;
    case 'venom': return `☠ Venom ${intent.amt}`;
    case 'hex': return `🌀 Hex ${intent.amt}`;
    case 'buff': return `⬆ Empower +${intent.amt}`;
    default: return intent.kind;
  }
}

export function spawnEnemy(id, rng, floorScale = 0) {
  const def = ENEMIES[id];
  const hp = def.hp[0] + Math.floor(rng() * (def.hp[1] - def.hp[0] + 1)) + floorScale;
  return {
    id, name: def.name, art: def.art, elite: !!def.elite, boss: !!def.boss,
    hp, maxHp: hp, block: 0, might: 0,
    status: { poison: 0, exposed: 0, frail: 0 },
    pattern: def.pattern, step: Math.floor(rng() * def.pattern.length),
    intent: null, flash: 0,
  };
}

export function pickEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['cartographer'];
  if (kind === 'elite') return [rng() < 0.5 ? 'furnace_warden' : 'atlas_moth'];
  const tier = floor <= 2 ? 1 : floor <= 5 ? 2 : 3;
  const pool = Object.keys(ENEMIES).filter((id) => ENEMIES[id].tier >= 1 && ENEMIES[id].tier <= tier);
  const count = floor === 0 ? 1 : rng() < 0.45 ? 2 : rng() < 0.18 ? 3 : 1;
  const group = [];
  for (let i = 0; i < count; i++) group.push(pool[Math.floor(rng() * pool.length)]);
  return group;
}
