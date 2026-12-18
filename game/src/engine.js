// EMBERCOURT duel engine: pure state transitions, no DOM. The render layer
// reads state; the input layer calls these functions. Rules in one place:
// 3 energy a turn, draw 5, read the rival's intent, then commit.
// Suit Resonance: the 2nd+ card of a suit in one turn deals +3 (chain).
// Court Harmony: playing 3 different suits in one turn refunds 1 energy.
import { CARDS, RELICS, STARTER_DECK, cardByName } from './cards.js';
import { RIVALS } from './rivals.js';

let seed = 20261218;
export function setSeed(s) { seed = s >>> 0; }
export function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export function newRun(difficulty = 1) {
  return {
    screen: 'title', difficulty,
    hp: 72, maxHp: 72, gold: 60, score: 0,
    deck: STARTER_DECK.map((n) => ({ name: n, up: false })),
    relics: [], rivalIdx: 0, wins: 0, turnsTotal: 0,
    objectives: [
      { id: 'dmg', text: 'Deal 120 damage in one duel', goal: 120, now: 0, reward: 40, done: false },
      { id: 'suits', text: 'Play 4 different suits in one turn', goal: 4, now: 0, reward: 35, done: false },
      { id: 'fast', text: 'Win a duel in 5 turns or fewer', goal: 5, now: 0, reward: 50, done: false },
    ],
    log: [], duel: null, reward: null, lastEvent: '',
  };
}

const has = (run, name) => run.relics.some((r) => r.name === name);

export function startDuel(run) {
  const base = RIVALS[run.rivalIdx];
  const scale = [0.85, 1, 1.2][run.difficulty];
  const rival = { ...base, maxHp: Math.round(base.hp * scale), hp: Math.round(base.hp * scale),
    block: 0, str: 0, intentAt: 0, status: {} };
  const duel = {
    rival, turn: 1, energy: 3, energyNext: 0, block: has(run, 'Salt Ward') ? 8 : 0,
    hand: [], drawPile: shuffle(run.deck.map((c) => ({ ...c }))), discard: [], exhausted: [],
    status: {}, suitsThisTurn: [], chain: 0, harmonyDone: false, firstCardFree: has(run, "Duelist's Glove"),
    damageDealt: 0, cardsPlayed: 0,
  };
  if (has(run, 'Thorn Rosary')) duel.status.regen = 1;
  if (has(run, 'Void Mirror')) rival.status.curse = 2;
  run.duel = duel; run.screen = 'battle';
  log(run, `⚔️ Duel ${run.rivalIdx + 1}/9 — ${rival.name} steps onto the court.`);
  log(run, `“${rival.quote}”`);
  drawCards(run, 5 + (has(run, 'Tideglass Lens') ? 1 : 0));
  return duel;
}

export function log(run, msg) { run.log.unshift(msg); run.log = run.log.slice(0, 7); }
export function intentOf(duel) { return duel.rival.cycle[duel.rival.intentAt % duel.rival.cycle.length]; }
export function nextIntentOf(duel) { return duel.rival.cycle[(duel.rival.intentAt + 1) % duel.rival.cycle.length]; }

function drawCards(run, n) {
  const d = run.duel;
  for (let i = 0; i < n; i++) {
    if (!d.drawPile.length) { d.drawPile = shuffle(d.discard); d.discard = []; if (!d.drawPile.length) return; }
    if (d.hand.length < 8) d.hand.push(d.drawPile.pop());
  }
}

