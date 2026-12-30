# Architecture d’Opti Core

## Principe

La PR **#19** est le socle commun : elle définit les types partagés, les calculs transverses et les contenus de base. La PR **#16**, empilée sur #19, porte les modifications d’équipement sans redéfinir les données ni les statistiques.

Une **issue** suit un système, un **module** isole son domaine et une **PR** livre un incrément cohérent avec ses tests. Il n’est pas nécessaire de créer une PR permanente pour chaque type d’amélioration.

## Structure cible

```text
src/
├── data/
│   ├── weapons.ts
│   ├── armors.ts
│   ├── gems.ts
│   ├── enchantments.ts
│   └── index.ts
├── domain/
│   ├── shared/
│   │   ├── types.ts
│   │   ├── stats.ts
│   │   ├── registry.ts
│   │   └── equipment.ts
│   ├── weapons/
│   ├── armors/
│   ├── equipment/
│   └── storage/
├── game/
└── ui/
```

- `data` contient les définitions, séparées des calculs et des mutations.
- `domain/shared` contient les types et règles transverses, sans Three.js ni DOM.
- `domain/equipment` contient les modifications d’équipement de #16 : gemmes et enchantements.
- `domain/storage` contient les contenants spécialisés de #18.
- `game` orchestrera les runs et `ui` affichera leur état.

Les identifiants techniques des nouveaux contenus sont stables et en anglais. Les noms affichés et les descriptions restent en français.

## Modèle commun

`src/domain/shared/types.ts` définit :

- les équipements, gemmes et enchantements ;
- les bonus avec une valeur et une unité `flat` ou `percent` ;
- les effets spéciaux distincts des stats ;
- les raretés, couleurs et catégories de stockage ;
- les métadonnées de prix, de coût de déblocage et d’étage minimum ;
- la taille de stockage entière de chaque contenu.

`CORE_STAT_IDS` est la référence pour les nouveaux contenus. `LEGACY_STAT_IDS` est réservé à la migration des anciennes PR.

`src/domain/shared/equipment.ts` définit une `EquipmentInstance` immuable : définition, gemmes serties et enchantement. Le calcul des stats est centralisé dans ce module ; #16 lui ajoute les opérations de sertissage, de retrait et d’enchantement.

`src/domain/shared/registry.ts` impose des identifiants non vides et uniques dans tout le contenu, ainsi qu’un nombre de sockets valide pour les équipements.

## Contenus centralisés dans #19

| Domaine | Quantité | Emplacement |
|---|---:|---|
| Armes | 20 | `src/data/weapons.ts` |
| Armures | 20 | `src/data/armors.ts` |
| Gemmes | 20 | `src/data/gems.ts` |
| Enchantements | 20 | `src/data/enchantments.ts` |

Le registre `CONTENT_REGISTRY` contient **80 identifiants uniques**. Les 20 armures couvrent 10 emplacements avec deux variantes chacun. Les dix anciens exemples de #17 y sont déjà représentés : ils ne doivent pas être copiés une seconde fois.

## Répartition des PR

| PR | Rôle retenu |
|---|---|
| **#1 — prototype jouable** | Prototype temporaire de test ; ne constitue pas le socle de données. |
| **#2 — bases JSON** | Réserve temporaire de références WoW, à supprimer plus tard ; ne pas utiliser comme modèle runtime. |
| **#15 — documentation** | Kanban et arbre technique de suivi. |
| **#16 — modifications** | Sertissage, retrait, enchantement et stocks associés, en réutilisant les types et les contenus de #19. |
| **#17 — labels d’emplacement** | Labels français optionnels important `ArmorSlot` de #19 ; aucune liste de slots dupliquée. |
| **#18 — stockage** | Contenants dans `domain/storage` et capacité en emplacements selon la `storageSize` des contenus ; contenants exportés par `data/index.ts` hors du registre. |
| **#19 — socle** | Types partagés, calculs transverses, registre et sets de 20 contenus. |

La dépendance est à sens unique : **#16, #17 et #18 utilisent #19**, jamais l’inverse. Tant que #19 n’est pas fusionnée, ces PR sont empilées sur sa branche.
