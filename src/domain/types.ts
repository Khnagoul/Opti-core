export type Slot = 'arme' | 'armure' | 'focus';
export type Rarity = 'commun' | 'rare' | 'epique' | 'mythique';
export type StatKey = 'attack' | 'defense' | 'maxHp' | 'crit' | 'haste' | 'power';

export interface Stats {
  attack: number;
  defense: number;
  maxHp: number;
  crit: number;
  haste: number;
  power: number;
}

interface UnlockableDefinition {
  id: string;
  name: string;
  description: string;
  unlockCost: number;
  minFloor: number;
}

export interface ItemDefinition extends UnlockableDefinition {
  kind: 'item';
  slot: Slot;
  rarity: Rarity;
  price: number;
  sockets: number;
  stats: Partial<Stats>;
}

export interface GemDefinition extends UnlockableDefinition {
  kind: 'gem';
  rarity: Rarity;
  price: number;
  stat: StatKey;
  value: number;
}

export type EnchantEffect = 'echo' | 'leech' | 'thorns' | 'execution' | 'overcharge';

export interface EnchantDefinition extends UnlockableDefinition {
  kind: 'enchant';
  rarity: Rarity;
  price: number;
  effect: EnchantEffect;
  value: number;
}

export interface TalentDefinition extends UnlockableDefinition {
  kind: 'talent';
  maxRank: number;
  stat: StatKey;
  valuePerRank: number;
}

export type SpellKind = 'damage' | 'heal' | 'shield' | 'drain';

export interface SpellDefinition extends UnlockableDefinition {
  kind: 'spell';
  spellKind: SpellKind;
  mana: number;
  cooldown: number;
  multiplier: number;
  price: number;
}

export type ContentDefinition =
  | ItemDefinition
  | GemDefinition
  | EnchantDefinition
  | TalentDefinition
  | SpellDefinition;

export interface ItemInstance {
  uid: string;
  definitionId: string;
  gems: (string | null)[];
  enchantId: string | null;
}

export interface ShopOffer {
  id: string;
  kind: 'item' | 'gem' | 'enchant';
  definitionId: string;
  price: number;
  sold: boolean;
}

export interface RewardOffer {
  id: string;
  kind: 'item' | 'gem' | 'enchant';
  definitionId: string;
}

export type RunPhase = 'forge' | 'reward' | 'gameover';

export interface RunState {
  floor: number;
  cleared: number;
  hp: number;
  essence: number;
  talentPoints: number;
  items: ItemInstance[];
  equipped: Record<Slot, string | null>;
  gems: string[];
  enchantments: string[];
  talents: Record<string, number>;
  spells: string[];
  loadout: string[];
  shop: ShopOffer[];
  rewards: RewardOffer[];
  phase: RunPhase;
  nextUid: number;
  rerollCost: number;
}

export interface MetaState {
  fragments: number;
  bestFloor: number;
  runs: number;
  victories: number;
  unlocked: string[];
}

export type EnemyKind = 'slime' | 'golem' | 'wraith' | 'boss';

export interface EnemyState {
  name: string;
  hp: number;
  maxHp: number;
  attack: number;
  defense: number;
  color: number;
  kind: EnemyKind;
}

export type CombatEventType =
  | 'player-attack'
  | 'spell'
  | 'enemy-attack'
  | 'heal'
  | 'shield'
  | 'victory'
  | 'defeat'
  | 'info';

export interface CombatEvent {
  type: CombatEventType;
  message: string;
  amount?: number;
  spellId?: string;
  crit?: boolean;
}

export interface CombatSpell {
  definitionId: string;
  cooldown: number;
}

export interface CombatState {
  playerHp: number;
  playerMaxHp: number;
  mana: number;
  maxMana: number;
  shield: number;
  stats: Stats;
  enemy: EnemyState;
  spells: CombatSpell[];
  enchants: EnchantDefinition[];
  round: number;
  status: 'running' | 'victory' | 'defeat';
  events: CombatEvent[];
}
