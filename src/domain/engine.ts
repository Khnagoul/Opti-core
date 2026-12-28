import {
  ALL_CONTENT,
  ENCHANTS,
  GEMS,
  ITEMS,
  getEnchantDefinition,
  getGemDefinition,
  getItemDefinition,
  getSpellDefinition,
  getTalentDefinition,
  isUnlocked,
} from './content';
import type {
  CombatEvent,
  CombatSpell,
  CombatState,
  EnchantDefinition,
  EnemyState,
  GemDefinition,
  ItemDefinition,
  MetaState,
  RewardOffer,
  RunState,
  ShopOffer,
  Slot,
  SpellDefinition,
  StatKey,
  Stats,
} from './types';

export type RandomSource = () => number;

const BASE_STATS: Stats = {
  attack: 10,
  defense: 2,
  maxHp: 75,
  crit: 0.05,
  haste: 0,
  power: 1,
};

const SLOTS: Slot[] = ['arme', 'armure', 'focus'];

function randomIndex(rng: RandomSource, length: number): number {
  return Math.min(length - 1, Math.floor(rng() * length));
}

function shuffled<T>(values: T[], rng: RandomSource): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = randomIndex(rng, index + 1);
    [result[index], result[target]] = [result[target], result[index]];
  }
  return result;
}

function addStats(target: Stats, source: Partial<Stats>): void {
  for (const [key, value] of Object.entries(source) as [StatKey, number][]) {
    target[key] += value;
  }
}

export function createMeta(): MetaState {
  return {
    fragments: 0,
    bestFloor: 0,
    runs: 0,
    victories: 0,
    unlocked: ALL_CONTENT.filter((definition) => definition.unlockCost === 0).map((definition) => definition.id),
  };
}

export function createItem(run: RunState, definitionId: string): ItemDefinition {
  const definition = getItemDefinition(definitionId);
  run.items.push({
    uid: `item-${run.nextUid}`,
    definitionId,
    gems: Array.from({ length: definition.sockets }, () => null),
    enchantId: null,
  });
  run.nextUid += 1;
  return definition;
}

export function deriveStats(run: RunState): Stats {
  const stats = { ...BASE_STATS };

  for (const slot of SLOTS) {
    const uid = run.equipped[slot];
    const item = run.items.find((candidate) => candidate.uid === uid);
    if (!item) {
      continue;
    }
    addStats(stats, getItemDefinition(item.definitionId).stats);
    for (const gemId of item.gems) {
      if (gemId) {
        const gem = getGemDefinition(gemId);
        stats[gem.stat] += gem.value;
      }
    }
  }

  for (const [talentId, rank] of Object.entries(run.talents)) {
    const talent = getTalentDefinition(talentId);
    stats[talent.stat] += talent.valuePerRank * rank;
  }

  stats.maxHp = Math.round(stats.maxHp);
  stats.crit = Math.min(0.75, stats.crit);
  stats.haste = Math.min(80, stats.haste);
  return stats;
}

export function getBuildScore(run: RunState): number {
  const stats = deriveStats(run);
  const equippedItems = run.items.filter((item) => SLOTS.some((slot) => run.equipped[slot] === item.uid));
  const socketedGems = equippedItems.reduce((total, item) => total + item.gems.filter(Boolean).length, 0);
  const enchantments = equippedItems.reduce((total, item) => total + (item.enchantId ? 1 : 0), 0);
  const talentRanks = Object.values(run.talents).reduce((total, rank) => total + rank, 0);
  return Math.round(
    stats.attack * 2 +
      stats.defense * 3 +
      stats.maxHp * 0.25 +
      stats.crit * 100 +
      stats.haste * 0.8 +
      (stats.power - 1) * 120 +
      socketedGems * 4 +
      enchantments * 8 +
      talentRanks * 2,
  );
}

function createOfferPool(run: RunState, meta: MetaState): Array<{
  kind: 'item' | 'gem' | 'enchant';
  definition: ItemDefinition | GemDefinition | EnchantDefinition;
}> {
  const definitions = [...ITEMS, ...GEMS, ...ENCHANTS].filter(
    (definition) => isUnlocked(meta.unlocked, definition.id) && definition.minFloor <= run.floor,
  );
  return definitions.map((definition) => ({ kind: definition.kind, definition }));
}

