// EMBERCOURT boot + input: mouse clicks and keyboard, screen routing, and
// seeded demo states (#demo=battle|title|reward|win|loss) the maker uses to
// take real screenshots of each screen from the game's own code.
import { newRun, startDuel, playCard, endTurn, takeRewardCard, takeRelic,
  healAtCourt, upgradeCard, nextDuel, setSeed, log } from './engine.js';
import { titleScreen, battleScreen, rewardScreen, endScreen, helpOverlay } from './render.js';
import { sfx, setSound } from './audio.js';
import { cardByName } from './cards.js';

const app = document.getElementById('app');
const ui = { sound: true, anim: true, help: false };
let run = newRun(1);

function render() {
  const screens = {
    title: () => titleScreen(run, ui),
    battle: () => battleScreen(run, ui),
    reward: () => rewardScreen(run, ui),
    win: () => endScreen(run, ui, true),
    loss: () => endScreen(run, ui, false),
  };
  app.innerHTML = screens[run.screen]() + (ui.help ? helpOverlay() : '');
}

function act(action, i) {
  if (action === 'start') {
    const sel = document.getElementById('difficulty');
    const anim = document.getElementById('anim');
    run = newRun(sel ? Number(sel.value) : 1);
    ui.anim = anim ? anim.checked : true;
    setSeed((Date.now() % 100000000) + 7);
    startDuel(run); sfx.turn();
  } else if (action === 'play') { if (playCard(run, i)) { sfx.play(); sfx.hit(); } }
  else if (action === 'end') { endTurn(run); sfx.turn(); if (run.screen === 'loss') sfx.lose(); }
  else if (action === 'draft') { takeRewardCard(run, i); sfx.coin(); }
  else if (action === 'relic') { takeRelic(run, i); sfx.heal(); }
  else if (action === 'heal') { if (healAtCourt(run)) sfx.heal(); }
  else if (action === 'upgrade') { if (upgradeCard(run, i)) sfx.coin(); }
  else if (action === 'next') { nextDuel(run); sfx.turn(); }
  else if (action === 'restart' || action === 'title') { run = newRun(run.difficulty); }
  else if (action === 'sound') { ui.sound = !ui.sound; setSound(ui.sound); }
  else if (action === 'help') ui.help = true;
  else if (action === 'closehelp') ui.help = false;
  if (run.screen === 'win') sfx.win();
  render();
}

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (el && !el.disabled) act(el.dataset.action, Number(el.dataset.i || 0));
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') { ui.help = !ui.help; render(); return; }
  if (ui.help) { if (e.key === 'Escape') { ui.help = false; render(); } return; }
  if (run.screen === 'battle') {
    if (e.key >= '1' && e.key <= '8') act('play', Number(e.key) - 1);
    else if (e.key === ' ' || e.key === 'e' || e.key === 'E') { e.preventDefault(); act('end'); }
  } else if (e.key === 'Enter') {
    if (run.screen === 'title') act('start');
    else if (run.screen === 'reward') act('next');
    else act('restart');
  }
});

// Seeded mid-game states so screenshots show the real game at its densest.
function demo(which) {
  setSeed(424242);
  run = newRun(1);
  run.hp = 54; run.maxHp = 84; run.gold = 137; run.score = 486; run.rivalIdx = 4; run.wins = 4;
  run.relics = [
    { name: 'Ember Signet', glyph: '💍', text: 'Your Burn ticks for +1.' },
    { name: 'Court Fan', glyph: '🪭', text: 'Suit Resonance deals +2 more.' },
    { name: 'Salt Ward', glyph: '🧂', text: 'Start each duel with 8 Block.' },
  ];
  run.deck.push({ name: 'Meteor Waltz', up: true }, { name: 'Rootbind', up: false },
    { name: 'Golden Hour', up: false }, { name: 'Starless Hex', up: false });
  run.objectives[0].now = 86; run.objectives[1].now = 3;
  if (which === 'title') { run.rivalIdx = 0; run.wins = 0; run.hp = 72; run.maxHp = 72; run.gold = 60; run.score = 0; run.relics = []; render(); return; }
  startDuel(run);
  const d = run.duel;
  d.turn = 4; d.energy = 2; d.block = 11; d.chain = 2; d.harmonyDone = true;
  d.suitsThisTurn = ['ember', 'ember', 'tide', 'void'];
  d.status = { str: 2, regen: 2 };
  d.rival.hp = 47; d.rival.block = 6; d.rival.str = 1; d.rival.intentAt = 2; // charging!
  d.rival.status = { burn: 5, venom: 3, vuln: 1, curse: 2 };
  d.hand = [
    { name: 'Meteor Waltz', up: true }, { name: 'Rootbind', up: false },
    { name: 'Tidal Aegis', up: false }, { name: 'Coin Toss', up: false },
    { name: 'Starless Hex', up: false }, { name: 'Event Horizon', up: false },
  ];
  d.drawPile = d.drawPile.slice(0, 6); d.discard = [{ name: 'Cinder Jab', up: false }, { name: 'Mist Veil', up: false }, { name: 'Undertow', up: false }];
  log(run, '🎼 Court Harmony! 3 suits in one turn: +1 Energy.');
  log(run, 'Meteor Waltz (Resonance +5) — 24 damage (6 blocked). Rival at 47 HP.');
  log(run, '🔥 Burn ticks — 6 damage. Rival at 53 HP.');
  log(run, '⚡ Nocturne is charging something terrible… stun it or block 22!');
  if (which === 'reward') {
    run.screen = 'reward'; run.rivalIdx = 3; // just beat the Gilt Auditor
    run.reward = { beaten: 'The Gilt Auditor', turns: 5, goldWon: 88,
      offers: ['Wildfire Decree', 'Drowning Bell', 'Thorn Crown'].map(cardByName),
      relicOffer: [
        { name: 'Lantern of Hours', glyph: '🏮', text: 'Every 3rd turn, gain 1 Energy.' },
        { name: 'Second Shadow', glyph: '👥', text: 'Keep 1 card between turns instead of discarding all.' },
        { name: 'Crown Shard', glyph: '👑', text: '+12 max HP, healed now.' },
      ] };
  } else if (which === 'win') {
    run.screen = 'win'; run.wins = 9; run.rivalIdx = 8; run.score = 1846; run.turnsTotal = 41; run.hp = 38;
  } else if (which === 'loss') {
    run.screen = 'loss'; run.hp = 0; run.wins = 4; run.turnsTotal = 23;
  }
  render();
}

const demoMatch = location.hash.match(/demo=(\w+)/);
if (demoMatch) demo(demoMatch[1]); else render();
