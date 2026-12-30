import { DAMAGE_TYPES, type ContentDefinition } from './types';

export type ContentRegistry = ReadonlyMap<string, ContentDefinition>;

export function createContentRegistry(definitions: readonly ContentDefinition[]): ContentRegistry {
  const registry = new Map<string, ContentDefinition>();

  for (const definition of definitions) {
    if (!definition.id.trim()) {
      throw new Error('Identifiant de contenu vide');
    }

    if (registry.has(definition.id)) {
      throw new Error(`Identifiant de contenu dupliqué : ${definition.id}`);
    }

    if (definition.kind === 'equipment' && (!Number.isInteger(definition.socketCount) || definition.socketCount < 0)) {
      throw new Error(`Nombre de sockets invalide pour : ${definition.id}`);
    }

    if (definition.kind === 'equipment' && definition.category === 'weapon') {
      if (definition.baseDamage === undefined || !Number.isFinite(definition.baseDamage) || definition.baseDamage <= 0) {
        throw new Error(`Dégât de base invalide pour : ${definition.id}`);
      }
      if (!definition.damageType || !DAMAGE_TYPES.includes(definition.damageType)) {
        throw new Error(`Type de dégât invalide pour : ${definition.id}`);
      }
    }

    if (!Number.isInteger(definition.storageSize) || definition.storageSize <= 0) {
      throw new Error(`Taille de stockage invalide pour : ${definition.id}`);
    }

    registry.set(definition.id, definition);
  }

  return registry;
}

export function getContentDefinition(registry: ContentRegistry, id: string): ContentDefinition {
  const definition = registry.get(id);
  if (!definition) {
    throw new Error(`Contenu inconnu : ${id}`);
  }
  return definition;
}
