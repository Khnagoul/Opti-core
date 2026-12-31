import {
  applyMitigation,
  calculateDamage,
  calculateMaxHealth,
} from '../combat/combat';
import type { EquipmentInstance } from '../shared/equipment';
import { calculateStats, type StatValues } from '../shared/stats';
import type { DamageType, StatBonus, WeaponDefinition } from '../shared/types';

export interface FloorPlayerBuild {
  readonly equipment: readonly EquipmentInstance[];
  readonly baseStats?: readonly StatBonus[];
}

export interface FloorPlayerSnapshot {
  readonly stats: StatValues;
  readonly maxHp: number;
  readonly baseDamage: number;
  readonly damageType: DamageType;
}

export interface FloorOpponent {
  readonly id: string;
  readonly name: string;
  readonly maxHp: number;
  readonly baseDamage: number;
  readonly damageType: DamageType;
  readonly stats: StatValues;
}

export interface FloorBoss extends FloorOpponent {
  readonly roundLimit: number;
}

export interface FloorCombatProfile {
  readonly targetRounds: number;
  readonly armor: number;
  readonly damageRatio: number;
}

export interface FloorDefinition {
  readonly depth: number;
  readonly combats: readonly FloorOpponent[];
  readonly boss: FloorBoss;
}

export interface FloorBalance {
  readonly depthGrowth: number;
  readonly bossDpsRatio: number;
  readonly bossRoundLimit: number;
  readonly bossArmor: number;
  readonly bossSurvivalRatio: number;
}

export interface BossCheck {
  readonly playerDps: number;
  readonly requiredDps: number;
  readonly dpsRatio: number;
  readonly roundsToKill: number;
  readonly bossDamagePerRound: number;
  readonly remainingHp: number;
  readonly passesDps: boolean;
  readonly passesSurvival: boolean;
  readonly passes: boolean;
}

export const FLOOR_COMBAT_PROFILES: readonly FloorCombatProfile[] = [
  { targetRounds: 2, armor: 0, damageRatio: 0.03 },
  { targetRounds: 3, armor: 10, damageRatio: 0.05 },
  { targetRounds: 4, armor: 20, damageRatio: 0.08 },
];

export const FLOOR_COMBAT_COUNT = FLOOR_COMBAT_PROFILES.length;

export const DEFAULT_FLOOR_BALANCE: FloorBalance = {
  depthGrowth: 1.5,
  bossDpsRatio: 1.05,
  bossRoundLimit: 10,
  bossArmor: 30,
  bossSurvivalRatio: 0.95,
};

function getWeapon(instances: readonly EquipmentInstance[]): WeaponDefinition {
  const definition = instances.find((instance) => instance.definition.category === 'weapon')?.definition;
  if (!definition || definition.category !== 'weapon'
    || typeof definition.baseDamage !== 'number' || !Number.isFinite(definition.baseDamage)
    || definition.baseDamage <= 0 || !definition.damageType) {
    throw new Error('Une arme valide est requise pour calibrer un étage');
  }
  return definition as WeaponDefinition;
}

function getEquipmentBonuses(instance: EquipmentInstance): readonly StatBonus[] {
  return [
    ...instance.definition.baseStats,
    ...instance.gems.flatMap((gem) => gem?.bonuses ?? []),
    ...(instance.enchantment?.bonuses ?? []),
  ];
}

export function createFloorPlayerSnapshot(build: FloorPlayerBuild): FloorPlayerSnapshot {
  const weapon = getWeapon(build.equipment);
  const stats = calculateStats(build.baseStats ?? [], ...build.equipment.map(getEquipmentBonuses));

  return {
    stats,
    maxHp: calculateMaxHealth(stats),
    baseDamage: weapon.baseDamage,
    damageType: weapon.damageType,
  };
}

function assertBalance(balance: FloorBalance): void {
  if (!Number.isFinite(balance.depthGrowth) || balance.depthGrowth <= 1) {
    throw new Error('Croissance des étages invalide');
  }
  if (!Number.isFinite(balance.bossDpsRatio) || balance.bossDpsRatio <= 1) {
    throw new Error('Marge de DPS du boss invalide');
  }
  if (!Number.isInteger(balance.bossRoundLimit) || balance.bossRoundLimit < 2) {
    throw new Error('Limite de rounds du boss invalide');
  }
  if (!Number.isFinite(balance.bossArmor) || balance.bossArmor < 0) {
    throw new Error('Armure du boss invalide');
  }
  if (!Number.isFinite(balance.bossSurvivalRatio) || balance.bossSurvivalRatio <= 0
    || balance.bossSurvivalRatio >= 1) {
    throw new Error('Marge de survie du boss invalide');
  }
}

function assertCombatProfiles(profiles: readonly FloorCombatProfile[]): void {
  if (profiles.length === 0) {
    throw new Error('Un étage doit contenir au moins 1 combat');
  }
  for (const profile of profiles) {
    if (!Number.isInteger(profile.targetRounds) || profile.targetRounds < 1
      || !Number.isFinite(profile.armor) || profile.armor < 0
      || !Number.isFinite(profile.damageRatio) || profile.damageRatio <= 0) {
      throw new Error('Profil de combat invalide');
    }
  }
}

function createArmorStats(armor: number): StatValues {
  return { armor: { flat: armor, percent: 0 } };
}

function calculatePlayerDps(player: FloorPlayerSnapshot, opponentStats: StatValues): number {
  const damage = calculateDamage(player.baseDamage, player.damageType, player.stats);
  const mitigated = applyMitigation(damage.expectedDamage, player.damageType, opponentStats);
  return mitigated * damage.attacksPerRound;
}

