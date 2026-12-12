// Ember Atlas — game state, screen flow and input.
// Screens: title → map → (combat → reward | shop | rest | event) → map … → win/lose.
import { CARDS, cardDef, starterDeck, rollRewardCards } from './cards.js';
import { spawnEnemy, pickEncounter } from './enemies.js';
import { generateMap } from './map.js';
import { shuffle, drawCards, discardHand } from './deck.js';
import { outgoingDamage, applyDamage, tickVenom, decayStatuses, nextIntent, executeIntent } from './combat.js';
import { RELICS, rollRelic, goldReward, makeShopStock, EVENTS } from './rewards.js';
import { sfx, setMuted } from './audio.js';
import { hudHtml, titleHtml, endHtml, deckViewerHtml } from './render.js';
import { combatHtml } from './render-combat.js';
import { mapHtml, rewardHtml, shopHtml, restHtml, eventHtml, pickCardHtml } from './render-map.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);

// Deterministic RNG so ?seed= runs (and demo scenes) are reproducible.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rng = mulberry32(Number(params.get('seed')) || (Date.now() % 1000000000));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const state = {
  screen: 'title', hp: 72, maxHp: 72, gold: 99, deck: starterDeck(), relics: [],
  map: null, currentNode: null, combat: null, reward: null, shop: null,
  event: null, eventResult: '', pickMode: null, selectedCard: null,
  showDeck: false, muted: false, battlesWon: 0, floorBand: 0,
};

function render() {
  if (state.combat) state.hp = state.combat.hero.hp;
  let body = '';
  if (state.screen === 'title') body = titleHtml();
  else if (state.screen === 'map') body = mapHtml(state);
  else if (state.screen === 'combat') body = combatHtml(state);
  else if (state.screen === 'reward') body = rewardHtml(state);
  else if (state.screen === 'shop') body = shopHtml(state);
  else if (state.screen === 'rest') body = restHtml(state);
  else if (state.screen === 'event') body = eventHtml(state);
  else if (state.screen === 'pick') body = pickCardHtml(state);
  else if (state.screen === 'win') body = endHtml(state, true);
  else if (state.screen === 'lose') body = endHtml(state, false);
  app.innerHTML = (state.screen === 'title' ? '' : hudHtml(state)) + body +
    (state.showDeck ? deckViewerHtml(state) : '');
}

function newRun() {
  state.hp = 72; state.maxHp = 72; state.gold = 99;
  state.deck = starterDeck(); state.relics = [];
  state.map = generateMap(rng); state.currentNode = null;
  state.combat = null; state.battlesWon = 0; state.selectedCard = null;
  state.screen = 'map';
  render();
}

function gainRelic(id) {
  if (!id || state.relics.includes(id)) return;
  state.relics.push(id);
  if (id === 'ember_heart') { state.maxHp += 12; state.hp = Math.min(state.maxHp, state.hp + 12); }
}

// ---------- combat ----------
function startCombat(kind, floor) {
  const ids = pickEncounter(rng, floor, kind);
  const enemies = ids.map((id) => spawnEnemy(id, rng, kind === 'battle' ? floor * 2 : 0));
  enemies.forEach((e) => nextIntent(e));
  const hero = {
    hp: state.hp, maxHp: state.maxHp, block: state.relics.includes('stone_petal') ? 9 : 0,
    might: 0, status: { poison: 0, exposed: 0, frail: 0 }, floaters: [], flash: 0,
  };
  state.combat = {
    kind, hero, enemies, turn: 1, busy: false,
    maxEnergy: 3, energy: 3 + (state.relics.includes('tide_charm') ? 1 : 0),
    drawPile: shuffle(state.deck.map((c) => ({ ...c })), rng),
    hand: [], discardPile: [], exhaustPile: [],
    log: [`⚔️ ${enemies.map((e) => e.name).join(' + ')} ${enemies.length > 1 ? 'block' : 'blocks'} the path!`],
  };
  state.floorBand = Math.min(2, Math.floor(floor / 3));
  drawCards(state.combat, 5, rng);
  state.selectedCard = null;
  state.screen = 'combat';
  render();
}