function makeShop(run: RunState, meta: MetaState, rng: RandomSource): ShopOffer[] {
  return shuffled(createOfferPool(run, meta), rng)
    .slice(0, 3)
    .map(({ kind, definition }) => ({
      id: `offer-${run.nextUid++}`,
      kind,
      definitionId: definition.id,
      price: definition.price,
      sold: false,
    }));
}

function makeRewards(run: RunState, meta: MetaState, rng: RandomSource): RewardOffer[] {
  return shuffled(createOfferPool(run, meta), rng)
    .slice(0, 3)
    .map(({ kind, definition }) => ({
      id: `reward-${run.nextUid++}`,
      kind,
      definitionId: definition.id,
    }));
}

export function generateShop(run: RunState, meta: MetaState, rng: RandomSource): ShopOffer[] {
  run.shop = makeShop(run, meta, rng);
  return run.shop;
}

export function createRun(meta: MetaState, rng: RandomSource = Math.random): RunState {
  const run: RunState = {
    floor: 1,
    cleared: 0,
    hp: 1,
    essence: 14,
    talentPoints: 1,
    items: [],
    equipped: { arme: null, armure: null, focus: null },
    gems: ['rubis'],
    enchantments: ['thorns'],
    talents: {},
    spells: ['etincelle'],
    loadout: ['etincelle'],
    shop: [],
    rewards: [],
    phase: 'forge',
    nextUid: 1,
    rerollCost: 3,
  };

  for (const [slot, definitionId] of [
    ['arme', 'lame-rouillee'],
    ['armure', 'armure-tissu'],
    ['focus', 'focus-fissure'],
  ] as [Slot, string][]) {
    createItem(run, definitionId);
    run.equipped[slot] = run.items[run.items.length - 1].uid;
  }

  run.hp = deriveStats(run).maxHp;
  generateShop(run, meta, rng);
  meta.runs += 1;
  return run;
}

export function equipItem(run: RunState, uid: string): boolean {
  const item = run.items.find((candidate) => candidate.uid === uid);
  if (!item) {
    return false;
  }
  run.equipped[getItemDefinition(item.definitionId).slot] = uid;
  run.hp = Math.min(run.hp, deriveStats(run).maxHp);
  return true;
}

export function socketGem(run: RunState, uid: string, socketIndex: number, gemId: string | null): boolean {
  const item = run.items.find((candidate) => candidate.uid === uid);
  if (!item || socketIndex < 0 || socketIndex >= item.gems.length) {
    return false;
  }
  if (gemId !== null) {
    const gemIndex = run.gems.indexOf(gemId);
    if (gemIndex === -1) {
      return false;
    }
    run.gems.splice(gemIndex, 1);
  }
  const previous = item.gems[socketIndex];
  if (previous) {
    run.gems.push(previous);
  }
  item.gems[socketIndex] = gemId;
  run.hp = Math.min(run.hp, deriveStats(run).maxHp);
  return true;
}

export function applyEnchant(run: RunState, uid: string, enchantId: string | null): boolean {
  const item = run.items.find((candidate) => candidate.uid === uid);
  if (!item) {
    return false;
  }
  if (enchantId !== null) {
    const enchantIndex = run.enchantments.indexOf(enchantId);
    if (enchantIndex === -1) {
      return false;
    }
    run.enchantments.splice(enchantIndex, 1);
  }
  if (item.enchantId) {
    run.enchantments.push(item.enchantId);
  }
  item.enchantId = enchantId;
  return true;
}

export function upgradeTalent(run: RunState, meta: MetaState, talentId: string): boolean {
  const talent = getTalentDefinition(talentId);
  const rank = run.talents[talentId] ?? 0;
  if (!isUnlocked(meta.unlocked, talentId) || rank >= talent.maxRank || run.talentPoints < 1) {
    return false;
  }
  run.talents[talentId] = rank + 1;
  run.talentPoints -= 1;
  if (talent.stat === 'maxHp') {
    run.hp += talent.valuePerRank;
  }
  return true;
}