function calculateOpponentDps(opponent: FloorOpponent, playerStats: StatValues): number {
  const damage = calculateDamage(opponent.baseDamage, opponent.damageType, opponent.stats);
  const mitigated = applyMitigation(damage.expectedDamage, opponent.damageType, playerStats);
  return mitigated * damage.attacksPerRound;
}

function calibrateBaseDamage(
  player: FloorPlayerSnapshot,
  opponentStats: StatValues,
  desiredDamagePerRound: number,
): number {
  const unitDamage = calculateDamage(1, 'melee', opponentStats);
  const mitigatedUnitDamage = applyMitigation(unitDamage.expectedDamage, 'melee', player.stats)
    * unitDamage.attacksPerRound;
  if (!Number.isFinite(mitigatedUnitDamage) || mitigatedUnitDamage <= 0) {
    throw new Error('Impossible de calibrer les dégâts de l’adversaire');
  }
  return desiredDamagePerRound / mitigatedUnitDamage;
}

export function getBossRequiredDps(boss: FloorBoss): number {
  if (!Number.isInteger(boss.roundLimit) || boss.roundLimit < 1) {
    throw new Error('Limite de rounds du boss invalide');
  }
  if (!Number.isFinite(boss.maxHp) || boss.maxHp <= 0) {
    throw new Error('PV du boss invalides');
  }
  return boss.maxHp / boss.roundLimit;
}

export function createFloor(
  depth: number,
  referenceBuild: FloorPlayerBuild,
  balance: FloorBalance = DEFAULT_FLOOR_BALANCE,
  combatProfiles: readonly FloorCombatProfile[] = FLOOR_COMBAT_PROFILES,
): FloorDefinition {
  if (!Number.isInteger(depth) || depth < 1) {
    throw new Error('Profondeur d’étage invalide');
  }
  assertBalance(balance);
  assertCombatProfiles(combatProfiles);

  const player = createFloorPlayerSnapshot(referenceBuild);
  const difficulty = balance.depthGrowth ** (depth - 1);
  const combats = combatProfiles.map((profile, index): FloorOpponent => {
    const stats = createArmorStats(profile.armor * difficulty);
    const playerDps = calculatePlayerDps(player, stats);
    const desiredDamage = player.maxHp * profile.damageRatio * difficulty;

    return {
      id: `etage-${depth}-combat-${index + 1}`,
      name: `Étage ${depth} — combat ${index + 1}`,
      maxHp: Math.ceil(playerDps * profile.targetRounds * difficulty),
      baseDamage: calibrateBaseDamage(player, stats, desiredDamage),
      damageType: 'melee',
      stats,
    };
  });

  const bossStats = createArmorStats(balance.bossArmor);
  const referenceDps = calculatePlayerDps(player, bossStats);
  const requiredDps = referenceDps / balance.bossDpsRatio;
  const desiredBossDamage = player.maxHp * balance.bossSurvivalRatio / (balance.bossRoundLimit - 1);
  const boss: FloorBoss = {
    id: `etage-${depth}-boss`,
    name: `Étage ${depth} — boss`,
    maxHp: Math.ceil(requiredDps * balance.bossRoundLimit),
    baseDamage: calibrateBaseDamage(player, bossStats, desiredBossDamage),
    damageType: 'melee',
    stats: bossStats,
    roundLimit: balance.bossRoundLimit,
  };

  return {
    depth,
    combats,
    boss,
  };
}

export function descendFloor(
  current: FloorDefinition,
  nextReferenceBuild: FloorPlayerBuild,
  balance: FloorBalance = DEFAULT_FLOOR_BALANCE,
  combatProfiles: readonly FloorCombatProfile[] = FLOOR_COMBAT_PROFILES,
): FloorDefinition {
  if (current.combats.length === 0) {
    throw new Error('Étage courant sans combat');
  }
  const next = createFloor(current.depth + 1, nextReferenceBuild, balance, combatProfiles);
  const combatsIncrease = next.combats.length >= current.combats.length
    && next.combats.every((combat, index) => {
      const previous = current.combats[Math.min(index, current.combats.length - 1)];
      return combat.maxHp > previous.maxHp && combat.baseDamage > previous.baseDamage;
    });
  const bossIncreases = next.boss.maxHp > current.boss.maxHp
    && next.boss.baseDamage > current.boss.baseDamage
    && getBossRequiredDps(next.boss) > getBossRequiredDps(current.boss);

  if (!combatsIncrease || !bossIncreases) {
    throw new Error(`Le build de référence ne produit pas un étage ${next.depth} plus difficile`);
  }

  return next;
}

export function evaluateBossCheck(
  build: FloorPlayerBuild,
  boss: FloorBoss,
): BossCheck {
  const player = createFloorPlayerSnapshot(build);
  const playerDps = calculatePlayerDps(player, boss.stats);
  if (!Number.isFinite(playerDps) || playerDps <= 0) {
    throw new Error('DPS du joueur invalide pour évaluer le boss');
  }

  const requiredDps = getBossRequiredDps(boss);
  const roundsToKill = Math.ceil(boss.maxHp / playerDps);
  const bossDamagePerRound = calculateOpponentDps(boss, player.stats);
  const remainingHp = player.maxHp - Math.max(0, roundsToKill - 1) * bossDamagePerRound;
  const passesDps = playerDps >= requiredDps && roundsToKill <= boss.roundLimit;
  const passesSurvival = remainingHp > 0;

  return {
    playerDps,
    requiredDps,
    dpsRatio: playerDps / requiredDps,
    roundsToKill,
    bossDamagePerRound,
    remainingHp,
    passesDps,
    passesSurvival,
    passes: passesDps && passesSurvival,
  };
}
