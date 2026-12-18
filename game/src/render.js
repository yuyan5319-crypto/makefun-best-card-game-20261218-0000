// EMBERCOURT render layer: every screen as HTML strings. Bright court-table
// look — cream felt, gold trim, suit colours told apart by glyph and hue.
import { SUITS, STATUS_INFO, cardByName } from './cards.js';
import { RIVALS, INTENT_LABEL } from './rivals.js';
import { intentOf, nextIntentOf, canPlay, cardCost } from './engine.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function statusChips(status) {
  const chips = Object.entries(status || {}).filter(([, v]) => v > 0)
    .map(([k, v]) => `<span class="chip" title="${STATUS_INFO[k].text}">${STATUS_INFO[k].glyph} ${STATUS_INFO[k].label} ${v}</span>`);
  return chips.length ? chips.join(' ') : '<span class="chip dim">no status</span>';
}

export function cardHtml(inst, opts = {}) {
  const c = cardByName(inst.name); const s = SUITS[c.suit];
  const cost = opts.cost !== undefined ? opts.cost : c.cost;
  const cls = ['card', opts.playable === false ? 'unplayable' : '', opts.big ? 'big' : ''].join(' ');
  const key = opts.key ? `<span class="keyhint">${opts.key}</span>` : '';
  return `<button class="${cls}" style="--suit:${s.color};--soft:${s.soft}" data-action="${opts.action || 'play'}" data-i="${opts.i ?? ''}" ${opts.playable === false ? 'disabled' : ''}>
    <span class="cost">${cost}</span>${key}
    <span class="cardname">${esc(c.name)}${inst.up ? ' +' : ''}</span>
    <span class="glyph">${s.glyph}</span>
    <span class="suitline">${s.name} · ${c.rarity}${c.fx.x ? ' · exhaust' : ''}</span>
    <span class="cardtext">${esc(c.text)}${inst.up ? ' (+3 upgraded)' : ''}</span>
  </button>`;
}

function ladderHtml(run) {
  return `<div class="ladder">${RIVALS.map((r, i) => {
    const state = i < run.rivalIdx || (run.screen !== 'battle' && i === run.rivalIdx && run.wins > i) ? 'done'
      : i === run.rivalIdx ? 'now' : 'todo';
    return `<span class="rung ${state}" title="${esc(r.name)} (${r.court} court, ${r.hp} HP)">${state === 'done' ? '✓' : r.face}<small>${i + 1}</small></span>`;
  }).join('<span class="runglink">›</span>')}</div>`;
}