export function learnSpell(run: RunState, meta: MetaState, spellId: string): boolean {
  const spell = getSpellDefinition(spellId);
  if (
    !isUnlocked(meta.unlocked, spellId) ||
    run.spells.includes(spellId) ||
    run.essence < spell.price ||
    run.floor < spell.minFloor
  ) {
    return false;
  }
  run.essence -= spell.price;
  run.spells.push(spellId);
  if (run.loadout.length < 3) {
    run.loadout.push(spellId);
  }
  return true;
}

export function toggleSpell(run: RunState, spellId: string): boolean {
  if (!run.spells.includes(spellId)) {
    return false;
  }
  if (run.loadout.includes(spellId)) {
    run.loadout = run.loadout.filter((id) => id !== spellId);
    return true;
  }
  if (run.loadout.length >= 3) {
    return false;
  }
  run.loadout.push(spellId);
  return true;
}

export function moveSpell(run: RunState, spellId: string, offset: number): boolean {
  const index = run.loadout.indexOf(spellId);
  const target = index + offset;
  if (index === -1 || target < 0 || target >= run.loadout.length) {
    return false;
  }
  [run.loadout[index], run.loadout[target]] = [run.loadout[target], run.loadout[index]];
  return true;
}

export function buyOffer(run: RunState, offerId: string): boolean {
  const offer = run.shop.find((candidate) => candidate.id === offerId);
  if (!offer || offer.sold || run.essence < offer.price) {
    return false;
  }
  run.essence -= offer.price;
  if (offer.kind === 'item') {
    createItem(run, offer.definitionId);
  } else if (offer.kind === 'gem') {
    run.gems.push(offer.definitionId);
  } else {
    run.enchantments.push(offer.definitionId);
  }
  offer.sold = true;
  return true;
}

export function rerollShop(run: RunState, meta: MetaState, rng: RandomSource): boolean {
  if (run.essence < run.rerollCost) {
    return false;
  }
  run.essence -= run.rerollCost;
  run.rerollCost += 2;
  generateShop(run, meta, rng);
  return true;
}

export function unlockContent(meta: MetaState, definitionId: string): boolean {
  const definition = ALL_CONTENT.find((candidate) => candidate.id === definitionId);
  if (!definition || definition.unlockCost === 0 || meta.unlocked.includes(definitionId)) {
    return false;
  }
  if (meta.fragments < definition.unlockCost) {
    return false;
  }
  meta.fragments -= definition.unlockCost;
  meta.unlocked.push(definitionId);
  return true;
}

export function createEnemy(floor: number): EnemyState {
  const boss = floor % 5 === 0;
  const kinds = ['slime', 'golem', 'wraith'] as const;
  const names = ['Gelée prisme', 'Golem de garde', 'Spectre ciselé'];
  const colors = [0x9b7bff, 0xff7a90, 0x55d9ff];
  const index = (floor - 1) % kinds.length;
  const health = Math.round((38 + floor * 16 + Math.pow(floor, 1.65) * 3) * (boss ? 1.35 : 1));
  return {
    name: boss ? `Titan prisme ${floor}` : `${names[index]} ${floor}`,
    hp: health,
    maxHp: health,
    attack: Math.round((7 + floor * 2.8) * (boss ? 1.2 : 1)),
    defense: Math.floor(floor * 0.9) * (boss ? 2 : 1),
    color: boss ? 0xffc857 : colors[index],
    kind: boss ? 'boss' : kinds[index],
  };
}

export function createCombat(run: RunState): CombatState {
  const stats = deriveStats(run);
  const enemy = createEnemy(run.floor);
  const enchantIds = run.items
    .filter((item) => SLOTS.some((slot) => run.equipped[slot] === item.uid))
    .map((item) => item.enchantId)
    .filter((id): id is string => Boolean(id));
  const enchants = [...new Set(enchantIds)].map(getEnchantDefinition);
  const maxMana = enchants.some((enchant) => enchant.effect === 'overcharge') ? 30 : 40;
  return {
    playerHp: Math.max(1, Math.min(run.hp, stats.maxHp)),
    playerMaxHp: stats.maxHp,
    mana: maxMana,
    maxMana,
    shield: 0,
    stats,
    enemy,
    spells: run.loadout.map((definitionId) => ({ definitionId, cooldown: 0 })),
    enchants,
    round: 0,
    status: 'running',
    events: [{ type: 'info', message: `Étage ${run.floor} — ${enemy.name} entre dans l’arène.` }],
  };
}

