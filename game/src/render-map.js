// Branching map screen (SVG paths under DOM nodes) plus the between-fight
// panels: card reward, shop, campfire rest and mystery events.
import { NODE_ICON, NODE_LABEL, availableNodes } from './map.js';
import { RELICS } from './rewards.js';
import { cardHtml, esc } from './render.js';

const MAP_W = 860;
const MAP_H = 548;

function nodePos(node) {
  const y = MAP_H - 30 - node.floor * ((MAP_H - 66) / 9);
  return { x: 70 + node.x * (MAP_W - 140), y };
}

export function mapHtml(state) {
  const available = new Set(availableNodes(state.map, state.currentNode));
  const all = [...state.map.rows.flat(), state.map.boss];
  const paths = all.flatMap((node) => node.next.map((nextId) => {
    const a = nodePos(node);
    const b = nodePos(state.map.byId[nextId]);
    const live = state.currentNode === node.id && available.has(nextId);
    const walked = node.visited && state.map.byId[nextId].visited;
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-path ${live ? 'live' : ''} ${walked ? 'walked' : ''}"/>`;
  })).join('');
  const nodes = all.map((node) => {
    const p = nodePos(node);
    const cls = ['map-node', `node-${node.kind}`];
    if (available.has(node.id)) cls.push('available');
    if (node.visited) cls.push('visited');
    if (state.currentNode === node.id) cls.push('current');
    return `<button class="${cls.join(' ')}" style="left:${p.x}px;top:${p.y}px"
        data-action="choose-node" data-id="${node.id}" ${available.has(node.id) ? '' : 'disabled'}
        title="${NODE_LABEL[node.kind]} — floor ${node.floor + 1}">
      <span class="node-icon">${NODE_ICON[node.kind]}</span>
      <span class="node-label">${NODE_LABEL[node.kind]}</span>
    </button>`;
  }).join('');
  return `<section class="screen map-screen">
    <h2>🗺️ Choose your path up the Ember Atlas</h2>
    <p class="map-hint">Glowing nodes are reachable. The 👑 Ash Cartographer waits on floor 10.</p>
    <div class="map-board" style="width:${MAP_W}px;height:${MAP_H}px">
      <svg width="${MAP_W}" height="${MAP_H}">${paths}</svg>${nodes}
    </div>
  </section>`;
}

export function rewardHtml(state) {
  const r = state.reward;
  const relic = r.relicId ? `<div class="relic-banner">${RELICS[r.relicId].art} Relic claimed:
    <b>${esc(RELICS[r.relicId].name)}</b> — ${esc(RELICS[r.relicId].text)}</div>` : '';
  return `<section class="screen panel-screen">
    <h2>🏆 Victory! <span class="gold-gain">+${r.gold} 🪙 gold</span></h2>
    ${relic}
    <p class="tagline">Choose a card to add to your deck — or skip to keep it lean.</p>
    <div class="reward-cards">${r.cards.map((c, i) => cardHtml(c, { action: 'take-card', index: i })).join('')}</div>
    <button class="big-btn secondary" data-action="skip-reward">Skip card →</button>
  </section>`;
}

export function shopHtml(state) {
  const shop = state.shop;
  const cardSlots = shop.cards.map((slot, i) => `<div class="shop-slot">
      ${cardHtml(slot.card, {})}
      <button class="buy-btn" data-action="buy-card" data-index="${i}"
        ${slot.sold || state.gold < slot.price ? 'disabled' : ''}>
        ${slot.sold ? 'SOLD' : `Buy · 🪙 ${slot.price}`}</button>
    </div>`).join('');
  const relicSlot = shop.relic ? `<div class="shop-slot service">
      <div class="service-art">${RELICS[shop.relic.id].art}</div>
      <b>${esc(RELICS[shop.relic.id].name)}</b><p>${esc(RELICS[shop.relic.id].text)}</p>
      <button class="buy-btn" data-action="buy-relic" ${shop.relic.sold || state.gold < shop.relic.price ? 'disabled' : ''}>
        ${shop.relic.sold ? 'SOLD' : `Buy · 🪙 ${shop.relic.price}`}</button></div>` : '';
  return `<section class="screen panel-screen">
    <h2>🛒 The Ember Merchant <span class="gold-gain">🪙 ${state.gold}</span></h2>
    <div class="shop-row">${cardSlots}${relicSlot}
      <div class="shop-slot service"><div class="service-art">🍵</div><b>Ember Tea</b><p>Heal 18 HP.</p>
        <button class="buy-btn" data-action="buy-heal" ${shop.heal.sold || state.gold < shop.heal.price || state.hp >= state.maxHp ? 'disabled' : ''}>
          ${shop.heal.sold ? 'SOLD' : `Buy · 🪙 ${shop.heal.price}`}</button></div>
      <div class="shop-slot service"><div class="service-art">✂️</div><b>Page Removal</b><p>Remove a card from your deck.</p>
        <button class="buy-btn" data-action="buy-remove" ${shop.remove.sold || state.gold < shop.remove.price ? 'disabled' : ''}>
          ${shop.remove.sold ? 'SOLD' : `Buy · 🪙 ${shop.remove.price}`}</button></div>
    </div>
    <button class="big-btn" data-action="leave-panel">Leave shop →</button>
  </section>`;
}

export function restHtml(state) {
  const healAmt = Math.floor(state.maxHp * 0.3);
  return `<section class="screen panel-screen">
    <h2>🔥 Campfire</h2>
    <p class="tagline">Ash drifts like snow. Rest, or temper a card in the embers.</p>
    <div class="choice-row">
      <button class="choice-card" data-action="rest-heal" ${state.hp >= state.maxHp ? 'disabled' : ''}>
        <span class="choice-art">🛏️</span><b>Rest</b><p>Heal ${healAmt} HP (30% of max).</p></button>
      <button class="choice-card" data-action="rest-upgrade">
        <span class="choice-art">⚒️</span><b>Temper</b><p>Upgrade a card in your deck.</p></button>
    </div>
  </section>`;
}

export function eventHtml(state) {
  const ev = state.event;
  return `<section class="screen panel-screen">
    <div class="title-art">${ev.art}</div>
    <h2>${esc(ev.title)}</h2>
    <p class="tagline">${esc(ev.text)}</p>
    ${state.eventResult ? `<p class="event-result">${esc(state.eventResult)}</p>
      <button class="big-btn" data-action="leave-panel">Continue →</button>`
    : `<div class="choice-row">${ev.choices.map((ch, i) => `
      <button class="choice-card" data-action="event-choice" data-index="${i}">
        <b>${esc(ch.label)}</b><p>${esc(ch.hint)}</p></button>`).join('')}</div>`}
  </section>`;
}

export function pickCardHtml(state) {
  // Shared picker for upgrade (campfire) and removal (shop).
  const mode = state.pickMode;
  const title = mode === 'upgrade' ? '⚒️ Choose a card to upgrade' : '✂️ Choose a card to remove';
  const cards = state.deck.map((c, i) => {
    const disabled = mode === 'upgrade' && c.upgraded;
    return `<div class="${disabled ? 'pick-disabled' : ''}">${cardHtml(c, { action: 'pick-card', index: i, small: true })}</div>`;
  }).join('');
  return `<section class="screen panel-screen">
    <h2>${title}</h2>
    <div class="deck-grid">${cards}</div>
    <button class="big-btn secondary" data-action="cancel-pick">Cancel</button>
  </section>`;
}
