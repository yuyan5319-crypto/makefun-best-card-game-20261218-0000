// EMBERCOURT card pool: 36 hand-authored cards across 5 suits, plus 12 relics.
// fx keys: d damage, b block, dr draw, e energy, h heal, gold, and the 8 status
// effects burn / chill / venom / vuln / curse / stun (on the rival) and
// str / regen (on you). "x" marks a card that exhausts after one play.
export const SUITS = {
  ember: { name: 'Ember', glyph: '🔥', color: '#e2492f', soft: '#ffe3d6', tag: 'burns that tick every turn' },
  tide:  { name: 'Tide',  glyph: '💧', color: '#1f7fd1', soft: '#d9efff', tag: 'chill, draw and control' },
  thorn: { name: 'Thorn', glyph: '🌿', color: '#2e9e4f', soft: '#dcf5df', tag: 'venom, regen and patience' },
  gilt:  { name: 'Gilt',  glyph: '🪙', color: '#c9920a', soft: '#fff0c2', tag: 'gold is a weapon too' },
  void:  { name: 'Void',  glyph: '🌙', color: '#7a3fd1', soft: '#ecddff', tag: 'curses and stolen turns' },
};

const C = (name, suit, cost, rarity, text, fx) => ({ name, suit, cost, rarity, text, fx });

export const CARDS = [
  // Ember — direct damage and Burn
  C('Cinder Jab', 'ember', 1, 'common', 'Deal 7. Apply 2 Burn.', { d: 7, burn: 2 }),
  C('Spark Flurry', 'ember', 1, 'common', 'Deal 4 twice in spirit: 9 if the rival Burns, else 5.', { d: 5, burnBonus: 4 }),
  C('Kiln Guard', 'ember', 1, 'common', 'Gain 8 Block. Apply 1 Burn.', { b: 8, burn: 1 }),
  C('Ashen Brand', 'ember', 1, 'uncommon', 'Apply 4 Burn and 1 Vulnerable.', { burn: 4, vuln: 1 }),
  C('Furnace Heart', 'ember', 2, 'uncommon', 'Gain 1 Strength. Draw 1. Exhaust.', { str: 1, dr: 1, x: 1 }),
  C('Meteor Waltz', 'ember', 2, 'rare', 'Deal 16. Apply 3 Burn.', { d: 16, burn: 3 }),
  C('Phoenix Tithe', 'ember', 2, 'rare', 'Heal 8. Deal 10. Exhaust.', { h: 8, d: 10, x: 1 }),
  C('Wildfire Decree', 'ember', 3, 'rare', 'Deal 12. Double the rival\'s Burn.', { d: 12, doubleBurn: 1 }),
  // Tide — Chill, draw, tempo
  C('Ripple Cut', 'tide', 1, 'common', 'Deal 6. Apply 2 Chill.', { d: 6, chill: 2 }),
  C('Undertow', 'tide', 1, 'common', 'Draw 2. Gain 4 Block.', { dr: 2, b: 4 }),
  C('Mist Veil', 'tide', 1, 'common', 'Gain 9 Block.', { b: 9 }),
  C('Deep Current', 'tide', 0, 'uncommon', 'Gain 1 Energy. Draw 1. Exhaust.', { e: 1, dr: 1, x: 1 }),
  C('Frostbite Kiss', 'tide', 2, 'uncommon', 'Deal 8. Apply 4 Chill. Chilled rivals hit softer.', { d: 8, chill: 4 }),
  C('Tidal Aegis', 'tide', 2, 'rare', 'Gain 16 Block. Heal 4.', { b: 16, h: 4 }),
  C('Drowning Bell', 'tide', 3, 'rare', 'Deal 14. Apply 2 Vulnerable and 3 Chill.', { d: 14, vuln: 2, chill: 3 }),
  // Thorn — Venom and Regen
  C('Bramble Snap', 'thorn', 1, 'common', 'Deal 6. Apply 2 Venom.', { d: 6, venom: 2 }),
  C('Seedling Pact', 'thorn', 1, 'common', 'Gain 2 Regen. Gain 5 Block.', { regen: 2, b: 5 }),
  C('Briar Wall', 'thorn', 1, 'common', 'Gain 7 Block. Apply 2 Venom.', { b: 7, venom: 2 }),
  C('Venom Pollen', 'thorn', 1, 'uncommon', 'Apply 5 Venom.', { venom: 5 }),
  C('Rootbind', 'thorn', 2, 'uncommon', 'Deal 7. The rival is Stunned: it skips its move.', { d: 7, stun: 1 }),
  C('Orchard Revenge', 'thorn', 2, 'rare', 'Deal 6, plus 2 for each Venom on the rival.', { d: 6, venomBonus: 2 }),
  C('Thorn Crown', 'thorn', 2, 'rare', 'Gain 3 Regen and 1 Strength. Exhaust.', { regen: 3, str: 1, x: 1 }),
  // Gilt — gold economy
  C('Coin Toss', 'gilt', 0, 'common', 'Deal 4. Gain 6 gold.', { d: 4, gold: 6 }),
  C('Gilded Parry', 'gilt', 1, 'common', 'Gain 8 Block. Gain 4 gold.', { b: 8, gold: 4 }),
  C('Tax Collector', 'gilt', 1, 'uncommon', 'Deal 5. Gain gold equal to half the damage dealt.', { d: 5, tax: 1 }),
  C('Minted Blade', 'gilt', 1, 'uncommon', 'Deal 8. Costs 5 gold instead of nothing extra.', { d: 8, goldCost: 5 }),
  C('Bribe the Guard', 'gilt', 1, 'rare', 'Pay 15 gold: the rival is Stunned. Exhaust.', { stun: 1, goldCost: 15, x: 1 }),
  C('Golden Hour', 'gilt', 2, 'rare', 'Draw 3. Gain 12 gold.', { dr: 3, gold: 12 }),
  C('Treasury Raid', 'gilt', 3, 'rare', 'Deal 18. Gain 20 gold.', { d: 18, gold: 20 }),
  // Void — Curse and stolen tempo
  C('Hollow Stare', 'void', 1, 'common', 'Deal 5. Apply 2 Curse. Cursed rivals deal less.', { d: 5, curse: 2 }),
  C('Eclipse Step', 'void', 1, 'common', 'Gain 7 Block. Draw 1.', { b: 7, dr: 1 }),
  C('Starless Hex', 'void', 1, 'uncommon', 'Apply 3 Curse and 1 Vulnerable.', { curse: 3, vuln: 1 }),
  C('Gravity Well', 'void', 2, 'uncommon', 'Deal 11. Apply 2 Chill.', { d: 11, chill: 2 }),
  C('Umbral Feast', 'void', 2, 'rare', 'Deal 9. Heal half the damage dealt.', { d: 9, drain: 1 }),
  C('Nightmare Ledger', 'void', 2, 'rare', 'Draw 2. Apply 2 Curse. Gain 1 Energy next turn.', { dr: 2, curse: 2, eNext: 1 }),
  C('Event Horizon', 'void', 3, 'rare', 'Deal 10. Stun the rival. Exhaust.', { d: 10, stun: 1, x: 1 }),
];