function float(fighter, text, cls) {
  fighter.floaters = fighter.floaters || [];
  fighter.floaters.push({ text, cls });
  fighter.flash = 1;
  setTimeout(() => { fighter.floaters = []; fighter.flash = 0; if (state.screen === 'combat') render(); }, 900);
}

function damageEnemy(enemy, base, hero) {
  const dmg = outgoingDamage(base, hero, enemy);
  const lost = applyDamage(enemy, dmg);
  float(enemy, lost > 0 ? `-${lost}` : '🛡', 'hit');
  state.combat.log.push(`🔥 You deal ${dmg} to ${enemy.name}${lost < dmg ? ` (${dmg - lost} blocked)` : ''}.`);
  sfx.hit();
  return lost;
}

function livingEnemies() { return state.combat.enemies.filter((e) => e.hp > 0); }

function playCard(index, targetIndex = null) {
  const c = state.combat;
  if (!c || c.busy) return;
  const instance = c.hand[index];
  if (!instance) return;
  const def = cardDef(instance);
  if (def.cost > c.energy) { c.log.push('⚡ Not enough Energy!'); render(); return; }
  if (def.target === 'enemy' && targetIndex === null) {
    const living = livingEnemies();
    if (living.length === 1) targetIndex = c.enemies.indexOf(living[0]);
    else { state.selectedCard = state.selectedCard === index ? null : index; sfx.click(); render(); return; }
  }
  const target = targetIndex !== null ? c.enemies[targetIndex] : null;
  if (def.target === 'enemy' && (!target || target.hp <= 0)) return;

  c.energy -= def.cost;
  c.hand.splice(index, 1);
  state.selectedCard = null;
  const fx = def.fx;
  const hero = c.hero;
  c.log.push(`🂠 You play ${def.name}.`);
  sfx.card();

  const targets = def.target === 'all' ? livingEnemies() : target ? [target] : [];
  if (fx.blockDmg) targets.forEach((e) => damageEnemy(e, hero.block, { ...hero, might: 0 }));
  if (fx.dmg) for (let h = 0; h < (fx.hits || 1); h++) targets.forEach((e) => { if (e.hp > 0) damageEnemy(e, fx.dmg, hero); });
  if (fx.poison) targets.forEach((e) => {
    const amt = fx.poison + (state.relics.includes('scorpion_lens') ? 2 : 0);
    e.status.poison += amt; float(e, `☠ +${amt}`, 'venom');
    c.log.push(`☠ ${e.name} gains ${amt} Venom.`);
  });
  if (fx.exposed) targets.forEach((e) => { e.status.exposed += fx.exposed; float(e, '🎯 Exposed', 'venom'); });
  if (fx.frailAll) livingEnemies().forEach((e) => { e.status.frail += fx.frailAll; });
  if (fx.block) { hero.block += fx.block; float(hero, `🛡 +${fx.block}`, 'block'); sfx.block(); }
  if (fx.might) { hero.might += fx.might; float(hero, `💪 +${fx.might}`, 'block'); }
  if (fx.energy) { c.energy += fx.energy; float(hero, `⚡ +${fx.energy}`, 'block'); }
  if (fx.heal) { hero.hp = Math.min(hero.maxHp, hero.hp + fx.heal); float(hero, `💚 +${fx.heal}`, 'heal'); sfx.heal(); }
  if (fx.draw) drawCards(c, fx.draw, rng);

  if (def.type === 'power' || fx.exhaustSelf) c.exhaustPile.push(instance);
  else c.discardPile.push(instance);
  render();
  checkCombatEnd();
}

function checkCombatEnd() {
  const c = state.combat;
  if (!c) return false;
  if (c.hero.hp <= 0) {
    state.hp = 0; state.screen = 'lose'; state.combat = null; sfx.lose(); render();
    return true;
  }
  if (livingEnemies().length === 0) {
    const kind = c.kind;
    state.hp = c.hero.hp;
    state.combat = null;
    state.battlesWon += 1;
    if (state.relics.includes('ash_vial')) state.hp = Math.min(state.maxHp, state.hp + 5);
    if (kind === 'boss') { state.screen = 'win'; sfx.win(); render(); return true; }
    const gold = goldReward(rng, kind, state.relics);
    state.gold += gold;
    const relicId = kind === 'elite' ? rollRelic(rng, state.relics) : null;
    gainRelic(relicId);
    state.reward = { gold, relicId, cards: rollRewardCards(rng, 3) };
    state.screen = 'reward';
    sfx.gold();
    render();
    return true;
  }
  return false;
}