function hurtRival(run, amount, why) {
  const r = run.duel.rival;
  let dmg = amount;
  if (r.status.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(r.block, dmg); r.block -= blocked; dmg -= blocked;
  r.hp -= dmg; run.duel.damageDealt += dmg;
  const obj = run.objectives[0]; obj.now = Math.max(obj.now, run.duel.damageDealt);
  log(run, `${why} — ${dmg} damage${blocked ? ` (${blocked} blocked)` : ''}. Rival at ${Math.max(0, r.hp)} HP.`);
  return dmg;
}

function hurtPlayer(run, amount, why) {
  const d = run.duel;
  let dmg = amount;
  if (d.status.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(d.block, dmg); d.block -= blocked; dmg -= blocked;
  run.hp -= dmg;
  log(run, `${why} — you take ${dmg}${blocked ? ` (${blocked} blocked)` : ''}. You are at ${Math.max(0, run.hp)} HP.`);
  return dmg;
}

export function cardCost(run, inst) {
  const c = cardByName(inst.name);
  return run.duel && run.duel.firstCardFree ? 0 : c.cost;
}
export function canPlay(run, inst) {
  const c = cardByName(inst.name);
  return run.duel.energy >= cardCost(run, inst) && run.gold >= (c.fx.goldCost || 0);
}

export function playCard(run, handIdx) {
  const d = run.duel; const inst = d.hand[handIdx]; if (!inst || !canPlay(run, inst)) return false;
  const c = cardByName(inst.name); const fx = c.fx; const up = inst.up ? 3 : 0;
  d.energy -= cardCost(run, inst); d.firstCardFree = false;
  if (fx.goldCost) run.gold -= fx.goldCost;
  d.hand.splice(handIdx, 1);
  d.cardsPlayed++;
  // Suit Resonance chain + Court Harmony
  const sameSuit = d.suitsThisTurn.filter((s) => s === c.suit).length;
  d.suitsThisTurn.push(c.suit);
  const distinct = new Set(d.suitsThisTurn).size;
  const obj2 = run.objectives[1]; obj2.now = Math.max(obj2.now, distinct);
  let resonance = 0;
  if (sameSuit >= 1) { d.chain++; resonance = 3 + (has(run, 'Court Fan') ? 2 : 0); }
  if (distinct >= 3 && !d.harmonyDone) { d.harmonyDone = true; d.energy += 1; log(run, '🎼 Court Harmony! 3 suits in one turn: +1 Energy.'); }

  let dealt = 0;
  if (fx.d) {
    let dmg = fx.d + up + (d.status.str || 0) + resonance;
    if (fx.burnBonus && d.rival.status.burn) dmg += fx.burnBonus;
    if (fx.venomBonus) dmg += fx.venomBonus * (d.rival.status.venom || 0);
    dealt = hurtRival(run, dmg, `${c.name}${resonance ? ` (Resonance +${resonance})` : ''}`);
  } else log(run, `You play ${c.name}.`);
  if (fx.b) { d.block += fx.b + up; log(run, `🛡️ +${fx.b + up} Block (now ${d.block}).`); }
  if (fx.dr) drawCards(run, fx.dr);
  if (fx.e) d.energy += fx.e;
  if (fx.eNext) d.energyNext += fx.eNext;
  if (fx.h) { run.hp = Math.min(run.maxHp, run.hp + fx.h); log(run, `💚 Heal ${fx.h}.`); }
  if (fx.gold) { const g = Math.round(fx.gold * (has(run, 'Gilt Abacus') ? 1.25 : 1)); run.gold += g; log(run, `🪙 +${g} gold.`); }
  if (fx.tax) { const g = Math.floor(dealt / 2); run.gold += g; log(run, `🧾 Tax collected: +${g} gold.`); }
  if (fx.drain) { const h = Math.floor(dealt / 2); run.hp = Math.min(run.maxHp, run.hp + h); log(run, `🩸 Drained ${h} HP.`); }
  for (const s of ['burn', 'chill', 'venom', 'vuln', 'curse', 'stun']) {
    if (fx[s]) { d.rival.status[s] = (d.rival.status[s] || 0) + fx[s]; log(run, `${s === 'stun' ? '💫 Rival stunned!' : `Applied ${fx[s]} ${s}.`}`); }
  }
  if (fx.doubleBurn && d.rival.status.burn) { d.rival.status.burn *= 2; log(run, `🔥 Burn doubled to ${d.rival.status.burn}!`); }
  if (fx.str) d.status.str = (d.status.str || 0) + fx.str;
  if (fx.regen) d.status.regen = (d.status.regen || 0) + fx.regen;
  (fx.x ? d.exhausted : d.discard).push(inst);
  run.lastEvent = c.name;
  checkDuelEnd(run);
  return true;
}

export function endTurn(run) {
  const d = run.duel; const r = d.rival;
  // Rival status ticks first: Burn and Venom can finish the job.
  for (const s of ['burn', 'venom']) {
    if (r.status[s]) {
      const tick = r.status[s] + (s === 'burn' && has(run, 'Ember Signet') ? 1 : 0);
      hurtRival(run, tick, s === 'burn' ? '🔥 Burn ticks' : '☠️ Venom ticks');
      r.status[s]--; if (!r.status[s]) delete r.status[s];
      if (checkDuelEnd(run)) return;
    }
  }
  if (d.status.regen) { run.hp = Math.min(run.maxHp, run.hp + d.status.regen); log(run, `💚 Regen heals ${d.status.regen}.`); d.status.regen--; if (!d.status.regen) delete d.status.regen; }
  // Rival acts on its telegraphed intent.
  const intent = intentOf(d); r.intentAt++;
  if (r.status.stun) { delete r.status.stun; log(run, `💫 ${r.name} is stunned and loses its move!`); }
  else if (intent.k === 'atk' || intent.k === 'drain') {
    const softened = Math.max(0, intent.v + r.str - (r.status.chill || 0) - (r.status.curse || 0));
    hurtPlayer(run, softened, `${r.name} ${intent.k === 'drain' ? 'drains you' : 'attacks'}`);
    if (intent.k === 'drain') { r.hp = Math.min(r.maxHp, r.hp + Math.floor(softened / 2)); log(run, `🩸 ${r.name} heals ${Math.floor(softened / 2)}.`); }
  }
  else if (intent.k === 'guard') { r.block += intent.v; log(run, `🛡️ ${r.name} guards: +${intent.v} Block.`); }
  else if (intent.k === 'buff') { r.str += intent.v; log(run, `💪 ${r.name} gains ${intent.v} Strength.`); }
  else if (intent.k === 'hex') { d.status.vuln = (d.status.vuln || 0) + 1; log(run, '🎯 Hexed! You are Vulnerable (+50% damage taken).'); }
  else if (intent.k === 'charge') log(run, `⚡ ${r.name} is charging something terrible…`);
  if (r.status.chill) { r.status.chill--; if (!r.status.chill) delete r.status.chill; }
  if (d.status.vuln) { d.status.vuln--; if (!d.status.vuln) delete d.status.vuln; }
  if (r.status.vuln) { r.status.vuln--; if (!r.status.vuln) delete r.status.vuln; }
  if (checkDuelEnd(run)) return;
  // New turn.
  const keep = has(run, 'Second Shadow') && d.hand.length ? [d.hand[0]] : [];
  d.discard.push(...d.hand.slice(keep.length)); d.hand = keep;
  d.block = 0; d.turn++; run.turnsTotal++;
  d.energy = 3 + d.energyNext + (has(run, 'Lantern of Hours') && d.turn % 3 === 0 ? 1 : 0);
  d.energyNext = 0; d.suitsThisTurn = []; d.chain = 0; d.harmonyDone = false;
  drawCards(run, 5 - keep.length);
  log(run, `— Turn ${d.turn}. ${r.name} intends: ${intentText(run)} —`);
}

export function intentText(run) {
  const i = intentOf(run.duel);
  const names = { atk: `attack ${i.v + run.duel.rival.str}`, guard: `guard +${i.v}`, buff: `+${i.v} Strength`,
    hex: 'hex you', drain: `drain ${i.v}`, charge: 'CHARGE (heavy next)' };
  return names[i.k];
}

function checkDuelEnd(run) {
  const d = run.duel; if (!d) return false;
  if (d.rival.hp <= 0) {
    run.wins++; run.score += 100 + Math.max(0, 60 - d.turn * 6) + run.rivalIdx * 25;
    const goldWon = Math.round(d.rival.gold * (has(run, 'Gilt Abacus') ? 1.25 : 1));
    run.gold += goldWon;
    if (has(run, 'Iron Teapot')) run.hp = Math.min(run.maxHp, run.hp + 6);
    const fast = run.objectives[2];
    if (d.turn <= 5) fast.now = Math.max(fast.now, 1);
    for (const o of run.objectives) {
      const met = o.id === 'fast' ? o.now >= 1 : o.now >= o.goal;
      if (met && !o.done) { o.done = true; run.gold += o.reward; log(run, `🏅 Objective complete: ${o.text} (+${o.reward} gold)`); }
    }
    log(run, `🏆 ${d.rival.name} yields! +${goldWon} gold.`);
    if (run.rivalIdx >= RIVALS.length - 1) { run.screen = 'win'; run.score += run.hp * 2 + run.gold; }
    else {
      const pool = CARDS.filter((c) => !run.deck.some((x) => x.name === c.name) || c.rarity !== 'rare');
      const offers = shuffle([...pool]).slice(0, 3);
      const relicOffer = (run.wins % 3 === 0)
        ? shuffle(RELICS.filter((r) => !has(run, r.name))).slice(0, 3) : [];
      run.reward = { offers, relicOffer, goldWon, beaten: d.rival.name, turns: d.turn };
      run.screen = 'reward';
    }
    return true;
  }
  if (run.hp <= 0) { run.hp = 0; run.screen = 'loss'; log(run, '💀 The court falls silent. You have fallen.'); return true; }
  return false;
}

export function takeRewardCard(run, idx) {
  const c = run.reward.offers[idx]; if (!c) return;
  run.deck.push({ name: c.name, up: false });
  log(run, `🃏 Added ${c.name} to your deck (${run.deck.length} cards).`);
  run.reward.offers = [];
}
export function takeRelic(run, idx) {
  const r = run.reward.relicOffer[idx]; if (!r) return;
  run.relics.push(r); run.reward.relicOffer = [];
  if (r.name === 'Crown Shard') { run.maxHp += 12; run.hp += 12; }
  log(run, `✨ Relic claimed: ${r.name} — ${r.text}`);
}
export function healAtCourt(run) {
  if (run.gold < 30 || run.hp >= run.maxHp) return false;
  run.gold -= 30; run.hp = Math.min(run.maxHp, run.hp + 18);
  log(run, '🍵 Court physicians patch you up: +18 HP for 30 gold.');
  return true;
}
export function upgradeCard(run, deckIdx) {
  const inst = run.deck[deckIdx];
  if (!inst || inst.up || run.gold < 40) return false;
  run.gold -= 40; inst.up = true;
  log(run, `⬆️ ${inst.name} upgraded (+3 damage/block) for 40 gold.`);
  return true;
}
export function nextDuel(run) { run.rivalIdx++; run.reward = null; startDuel(run); }
export { pick };
