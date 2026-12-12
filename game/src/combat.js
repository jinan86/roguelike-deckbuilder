// Turn engine helpers: damage math, status ticks, intent execution.
// State lives in main.js; these functions mutate the combat object they get
// and return event strings for the combat log / floating numbers.

export function outgoingDamage(base, attacker, defender) {
  let dmg = base + (attacker.might || 0);
  if (attacker.status && attacker.status.frail > 0) dmg = Math.floor(dmg * 0.75);
  if (defender.status && defender.status.exposed > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

// Applies damage through Block. Returns the HP actually lost.
export function applyDamage(target, amount) {
  const blocked = Math.min(target.block, amount);
  target.block -= blocked;
  const lost = amount - blocked;
  target.hp = Math.max(0, target.hp - lost);
  return lost;
}

// Venom ticks at the start of the victim's turn, ignoring Block, then fades by 1.
export function tickVenom(victim, label, events) {
  if (victim.status.poison > 0 && victim.hp > 0) {
    const amt = victim.status.poison;
    victim.hp = Math.max(0, victim.hp - amt);
    victim.status.poison -= 1;
    events.push({ who: victim, text: `☠ ${amt}`, cls: 'venom', log: `☠ ${label} takes ${amt} venom damage.` });
  }
}

export function decayStatuses(fighter) {
  if (fighter.status.exposed > 0) fighter.status.exposed -= 1;
  if (fighter.status.frail > 0) fighter.status.frail -= 1;
}

export function nextIntent(enemy) {
  enemy.intent = enemy.pattern[enemy.step % enemy.pattern.length];
  enemy.step += 1;
  return enemy.intent;
}

// Executes one enemy intent against the hero. `hero` needs hp/block/status.
// Returns floating-number events; thorns damage is dealt back to the enemy.
export function executeIntent(enemy, hero, thorns) {
  const events = [];
  const intent = enemy.intent;
  if (!intent || enemy.hp <= 0) return events;
  if (intent.kind === 'attack' || intent.kind === 'multi') {
    const hits = intent.kind === 'multi' ? intent.hits : 1;
    for (let i = 0; i < hits && hero.hp > 0; i++) {
      const dmg = outgoingDamage(intent.amt, enemy, hero);
      const lost = applyDamage(hero, dmg);
      events.push({ who: hero, text: lost > 0 ? `-${lost}` : '🛡', cls: 'hurt',
        log: `${enemy.art} ${enemy.name} hits you for ${dmg}${lost < dmg ? ` (${dmg - lost} blocked)` : ''}.` });
      if (thorns > 0 && enemy.hp > 0) {
        const back = applyDamage(enemy, thorns);
        events.push({ who: enemy, text: `🌵 ${back}`, cls: 'hit', log: `🌵 Thorns sting ${enemy.name} for ${back}.` });
      }
    }
  } else if (intent.kind === 'defend') {
    enemy.block += intent.amt;
    events.push({ who: enemy, text: `🛡 +${intent.amt}`, cls: 'block', log: `${enemy.art} ${enemy.name} gains ${intent.amt} Block.` });
  } else if (intent.kind === 'venom') {
    hero.status.poison += intent.amt;
    events.push({ who: hero, text: `☠ +${intent.amt}`, cls: 'venom', log: `${enemy.art} ${enemy.name} applies ${intent.amt} Venom to you.` });
  } else if (intent.kind === 'hex') {
    hero.status.frail += intent.amt;
    hero.status.exposed += intent.amt;
    events.push({ who: hero, text: '🌀 Hexed!', cls: 'venom', log: `${enemy.art} ${enemy.name} hexes you: Frail + Exposed ${intent.amt}.` });
  } else if (intent.kind === 'buff') {
    enemy.might += intent.amt;
    events.push({ who: enemy, text: `⬆ +${intent.amt}`, cls: 'block', log: `${enemy.art} ${enemy.name} empowers itself (+${intent.amt} Might).` });
  }
  return events;
}