async function endTurn() {
  const c = state.combat;
  if (!c || c.busy) return;
  c.busy = true;
  state.selectedCard = null;
  discardHand(c);
  render();
  await wait(350);

  const thorns = state.relics.includes('thorn_sigil') ? 3 : 0;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    const events = [];
    tickVenom(enemy, enemy.name, events);
    events.forEach((ev) => { float(ev.who, ev.text, ev.cls); c.log.push(ev.log); });
    if (events.length) { render(); await wait(450); }
    if (enemy.hp <= 0) { c.log.push(`💀 ${enemy.name} dissolves into ash.`); render(); continue; }
    enemy.block = 0; // enemy Block expires as its turn begins
    const intentEvents = executeIntent(enemy, c.hero, thorns);
    intentEvents.forEach((ev) => { float(ev.who, ev.text, ev.cls); c.log.push(ev.log); });
    if (intentEvents.some((ev) => ev.cls === 'hurt')) sfx.hurt();
    render();
    await wait(620);
    decayStatuses(enemy);
    nextIntent(enemy);
    if (checkCombatEnd()) return;
  }
  if (checkCombatEnd()) return;

  // Hero turn begins: Block expires, venom ticks, energy refills, draw 5.
  c.turn += 1;
  c.hero.block = 0;
  const heroEvents = [];
  tickVenom(c.hero, 'You', heroEvents);
  heroEvents.forEach((ev) => { float(ev.who, ev.text, ev.cls); c.log.push(ev.log); });
  decayStatuses(c.hero);
  c.energy = c.maxEnergy;
  drawCards(c, 5, rng);
  c.busy = false;
  render();
  checkCombatEnd();
}

// ---------- map / panels ----------
function chooseNode(id) {
  const node = state.map.byId[id];
  if (!node) return;
  node.visited = true;
  state.currentNode = id;
  sfx.click();
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(node.kind, node.floor);
  } else if (node.kind === 'shop') {
    state.shop = makeShopStock(rng, state.relics);
    state.screen = 'shop'; render();
  } else if (node.kind === 'rest') {
    state.screen = 'rest'; render();
  } else if (node.kind === 'event') {
    state.event = EVENTS[Math.floor(rng() * EVENTS.length)];
    state.eventResult = '';
    state.screen = 'event'; render();
  }
}

function applyEventChoice(index) {
  const choice = state.event.choices[index];
  let result = 'Nothing happens. The ash drifts on.';
  if (choice.effect === 'rare_card') {
    const rares = Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare');
    const id = rares[Math.floor(rng() * rares.length)];
    state.deck.push({ id, upgraded: false });
    result = `📕 ${CARDS[id].name} joins your deck!`;
  } else if (choice.effect === 'heal14') { state.hp = Math.min(state.maxHp, state.hp + 14); result = '💚 You heal 14 HP.'; sfx.heal(); }
  else if (choice.effect === 'heal10') { state.hp = Math.min(state.maxHp, state.hp + 10); result = '💚 You heal 10 HP.'; sfx.heal(); }
  else if (choice.effect === 'heal8') { state.hp = Math.min(state.maxHp, state.hp + 8); result = '💚 You heal 8 HP.'; sfx.heal(); }
  else if (choice.effect === 'gamble') {
    if (state.gold < 40) result = '🪙 You cannot cover the bet. The gambler shrugs.';
    else if (rng() < 0.5) { state.gold += 50; result = '🎲 Ember sixes! You win 90 gold (net +50).'; sfx.gold(); }
    else { state.gold -= 40; result = '🎲 Ash. You lose 40 gold.'; }
  } else if (choice.effect === 'blood_relic') {
    state.hp = Math.max(1, state.hp - 6);
    const relicId = rollRelic(rng, state.relics);
    gainRelic(relicId);
    result = relicId ? `✨ You gain ${RELICS[relicId].art} ${RELICS[relicId].name} (−6 HP).` : 'You already carry every relic.';
  } else if (choice.effect === 'upgrade_random') {
    const plain = state.deck.filter((c) => !c.upgraded);
    if (plain.length) {
      const card = plain[Math.floor(rng() * plain.length)];
      card.upgraded = true;
      result = `⚒️ ${CARDS[card.id].name} is tempered into ${CARDS[card.id].name}+!`;
    }
  } else if (choice.effect === 'melt') {
    if (state.deck.length > 5) {
      const [gone] = state.deck.splice(Math.floor(rng() * state.deck.length), 1);
      state.gold += 60;
      result = `🔥 ${CARDS[gone.id].name} melts down for 60 gold.`;
      sfx.gold();
    }
  } else if (choice.effect === 'maxhp6') { state.maxHp += 6; state.hp += 6; result = '❤️ +6 Max HP.'; }
  else if (choice.effect === 'gold50') { state.gold += 50; result = '🪙 +50 gold.'; sfx.gold(); }
  state.eventResult = result;
  render();
}

