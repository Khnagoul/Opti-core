import type { ArmorSlotId } from './slots';

export interface ArmorPiece {
  id: string;
  slot: ArmorSlotId;
  name: string;
  armor: number;
}

export const BASE_ARMORS: readonly ArmorPiece[] = [
  { id: 'base-casque', slot: 'casque', name: 'Casque de cuir', armor: 2 },
  { id: 'base-amulette', slot: 'amulette', name: 'Amulette de cuivre', armor: 1 },
  { id: 'base-epaulieres', slot: 'epaulieres', name: 'Épaulières de toile', armor: 2 },
  { id: 'base-plastron', slot: 'plastron', name: 'Plastron de cuir', armor: 4 },
  { id: 'base-brassards', slot: 'brassards', name: 'Brassards de cuir', armor: 1 },
  { id: 'base-gants', slot: 'gants', name: 'Gants de toile', armor: 1 },
  { id: 'base-ceinture', slot: 'ceinture', name: 'Ceinture de toile', armor: 1 },
  { id: 'base-jambieres', slot: 'jambieres', name: 'Jambières de cuir', armor: 3 },
  { id: 'base-bottes', slot: 'bottes', name: 'Bottes de cuir', armor: 1 },
  { id: 'base-anneau', slot: 'anneau', name: 'Anneau de cuivre', armor: 1 },
] as const;

export function getBaseArmorForSlot(slot: ArmorSlotId): ArmorPiece {
  const piece = BASE_ARMORS.find((p) => p.slot === slot);
  if (!piece) {
    throw new Error(`Aucune armure de base pour l'emplacement : ${slot}`);
  }
  return piece;
}

export function getTotalBaseArmor(): number {
  return BASE_ARMORS.reduce((total, piece) => total + piece.armor, 0);
}
