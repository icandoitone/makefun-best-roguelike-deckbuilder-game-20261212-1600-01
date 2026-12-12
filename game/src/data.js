"use strict";
/* Lanternfall data: cards, enemies, relics, potions, events.
   Card effect fields: dmg, hits, block, draw, energy, burn, weak, vuln,
   heal, strength, aoe, selfBlockPerTurn (power), thorns (power), regen. */
const CARDS = {
  lantern_strike:{name:"Lantern Strike",cost:1,type:"Attack",rarity:"common",icon:"🏮",hue:36,dmg:8,text:"Deal 8 damage.",up:{dmg:11,text:"Deal 10 damage."}},
  tide_guard:{name:"Tide Guard",cost:1,type:"Skill",rarity:"common",icon:"🌊",hue:205,block:7,text:"Gain 7 Block.",up:{block:10,text:"Gain 9 Block."}},
  ember_spark:{name:"Ember Spark",cost:0,type:"Attack",rarity:"common",icon:"✨",hue:22,dmg:3,burn:2,text:"Deal 3 damage. Apply 2 Burn.",up:{dmg:4,burn:3,text:"Deal 4 damage. Apply 3 Burn."}},
  salt_ward:{name:"Salt Ward",cost:1,type:"Skill",rarity:"common",icon:"🧂",hue:190,block:4,draw:1,text:"Gain 4 Block. Draw 1 card.",up:{block:7,text:"Gain 7 Block. Draw 1 card."}},
  gull_dive:{name:"Gull Dive",cost:1,type:"Attack",rarity:"common",icon:"🕊️",hue:200,dmg:4,hits:2,text:"Deal 4 damage twice.",up:{dmg:5,text:"Deal 5 damage twice."}},
  undertow:{name:"Undertow",cost:1,type:"Attack",rarity:"common",icon:"🌀",hue:215,dmg:6,weak:2,text:"Deal 6 damage. Apply 2 Weak.",up:{dmg:8,weak:3,text:"Deal 8 damage. Apply 3 Weak."}},
  kelp_bind:{name:"Kelp Bind",cost:1,type:"Skill",rarity:"common",icon:"🌿",hue:140,vuln:2,block:3,text:"Apply 2 Vulnerable. Gain 3 Block.",up:{vuln:3,block:5,text:"Apply 3 Vulnerable. Gain 5 Block."}},
  fog_step:{name:"Fog Step",cost:0,type:"Skill",rarity:"common",icon:"🌫️",hue:220,block:3,draw:1,exhaust:true,text:"Gain 3 Block. Draw 1 card. Exhaust.",up:{block:5,text:"Gain 5 Block. Draw 1 card. Exhaust."}},
  breakwater:{name:"Breakwater",cost:2,type:"Skill",rarity:"uncommon",icon:"🪨",hue:210,block:14,text:"Gain 14 Block.",up:{block:19,text:"Gain 19 Block."}},
  riptide:{name:"Riptide",cost:2,type:"Attack",rarity:"uncommon",icon:"🌊",hue:195,dmg:13,vuln:1,text:"Deal 13 damage. Apply 1 Vulnerable.",up:{dmg:17,text:"Deal 17 damage. Apply 1 Vulnerable."}},
  lantern_oil:{name:"Lantern Oil",cost:1,type:"Skill",rarity:"uncommon",icon:"🪔",hue:30,burn:5,text:"Apply 5 Burn.",up:{burn:8,text:"Apply 8 Burn."}},
  storm_lantern:{name:"Storm Lantern",cost:2,type:"Attack",rarity:"uncommon",icon:"⛈️",hue:250,dmg:8,aoe:true,text:"Deal 8 damage to ALL enemies.",up:{dmg:11,text:"Deal 11 damage to ALL enemies."}},
  moon_tide:{name:"Moon Tide",cost:1,type:"Skill",rarity:"uncommon",icon:"🌙",hue:230,energy:2,exhaust:true,text:"Gain 2 Energy. Exhaust.",up:{cost:0,text:"Gain 2 Energy. Exhaust."}},
  deep_breath:{name:"Deep Breath",cost:1,type:"Skill",rarity:"uncommon",icon:"🫧",hue:185,draw:3,text:"Draw 3 cards.",up:{draw:4,text:"Draw 4 cards."}},
  witchfire:{name:"Witchfire",cost:2,type:"Attack",rarity:"uncommon",icon:"🔥",hue:14,dmg:10,burn:3,text:"Deal 10 damage. Apply 3 Burn.",up:{dmg:13,burn:4,text:"Deal 13 damage. Apply 4 Burn."}},
  barnacle_shell:{name:"Barnacle Shell",cost:1,type:"Power",rarity:"uncommon",icon:"🐚",hue:160,thorns:3,text:"Power: whenever you are hit, deal 3 damage back.",up:{thorns:5,text:"Power: whenever you are hit, deal 5 damage back."}},
  keeper_stance:{name:"Keeper's Stance",cost:2,type:"Power",rarity:"uncommon",icon:"🗼",hue:45,blockPerTurn:5,text:"Power: gain 5 Block at the start of each turn.",up:{blockPerTurn:7,text:"Power: gain 7 Block at the start of each turn."}},
  brine_heart:{name:"Brine Heart",cost:1,type:"Power",rarity:"uncommon",icon:"💙",hue:200,strength:2,text:"Power: gain 2 Strength.",up:{strength:3,text:"Power: gain 3 Strength."}},
  second_wind:{name:"Second Wind",cost:1,type:"Skill",rarity:"uncommon",icon:"💨",hue:170,heal:7,exhaust:true,text:"Heal 7 HP. Exhaust.",up:{heal:11,text:"Heal 11 HP. Exhaust."}},
  harpoon_arc:{name:"Harpoon Arc",cost:2,type:"Attack",rarity:"rare",icon:"⚓",hue:190,dmg:9,hits:3,text:"Deal 9 damage 3 times.",up:{dmg:11,text:"Deal 11 damage 3 times."}},
  drowned_bell:{name:"The Drowned Bell",cost:3,type:"Attack",rarity:"rare",icon:"🔔",hue:42,dmg:24,aoe:true,weak:2,text:"Deal 24 damage to ALL enemies. Apply 2 Weak to all.",up:{dmg:30,text:"Deal 30 damage to ALL enemies. Apply 2 Weak to all."}},
  lighthouse_beam:{name:"Lighthouse Beam",cost:2,type:"Attack",rarity:"rare",icon:"🔦",hue:50,dmg:18,burn:4,text:"Deal 18 damage. Apply 4 Burn.",up:{dmg:24,burn:6,text:"Deal 24 damage. Apply 6 Burn."}},
  eternal_flame:{name:"Eternal Flame",cost:2,type:"Power",rarity:"rare",icon:"🕯️",hue:28,burnAllPerTurn:3,text:"Power: at the start of each turn, apply 3 Burn to ALL enemies.",up:{burnAllPerTurn:4,cost:1,text:"Power: at the start of each turn, apply 4 Burn to ALL enemies."}},
  tidecaller:{name:"Tidecaller",cost:1,type:"Power",rarity:"rare",icon:"🐚",hue:175,energyPerTurn:1,text:"Power: gain 1 extra Energy each turn.",up:{cost:0,text:"Power: gain 1 extra Energy each turn."}},
  moonwell:{name:"Moonwell",cost:2,type:"Skill",rarity:"rare",icon:"🌕",hue:240,heal:10,draw:2,exhaust:true,text:"Heal 10 HP. Draw 2 cards. Exhaust.",up:{heal:14,draw:3,text:"Heal 14 HP. Draw 3 cards. Exhaust."}},
  glass_wave:{name:"Glass Wave",cost:1,type:"Attack",rarity:"rare",icon:"💎",hue:185,dmg:6,hits:2,vuln:2,text:"Deal 6 damage twice. Apply 2 Vulnerable.",up:{dmg:8,text:"Deal 8 damage twice. Apply 2 Vulnerable."}}
};
const STARTER_DECK = ["lantern_strike","lantern_strike","lantern_strike","lantern_strike","tide_guard","tide_guard","tide_guard","ember_spark","salt_ward","gull_dive"];
const REWARD_POOL = Object.keys(CARDS).filter(id => !STARTER_DECK.includes(id) || id === "ember_spark" || id === "salt_ward" || id === "gull_dive");
const ENEMIES = {
  brine_imp:{name:"Brine Imp",hp:26,icon:"👺",hue:170,scale:0.82,moves:[{kind:"attack",n:6,label:"Splash"},{kind:"attack",n:8,label:"Bite"},{kind:"debuff",debuff:"weak",n:1,label:"Salt Spray"}]},
  drowned_sailor:{name:"Drowned Sailor",hp:34,icon:"🧟",hue:150,scale:1.0,moves:[{kind:"attack",n:8,label:"Rusty Hook"},{kind:"block",n:8,label:"Raise Shield"},{kind:"attack",n:10,label:"Heavy Swing"}]},
  fog_wraith:{name:"Fog Wraith",hp:29,icon:"👻",hue:225,scale:0.95,moves:[{kind:"debuff",debuff:"vuln",n:2,label:"Chilling Mist"},{kind:"attack",n:9,label:"Cold Grasp"},{kind:"attack",n:6,hits:2,label:"Twin Claws"}]},
  barnacle_brute:{name:"Barnacle Brute",hp:50,icon:"🦀",hue:18,scale:1.12,moves:[{kind:"block",n:12,label:"Shell Up"},{kind:"attack",n:12,label:"Claw Slam"},{kind:"buff",n:2,label:"Harden"}]},
  lantern_moth:{name:"Lantern Moth",hp:24,icon:"🦋",hue:42,scale:0.8,moves:[{kind:"attack",n:5,hits:2,label:"Wing Buffet"},{kind:"debuff",debuff:"weak",n:2,label:"Dust Cloud"},{kind:"attack",n:9,label:"Dive"}]},
  clockwork_gull:{name:"Clockwork Gull",hp:30,icon:"🦤",hue:200,scale:0.92,moves:[{kind:"attack",n:7,label:"Peck"},{kind:"buff",n:3,label:"Wind Up"},{kind:"attack",n:6,hits:3,label:"Gear Frenzy"}]},
  tide_serpent:{name:"Tide Serpent",hp:58,icon:"🐍",hue:185,scale:1.18,elite:true,moves:[{kind:"attack",n:11,label:"Constrict"},{kind:"debuff",debuff:"vuln",n:2,label:"Venom Spit"},{kind:"attack",n:9,hits:2,label:"Double Strike"},{kind:"block",n:14,label:"Coil"}]},
  keeper_golem:{name:"Keeper Golem",hp:74,icon:"🗿",hue:35,scale:1.25,elite:true,moves:[{kind:"attack",n:14,label:"Stone Fist"},{kind:"block",n:16,label:"Granite Skin"},{kind:"buff",n:3,label:"Stoke Furnace"},{kind:"attack",n:11,hits:2,label:"Twin Hammers"}]},
  clocktower_heart:{name:"Heart of the Clocktower",hp:132,icon:"🕰️",hue:275,scale:1.28,boss:true,moves:[{kind:"attack",n:13,label:"Pendulum Swing"},{kind:"debuff",debuff:"weak",n:2,label:"Time Dilation"},{kind:"attack",n:8,hits:3,label:"Chime Barrage"},{kind:"buff",n:3,label:"Rewind"},{kind:"block",n:20,label:"Iron Shutters"}]}
};
const RELICS = {
  brass_key:{name:"Brass Key",icon:"🗝️",text:"Start each battle with 6 Block."},
  storm_glass:{name:"Storm Glass",icon:"🔮",text:"+1 Energy on the first turn of each battle."},
  coral_charm:{name:"Coral Charm",icon:"🪸",text:"Heal 4 HP after every battle."},
  oil_flask:{name:"Oil Flask",icon:"🏺",text:"Your Burn deals +1 damage."},
  gull_feather:{name:"Gull Feather",icon:"🪶",text:"Draw 1 extra card on the first turn."},
  moon_coin:{name:"Moon Coin",icon:"🪙",text:"Gain 25% more gold from battles."},
  iron_lantern:{name:"Iron Lantern",icon:"🏮",text:"+12 Max HP. Heal 12 now."},
  tide_pearl:{name:"Tide Pearl",icon:"🦪",text:"Start each battle with 1 Strength."}
};
const POTIONS = {
  ember_tonic:{name:"Ember Tonic",icon:"🧪",text:"Deal 14 damage to a random enemy.",price:45},
  ward_brew:{name:"Ward Brew",icon:"🍶",text:"Gain 14 Block.",price:40},
  moon_draught:{name:"Moon Draught",icon:"🌙",text:"Gain 2 Energy and draw 2 cards.",price:55},
  kelp_salve:{name:"Kelp Salve",icon:"🌿",text:"Heal 16 HP.",price:50}
};
const EVENTS = [
  {title:"The Singing Wreck",icon:"🚢",body:"A half-sunk brig hums a shanty in the fog. Its hold glitters — but the tide is already turning, and something below is listening back.",options:[
    {label:"Dive for the glitter",sub:"+70 gold, lose 8 HP",apply:"wreck_dive"},
    {label:"Sing along, then leave",sub:"Heal 12 HP",apply:"wreck_sing"},
    {label:"Walk away",sub:"Nothing happens",apply:"none"}]},
  {title:"Shrine of the Ninth Bell",icon:"🔔",body:"Nine small bells hang in a salt-crusted arch. Eight are silent. The ninth sways, waiting for a hand brave or foolish enough to ring it.",options:[
    {label:"Ring the ninth bell",sub:"Gain a random relic, lose 10 HP",apply:"bell_ring"},
    {label:"Leave an offering (40 gold)",sub:"Upgrade a random card",apply:"bell_offer"},
    {label:"Back away slowly",sub:"Nothing happens",apply:"none"}]},
  {title:"The Cartographer's Ghost",icon:"🗺️",body:"A translucent figure charts a coastline that no longer exists. \"One card of yours is drawn wrong,\" she whispers. \"Shall I ink it true?\"",options:[
    {label:"Let her re-ink a card",sub:"Upgrade a random card",apply:"ghost_ink"},
    {label:"Ask about the tower top",sub:"Gain a potion and 30 gold",apply:"ghost_ask"},
    {label:"Refuse politely",sub:"Nothing happens",apply:"none"}]}
];
const NODE_META = {
  battle:{icon:"⚔️",label:"Battle"}, elite:{icon:"💀",label:"Elite"}, rest:{icon:"🔥",label:"Rest Site"},
  shop:{icon:"🛒",label:"Shop"}, event:{icon:"❓",label:"Event"}, boss:{icon:"🕰️",label:"THE HEART"}, start:{icon:"🏮",label:"Shore"}
};
