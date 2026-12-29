import { addStats, applyAllStats, type Stats } from './stats';

export type GemColor = 'red' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange' | 'meta' | 'prismatic';
export type EquipmentKind = 'weapon' | 'armor';

export interface Gem {
  readonly id: string;
  readonly name: string;
  readonly color: GemColor;
  readonly bonus: Stats;
}

export interface EquipmentDefinition {
  readonly id: string;
  readonly name: string;
  readonly kind: EquipmentKind;
  readonly baseStats: Stats;
  readonly socketCount: number;
}

export interface Equipment {
  readonly id: string;
  readonly name: string;
  readonly kind: EquipmentKind;
  readonly baseStats: Stats;
  readonly sockets: readonly (Gem | null)[];
}

export type GemInventory = Readonly<Record<string, number>>;

export interface SocketResult {
  readonly equipment: Equipment;
  readonly inventory: GemInventory;
}

function assertSocketIndex(equipment: Equipment, socketIndex: number): void {
  if (!Number.isInteger(socketIndex) || socketIndex < 0 || socketIndex >= equipment.sockets.length) {
    throw new Error('Emplacement de gemme invalide');
  }
}

export function createEquipment(definition: EquipmentDefinition): Equipment {
  if (!Number.isInteger(definition.socketCount) || definition.socketCount < 0) {
    throw new Error('Nombre de sockets invalide');
  }

  return {
    id: definition.id,
    name: definition.name,
    kind: definition.kind,
    baseStats: { ...definition.baseStats },
    sockets: Array.from({ length: definition.socketCount }, () => null),
  };
}

export function socketGem(
  equipment: Equipment,
  gem: Gem,
  socketIndex: number,
  inventory: GemInventory,
): SocketResult {
  assertSocketIndex(equipment, socketIndex);

  if (equipment.sockets[socketIndex] !== null) {
    throw new Error('Emplacement de gemme déjà occupé');
  }

  const available = inventory[gem.id] ?? 0;
  if (available <= 0) {
    throw new Error(`Gemme indisponible : ${gem.name}`);
  }

  const sockets = [...equipment.sockets];
  sockets[socketIndex] = gem;

  return {
    equipment: { ...equipment, sockets },
    inventory: { ...inventory, [gem.id]: available - 1 },
  };
}

export function unsocketGem(
  equipment: Equipment,
  socketIndex: number,
  inventory: GemInventory,
): SocketResult {
  assertSocketIndex(equipment, socketIndex);

  const gem = equipment.sockets[socketIndex];
  if (gem === null) {
    throw new Error('Emplacement de gemme vide');
  }

  const sockets = [...equipment.sockets];
  sockets[socketIndex] = null;

  return {
    equipment: { ...equipment, sockets },
    inventory: { ...inventory, [gem.id]: (inventory[gem.id] ?? 0) + 1 },
  };
}

export function getEquipmentStats(equipment: Equipment): Stats {
  const bonuses = equipment.sockets.map((gem) => gem?.bonus ?? {});
  return applyAllStats(addStats(equipment.baseStats, ...bonuses));
}
