# Architecture cible d’Opti Core

## Principe

Les PR actuelles sont indépendantes et définissent plusieurs modèles pour les mêmes concepts. Cette architecture sert de socle commun avant la création des sets de contenu. Elle ne fusionne pas encore les PR existantes et ne contient pas leurs sets de 20 éléments.

Une **issue** suit un système, un **module** isole son domaine et une **PR** livre un incrément cohérent avec ses tests. Il n’est donc pas nécessaire de créer une PR permanente pour chaque type d’amélioration.

## Structure cible

```text
src/
├── data/
│   ├── weapons.ts
│   ├── armors.ts
│   ├── gems.ts
│   └── enchantments.ts
├── domain/
│   ├── shared/
│   │   ├── types.ts
│   │   └── registry.ts
│   ├── weapons/
│   ├── armors/
│   ├── gems/
│   ├── enchantments/
│   └── storage/
├── game/
└── ui/
```

- `domain/shared` contient les types et règles transverses, sans Three.js ni DOM.
- Chaque domaine contient sa logique métier et ses tests.
- `data` contient les sets d’environ 20 éléments, séparés du calcul.
- `game` orchestrera les runs et `ui` affichera leur état.

Les identifiants techniques sont stables et en anglais. Les noms affichés et les descriptions restent en français.

## Modèle commun

`src/domain/shared/types.ts` définit :

- les équipements, gemmes et enchantements ;
- les bonus avec une valeur et une unité `flat` ou `percent` ;
- les effets spéciaux distincts des stats ;
- les raretés, couleurs et catégories de stockage ;
- les métadonnées de prix, de coût de déblocage et d’étage minimum.

`CORE_STAT_IDS` est la référence pour les nouveaux contenus. `LEGACY_STAT_IDS` accepte temporairement les identifiants des PR existantes pendant leur migration ; il ne faut pas les utiliser pour de nouveaux sets sans décider leur équivalence.

`src/domain/shared/registry.ts` impose des identifiants non vides et uniques dans tout le contenu, ainsi qu’un nombre de sockets valide pour les équipements.

## Migration des PR existantes

| PR | Migration prévue |
|---|---|
| **#1 — prototype jouable** | Convertir `ItemDefinition` en `EquipmentDefinition`, `GemDefinition` et `EnchantDefinition` vers les types partagés, puis décider le mapping de ses six stats historiques. |
| **#2 — bases JSON** | Conserver les fichiers comme référence WoW ; ne les utiliser comme contenu runtime qu’après conversion vers le modèle commun. |
| **#16 — gemmes** | Aligner `Gem` et les équipements sur les types partagés tout en conservant la logique de sertissage dans `domain/gems`. |
| **#17 — armures** | Convertir `ArmorPiece` en équipement de catégorie `armor`, avec sa valeur d’armure dans `baseStats` et son emplacement dans `slot`. |
| **#18 — stockage** | Aligner `StoredItem.category` sur `StorageCategory` tout en conservant la logique dans `domain/storage`. |

Ces migrations seront faites dans les PR de domaine après validation de ce socle, sans empiler les branches sauf demande explicite.

## Prochaines PR de contenu

Après validation de cette architecture :

1. armes : environ 20 définitions et leurs tests ;
2. armures : environ 20 définitions réparties sur les emplacements ;
3. gemmes : porter le set existant à environ 20 avec le modèle commun ;
4. enchantements : environ 20 définitions avec stats et effets spéciaux.

L’interface, la persistance et l’équilibrage détaillé restent hors de cette PR d’architecture.
