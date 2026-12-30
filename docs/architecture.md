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
│   ├── combat/
│   │   └── combat.ts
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
- `domain/combat` contient les formules pures de dégâts, critique, mitigation, PV et bonus d’Esprit.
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

`CORE_STAT_IDS` est la référence pour les nouveaux contenus. `LEGACY_STAT_IDS` est réservé à la migration des anciennes PR, dont `attack_power` qui n’est plus utilisé dans les 80 contenus.

`DAMAGE_TYPES` définit `melee`, `ranged` et `magic`. `WeaponDefinition` impose `baseDamage` et `damageType` aux armes, validés par le registre. Les bonus génériques utilisent `damage_bonus` ; les bonus spécifiques utilisent `melee_damage`, `ranged_damage` et `spell_power`.

`src/domain/shared/equipment.ts` définit une `EquipmentInstance` immuable : définition, gemmes serties et enchantement. Le calcul des stats est centralisé dans ce module ; #16 lui ajoute les opérations de sertissage, de retrait et d’enchantement.

`src/domain/shared/registry.ts` impose des identifiants non vides et uniques, des sockets valides, les `baseDamage`/`damageType` des armes et une `storageSize` entière positive pour chaque contenu.

`src/domain/shared/stats.ts` calcule aussi le profil d’attaques de `haste_rating`. La Hâte effective applique les bonus `percent` au score `flat`, puis les paliers 20 / 50 / 100 / 200 accordent chacun une attaque bonus par round, plafonnée à +4. `getHasteAttackProfile` expose également le prochain palier pour l’interface.

`src/domain/combat/combat.ts` regroupe les formules configurables de dégâts, critique, mitigation, PV et Esprit. Les coefficients par défaut sont centralisés dans `DEFAULT_COMBAT_COEFFICIENTS` : 0,5 dégât par point de stat principale, 100 PV de base + 20 par Endurance avec plafond à 10 000, et constante de mitigation K = 100. Le calcul des dégâts moyens par round réutilise le profil de Hâte, sans progression naturelle.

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
| **#17 — emplacements** | Uniquement les 10 emplacements et leurs labels ; aucun exemple d’armure. |
| **#18 — stockage** | Contenants spécialisés, à aligner sur `StorageCategory`. |
| **#19 — socle** | Types partagés, combat configurable, paliers de Hâte, registre et 80 contenus rééquilibrés. |

La dépendance est à sens unique : **#16 utilise #19**, jamais l’inverse. Tant que #19 n’est pas fusionnée, #16 est empilée sur sa branche.
