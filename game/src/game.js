"use strict";
/* Lanternfall — a tide-witch roguelike deckbuilder.
   Climb the drowned lighthouse-clocktower: branching map, turn-based card
   combat with telegraphed enemy intents, rewards, shop, rest, relics. */
const $ = sel => document.querySelector(sel);
let seed = 1, rngState = 1;
function srand(n) { seed = n >>> 0; rngState = seed || 1; }
function rnd() { rngState |= 0; rngState = rngState + 0x6D2B79F5 | 0; let t = Math.imul(rngState ^ rngState >>> 15, 1 | rngState); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function ri(a, b) { return a + Math.floor(rnd() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

let G = null;
function newRun(runSeed) {
  srand(runSeed);
  G = {
    screen: "map", hp: 82, maxHp: 82, gold: 60,
    deck: STARTER_DECK.map(id => ({ id, up: false })),
    relics: [], potions: ["ward_brew"],
    map: genMap(), current: null, visited: new Set(), floor: 0,
    battle: null, reward: null, shop: null, event: null,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    overlay: null, overlayPick: null, log: ""
  };
}
function genMap() {
  const floors = [];
  const plan = [
    ["battle", "battle"], ["battle", "event", "battle"], ["battle", "shop", "battle"],
    ["event", "battle", "elite"], ["battle", "rest", "battle"], ["elite", "battle", "shop"],
    ["battle", "event", "battle"], ["rest", "battle", "elite"], ["battle", "shop", "battle"],
    ["elite", "battle", "event"], ["rest", "rest"], ["boss"]
  ];
  plan.forEach((types, f) => {
    const shuffled = f === 0 || f === 10 || f === 11 ? types : shuffle(types.slice());
    const nodes = shuffled.map((type, i) => {
      const spread = shuffled.length === 1 ? [0] : shuffled.length === 2 ? [-215, 215] : [-375, 0, 375];
      return { id: f + "-" + i, floor: f, type, x: 640 + spread[i] + (f > 0 && f < 11 ? ri(-36, 36) : 0), y: 692 - f * 51, next: [] };
    });
    floors.push(nodes);
  });
  for (let f = 0; f < floors.length - 1; f++) {
    for (const node of floors[f]) {
      const sorted = floors[f + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rnd() < 0.55) node.next.push(sorted[1].id);
    }
    for (const nxt of floors[f + 1]) {
      if (!floors[f].some(n => n.next.includes(nxt.id))) {
        const nearest = floors[f].slice().sort((a, b) => Math.abs(a.x - nxt.x) - Math.abs(b.x - nxt.x))[0];
        nearest.next.push(nxt.id);
      }
    }
  }
  return floors;
}
function nodeById(id) { for (const fl of G.map) for (const n of fl) if (n.id === id) return n; return null; }
function availableNodes() {
  if (!G.current) return G.map[0];
  const cur = nodeById(G.current);
  return cur ? cur.next.map(nodeById).filter(Boolean) : [];
}
function hasRelic(id) { return G.relics.includes(id); }
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
  $("#toasts").appendChild(t); setTimeout(() => t.remove(), 2600);
}
function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  return Object.assign({}, base, base.up, { name: base.name + "+", upgraded: true });
}
function cardHTML(inst, opts) {
  opts = opts || {};
  const c = cardDef(inst);
  const rot = opts.rot || 0, z = opts.z || 1;
  return `<div class="card r-${c.rarity}${c.type === "Power" ? " r-power" : ""}${opts.cls || ""}" ${opts.attrs || ""}
    style="transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 1.6}px);z-index:${z}" title="${esc(c.name)} — ${esc(c.text)}">
    <div class="cost">${c.cost}</div>
    <div class="cname">${inst.up ? `<span class="upg">${esc(c.name)}</span>` : esc(c.name)}</div>
    <div class="cart">${cardArtSVG(c)}</div>
    <div class="ctype">${c.type} · ${c.rarity}</div>
    <div class="ctext">${esc(c.text)}</div>
    ${opts.key ? `<div class="keyhint">${opts.key}</div>` : ""}
  </div>`;
}
/* ---------------- top bar ---------------- */
function renderTop() {
  const relics = G.relics.map(id => `<span title="${RELICS[id].name}: ${RELICS[id].text}">${RELICS[id].icon}</span>`).join("");
  $("#topbar").innerHTML = `
    <div class="brand">🏮 Lanternfall</div>
    <div class="pill hpwrap"><span>❤️ <b>${Math.max(0, G.hp)}/${G.maxHp}</b></span>
      <span class="hpbar" style="flex:1"><span class="hpfill" style="display:block;width:${Math.max(0, G.hp / G.maxHp * 100)}%"></span></span></div>
    <div class="pill">🪙 <b>${G.gold}</b> gold</div>
    <div class="pill">🗼 Floor <b>${Math.min(12, G.floor + (G.current ? 1 : 0))}/12</b></div>
    <div class="relicrow">${relics}</div>
    <div class="spacer"></div>
    <span class="seedtxt">seed ${seed}</span>
    <button class="topbtn" onclick="showDeck()">🂡 Deck (${G.deck.length})</button>
    <button class="topbtn" onclick="toggleMute()">${Snd.muted ? "🔇" : "🔊"}</button>
    <button class="topbtn" onclick="showHelp()">? Help</button>`;
}
function toggleMute() { Snd.toggle(); renderTop(); }
/* ---------------- title ---------------- */
function renderTitle() {
  G.screen = "title"; renderTop();
  $("#screen").innerHTML = `<div id="titlewrap">
    <div><h1 class="title">Lanternfall</h1>
    <div class="subtitle">A tide-witch, a drowned lighthouse-clocktower, and a deck of lantern-light.<br>
    Climb 12 floors. Silence the Heart of the Clocktower. One run, no second chances.</div></div>
    <button class="bigbtn" onclick="startRun()">🏮 Begin the Climb</button>
    <div class="howrow">
      <div class="howcard"><h3>🗺️ CHOOSE YOUR ROAD</h3>Branching rooms: battles, elites, a shop, rest sites and strange events. Every road ends at the Heart.</div>
      <div class="howcard"><h3>🂡 PLAY YOUR HAND</h3>3 Energy a turn, 5 cards drawn. Block the telegraphed intents, stack Burn, Weak and Vulnerable, chain combos.</div>
      <div class="howcard"><h3>✨ BUILD THE DECK</h3>Draft a card after every battle, buy relics and potions, upgrade at rest sites. Death ends the run.</div>
    </div>
    <div class="subtitle" style="font-size:14px">Mouse or keyboard · 1–9 play cards · Enter ends turn · D deck · H help · M mute</div>
  </div>`;
}
function startRun() { Snd.click(); newRun((Math.random() * 899999 + 100000) | 0); renderMap(); toast("The tide is rising. Choose your first room."); }
/* ---------------- map ---------------- */
function renderMap() {
  G.screen = "map"; G.battle = null; renderTop();
  const avail = new Set(availableNodes().map(n => n.id));
  let paths = "";
  for (const fl of G.map) for (const n of fl) for (const nid of n.next) {
    const m = nodeById(nid);
    const live = (G.current === n.id && avail.has(nid)) || (!G.current && n.floor === 0);
    const walked = G.visited.has(n.id) && G.visited.has(nid);
    paths += `<path d="M${n.x} ${n.y} Q ${(n.x + m.x) / 2} ${(n.y + m.y) / 2 - 8} ${m.x} ${m.y}" fill="none"
      stroke="${walked ? "#ffd98a" : live ? "#ffe6ae" : "#7fa8c9"}" stroke-width="${walked || live ? 3.4 : 2}"
      stroke-dasharray="${walked ? "0" : "7 6"}" opacity="${walked || live ? 0.95 : 0.45}"/>`;
  }
  let nodes = "";
  for (const fl of G.map) for (const n of fl) {
    const meta = NODE_META[n.type];
    const cls = ["node", n.type === "boss" ? "boss" : "",
      G.visited.has(n.id) ? "done" : "", G.current === n.id ? "current" : "",
      avail.has(n.id) ? "avail" : "locked"].join(" ");
    nodes += `<div class="${cls}" style="left:${n.x}px;top:${n.y}px" ${avail.has(n.id) ? `onclick="enterNode('${n.id}')"` : ""}
      title="${meta.label} — floor ${n.floor + 1}">${G.visited.has(n.id) && G.current !== n.id ? "✓" : meta.icon}</div>
      ${avail.has(n.id) || n.type === "boss" || G.current === n.id ? `<div class="nodelabel" style="left:${n.type === "boss" ? n.x : n.x + 58}px;top:${n.type === "boss" ? n.y + 40 : n.y - 8}px">${meta.label}</div>` : ""}`;
  }
  $("#screen").innerHTML = `<div id="mapwrap">
    <div id="maptitle">The Drowned Clocktower</div>
    <div id="mapsub">${G.current ? "The lantern swings toward the next stair. Choose a glowing room." : "You stand on the shore. Choose a glowing room to begin the climb."}</div>
    <svg id="mapsvg" viewBox="0 0 1280 748">${paths}</svg>${nodes}
    <div id="legend">⚔️ Battle &nbsp; 💀 Elite (relic!)<br>🔥 Rest / upgrade &nbsp; 🛒 Shop<br>❓ Event &nbsp; 🕰️ The Heart (boss)</div>
    <div id="mapdeck">Deck: ${G.deck.length} cards · Relics: ${G.relics.length}<br>Potions: ${G.potions.map(p => POTIONS[p].icon).join(" ") || "none"}<br>Defeat the Heart on floor 12 to win the run.</div>
  </div>`;
}
function enterNode(id) {
  const node = nodeById(id);
  if (!node || !availableNodes().some(n => n.id === id)) return;
  Snd.click();
  G.current = id; G.floor = node.floor; G.visited.add(id);
  if (node.type === "battle" || node.type === "elite" || node.type === "boss") startBattle(node.type);
  else if (node.type === "shop") openShop();
  else if (node.type === "rest") renderRest();
  else if (node.type === "event") { G.event = pick(EVENTS); renderEvent(); }
}
/* ---------------- battle ---------------- */
function encounterFor(kind) {
  const f = G.floor;
  if (kind === "boss") return ["clocktower_heart"];
  if (kind === "elite") return [pick(["tide_serpent", "keeper_golem"])];
  const early = [["brine_imp"], ["lantern_moth", "brine_imp"], ["drowned_sailor"], ["fog_wraith"], ["brine_imp", "lantern_moth"]];
  const mid = [["drowned_sailor", "lantern_moth"], ["barnacle_brute"], ["clockwork_gull", "fog_wraith"], ["fog_wraith", "drowned_sailor"], ["clockwork_gull", "clockwork_gull"]];
  const late = [["barnacle_brute", "lantern_moth"], ["fog_wraith", "clockwork_gull"], ["drowned_sailor", "drowned_sailor"], ["barnacle_brute", "fog_wraith"]];
  return pick(f <= 2 ? early : f <= 6 ? mid : late).slice();
}
function makeEnemy(key) {
  const base = ENEMIES[key];
  const hp = base.hp + (base.boss ? 0 : G.floor);
  const e = { key, name: base.name, icon: base.icon, hue: base.hue, scale: base.scale, boss: !!base.boss, elite: !!base.elite,
    hp, maxHp: hp, block: 0, str: 0, burn: 0, weak: 0, vuln: 0, moveIdx: ri(0, base.moves.length - 1), intent: null };
  rollIntent(e); return e;
}
function rollIntent(e) {
  const moves = ENEMIES[e.key].moves;
  e.intent = moves[e.moveIdx % moves.length]; e.moveIdx++;
}
function intentHTML(e) {
  const m = e.intent;
  let main = "", cls = "";
  if (m.kind === "attack") main = `⚔️ ${Math.max(0, m.n + e.str)}${m.hits ? "×" + m.hits : ""}`;
  else if (m.kind === "block") { main = `🛡️ ${m.n}`; cls = " calm"; }
  else if (m.kind === "buff") { main = `⬆️ +${m.n} Str`; cls = " calm"; }
  else main = m.debuff === "weak" ? `💔 Weak ${m.n}` : `🎯 Vuln ${m.n}`;
  return `<div class="intent${cls}" title="Intent: ${m.label}">${main}<small>${esc(m.label)}</small></div>`;
}
function startBattle(kind) {
  const B = G.battle = {
    kind, enemies: encounterFor(kind).map(makeEnemy),
    draw: shuffle(G.deck.map(c => ({ id: c.id, up: c.up }))), hand: [], discard: [], exhaust: [],
    energy: 3, maxEnergy: 3, turn: 0, selCard: -1, selEnemy: 0, busy: false,
    block: hasRelic("brass_key") ? 6 : 0, str: hasRelic("tide_pearl") ? 1 : 0,
    weak: 0, vuln: 0, thorns: 0, blockPerTurn: 0, burnAll: 0, energyPerTurn: 0,
    log: kind === "boss" ? "The Heart of the Clocktower tolls your name." : kind === "elite" ? "An elite guardian bars the stair!" : "Brine spirits rise from the floodwater!"
  };
  beginPlayerTurn(true);
}
function drawCards(n) {
  const B = G.battle;
  for (let i = 0; i < n; i++) {
    if (!B.draw.length) { if (!B.discard.length) break; B.draw = shuffle(B.discard); B.discard = []; toast("Discard reshuffled into the deck."); }
    if (B.hand.length < 10) B.hand.push(B.draw.pop()); else B.discard.push(B.draw.pop());
  }
}
function beginPlayerTurn(first) {
  const B = G.battle;
  B.turn++; B.busy = false; B.selCard = -1;
  if (!first) B.block = 0;
  B.energy = B.maxEnergy + B.energyPerTurn + (first && hasRelic("storm_glass") ? 1 : 0);
  if (B.blockPerTurn) B.block += B.blockPerTurn;
  if (B.burnAll) for (const e of B.enemies) e.burn += B.burnAll;
  drawCards(5 + (first && hasRelic("gull_feather") ? 1 : 0));
  Snd.draw(); renderBattle();
  if (checkBattleEnd()) return;
}
function statusChips(o, isPlayer) {
  let s = "";
  if (o.burn) s += `<span class="stchip st-burn" title="Burn: takes damage at turn start">🔥 Burn ${o.burn}</span>`;
  if (o.weak) s += `<span class="stchip st-weak" title="Weak: attacks deal 25% less">💔 Weak ${o.weak}</span>`;
  if (o.vuln) s += `<span class="stchip st-vuln" title="Vulnerable: takes 50% more attack damage">🎯 Vuln ${o.vuln}</span>`;
  if (o.str) s += `<span class="stchip st-str" title="Strength: +damage on attacks">💪 Str ${o.str}</span>`;
  if (isPlayer && o.thorns) s += `<span class="stchip st-thorns">🌵 Thorns ${o.thorns}</span>`;
  return s;
}
function enemyX(i, count) { return count === 1 ? 905 : count === 2 ? [745, 1035][i] : [660, 905, 1130][i]; }
function renderBattle() {
  const B = G.battle; if (!B) return;
  G.screen = "battle"; renderTop();
  const alive = B.enemies.filter(e => e.hp > 0);
  if (!alive[B.selEnemy]) B.selEnemy = 0;
  let foes = "";
  alive.forEach((e, i) => {
    const x = enemyX(i, alive.length);
    foes += `<div class="fighter enemy targetable${i === B.selEnemy ? " selected" : ""}" id="foe-${i}" style="left:${x - 110}px;width:220px" onclick="clickEnemy(${i})">
      ${intentHTML(e)}
      <div class="fig">${enemySVG(e)}</div>
      <div class="nameplate">${esc(e.name)}${e.block ? `<span class="blockchip">🛡️ ${e.block}</span>` : ""}</div>
      <div class="ehp"><div class="hpbar"><div class="hpfill" style="width:${Math.max(0, e.hp / e.maxHp * 100)}%"></div></div>
      <div class="ehpnum">${Math.max(0, e.hp)} / ${e.maxHp} HP</div></div>
      <div class="statusrow">${statusChips(e)}</div>
    </div>`;
  });
  const mid = (B.hand.length - 1) / 2;
  const hand = B.hand.map((inst, i) => {
    const c = cardDef(inst);
    const rot = (i - mid) * 4.2;
    return cardHTML(inst, { rot, z: 10 + i, key: i + 1,
      cls: (c.cost > B.energy ? " unplayable" : "") + (i === B.selCard ? " sel" : ""),
      attrs: `onclick="clickCard(${i})"` });
  }).join("");
  const potions = G.potions.map((p, i) =>
    `<div class="potion" title="${POTIONS[p].name}: ${POTIONS[p].text}" onclick="usePotion(${i})">${POTIONS[p].icon}</div>`).join("");
  $("#screen").innerHTML = `
  <div id="battlefield">
    <div id="turnbanner">${B.kind === "boss" ? "🕰️ The Heart of the Clocktower" : B.kind === "elite" ? "💀 Elite Guardian" : "⚔️ Battle"} · Turn ${B.turn}</div>
    <div id="combatlog">${esc(B.log)}</div>
    <div class="fighter" id="hero" style="left:120px;width:230px">
      <div class="fig">${heroSVG()}</div>
      <div class="nameplate">The Tide-Witch${B.block ? `<span class="blockchip">🛡️ ${B.block}</span>` : ""}</div>
      <div class="ehp"><div class="hpbar"><div class="hpfill" style="width:${Math.max(0, G.hp / G.maxHp * 100)}%"></div></div>
      <div class="ehpnum">${Math.max(0, G.hp)} / ${G.maxHp} HP</div></div>
      <div class="statusrow">${statusChips(B, true)}</div>
    </div>
    ${foes}
  </div>
  <div id="handzone">
    <div id="energyorb" title="Energy: spend it to play cards"><div class="enum">${B.energy}</div><div class="elab">ENERGY</div></div>
    <div class="potionrow">${potions}</div>
    <div class="pile" id="drawpile" onclick="showPile('draw')" title="Draw pile"><div class="stack">🂡</div>Deck ${B.draw.length}</div>
    <div id="hand">${hand}</div>
    <div class="pile" id="discardpile" onclick="showPile('discard')" title="Discard pile"><div class="stack">♻️</div>Discard ${B.discard.length}</div>
    <div id="endturn"><button class="bigbtn" onclick="endTurn()" ${B.busy ? "disabled" : ""}>End Turn ⏎</button></div>
  </div>`;
}
function floatNum(x, y, text, cls) {
  const el = document.createElement("div");
  el.className = "floatnum " + (cls || ""); el.textContent = text;
  el.style.left = x + "px"; el.style.top = y + "px";
  $("#screen").appendChild(el); setTimeout(() => el.remove(), 1100);
}
function shake(id, cls) { const el = document.getElementById(id); if (el) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); } }
function needsTarget(c) { return !c.aoe && (c.dmg || c.burn || c.weak || c.vuln); }
function clickCard(i) {
  const B = G.battle; if (!B || B.busy) return;
  const inst = B.hand[i]; if (!inst) return;
  const c = cardDef(inst);
  if (c.cost > B.energy) { toast("Not enough Energy for " + c.name + "."); Snd.hurt(); return; }
  if (needsTarget(c) && B.selCard !== i && B.enemies.filter(e => e.hp > 0).length > 1 && !B.targetLocked) {
    B.selCard = i; B.log = c.name + " — now click a target (or press Enter to hit the highlighted foe).";
    Snd.click(); renderBattle(); return;
  }
  playCard(i, B.selEnemy);
}
function clickEnemy(i) {
  const B = G.battle; if (!B || B.busy) return;
  B.selEnemy = i;
  if (B.selCard >= 0) { const ci = B.selCard; B.selCard = -1; playCard(ci, i); }
  else { Snd.click(); renderBattle(); }
}
function damageEnemy(e, raw, isAttack) {
  let dmg = raw;
  if (isAttack && e.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(e.block, dmg); e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; G.stats.damageDealt += dmg;
  return dmg;
}
function damagePlayer(raw, isAttack) {
  const B = G.battle;
  let dmg = raw;
  if (isAttack && B.vuln) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(B.block, dmg); B.block -= blocked; dmg -= blocked;
  G.hp -= dmg; return dmg;
}
function playCard(i, targetIdx) {
  const B = G.battle; if (!B || B.busy) return;
  const inst = B.hand[i]; if (!inst) return;
  const c = cardDef(inst);
  if (c.cost > B.energy) { toast("Not enough Energy."); return; }
  B.energy -= c.cost; B.hand.splice(i, 1); B.selCard = -1; G.stats.cardsPlayed++;
  const alive = B.enemies.filter(e => e.hp > 0);
  const target = alive[Math.min(targetIdx, alive.length - 1)];
  const targets = c.aoe ? alive.slice() : target ? [target] : [];
  Snd.play(); shake("hero", "lunge");
  const notes = [];
  if (c.dmg) {
    for (const e of targets) {
      let total = 0;
      for (let h = 0; h < (c.hits || 1); h++) {
        let raw = c.dmg + B.str;
        if (B.weak) raw = Math.floor(raw * 0.75);
        total += damageEnemy(e, raw, true);
      }
      notes.push(`${c.name} hits ${e.name} for ${total}`);
      setTimeout(() => { const idx = B.enemies.filter(x => x.hp > 0).indexOf(e); floatNum(enemyX(Math.max(0, idx), Math.max(1, B.enemies.filter(x => x.hp > 0).length)) - 20, 210, "-" + total, "hurt"); shake("foe-" + Math.max(0, idx), "hit"); }, 30);
    }
    Snd.hit();
  }
  for (const e of targets) {
    if (c.burn) { e.burn += c.burn; notes.push(`${e.name} gains ${c.burn} Burn`); }
    if (c.weak) e.weak += c.weak;
    if (c.vuln) e.vuln += c.vuln;
  }
  if (c.block) { B.block += c.block; notes.push(`+${c.block} Block`); Snd.block(); }
  if (c.draw) { drawCards(c.draw); notes.push(`drew ${c.draw}`); }
  if (c.energy) { B.energy += c.energy; notes.push(`+${c.energy} Energy`); }
  if (c.heal) { const healed = Math.min(c.heal, G.maxHp - G.hp); G.hp += healed; notes.push(`healed ${healed}`); Snd.heal(); }
  if (c.strength) { B.str += c.strength; notes.push(`+${c.strength} Strength`); }
  if (c.thorns) { B.thorns += c.thorns; notes.push(`Thorns ${B.thorns}`); }
  if (c.blockPerTurn) { B.blockPerTurn += c.blockPerTurn; notes.push("Keeper's Stance active"); }
  if (c.burnAllPerTurn) { B.burnAll += c.burnAllPerTurn; notes.push("Eternal Flame lit"); }
  if (c.energyPerTurn) { B.energyPerTurn += c.energyPerTurn; notes.push("Tidecaller hums"); }
  if (c.type === "Power") Snd.power();
  if (c.exhaust || c.type === "Power") B.exhaust.push(inst); else B.discard.push(inst);
  B.log = notes.join(" · ") || c.name + " played.";
  renderBattle();
  checkBattleEnd();
}
function usePotion(i) {
  const B = G.battle; if (!B || B.busy) return;
  const id = G.potions[i]; if (!id) return;
  G.potions.splice(i, 1); Snd.play();
  if (id === "ember_tonic") { const alive = B.enemies.filter(e => e.hp > 0); const e = pick(alive); const d = damageEnemy(e, 14, false); B.log = `Ember Tonic scorches ${e.name} for ${d}.`; Snd.burn(); }
  else if (id === "ward_brew") { B.block += 14; B.log = "Ward Brew: +14 Block."; Snd.block(); }
  else if (id === "moon_draught") { B.energy += 2; drawCards(2); B.log = "Moon Draught: +2 Energy, drew 2."; }
  else if (id === "kelp_salve") { const h = Math.min(16, G.maxHp - G.hp); G.hp += h; B.log = `Kelp Salve heals ${h} HP.`; Snd.heal(); }
  renderBattle(); checkBattleEnd();
}
function endTurn() {
  const B = G.battle; if (!B || B.busy) return;
  B.busy = true; B.selCard = -1;
  B.discard.push(...B.hand); B.hand = [];
  B.log = "The spirits move…"; Snd.turn(); renderBattle();
  const alive = B.enemies.filter(e => e.hp > 0);
  let delay = 480;
  for (const e of alive) {
    setTimeout(() => enemyAct(e), delay); delay += 620;
  }
  setTimeout(() => {
    if (G.hp <= 0) { renderDefeat(); return; }
    if (checkBattleEnd()) return;
    for (const e of B.enemies) { if (e.weak) e.weak--; if (e.vuln) e.vuln--; }
    if (B.weak) B.weak--; if (B.vuln) B.vuln--;
    beginPlayerTurn(false);
  }, delay + 120);
}
function enemyAct(e) {
  const B = G.battle; if (!B || e.hp <= 0 || G.hp <= 0) return;
  if (e.burn > 0) {
    const burnDmg = e.burn + (hasRelic("oil_flask") ? 1 : 0);
    e.hp -= burnDmg; e.burn = Math.max(0, e.burn - 1);
    B.log = `🔥 Burn sears ${e.name} for ${burnDmg}.`; Snd.burn(); renderBattle();
    if (e.hp <= 0) { checkBattleEnd(); return; }
  }
  e.block = 0;
  const m = e.intent;
  const alive = B.enemies.filter(x => x.hp > 0);
  const idx = alive.indexOf(e);
  shake("foe-" + idx, "lunge");
  if (m.kind === "attack") {
    let total = 0;
    for (let h = 0; h < (m.hits || 1); h++) {
      let raw = m.n + e.str + Math.floor(G.floor / 6);
      if (e.weak) raw = Math.floor(raw * 0.75);
      total += damagePlayer(raw, true);
      if (B.thorns && e.hp > 0) e.hp -= B.thorns;
    }
    B.log = `${e.name} uses ${m.label} — you take ${total} damage.`;
    if (total > 0) { Snd.hurt(); shake("hero", "hit"); floatNum(215, 230, "-" + total, "hurt"); }
    else Snd.block();
  } else if (m.kind === "block") { e.block += m.n; B.log = `${e.name} uses ${m.label}: +${m.n} Block.`; Snd.block(); }
  else if (m.kind === "buff") { e.str += m.n; B.log = `${e.name} uses ${m.label}: +${m.n} Strength!`; Snd.power(); }
  else if (m.debuff === "weak") { B.weak += m.n; B.log = `${e.name} uses ${m.label}: you gain ${m.n} Weak.`; Snd.hurt(); }
  else { B.vuln += m.n; B.log = `${e.name} uses ${m.label}: you gain ${m.n} Vulnerable.`; Snd.hurt(); }
  rollIntent(e);
  renderBattle();
  if (G.hp <= 0) setTimeout(renderDefeat, 500);
  else checkBattleEnd();
}
function checkBattleEnd() {
  const B = G.battle; if (!B) return false;
  if (G.hp <= 0) { renderDefeat(); return true; }
  if (B.enemies.some(e => e.hp > 0)) return false;
  const kind = B.kind;
  G.stats.battles++; if (kind === "elite") G.stats.elites++;
  G.hp = Math.min(G.maxHp, G.hp + 2 + (hasRelic("coral_charm") ? 4 : 0)); // lantern warmth mends a little after each fight
  if (kind === "boss") { renderVictory(); return true; }
  let gold = kind === "elite" ? ri(55, 80) : ri(18, 34);
  if (hasRelic("moon_coin")) gold = Math.round(gold * 1.25);
  G.gold += gold; G.stats.goldEarned += gold;
  const cards = [];
  while (cards.length < 3) {
    const pool = REWARD_POOL.filter(id => (kind === "elite" || CARDS[id].rarity !== "rare" || rnd() < 0.4));
    const id = pick(pool);
    if (!cards.includes(id)) cards.push(id);
  }
  let relicChoices = null;
  if (kind === "elite") {
    const avail = Object.keys(RELICS).filter(id => !hasRelic(id));
    relicChoices = shuffle(avail.slice()).slice(0, 3);
  }
  G.reward = { gold, cards, relicChoices, kind };
  Snd.coin(); renderReward();
  return true;
}
/* ---------------- reward / shop / rest / event ---------------- */
function renderReward() {
  G.screen = "reward"; renderTop();
  const R = G.reward;
  const cards = R.cards.map((id, i) =>
    `<div class="shopitem">${cardHTML({ id, up: false }, { attrs: `onclick="takeRewardCard(${i})"` })}<div class="price">${CARDS[id].rarity}</div></div>`).join("");
  let relicRow = "";
  if (R.relicChoices && R.relicChoices.length) {
    relicRow = `<div class="screensub">💀 Elite slain — also choose a relic:</div><div class="choicerow">` +
      R.relicChoices.map(id => `<div class="panel optioncard" style="width:250px;padding:16px" onclick="takeRelic('${id}')">
        <div class="oicon">${RELICS[id].icon}</div><h3>${RELICS[id].name}</h3><p>${RELICS[id].text}</p></div>`).join("") + `</div>`;
  }
  $("#screen").innerHTML = `<div class="centerwrap">
    <div class="screentitle">✨ Victory! +${R.gold} gold</div>
    <div class="screensub">The floodwater stills. Choose <b>one card</b> to add to your deck — or skip and keep the deck lean.</div>
    <div class="choicerow">${cards}</div>${relicRow}
    <button class="ghostbtn" onclick="skipReward()">Skip card → back to the map</button>
  </div>`;
}
function takeRewardCard(i) {
  const id = G.reward.cards[i];
  G.deck.push({ id, up: false }); Snd.power();
  toast(CARDS[id].name + " added to your deck (" + G.deck.length + " cards).");
  if (G.reward.relicChoices && G.reward.relicChoices.length) { G.reward.cards = []; renderReward(); }
  else renderMap();
}
function takeRelic(id) {
  gainRelic(id);
  G.reward.relicChoices = null;
  if (!G.reward.cards.length) renderMap(); else renderReward();
}
function skipReward() { Snd.click(); if (G.reward.relicChoices && G.reward.relicChoices.length) { G.reward.cards = []; renderReward(); } else renderMap(); }
function gainRelic(id) {
  if (hasRelic(id)) return;
  G.relics.push(id); Snd.power();
  if (id === "iron_lantern") { G.maxHp += 12; G.hp = Math.min(G.maxHp, G.hp + 12); }
  toast(RELICS[id].icon + " Relic gained: " + RELICS[id].name);
  renderTop();
}
function openShop() {
  const cards = shuffle(REWARD_POOL.slice()).slice(0, 3).map(id => ({ id, price: CARDS[id].rarity === "rare" ? ri(140, 175) : CARDS[id].rarity === "uncommon" ? ri(70, 95) : ri(40, 60), sold: false }));
  const relicAvail = Object.keys(RELICS).filter(id => !hasRelic(id));
  G.shop = { cards, potion: pick(Object.keys(POTIONS)), potionSold: false,
    relic: relicAvail.length ? pick(relicAvail) : null, relicPrice: ri(130, 170), relicSold: false, removed: false };
  renderShop();
}
function renderShop() {
  G.screen = "shop"; renderTop();
  const S = G.shop;
  const cards = S.cards.map((it, i) => `<div class="shopitem">
    ${cardHTML({ id: it.id, up: false }, { cls: it.sold ? " unplayable" : "", attrs: it.sold ? "" : `onclick="buyCard(${i})"` })}
    <div class="price">${it.sold ? "SOLD" : "🪙 " + it.price}</div></div>`).join("");
  $("#screen").innerHTML = `<div class="centerwrap">
    <div class="screentitle">🛒 The Drowned Merchant</div>
    <div class="screensub">"Everything washed up eventually, dear. You have <b>${G.gold} gold</b>." Click a card to buy it.</div>
    <div class="choicerow">${cards}</div>
    <div class="choicerow" style="gap:16px">
      <button class="ghostbtn" onclick="buyPotion()" ${S.potionSold || G.potions.length >= 3 ? "disabled" : ""}>${POTIONS[S.potion].icon} ${POTIONS[S.potion].name} — 🪙 ${POTIONS[S.potion].price}${S.potionSold ? " (sold)" : ""}</button>
      ${S.relic ? `<button class="ghostbtn" onclick="buyRelic()" ${S.relicSold ? "disabled" : ""}>${RELICS[S.relic].icon} ${RELICS[S.relic].name} — 🪙 ${S.relicPrice}${S.relicSold ? " (sold)" : ""}</button>` : ""}
      <button class="ghostbtn" onclick="shopRemove()" ${S.removed || G.gold < 75 ? "disabled" : ""}>✂️ Remove a card — 🪙 75</button>
      <button class="bigbtn" style="font-size:17px;padding:10px 28px" onclick="renderMap()">Leave →</button>
    </div>
    <div class="screensub" style="font-size:14px">${POTIONS[S.potion].text}${S.relic ? " · " + RELICS[S.relic].name + ": " + RELICS[S.relic].text : ""}</div>
  </div>`;
}
function buyCard(i) {
  const it = G.shop.cards[i];
  if (G.gold < it.price) { toast("Not enough gold."); Snd.hurt(); return; }
  G.gold -= it.price; it.sold = true; G.deck.push({ id: it.id, up: false });
  Snd.coin(); toast(CARDS[it.id].name + " bought."); renderShop();
}
function buyPotion() {
  const p = POTIONS[G.shop.potion];
  if (G.gold < p.price) { toast("Not enough gold."); return; }
  G.gold -= p.price; G.shop.potionSold = true; G.potions.push(G.shop.potion);
  Snd.coin(); renderShop();
}
function buyRelic() {
  if (G.gold < G.shop.relicPrice) { toast("Not enough gold."); return; }
  G.gold -= G.shop.relicPrice; G.shop.relicSold = true; gainRelic(G.shop.relic); renderShop();
}
function shopRemove() { showDeck("remove"); }
function renderRest() {
  G.screen = "rest"; renderTop();
  const heal = Math.round(G.maxHp * 0.35);
  $("#screen").innerHTML = `<div class="centerwrap">
    <div class="screentitle">🔥 Rest Site</div>
    <div class="screensub">A dry landing, a brazier of driftwood, the sea breathing below. You are at <b>${G.hp}/${G.maxHp} HP</b>. Choose one:</div>
    <div class="choicerow">
      <div class="panel optioncard" onclick="restHeal()"><div class="oicon">🛏️</div><h3>Rest</h3><p>Heal <b>${heal} HP</b> (35% of max) and dream of dry land.</p></div>
      <div class="panel optioncard" onclick="showDeck('upgrade')"><div class="oicon">🔨</div><h3>Smith</h3><p>Upgrade one card in your deck — stronger numbers, same cost (usually).</p></div>
    </div>
  </div>`;
}
function restHeal() {
  const h = Math.min(Math.round(G.maxHp * 0.35), G.maxHp - G.hp);
  G.hp += h; Snd.heal(); toast("Rested. +" + h + " HP."); renderMap();
}
function renderEvent() {
  G.screen = "event"; renderTop();
  const ev = G.event;
  $("#screen").innerHTML = `<div class="centerwrap">
    <div style="font-size:74px">${ev.icon}</div>
    <div class="screentitle">${ev.title}</div>
    <div class="screensub">${ev.body}</div>
    <div class="choicerow">${ev.options.map((o, i) =>
      `<div class="panel optioncard" style="width:280px" onclick="eventChoice(${i})"><h3>${o.label}</h3><p>${o.sub}</p></div>`).join("")}
    </div>
  </div>`;
}
function eventChoice(i) {
  const o = G.event.options[i]; Snd.click();
  const a = o.apply;
  if (a === "wreck_dive") { G.gold += 70; G.hp -= 8; toast("+70 gold, -8 HP. Worth it?"); }
  else if (a === "wreck_sing") { G.hp = Math.min(G.maxHp, G.hp + 12); Snd.heal(); toast("The shanty mends you. +12 HP."); }
  else if (a === "bell_ring") { const avail = Object.keys(RELICS).filter(id => !hasRelic(id)); if (avail.length) gainRelic(pick(avail)); G.hp -= 10; toast("The bell tolls. -10 HP."); }
  else if (a === "bell_offer") { if (G.gold >= 40) { G.gold -= 40; upgradeRandom(); } else toast("You cannot afford the offering."); }
  else if (a === "ghost_ink") upgradeRandom();
  else if (a === "ghost_ask") { if (G.potions.length < 3) G.potions.push(pick(Object.keys(POTIONS))); G.gold += 30; toast("+30 gold and a potion."); Snd.coin(); }
  if (G.hp <= 0) { renderDefeat(); return; }
  renderMap();
}
function upgradeRandom() {
  const cand = G.deck.filter(c => !c.up);
  if (!cand.length) { toast("Every card is already upgraded."); return; }
  const c = pick(cand); c.up = true; Snd.power();
  toast(CARDS[c.id].name + " upgraded to " + CARDS[c.id].name + "+!");
}
/* ---------------- end screens ---------------- */
function statsHTML() {
  return `<div class="statline">Floors climbed <b>${Math.min(12, G.floor + 1)}/12</b> · Battles won <b>${G.stats.battles}</b> · Elites slain <b>${G.stats.elites}</b><br>
  Cards played <b>${G.stats.cardsPlayed}</b> · Damage dealt <b>${G.stats.damageDealt}</b> · Gold earned <b>${G.stats.goldEarned}</b><br>
  Final deck <b>${G.deck.length} cards</b> · Relics <b>${G.relics.length}</b> · Seed <b>${seed}</b></div>`;
}
function renderVictory() {
  G.screen = "victory"; renderTop(); Snd.win();
  $("#screen").innerHTML = `<div class="centerwrap">
    <div style="font-size:84px">🌅</div>
    <div class="screentitle" style="font-size:54px">The Bell Falls Silent</div>
    <div class="screensub">The Heart cracks, the pendulum stills, and dawn spills over a sea that is finally, mercifully, just a sea. The tide-witch hangs her lantern at the top of the tower — lit, this time, for whoever climbs next.</div>
    ${statsHTML()}
    <button class="bigbtn" onclick="startRun()">🏮 New Run (new seed)</button>
  </div>`;
}
function renderDefeat() {
  if (G.screen === "defeat") return;
  G.screen = "defeat"; renderTop(); Snd.lose();
  $("#screen").innerHTML = `<div class="centerwrap">
    <div style="font-size:84px">🌊</div>
    <div class="screentitle" style="font-size:54px;color:#ff9a8a">The Tide Takes Another</div>
    <div class="screensub">Your lantern gutters on floor ${G.floor + 1}. The tower keeps its Heart — but every run teaches the water a new name. Shuffle up and climb again.</div>
    ${statsHTML()}
    <button class="bigbtn" onclick="startRun()">🏮 New Run (new seed)</button>
  </div>`;
}
/* ---------------- overlays ---------------- */
function openOverlay(html) { const o = $("#overlay"); o.innerHTML = html; o.classList.remove("hidden"); }
function closeOverlay() { $("#overlay").classList.add("hidden"); $("#overlay").innerHTML = ""; G.overlayPick = null; }
function showDeck(mode) {
  G.overlayPick = mode || null;
  const title = mode === "upgrade" ? "🔨 Choose a card to upgrade" : mode === "remove" ? "✂️ Choose a card to remove (75 gold)" : `🂡 Your Deck (${G.deck.length} cards)`;
  const sorted = G.deck.map((c, i) => ({ c, i })).sort((a, b) => CARDS[a.c.id].cost - CARDS[b.c.id].cost || CARDS[a.c.id].name.localeCompare(CARDS[b.c.id].name));
  openOverlay(`<div class="panel"><h2>${title}</h2><div class="deckgrid">` +
    sorted.map(({ c, i }) => cardHTML(c, { cls: mode ? " pickable" : "", attrs: mode ? `onclick="deckPick(${i})"` : "" })).join("") +
    `</div><div style="text-align:center;margin-top:18px"><button class="ghostbtn" onclick="closeOverlay()">Close (Esc)</button></div></div>`);
}
function deckPick(i) {
  const mode = G.overlayPick;
  if (mode === "upgrade") {
    if (G.deck[i].up) { toast("Already upgraded — pick another."); return; }
    G.deck[i].up = true; Snd.power(); toast(CARDS[G.deck[i].id].name + "+ forged!");
    closeOverlay(); renderMap();
  } else if (mode === "remove") {
    if (G.gold < 75) { toast("Not enough gold."); return; }
    G.gold -= 75; const gone = G.deck.splice(i, 1)[0]; G.shop.removed = true;
    Snd.coin(); toast(CARDS[gone.id].name + " removed from your deck.");
    closeOverlay(); renderShop();
  }
}
function showPile(which) {
  const B = G.battle; if (!B) return;
  const pile = which === "draw" ? B.draw : B.discard;
  openOverlay(`<div class="panel"><h2>${which === "draw" ? "🂡 Draw Pile" : "♻️ Discard Pile"} (${pile.length})</h2>
    <div class="deckgrid">${pile.map(c => cardHTML(c)).join("") || '<div class="screensub">Empty.</div>'}</div>
    <div style="text-align:center;margin-top:18px"><button class="ghostbtn" onclick="closeOverlay()">Close (Esc)</button></div></div>`);
}
function showHelp() {
  openOverlay(`<div class="panel" style="width:640px"><h2>🏮 How to Play Lanternfall</h2>
  <p class="screensub" style="margin:0 auto 14px">Climb 12 floors of the drowned clocktower. In battle you have <b>3 Energy</b> and draw <b>5 cards</b> each turn; unspent Energy and Block vanish. Enemies telegraph their <b>intent</b> above their heads — block the big hits, race the buffs. <b>Burn</b> ticks at turn start, <b>Weak</b> cuts attack damage 25%, <b>Vulnerable</b> adds 50%. Draft cards, buy relics, rest or smith, and silence the Heart on floor 12. Death ends the run.</p>
  <table class="controls">
    <tr><td>Click card</td><td>Play it (then click a target if asked)</td></tr>
    <tr><td>Click enemy</td><td>Select target / confirm targeted card</td></tr>
    <tr><td>1 – 9</td><td>Select / play hand card</td></tr>
    <tr><td>Enter / Space</td><td>Confirm target, else End Turn</td></tr>
    <tr><td>D</td><td>View deck</td></tr>
    <tr><td>H / Esc</td><td>Help / close overlay (pause)</td></tr>
    <tr><td>M</td><td>Mute sound</td></tr>
  </table>
  <div style="text-align:center;margin-top:18px"><button class="bigbtn" style="font-size:17px;padding:10px 30px" onclick="closeOverlay()">Back to the climb</button></div></div>`);
}
/* ---------------- input & boot ---------------- */
document.addEventListener("keydown", ev => {
  if (!G) return;
  const k = ev.key.toLowerCase();
  if (k === "escape") { closeOverlay(); return; }
  if (!$("#overlay").classList.contains("hidden")) return;
  if (k === "m") { toggleMute(); return; }
  if (k === "h") { showHelp(); return; }
  if (k === "d") { showDeck(); return; }
  if (G.screen === "title" && (k === "enter" || k === " ")) { startRun(); return; }
  if ((G.screen === "victory" || G.screen === "defeat") && k === "enter") { startRun(); return; }
  if (G.screen !== "battle" || !G.battle || G.battle.busy) return;
  if (k >= "1" && k <= "9") { const i = Number(k) - 1; if (G.battle.hand[i]) clickCard(i); }
  else if (k === "enter" || k === " ") {
    ev.preventDefault();
    if (G.battle.selCard >= 0) { const ci = G.battle.selCard; G.battle.selCard = -1; playCard(ci, G.battle.selEnemy); }
    else endTurn();
  }
});
function fitStage() {
  const s = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  $("#stage").style.transform = `translate(-50%,-50%) scale(${s})`;
}
window.addEventListener("resize", fitStage);
/* Deterministic screenshot scenes: #shot=battle | map | reward | boss */
function setupShot(kind) {
  newRun(20261212);
  G.hp = 61; G.gold = 137;
  G.relics = ["brass_key", "storm_glass", "oil_flask"];
  G.potions = ["ember_tonic", "moon_draught"];
  G.deck = ["lantern_strike", "tide_guard", "ember_spark", "gull_dive", "undertow", "kelp_bind", "storm_lantern", "witchfire", "deep_breath", "keeper_stance", "lantern_oil", "breakwater"].map((id, i) => ({ id, up: i === 6 }));
  if (kind === "map") {
    let node = G.map[0][0];
    for (let f = 0; f < 4; f++) { G.visited.add(node.id); G.current = node.id; G.floor = node.floor; node = nodeById(node.next[0]); }
    renderMap(); return;
  }
  if (kind === "reward") {
    G.floor = 5; G.reward = { gold: 64, kind: "elite", cards: ["drowned_bell", "tidecaller", "glass_wave"], relicChoices: null };
    renderReward(); return;
  }
  G.floor = kind === "boss" ? 11 : 5;
  G.current = G.map[G.floor][0].id; G.visited.add(G.current);
  startBattle(kind === "boss" ? "boss" : "battle");
  const B = G.battle;
  if (kind === "boss") {
    B.enemies[0].hp = 96; B.enemies[0].burn = 4; B.enemies[0].vuln = 2; B.enemies[0].str = 3;
    B.enemies[0].intent = { kind: "attack", n: 13, label: "Pendulum Swing" };
    B.hand = ["lighthouse_beam", "storm_lantern", "tide_guard", "ember_spark", "deep_breath"].map((id, i) => ({ id, up: i === 0 }));
    B.turn = 6; B.block = 11; B.str = 2; B.energy = 3;
    B.log = "The pendulum swings — 16 damage incoming. Block, burn, and strike true!";
  } else {
    B.enemies = [makeEnemy("fog_wraith"), makeEnemy("drowned_sailor")];
    B.enemies[0].hp = 21; B.enemies[0].burn = 3; B.enemies[0].vuln = 2;
    B.enemies[0].intent = { kind: "attack", n: 9, label: "Cold Grasp" };
    B.enemies[1].hp = 29; B.enemies[1].block = 8;
    B.enemies[1].intent = { kind: "attack", n: 8, label: "Rusty Hook" };
    B.hand = ["witchfire", "gull_dive", "kelp_bind", "tide_guard", "lantern_oil"].map(id => ({ id, up: false }));
    B.turn = 3; B.block = 6; B.energy = 3; B.discard = [{ id: "lantern_strike", up: false }, { id: "salt_ward", up: false }, { id: "undertow", up: false }];
    B.log = "Fog Wraith will strike for 9 — your 6 Block softens it. Burn is ticking…";
  }
  renderBattle();
}
(function boot() {
  $("#scenery").innerHTML = scenerySVG();
  fitStage();
  const m = location.hash.match(/shot=(\w+)/);
  if (m) { setupShot(m[1]); return; }
  const sm = location.hash.match(/seed=(\d+)/);
  newRun(sm ? Number(sm[1]) : 20261212);
  renderTitle();
})();
