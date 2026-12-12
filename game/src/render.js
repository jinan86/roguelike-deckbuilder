// Shared rendering: top HUD bar, card faces, title / end screens, deck viewer.
import { cardDef } from './cards.js';
import { RELICS } from './rewards.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function statusBadges(fighter) {
  const s = fighter.status;
  const badges = [];
  if (fighter.block > 0) badges.push(`<span class="badge block">🛡 ${fighter.block}</span>`);
  if (s.poison > 0) badges.push(`<span class="badge venom">☠ Venom ${s.poison}</span>`);
  if (s.exposed > 0) badges.push(`<span class="badge exposed">🎯 Exposed ${s.exposed}</span>`);
  if (s.frail > 0) badges.push(`<span class="badge frail">🌀 Frail ${s.frail}</span>`);
  if (fighter.might > 0) badges.push(`<span class="badge might">💪 Might ${fighter.might}</span>`);
  return badges.join('');
}

export function hpBar(hp, maxHp, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${maxHp}</span></div>`;
}

export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const classes = ['card', `rarity-${def.rarity}`, `type-${def.type}`];
  if (opts.selected) classes.push('selected');
  if (opts.unplayable) classes.push('unplayable');
  if (opts.small) classes.push('small');
  const action = opts.action ? `data-action="${opts.action}" data-index="${opts.index}"` : '';
  return `<button class="${classes.join(' ')}" ${action} title="${esc(def.name)}">
    <span class="card-cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}</span>
    <span class="card-art">${def.art}</span>
    <span class="card-type">${def.type}</span>
    <span class="card-text">${esc(def.text)}</span>
  </button>`;
}

export function hudHtml(state) {
  const relics = state.relics.map((id) =>
    `<span class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${RELICS[id].art}</span>`).join('');
  const floor = state.currentNode ? state.map.byId[state.currentNode].floor + 1 : 0;
  return `<header class="hud">
    <div class="hud-title">🗺️ Ember Atlas</div>
    <div class="hud-stat">❤️ <b>${state.hp} / ${state.maxHp}</b></div>
    <div class="hud-stat">🪙 <b>${state.gold}</b> gold</div>
    <div class="hud-stat">🏔️ Floor <b>${floor} / 10</b></div>
    <button class="hud-stat deck-button" data-action="view-deck" title="View your deck">🂠 Deck <b>${state.deck.length}</b></button>
    <div class="hud-relics">${relics || '<span class="hud-dim">no relics yet</span>'}</div>
    <button class="hud-stat icon-btn" data-action="toggle-mute" title="Toggle sound">${state.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

export function titleHtml() {
  return `<section class="screen title-screen">
    <div class="title-art">🌋🗺️🔥</div>
    <h1>Ember Atlas</h1>
    <p class="tagline">The atlas is burning, page by page. Climb its ash islands,
      build a deck of sparks and venom, and face the Ash Cartographer at the top.</p>
    <div class="howto">
      <div>🗺️ <b>Pick a path</b> up the branching map — battles, elites, campfires, shops, mysteries.</div>
      <div>🂠 <b>Play cards</b> with 3 Energy each turn. Click a card, then click its target.</div>
      <div>⚔️ <b>Read intents</b> above enemies: attack, defend, venom or hex — block before big hits.</div>
      <div>🏆 <b>Grow stronger</b>: draft cards, buy relics, upgrade at campfires. Beat the boss on floor 10.</div>
    </div>
    <button class="big-btn" data-action="start-run">▶ Start Run</button>
    <p class="keys-hint">Keyboard: <b>1–9</b> select card · <b>Space / Enter</b> end turn · <b>D</b> view deck · <b>M</b> mute</p>
  </section>`;
}

export function endHtml(state, won) {
  return `<section class="screen end-screen">
    <div class="title-art">${won ? '🏆🗺️✨' : '💀🌋🕯️'}</div>
    <h1>${won ? 'The Atlas Is Yours!' : 'The Pages Claim You'}</h1>
    <p class="tagline">${won
      ? 'The Ash Cartographer crumbles into blank pages. You redraw the atlas in ember and gold.'
      : `Your run ends on floor ${(state.currentNode ? state.map.byId[state.currentNode].floor + 1 : 1)}. The ash keeps your deck… this time.`}</p>
    <div class="run-stats">
      <span>🂠 Deck size <b>${state.deck.length}</b></span>
      <span>🪙 Gold <b>${state.gold}</b></span>
      <span>✨ Relics <b>${state.relics.length}</b></span>
      <span>⚔️ Battles won <b>${state.battlesWon}</b></span>
    </div>
    <button class="big-btn" data-action="start-run">↻ New Run</button>
  </section>`;
}

export function deckViewerHtml(state) {
  const sorted = [...state.deck].sort((a, b) => cardDef(a).name.localeCompare(cardDef(b).name));
  return `<div class="overlay" data-action="close-deck">
    <div class="overlay-panel" data-action="noop">
      <h2>🂠 Your Deck (${state.deck.length} cards)</h2>
      <div class="deck-grid">${sorted.map((c) => cardHtml(c, { small: true })).join('')}</div>
      <button class="big-btn" data-action="close-deck">Close (D)</button>
    </div>
  </div>`;
}
