import type { EquipmentDefinition, Gem, GemInventory } from '../domain/gemming';

export const BASE_GEMS: readonly Gem[] = [
  {
    id: 'force-endurance',
    name: 'Gemme de force et d’endurance',
    color: 'red',
    bonus: { strength: 6, stamina: 4 },
  },
  {
    id: 'agilite-esquive',
    name: 'Gemme d’agilité et d’esquive',
    color: 'red',
    bonus: { agility: 6, dodge_rating: 4 },
  },
  {
    id: 'intelligence-mana',
    name: 'Gemme d’intelligence et de mana',
    color: 'blue',
    bonus: { intellect: 6, mana_per_5_seconds: 2 },
  },
  {
    id: 'esprit-sorts',
    name: 'Gemme d’esprit et de sorts',
    color: 'blue',
    bonus: { spirit: 5, spell_power: 7 },
  },
  {
    id: 'polyvalente',
    name: 'Gemme polyvalente',
    color: 'prismatic',
    bonus: { all_stats: 2 },
  },
  {
    id: 'attaque-critique',
    name: 'Gemme d’attaque critique',
    color: 'orange',
    bonus: { attack_power: 8, critical_strike_rating: 4 },
  },
  {
    id: 'melee-toucher',
    name: 'Gemme de mêlée précise',
    color: 'orange',
    bonus: { melee_damage: 3, hit_rating: 4 },
  },
  {
    id: 'hate-expertise',
    name: 'Gemme de hâte et d’expertise',
    color: 'yellow',
    bonus: { haste_rating: 5, expertise_rating: 4 },
  },
  {
    id: 'penetration',
    name: 'Gemme de pénétration',
    color: 'purple',
    bonus: { armor_penetration_rating: 4, spell_penetration: 5 },
  },
  {
    id: 'defense-parade',
    name: 'Gemme de défense et de parade',
    color: 'green',
    bonus: { defense_rating: 5, parry_rating: 4 },
  },
  {
    id: 'resilience-blocage',
    name: 'Gemme de résilience et de blocage',
    color: 'meta',
    bonus: { resilience_rating: 4, shield_block_value: 3 },
  },
  {
    id: 'resistances-mana',
    name: 'Gemme de résistances et de mana',
    color: 'prismatic',
    bonus: { resist_all: 3, mana: 5 },
  },
];

export const BASE_EQUIPMENT: readonly EquipmentDefinition[] = [
  {
    id: 'epee-apprenti',
    name: 'Épée d’apprenti',
    kind: 'weapon',
    baseStats: { strength: 2, attack_power: 10 },
    socketCount: 2,
  },
  {
    id: 'armure-cuir',
    name: 'Armure de cuir',
    kind: 'armor',
    baseStats: { stamina: 12, defense_rating: 3 },
    socketCount: 1,
  },
  {
    id: 'baton-ancien',
    name: 'Bâton ancien',
    kind: 'weapon',
    baseStats: { spell_power: 8 },
    socketCount: 3,
  },
  {
    id: 'cape-uni',
    name: 'Cape uniforme',
    kind: 'armor',
    baseStats: { spirit: 2 },
    socketCount: 0,
  },
];

export const STARTER_INVENTORY = Object.fromEntries(
  BASE_GEMS.map((gem) => [gem.id, 1]),
) as GemInventory;
