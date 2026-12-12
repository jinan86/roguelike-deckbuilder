// Combat screen: hero on the left, enemies with readable intents on the
// right, energy orb + hand of cards along the bottom, combat log on the side.
import { cardDef } from './cards.js';
import { intentLabel } from './enemies.js';
import { cardHtml, hpBar, statusBadges, esc } from './render.js';

function enemyHtml(enemy, index, targeting) {
  const dead = enemy.hp <= 0;
  const intent = dead ? '' : `<div class="intent intent-${enemy.intent.kind}">${intentLabel(enemy.intent, enemy.might)}</div>`;
  const label = enemy.boss ? '👑 BOSS' : enemy.elite ? '💀 ELITE' : '';
  return `<div class="enemy ${dead ? 'dead' : ''} ${enemy.flash ? 'flash' : ''} ${targeting && !dead ? 'targetable' : ''}"
      data-action="target-enemy" data-index="${index}">
    ${intent}
    <div class="enemy-art">${enemy.art}</div>
    <div class="enemy-name">${label ? `<span class="enemy-tag">${label}</span> ` : ''}${esc(enemy.name)}</div>
    ${hpBar(enemy.hp, enemy.maxHp, 'enemy-hp')}
    <div class="badges">${statusBadges(enemy)}</div>
    <div class="floaters">${(enemy.floaters || []).map((f) => `<span class="floater ${f.cls}">${f.text}</span>`).join('')}</div>
  </div>`;
}

export function combatHtml(state) {
  const c = state.combat;
  const hero = c.hero;
  const targeting = state.selectedCard !== null &&
    cardDef(c.hand[state.selectedCard]).target === 'enemy';
  const hand = c.hand.map((card, i) => cardHtml(card, {
    action: 'play-card', index: i,
    selected: state.selectedCard === i,
    unplayable: cardDef(card).cost > c.energy || c.busy,
  })).join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : 'spent'}"></span>`).join('');
  const log = c.log.slice(-6).map((line) => `<div>${esc(line)}</div>`).join('');

  return `<section class="combat floor-${state.floorBand}">
    <div class="battlefield">
      <div class="hero ${hero.flash ? 'flash' : ''}">
        <div class="hero-art">🧙</div>
        <div class="enemy-name">You, the Cartographer</div>
        ${hpBar(hero.hp, hero.maxHp, 'hero-hp')}
        <div class="badges">${statusBadges(hero)}</div>
        <div class="floaters">${(hero.floaters || []).map((f) => `<span class="floater ${f.cls}">${f.text}</span>`).join('')}</div>
      </div>
      <div class="enemies">${c.enemies.map((e, i) => enemyHtml(e, i, targeting)).join('')}</div>
      <aside class="combat-log"><h3>📜 Combat Log</h3>${log}</aside>
    </div>
    ${targeting ? '<div class="target-hint">🎯 Click an enemy to strike — or click the card again to cancel</div>' : ''}
    <div class="hand-row">
      <button class="pile" data-action="view-deck" title="Draw pile — click to view deck">
        <span class="pile-art">🂠</span><span>Deck</span><b>${c.drawPile.length}</b>
      </button>
      <div class="energy-box">
        <div class="energy-orbs">${orbs}</div>
        <div class="energy-num">${c.energy}<span>/${c.maxEnergy}</span></div>
        <div class="energy-label">ENERGY</div>
      </div>
      <div class="hand">${hand || '<div class="empty-hand">No cards in hand</div>'}</div>
      <div class="turn-box">
        <button class="end-turn" data-action="end-turn" ${c.busy ? 'disabled' : ''}>End Turn ⏭</button>
        <div class="turn-num">Turn ${c.turn}</div>
      </div>
      <div class="pile discard" title="Discard pile">
        <span class="pile-art">🗑️</span><span>Discard</span><b>${c.discardPile.length}</b>
        <span class="exhaust-note">🔥 Exhaust ${c.exhaustPile.length}</span>
      </div>
    </div>
  </section>`;
}