// ---------- input ----------
const actions = {
  'start-run': () => { sfx.click(); newRun(); },
  'choose-node': (el) => chooseNode(el.dataset.id),
  'play-card': (el) => playCard(Number(el.dataset.index)),
  'target-enemy': (el) => {
    if (state.selectedCard !== null) playCard(state.selectedCard, Number(el.dataset.index));
  },
  'end-turn': () => endTurn(),
  'take-card': (el) => {
    state.deck.push(state.reward.cards[Number(el.dataset.index)]);
    sfx.card(); state.screen = 'map'; render();
  },
  'skip-reward': () => { state.screen = 'map'; render(); },
  'leave-panel': () => { state.screen = 'map'; render(); },
  'buy-card': (el) => {
    const slot = state.shop.cards[Number(el.dataset.index)];
    if (slot.sold || state.gold < slot.price) return;
    state.gold -= slot.price; slot.sold = true; state.deck.push(slot.card); sfx.gold(); render();
  },
  'buy-relic': () => {
    const slot = state.shop.relic;
    if (!slot || slot.sold || state.gold < slot.price) return;
    state.gold -= slot.price; slot.sold = true; gainRelic(slot.id); sfx.gold(); render();
  },
  'buy-heal': () => {
    const slot = state.shop.heal;
    if (slot.sold || state.gold < slot.price) return;
    state.gold -= slot.price; slot.sold = true;
    state.hp = Math.min(state.maxHp, state.hp + 18); sfx.heal(); render();
  },
  'buy-remove': () => {
    const slot = state.shop.remove;
    if (slot.sold || state.gold < slot.price) return;
    state.gold -= slot.price; slot.sold = true;
    state.pickMode = 'remove'; state.screen = 'pick'; render();
  },
  'rest-heal': () => {
    state.hp = Math.min(state.maxHp, state.hp + Math.floor(state.maxHp * 0.3));
    sfx.heal(); state.screen = 'map'; render();
  },
  'rest-upgrade': () => { state.pickMode = 'upgrade'; state.screen = 'pick'; render(); },
  'pick-card': (el) => {
    const index = Number(el.dataset.index);
    if (state.pickMode === 'upgrade') {
      if (state.deck[index].upgraded) return;
      state.deck[index].upgraded = true;
      state.screen = 'map';
    } else {
      state.deck.splice(index, 1);
      state.screen = 'shop';
    }
    sfx.card(); render();
  },
  'cancel-pick': () => { state.screen = state.pickMode === 'upgrade' ? 'rest' : 'shop'; render(); },
  'event-choice': (el) => applyEventChoice(Number(el.dataset.index)),
  'view-deck': () => { state.showDeck = true; sfx.click(); render(); },
  'close-deck': () => { state.showDeck = false; render(); },
  'toggle-mute': () => { state.muted = !state.muted; setMuted(state.muted); render(); },
  'noop': () => {},
};

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { actions['toggle-mute'](); return; }
  if (key === 'd') { state.showDeck = !state.showDeck; render(); return; }
  if (key === 'escape') { state.showDeck = false; state.selectedCard = null; render(); return; }
  if (state.screen === 'combat' && state.combat && !state.combat.busy) {
    if (key === ' ' || key === 'enter') { event.preventDefault(); endTurn(); }
    const num = Number(key);
    if (num >= 1 && num <= 9) playCard(num - 1);
  }
});

