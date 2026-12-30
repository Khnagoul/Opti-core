import type { ArmorSlot } from '../domain/armors/armors';

export const ARMOR_SLOT_LABELS: Readonly<Record<ArmorSlot, string>> = {
  head: 'Casque',
  neck: 'Amulette',
  shoulders: 'Épaulières',
  chest: 'Plastron',
  wrists: 'Brassards',
  hands: 'Gants',
  waist: 'Ceinture',
  legs: 'Jambières',
  feet: 'Bottes',
  ring: 'Anneau',
};

export function getArmorSlotLabel(slot: ArmorSlot): string {
  return ARMOR_SLOT_LABELS[slot];
}