function effectiveCooldown(cooldown: number, haste: number): number {
  return Math.max(0, cooldown - Math.floor(haste / 25));
}

function healPlayer(combat: CombatState, amount: number, message: string, spellId?: string): CombatEvent | null {
  const healed = Math.min(amount, combat.playerMaxHp - combat.playerHp);
  if (healed <= 0) {
    return null;
  }
  combat.playerHp += healed;
  return { type: 'heal', message: `${message} : +${healed} PV.`, amount: healed, spellId };
}

export function playRound(combat: CombatState, rng: RandomSource = Math.random): CombatEvent[] {
  if (combat.status !== 'running') {
    return [];
  }
  const events: CombatEvent[] = [];
  const emit = (event: CombatEvent): void => {
    events.push(event);
    combat.events.push(event);
  };
  const heal = (amount: number, message: string, spellId?: string): void => {
    const event = healPlayer(combat, amount, message, spellId);
    if (event) {
      emit(event);
    }
  };

  combat.round += 1;
  for (const spell of combat.spells) {
    spell.cooldown = Math.max(0, spell.cooldown - 1);
  }
  combat.mana = Math.min(combat.maxMana, combat.mana + 8 + combat.stats.haste * 0.1);

  let selected: { runtime: CombatSpell; definition: SpellDefinition } | null = null;
  for (const runtime of combat.spells) {
    const definition = getSpellDefinition(runtime.definitionId);
    if (runtime.cooldown > 0 || combat.mana < definition.mana) {
      continue;
    }
    if (definition.spellKind === 'heal' && combat.playerHp / combat.playerMaxHp > 0.7) {
      continue;
    }
    if (definition.spellKind === 'shield' && combat.shield > 0) {
      continue;
    }
    selected = { runtime, definition };
    break;
  }

  let damageDealt = 0;
  const dealDamage = (multiplier: number, isSpell: boolean): { amount: number; crit: boolean } => {
    let raw = combat.stats.attack * multiplier * combat.stats.power;
    const crit = rng() < combat.stats.crit;
    if (crit) {
      raw *= 1.75;
    }
    const overcharge = combat.enchants.find((enchant) => enchant.effect === 'overcharge');
    if (isSpell && overcharge) {
      raw *= 1 + overcharge.value;
    }
    const execution = combat.enchants.find((enchant) => enchant.effect === 'execution');
    if (execution && combat.enemy.hp / combat.enemy.maxHp < 0.35) {
      raw *= 1 + execution.value;
    }
    const amount = Math.max(1, Math.round(raw - combat.enemy.defense));
    combat.enemy.hp = Math.max(0, combat.enemy.hp - amount);
    damageDealt += amount;
    return { amount, crit };
  };

  if (selected) {
    const { runtime, definition } = selected;
    combat.mana -= definition.mana;
    runtime.cooldown = effectiveCooldown(definition.cooldown, combat.stats.haste);
    if (definition.spellKind === 'heal') {
      const amount = Math.round((14 + combat.stats.attack * 0.5) * definition.multiplier * combat.stats.power);
      heal(amount, definition.name, definition.id);
    } else if (definition.spellKind === 'shield') {
      const amount = Math.round((10 + combat.stats.defense * 2) * definition.multiplier * combat.stats.power);
      combat.shield += amount;
      emit({ type: 'shield', message: `${definition.name} absorbe ${amount} dégâts.`, amount, spellId: definition.id });
    } else {
      const result = dealDamage(definition.multiplier, true);
      emit({
        type: 'spell',
        message: `${definition.name} inflige ${result.amount} dégâts${result.crit ? ' — critique !' : ''}.`,
        amount: result.amount,
        spellId: definition.id,
        crit: result.crit,
      });
      const echo = combat.enchants.find((enchant) => enchant.effect === 'echo');
      if (echo && rng() < echo.value) {
        const echoed = dealDamage(definition.multiplier * 0.6, true);
        emit({
          type: 'spell',
          message: `Écho ! ${definition.name} inflige ${echoed.amount} dégâts supplémentaires.`,
          amount: echoed.amount,
          spellId: definition.id,
        });
      }
      if (definition.spellKind === 'drain') {
        heal(Math.round(result.amount * 0.5), 'Siphon', definition.id);
      }
    }
  } else {
    const result = dealDamage(1, false);
    emit({
      type: 'player-attack',
      message: `Frappe : ${result.amount} dégâts${result.crit ? ' — critique !' : ''}.`,
      amount: result.amount,
      crit: result.crit,
    });
  }

  const leech = combat.enchants.find((enchant) => enchant.effect === 'leech');
  if (leech && damageDealt > 0) {
    heal(Math.round(damageDealt * leech.value), 'Siphon');
  }

  if (combat.enemy.hp <= 0) {
    combat.status = 'victory';
    emit({ type: 'victory', message: 'Ennemi désintégré. Étage validé !' });
    return events;
  }

  const incoming = Math.max(1, Math.round(combat.enemy.attack - combat.stats.defense));
  const absorbed = Math.min(combat.shield, incoming);
  combat.shield -= absorbed;
  const hpLoss = incoming - absorbed;
  combat.playerHp = Math.max(0, combat.playerHp - hpLoss);
  emit({
    type: 'enemy-attack',
    message: `${combat.enemy.name} riposte : ${hpLoss} PV perdus${absorbed ? `, ${absorbed} bloqués` : ''}.`,
    amount: hpLoss,
  });

  const reflected = combat.enchants
    .filter((enchant) => enchant.effect === 'thorns')
    .reduce((total, enchant) => total + enchant.value, 0);
  if (reflected > 0) {
    combat.enemy.hp = Math.max(0, combat.enemy.hp - reflected);
    emit({ type: 'info', message: `Ronce renvoie ${reflected} dégâts.`, amount: reflected });
  }

  if (combat.playerHp <= 0) {
    combat.status = 'defeat';
    emit({ type: 'defeat', message: 'Le Core est brisé. La run se termine.' });
  } else if (combat.enemy.hp <= 0) {
    combat.status = 'victory';
    emit({ type: 'victory', message: 'Ronce achève l’ennemi. Étage validé !' });
  }
  return events;
}