// ---------- demo scenes (rich mid-run poses for screenshots / showcasing) ----------
function demoSetup() {
  rng = mulberry32(20261212);
  newRun();
  state.gold = 187;
  state.hp = 58;
  state.relics = ['thorn_sigil', 'stone_petal', 'gold_compass'];
  state.deck.push(
    { id: 'twin_flares', upgraded: true }, { id: 'venom_quill', upgraded: false },
    { id: 'kiln_wall', upgraded: false }, { id: 'stoke', upgraded: false },
    { id: 'pyroclast', upgraded: false }, { id: 'survey', upgraded: false },
  );
  // Walk a plausible path so the map shows progress.
  let node = state.map.rows[0][1];
  for (let floor = 0; floor < 3; floor++) {
    node.visited = true;
    state.currentNode = node.id;
    node = state.map.byId[node.next[0]];
  }
  return node;
}

function demoCombat(boss) {
  const node = demoSetup();
  node.visited = true;
  state.currentNode = boss ? 'boss' : node.id;
  if (boss) state.map.boss.visited = true;
  startCombat(boss ? 'boss' : 'battle', boss ? 9 : 3);
  const c = state.combat;
  if (!boss) {
    c.enemies = [spawnEnemy('scorpion_scribe', rng), spawnEnemy('kiln_golem', rng)];
    c.enemies[0].intent = { kind: 'venom', amt: 4 };
    c.enemies[0].status.poison = 5;
    c.enemies[1].intent = { kind: 'attack', amt: 13 };
    c.enemies[1].block = 12;
    c.enemies[1].status.exposed = 2;
    c.enemies[0].hp -= 9; c.enemies[1].hp -= 17;
  } else {
    c.enemies[0].intent = { kind: 'multi', amt: 6, hits: 3 };
    c.enemies[0].hp -= 41;
    c.enemies[0].status.poison = 7;
    c.enemies[0].might = 2;
  }
  c.hero.hp = boss ? 47 : 58;
  c.hero.block = 9;
  c.hero.might = 2;
  c.turn = boss ? 6 : 3;
  c.energy = 3;
  c.hand = [
    { id: 'pyroclast', upgraded: false }, { id: 'twin_flares', upgraded: true },
    { id: 'venom_quill', upgraded: false }, { id: 'kiln_wall', upgraded: false },
    { id: 'cinder_step', upgraded: false },
  ];
  c.discardPile = [{ id: 'spark_strike', upgraded: false }, { id: 'canvas_guard', upgraded: false },
    { id: 'ink_dart', upgraded: false }, { id: 'survey', upgraded: false }];
  c.exhaustPile = [{ id: 'glass_dagger', upgraded: false }];
  c.log = [
    '🂠 You play Stoke the Forge. 💪 +2 Might.',
    '☠ Scorpion Scribe gains 5 Venom.',
    '🔥 You deal 17 to Kiln Golem (12 blocked next).',
    boss ? '👑 The Ash Cartographer empowers itself.' : '🛡 Kiln Golem gains 12 Block.',
  ];
  if (boss) { c.log[1] = '☠ The Ash Cartographer gains 7 Venom.'; c.log[2] = '🔥 You deal 17 to The Ash Cartographer.'; }
  render();
}

const scene = params.get('scene');
if (scene === 'combat') demoCombat(false);
else if (scene === 'boss') demoCombat(true);
else if (scene === 'map') { demoSetup(); state.screen = 'map'; render(); }
else if (scene === 'reward') {
  demoSetup();
  gainRelic('scorpion_lens');
  state.reward = {
    gold: 74, relicId: 'scorpion_lens',
    cards: [{ id: 'final_chapter', upgraded: false }, { id: 'venom_rain', upgraded: false }, { id: 'aegis_of_pages', upgraded: false }],
  };
  state.screen = 'reward';
  render();
} else {
  render();
}
