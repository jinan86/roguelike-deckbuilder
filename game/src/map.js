// Branching run map: FLOORS rows of nodes, edges only to the next row,
// one boss node on top. Node kinds: battle, elite, rest, shop, event, boss.

export const FLOORS = 9;
export const NODE_ICON = { battle: '⚔️', elite: '💀', rest: '🔥', shop: '🛒', event: '❓', boss: '👑' };
export const NODE_LABEL = { battle: 'Battle', elite: 'Elite', rest: 'Campfire', shop: 'Shop', event: 'Mystery', boss: 'BOSS' };

function kindFor(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === FLOORS - 1) return rng() < 0.6 ? 'rest' : 'shop'; // breather before the boss
  const roll = rng();
  if (floor >= 3 && roll < 0.14) return 'elite';
  if (roll < 0.30) return 'event';
  if (roll < 0.42) return 'shop';
  if (roll < 0.54) return 'rest';
  return 'battle';
}

export function generateMap(rng) {
  const rows = [];
  for (let floor = 0; floor < FLOORS; floor++) {
    const width = floor === 0 ? 3 : 3 + (rng() < 0.5 ? 1 : 0);
    const row = [];
    for (let col = 0; col < width; col++) {
      row.push({
        id: `f${floor}c${col}`, floor, col, width,
        x: (col + 0.5) / width + (rng() - 0.5) * 0.05,
        kind: kindFor(rng, floor),
        next: [], visited: false,
      });
    }
    rows.push(row);
  }
  // Guarantee at least one shop and one campfire in the middle stretch.
  const mid = rows.slice(2, FLOORS - 1).flat();
  if (!mid.some((n) => n.kind === 'shop')) mid[Math.floor(rng() * mid.length)].kind = 'shop';
  if (!mid.some((n) => n.kind === 'rest')) mid[Math.floor(rng() * mid.length)].kind = 'rest';

  for (let floor = 0; floor < FLOORS - 1; floor++) {
    const below = rows[floor];
    const above = rows[floor + 1];
    for (const node of below) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (rng() < 0.55 && sorted[1]) node.next.push(sorted[1].id);
    }
    // No orphan nodes above: every node needs at least one incoming edge.
    for (const target of above) {
      if (!below.some((n) => n.next.includes(target.id))) {
        const nearest = [...below].sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  const boss = { id: 'boss', floor: FLOORS, col: 0, width: 1, x: 0.5, kind: 'boss', next: [], visited: false };
  for (const node of rows[FLOORS - 1]) node.next = ['boss'];
  return { rows, boss, byId: Object.fromEntries([...rows.flat(), boss].map((n) => [n.id, n])) };
}

export function availableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const current = map.byId[currentId];
  return current ? [...current.next] : [];
}