export function resolveVictory(
  run: RunState,
  meta: MetaState,
  combat: CombatState,
  rng: RandomSource = Math.random,
): RewardOffer[] {
  if (combat.status !== 'victory') {
    throw new Error('La victoire doit être acquise avant de distribuer les récompenses.');
  }
  const maxHp = deriveStats(run).maxHp;
  run.cleared = run.floor;
  run.hp = Math.min(maxHp, combat.playerHp + Math.ceil(maxHp * 0.18));
  run.essence += 10 + run.floor * 4;
  run.talentPoints += 1;
  run.phase = 'reward';
  meta.bestFloor = Math.max(meta.bestFloor, run.floor);
  meta.victories += 1;
  meta.fragments += 1 + Math.floor(run.floor / 3);
  run.rewards = makeRewards(run, meta, rng);
  return run.rewards;
}

export function chooseReward(run: RunState, meta: MetaState, rewardId: string, rng: RandomSource = Math.random): boolean {
  if (run.phase !== 'reward') {
    return false;
  }
  const reward = run.rewards.find((candidate) => candidate.id === rewardId);
  if (!reward) {
    return false;
  }
  if (reward.kind === 'item') {
    createItem(run, reward.definitionId);
  } else if (reward.kind === 'gem') {
    run.gems.push(reward.definitionId);
  } else {
    run.enchantments.push(reward.definitionId);
  }
  run.floor += 1;
  run.phase = 'forge';
  run.rewards = [];
  run.rerollCost = 3;
  generateShop(run, meta, rng);
  return true;
}

export function resolveDefeat(run: RunState, meta: MetaState): void {
  if (run.phase === 'gameover') {
    return;
  }
  run.phase = 'gameover';
  run.hp = 0;
  run.rewards = [];
  meta.fragments += Math.max(1, run.cleared);
}
