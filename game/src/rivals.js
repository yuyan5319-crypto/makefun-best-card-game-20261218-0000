// The court ladder: 9 rivals, each with a readable intent cycle you can plan
// around. Intent kinds: atk (damage), guard (block), buff (+strength),
// hex (you gain Vulnerable), drain (damage + rival heals), charge (telegraphs
// next turn's heavy hit). The intent is always shown before you commit.
export const RIVALS = [
  { name: 'Pippa the Page', court: 'Ember', face: '🧒', hp: 42, gold: 30,
    quote: 'I polished the crown myself. Twice!',
    cycle: [{ k: 'atk', v: 6 }, { k: 'atk', v: 7 }, { k: 'guard', v: 8 }] },
  { name: 'Ser Bramble', court: 'Thorn', face: '🌿', hp: 60, gold: 38,
    quote: 'Mind the hedges, challenger.',
    cycle: [{ k: 'atk', v: 7 }, { k: 'guard', v: 10 }, { k: 'atk', v: 9 }, { k: 'buff', v: 1 }] },
  { name: 'Madame Undertow', court: 'Tide', face: '🐙', hp: 70, gold: 46,
    quote: 'The tide always collects its debts.',
    cycle: [{ k: 'hex', v: 1 }, { k: 'atk', v: 9 }, { k: 'drain', v: 7 }, { k: 'atk', v: 11 }] },
  { name: 'The Gilt Auditor', court: 'Gilt', face: '🧐', hp: 80, gold: 70,
    quote: 'Your deck is over budget. I checked.',
    cycle: [{ k: 'atk', v: 8 }, { k: 'guard', v: 12 }, { k: 'atk', v: 12 }, { k: 'buff', v: 1 }] },
  { name: 'Nocturne, Void Herald', court: 'Void', face: '🦉', hp: 92, gold: 62,
    quote: 'The stars have already voted against you.',
    cycle: [{ k: 'hex', v: 1 }, { k: 'atk', v: 12 }, { k: 'charge', v: 0 }, { k: 'atk', v: 18 }] },
  { name: 'Captain Furnace', court: 'Ember', face: '⚓', hp: 108, gold: 74,
    quote: 'Full steam. No brakes on this ship.',
    cycle: [{ k: 'atk', v: 11 }, { k: 'atk', v: 13 }, { k: 'guard', v: 10 }, { k: 'buff', v: 2 }] },
  { name: 'The Drowning Choir', court: 'Tide', face: '🎶', hp: 122, gold: 86,
    quote: 'We sing in four-part harmony. You drown in one.',
    cycle: [{ k: 'drain', v: 10 }, { k: 'hex', v: 1 }, { k: 'atk', v: 14 }, { k: 'guard', v: 14 }] },
  { name: 'Queen of Thorns', court: 'Thorn', face: '👸', hp: 140, gold: 100,
    quote: 'Every rose here has your name on it.',
    cycle: [{ k: 'atk', v: 13 }, { k: 'buff', v: 2 }, { k: 'atk', v: 16 }, { k: 'drain', v: 11 }] },
  { name: 'THE EMBER SOVEREIGN', court: 'Ember', face: '👑', hp: 170, gold: 200,
    quote: 'Nine courts. One crown. Come and take it.',
    cycle: [{ k: 'atk', v: 14 }, { k: 'charge', v: 0 }, { k: 'atk', v: 22 }, { k: 'hex', v: 1 }, { k: 'guard', v: 16 }, { k: 'buff', v: 2 }] },
];

export const INTENT_LABEL = {
  atk:    (v) => `⚔️ Attacks for ${v}`,
  guard:  (v) => `🛡️ Guards +${v} Block`,
  buff:   (v) => `💪 Gains ${v} Strength`,
  hex:    () => '🎯 Hexes you: +1 Vulnerable',
  drain:  (v) => `🩸 Drains ${v} and heals`,
  charge: () => '⚡ Charging a heavy blow…',
};
