export type ArmorSlotId =
  | 'casque'
  | 'amulette'
  | 'epaulieres'
  | 'plastron'
  | 'brassards'
  | 'gants'
  | 'ceinture'
  | 'jambieres'
  | 'bottes'
  | 'anneau';

export interface ArmorSlot {
  id: ArmorSlotId;
  label: string;
  order: number;
}

export const ARMOR_SLOTS: readonly ArmorSlot[] = [
  { id: 'casque', label: 'Casque', order: 1 },
  { id: 'amulette', label: 'Amulette', order: 2 },
  { id: 'epaulieres', label: 'Épaulières', order: 3 },
  { id: 'plastron', label: 'Plastron', order: 4 },
  { id: 'brassards', label: 'Brassards', order: 5 },
  { id: 'gants', label: 'Gants', order: 6 },
  { id: 'ceinture', label: 'Ceinture', order: 7 },
  { id: 'jambieres', label: 'Jambières', order: 8 },
  { id: 'bottes', label: 'Bottes', order: 9 },
  { id: 'anneau', label: 'Anneau', order: 10 },
] as const;

export const ARMOR_SLOT_COUNT = ARMOR_SLOTS.length;

export function getArmorSlot(id: ArmorSlotId): ArmorSlot {
  const slot = ARMOR_SLOTS.find((s) => s.id === id);
  if (!slot) {
    throw new Error(`Emplacement d'armure inconnu : ${id}`);
  }
  return slot;
}
