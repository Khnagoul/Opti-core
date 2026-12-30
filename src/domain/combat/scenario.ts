import { GEMS, WEAPONS } from '../../data';
import { createEquipmentInstance } from '../shared/equipment';
import { calculateDamage } from './combat';
import { createPlayerCombatant, type EnemyDefinition, type EncounterDefinition, type PlayerBuild } from './engine';

function getById<T extends { readonly id: string }>(items: readonly T[], id: string): T {
  const item = items.find((candidate) => candidate.id === id);
  if (!item) {
    throw new Error(`Contenu introuvable : ${id}`);
  }
  return item;
}

export function createBaseTestBuild(): PlayerBuild {
  const weapon = createEquipmentInstance(getById(WEAPONS, 'lame-rouillee'));
  const gem = getById(GEMS, 'force-endurance');

  return {
    id: 'joueur-test',
    name: 'Joueur test',
    equipment: [{ ...weapon, gems: [gem] }],
  };
}

const basePlayer = createPlayerCombatant(createBaseTestBuild());
export const BASE_TEST_DPS = calculateDamage(
  basePlayer.baseDamage,
  basePlayer.damageType,
  basePlayer.stats,
).expectedRoundDamage;

export const TEST_ENEMY_TARGET_ROUNDS = 3;

const enemyProfiles = [
  { id: 'rodeur-test', name: 'Rôdeur test', baseDamage: 2, healthMultiplier: 1 },
  { id: 'brane-test', name: 'Brute test', baseDamage: 3, healthMultiplier: 1.25 },
  { id: 'champion-test', name: 'Champion test', baseDamage: 4, healthMultiplier: 1.5 },
] as const;

export const TEST_ENEMIES: readonly EnemyDefinition[] = enemyProfiles.map((profile): EnemyDefinition => ({
  id: profile.id,
  name: profile.name,
  maxHp: Math.round(BASE_TEST_DPS * TEST_ENEMY_TARGET_ROUNDS * profile.healthMultiplier),
  stats: {},
  baseDamage: profile.baseDamage,
  damageType: 'melee',
}));

export const TEST_ENCOUNTER: EncounterDefinition = {
  id: 'rencontre-test-1',
  name: 'Rencontre test 1',
  enemies: TEST_ENEMIES,
};