function topBar(run, ui) {
  return `<header class="topbar">
    <div class="brand">👑 EMBERCOURT</div>
    <div class="stat">❤️ <b>${run.hp}/${run.maxHp}</b></div>
    <div class="stat">🪙 <b>${run.gold}</b> gold</div>
    <div class="stat">🏆 Score <b>${run.score}</b></div>
    <div class="stat">🃏 Deck <b>${run.deck.length}</b></div>
    <div class="stat">⚔️ Duel <b>${Math.min(run.rivalIdx + 1, 9)}/9</b></div>
    <div class="relics">${run.relics.length ? run.relics.map((r) => `<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">${r.glyph}</span>`).join('') : '<span class="dim">no relics yet</span>'}</div>
    <button class="mini" data-action="sound">${ui.sound ? '🔊 Sound on' : '🔇 Sound off'}</button>
    <button class="mini" data-action="help">❓ How to play</button>
  </header>`;
}

export function titleScreen(run, ui) {
  const suitCards = Object.values(SUITS).map((s) =>
    `<div class="suitbox" style="--suit:${s.color};--soft:${s.soft}"><span class="glyph">${s.glyph}</span><b>${s.name}</b><small>${s.tag}</small></div>`).join('');
  return `${topBar(run, ui)}
  <main class="titlewrap">
    <h1>EMBERCOURT</h1>
    <p class="tagline">Outplay <b>9 court rivals</b> with <b>36 cards</b>, <b>5 suits</b>, <b>12 relics</b> and <b>8 status effects</b> — read every intent, chain your suits, take the crown.</p>
    <div class="suitrow">${suitCards}</div>
    <div class="titlecols">
      <section class="panel"><h3>🎯 What you do</h3>
        <p>Each turn: <b>3 energy</b>, draw <b>5 cards</b>. The rival's next move is always telegraphed — block the heavy hits, stun the charges, burn the guards.</p>
        <p><b>Suit Resonance:</b> 2nd+ card of a suit in a turn deals <b>+3</b>. <b>Court Harmony:</b> 3 different suits refunds <b>1 energy</b>.</p>
        <p>Win a duel → draft <b>1 of 3 cards</b>, spend gold on healing or upgrades, claim a <b>relic every 3rd win</b>. Fall and the run ends; beat the Sovereign and the crown is yours.</p>
      </section>
      <section class="panel"><h3>🪜 The ladder</h3>${ladderHtml(run)}
        <p>${RIVALS.map((r, i) => `${i + 1}. ${r.face} ${esc(r.name)}`).join('<br>')}</p>
      </section>
      <section class="panel"><h3>⚙️ Run setup</h3>
        <label>Difficulty
          <select id="difficulty">
            <option value="0" ${run.difficulty === 0 ? 'selected' : ''}>🌱 Squire (rivals -15% HP)</option>
            <option value="1" ${run.difficulty === 1 ? 'selected' : ''}>⚔️ Knight (as designed)</option>
            <option value="2" ${run.difficulty === 2 ? 'selected' : ''}>🔥 Sovereign (rivals +20% HP)</option>
          </select></label>
        <label class="check"><input type="checkbox" id="anim" ${ui.anim ? 'checked' : ''}> Card animations</label>
        <button class="cta" data-action="start">▶ Begin the climb (Enter)</button>
        <p class="dim">Keys: <b>1–8</b> play a card · <b>Space</b> end turn · <b>H</b> help · mouse works too. Win screen, loss screen and full tutorial included.</p>
      </section>
    </div>
  </main>`;
}

export function battleScreen(run, ui) {
  const d = run.duel; const r = d.rival; const intent = intentOf(d); const next = nextIntentOf(d);
  const hpPct = Math.max(0, Math.round(100 * r.hp / r.maxHp));
  const myPct = Math.max(0, Math.round(100 * run.hp / run.maxHp));
  const hand = d.hand.map((inst, i) =>
    cardHtml(inst, { i, key: i + 1, playable: canPlay(run, inst), cost: cardCost(run, inst) })).join('');
  const objectives = run.objectives.map((o) =>
    `<li class="${o.done ? 'done' : ''}">${o.done ? '✅' : '⬜'} ${esc(o.text)} <b>${o.id === 'fast' ? (o.now ? 'done' : '—') : `${Math.min(o.now, o.goal)}/${o.goal}`}</b> <span class="gold">+${o.reward}🪙</span></li>`).join('');
  return `${topBar(run, ui)}
  <main class="battle ${ui.anim ? 'anim' : ''}">
    <section class="rival panel">
      <div class="rivalhead"><span class="face">${r.face}</span>
        <div><h2>${esc(r.name)}</h2><div class="dim">${r.court} court · duel ${run.rivalIdx + 1} of 9 · “${esc(r.quote)}”</div></div>
        <div class="intentbox"><div class="intent ${intent.k}">${INTENT_LABEL[intent.k](intent.v + (intent.k === 'atk' || intent.k === 'drain' ? r.str : 0))}</div>
        <div class="nextintent">then: ${INTENT_LABEL[next.k](next.v)}</div></div>
      </div>
      <div class="hpbar rivalhp"><div style="width:${hpPct}%"></div><span>❤️ ${Math.max(0, r.hp)} / ${r.maxHp}${r.block ? ` · 🛡️ ${r.block} Block` : ''}${r.str ? ` · 💪 +${r.str} Strength` : ''}</span></div>
      <div class="chips">${statusChips(r.status)}</div>
      ${ladderHtml(run)}
    </section>
    <section class="midrow">
      <div class="panel me">
        <h3>🧑 You, the challenger</h3>
        <div class="hpbar myhp"><div style="width:${myPct}%"></div><span>❤️ ${run.hp} / ${run.maxHp}${d.block ? ` · 🛡️ ${d.block} Block` : ''}</span></div>
        <div class="chips">${statusChips(d.status)}</div>
        <div class="energy">${'⚡'.repeat(d.energy)}${'·'.repeat(Math.max(0, 3 - d.energy))} <b>${d.energy} energy</b> · turn ${d.turn}</div>
        <div class="chain">🔗 Chain ×${d.chain} · suits this turn: ${d.suitsThisTurn.length ? [...new Set(d.suitsThisTurn)].map((s) => SUITS[s].glyph).join(' ') : '—'} ${d.harmonyDone ? '· 🎼 Harmony!' : ''}</div>
        <div class="piles">📚 Draw pile <b>${d.drawPile.length}</b> · 🗑️ Discard <b>${d.discard.length}</b> · 🌫️ Exhausted <b>${d.exhausted.length}</b></div>
        <button class="cta endturn" data-action="end">End turn (Space) — rival acts: ${INTENT_LABEL[intent.k](intent.v + (intent.k === 'atk' ? r.str : 0))}</button>
      </div>
      <div class="panel side">
        <h3>🏅 Court objectives</h3><ul class="objectives">${objectives}</ul>
        <h3>📜 Duel log</h3><ul class="log">${run.log.slice(0, 6).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
      </div>
    </section>
    <section class="hand">${hand || '<p class="dim">Hand empty — end the turn to draw.</p>'}</section>
    <p class="hint">Click a card or press its number. Greyed cards cost more energy (or gold) than you have. Resonance: repeat a suit for +3 damage; Harmony: 3 suits refund 1 energy.</p>
  </main>`;
}

export function rewardScreen(run, ui) {
  const rw = run.reward; const next = RIVALS[run.rivalIdx + 1];
  const offers = rw.offers.length
    ? `<h3>🃏 Draft 1 card into your deck (${run.deck.length} cards now)</h3>
       <div class="offerrow">${rw.offers.map((c, i) => cardHtml({ name: c.name, up: false }, { i, action: 'draft', big: true })).join('')}</div>`
    : '<p>✅ Card drafted.</p>';
  const relics = rw.relicOffer.length
    ? `<h3>✨ Claim 1 relic</h3><div class="offerrow">${rw.relicOffer.map((r, i) =>
        `<button class="reliccard" data-action="relic" data-i="${i}"><span class="glyph">${r.glyph}</span><b>${esc(r.name)}</b><small>${esc(r.text)}</small></button>`).join('')}</div>`
    : '';
  const deckList = run.deck.map((inst, i) => {
    const c = cardByName(inst.name);
    return `<button class="deckrow" data-action="upgrade" data-i="${i}" ${inst.up || run.gold < 40 ? 'disabled' : ''} title="Upgrade for 40 gold">
      ${SUITS[c.suit].glyph} ${esc(c.name)}${inst.up ? ' +' : ''} <small>${c.cost}⚡ ${c.rarity}</small>${inst.up ? '' : ' <span class="gold">⬆️ 40🪙</span>'}</button>`;
  }).join('');
  return `${topBar(run, ui)}
  <main class="reward">
    <h1 class="winline">🏆 ${esc(rw.beaten)} yields!</h1>
    <p class="tagline">Won in ${rw.turns} turns · +${rw.goldWon} gold · you have <b>${run.gold} gold</b> and <b>${run.hp}/${run.maxHp} HP</b>. Next: ${next.face} <b>${esc(next.name)}</b> (${next.court} court, ${next.hp} HP) — “${esc(next.quote)}”</p>
    ${ladderHtml(run)}
    ${offers}${relics}
    <div class="titlecols">
      <section class="panel"><h3>🍵 Court services (spend gold, or save it)</h3>
        <button class="cta small" data-action="heal" ${run.gold < 30 || run.hp >= run.maxHp ? 'disabled' : ''}>Heal 18 HP — 30 gold</button>
        <p class="dim">Gold also fuels Gilt cards (Bribe the Guard, Minted Blade) and counts toward your final score.</p>
        <button class="cta" data-action="next">⚔️ Face ${esc(next.name)} (Enter)</button>
      </section>
      <section class="panel deckpanel"><h3>🃏 Your deck — click a card to upgrade it (+3) for 40 gold</h3>
        <div class="deckgrid">${deckList}</div>
      </section>
      <section class="panel"><h3>📜 Log</h3><ul class="log">${run.log.slice(0, 7).map((l) => `<li>${esc(l)}</li>`).join('')}</ul></section>
    </div>
  </main>`;
}

export function endScreen(run, ui, won) {
  const stats = `<div class="statgrid">
    <div><b>${run.wins}/9</b><span>rivals beaten</span></div>
    <div><b>${run.score}</b><span>final score</span></div>
    <div><b>${run.deck.length}</b><span>cards in deck</span></div>
    <div><b>${run.relics.length}</b><span>relics claimed</span></div>
    <div><b>${run.gold}</b><span>gold kept</span></div>
    <div><b>${run.turnsTotal}</b><span>turns played</span></div>
  </div>`;
  return `${topBar(run, ui)}
  <main class="endscreen ${won ? 'won' : 'lost'}">
    <div class="bigface">${won ? '👑' : '💀'}</div>
    <h1>${won ? 'THE CROWN IS YOURS' : 'THE COURT FALLS SILENT'}</h1>
    <p class="tagline">${won
      ? `Nine courts bow to the new Ember Sovereign. Final score <b>${run.score}</b> — now try Sovereign difficulty, or draft a stranger deck.`
      : `${esc(RIVALS[run.rivalIdx].name)} keeps the court… this time. You beat <b>${run.wins} of 9</b> rivals. Read the intent, save a stun for the charge, and climb again.`}</p>
    ${ladderHtml(run)}${stats}
    <div class="relicrow">${run.relics.map((r) => `<span class="chip">${r.glyph} ${esc(r.name)}</span>`).join(' ')}</div>
    <button class="cta" data-action="restart">↻ New run (Enter)</button>
    <button class="cta small" data-action="title">Title screen</button>
  </main>`;
}

export function helpOverlay() {
  return `<div class="overlay" data-action="closehelp"><div class="helpbox">
    <h2>❓ How to play EMBERCOURT</h2>
    <ol>
      <li><b>Read the intent.</b> The rival's next move (and the one after) is always shown. Block heavy attacks, stun charges, race guards with Burn/Venom.</li>
      <li><b>Spend 3 energy</b> on cards (click or keys 1–8), then <b>Space</b> to end the turn. You draw 5 fresh cards; Block resets each turn.</li>
      <li><b>Suit Resonance:</b> the 2nd+ card of the same suit in a turn deals +3 damage. <b>Court Harmony:</b> 3 different suits in a turn refunds 1 energy.</li>
      <li><b>8 status effects:</b> 🔥 Burn and ☠️ Venom tick each turn · ❄️ Chill and 🌑 Curse soften attacks · 🎯 Vulnerable = +50% damage taken · 💫 Stunned skips a move · 💪 Strength adds damage · 💚 Regen heals.</li>
      <li><b>Between duels:</b> draft 1 of 3 cards, heal for 30 gold, upgrade cards for 40 gold, claim a relic every 3rd win. 9 rivals, then the crown — or the loss screen.</li>
    </ol>
    <button class="cta" data-action="closehelp">Back to the duel</button>
  </div></div>`;
}