export const cardByName = (name) => CARDS.find((c) => c.name === name);

// The 10-card starting deck: a little of every court.
export const STARTER_DECK = [
  'Cinder Jab', 'Cinder Jab', 'Ripple Cut', 'Bramble Snap', 'Coin Toss',
  'Mist Veil', 'Kiln Guard', 'Undertow', 'Hollow Stare', 'Seedling Pact',
];

// 12 relics, one offered after every third rival falls.
export const RELICS = [
  { name: 'Ember Signet', glyph: '💍', text: 'Your Burn ticks for +1.' },
  { name: 'Tideglass Lens', glyph: '🔎', text: 'Draw 1 extra card on turn 1.' },
  { name: 'Thorn Rosary', glyph: '📿', text: 'Start each duel with 1 Regen.' },
  { name: 'Gilt Abacus', glyph: '🧮', text: 'Earn 25% more gold.' },
  { name: 'Void Mirror', glyph: '🪞', text: 'Start each duel: rival gains 2 Curse.' },
  { name: 'Court Fan', glyph: '🪭', text: 'Suit Resonance deals +2 more.' },
  { name: 'Iron Teapot', glyph: '🫖', text: 'Heal 6 after every duel.' },
  { name: 'Duelist\'s Glove', glyph: '🧤', text: 'Your first card each duel costs 0.' },
  { name: 'Lantern of Hours', glyph: '🏮', text: 'Every 3rd turn, gain 1 Energy.' },
  { name: 'Salt Ward', glyph: '🧂', text: 'Start each duel with 8 Block.' },
  { name: 'Crown Shard', glyph: '👑', text: '+12 max HP, healed now.' },
  { name: 'Second Shadow', glyph: '👥', text: 'Keep 1 card between turns instead of discarding all.' },
];

export const STATUS_INFO = {
  burn:   { glyph: '🔥', label: 'Burn',       text: 'takes this much damage each turn, then -1' },
  chill:  { glyph: '❄️', label: 'Chill',      text: 'attacks deal 1 less per stack, then -1' },
  venom:  { glyph: '☠️', label: 'Venom',      text: 'takes this much damage each turn, then -1' },
  vuln:   { glyph: '🎯', label: 'Vulnerable', text: 'takes 50% more damage' },
  curse:  { glyph: '🌑', label: 'Curse',      text: 'deals 1 less damage per stack' },
  stun:   { glyph: '💫', label: 'Stunned',    text: 'skips its next move' },
  str:    { glyph: '💪', label: 'Strength',   text: 'your attacks deal +1 per stack' },
  regen:  { glyph: '💚', label: 'Regen',      text: 'heal this much each turn, then -1' },
};
