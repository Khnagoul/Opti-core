# Tech Tree — Opti Core

Arbre des dépendances techniques et fonctionnelles du prototype. Les issues décrivent les fonctionnalités ; les branches et les PR portent leur implémentation.

**État actuel :** le socle, les formules de combat, le moteur de rencontres, l’orchestrateur `runFloor`, les étages, les modifications d’équipement, le stockage et les labels d’armure sont intégrés dans `main`. Une fonctionnalité intégrée n’est pas nécessairement terminée : son interface, ses effets ou sa boucle complète peuvent rester à construire.

## Socle intégré dans `main`

```mermaid
flowchart TB
    M["main<br/>socle stable et testé"]
    C["Combat<br/>formules et Hâte — #19"]
    R["Moteur de rencontres<br/>rounds et journal — #22"]
    P["Étages et boss<br/>structure et calibration — #23"]
    O["Orchestrateur<br/>runFloor — #25"]
    E["Équipement<br/>gemmes et enchantements — #16"]
    S["Stockage<br/>contenants et storageSize — #18"]
    A["Labels d’armure — #17"]
    D["80 contenus rééquilibrés — #19"]

    M --> C
    M --> R
    M --> P
    M --> O
    M --> E
    M --> S
    M --> A
    M --> D

    classDef integrated fill:#1d76db,stroke:#333,stroke-width:2px,color:#fff
    class M,C,R,O,P,E,S,A,D integrated
```

- **#19** : types partagés, registre, contenus, formules configurables et paliers de Hâte.
- **#22** : moteur de rencontres à nombre variable, ordre des actions, journal, profils d’étage variables et build initial à 60 PV.
- **#23** : structure 3 combats + boss et calibration des stat checks.
- **#25** : orchestrateur `runFloor`, enchaînement des étages, conservation des PV et défaite à la limite du boss.
- **#16** : sertissage, retrait des gemmes, application/retrait des enchantements et stocks limités.
- **#18** : contenants spécialisés et capacité calculée avec `storageSize × quantité`.
- **#17** : labels français optionnels des dix emplacements d’armure.

## Arbre fonctionnel et travail restant

| Domaine | Déjà intégré dans `main` | Travail restant | Suivi |
|---|---|---|---|
| Dégâts et stats | Formules pures, critiques, mitigation, PV et Esprit | Équilibrage avec de vrais combats | #4 |
| Combat | Formules, Hâte, moteur à nombre variable, `runFloor`, journal et PV rééquilibrés | Interface, récompenses et effets spéciaux | #6 |
| Inventaire | Contenants, ajout/retrait et capacité en emplacements | Interface et persistance entre les étages | #3 — branche `vibe/inventaire-0d0f92` |
| Équipement | Instances, gemmes et enchantements | Interface d’équipement et effets spéciaux en combat | #5, #7, #8 — branche `vibe/equipement-0d0f92` |
| Comparaison | Stats et calculs de base | Comparateur de builds et bonus d’ensemble | #12 |
| Talents et sorts | Emplacements de contenu à définir | Arbre de talents, sorts actifs et synergies | #9 |
| Progression | Combats à nombre variable, boss, stat checks et orchestrateur `runFloor` | Affichage du journal, loot et record persistant | #10, #11 |
| Interface | Modules métier séparés de l’UI | Journal de combat et écran de préparation du build | #6, #14 |
| Tests | Vitest et 94 tests dans `main` | Étendre la couverture et réévaluer le périmètre initial | #13 |

## Prochain chantier : `runFloor` et affichage à l’écran

Cette étape relie les modules déjà intégrés. Elle ne reconçoit pas les formules de combat.

### Orchestrateur `runFloor`

- Adapter `FloorPlayerBuild`, `FloorOpponent` et `FloorBoss` aux types `PlayerBuild` et `EnemyDefinition` du moteur, sans dupliquer les calculs.
- Parcourir `floor.combats` dans l’ordre, puis `floor.boss`, en conservant le nombre variable de combats.
- Conserver les PV du joueur entre les combats et appliquer les soins uniquement selon la règle choisie.
- Laisser le moteur gérer l’ordre joueur puis ennemi, la Hâte, les critiques, la mitigation et l’arrêt à 0 PV.
- Appliquer le `roundLimit` du boss séparément du maximum de rounds des combats normaux.
- Arrêter immédiatement la séquence sur défaite et ne jamais commencer un combat avec un combattant à 0 PV.
- Retourner un résultat structuré : statut, combats, état final du joueur et événements, sans DOM ni Three.js.

### Affichage à l’écran

- Consommer les `AttackEvent` produits par le moteur au lieu de recalculer les combats dans l’UI.
- Afficher la profondeur, le numéro de combat, le round, l’attaquant, le défenseur et l’index d’attaque de Hâte.
- Présenter les PV actuels et maximum, les dégâts bruts et appliqués, les critiques et les PV restants après chaque attaque.
- Afficher le journal chronologique et les états de victoire ou de défaite. Une animation pourra rejouer les mêmes événements sans modifier le résultat.
- Garder `src/ui` séparé des modules métier pour brancher plus tard les animations cell shading.

### Critères de validation

- Tests unitaires de l’adaptateur et de l’enchaînement avec un étage à 5 combats puis son boss.
- Vérification de la conservation des PV, de l’arrêt sur défaite et de la limite de rounds du boss.
- Relecture déterministe du même journal avec un RNG injecté avant de brancher l’animation.

Les récompenses, le loot et le record persistant restent les étapes suivantes.

## Idées futures sans issue dédiée

- Gemmes combinables, rares/légendaires et synthèse.
- Enchantements élémentaires, uniques et arbre dédié.
- Respec/réspécialisation.
- Monnaie, économie et records de méta-progression.

## Organisation des branches

```mermaid
flowchart LR
    M["main<br/>branche stable"]
    C["vibe/combat-0d0f92<br/>moteur fusionné — #22"]
    F["vibe/etages-0d0f92<br/>étages fusionnés — #23"]
    O["vibe/runfloor-0d0f92<br/>orchestrateur fusionné — #25"]
    I["vibe/inventaire-0d0f92<br/>UI et persistance — #3"]
    E["vibe/equipement-0d0f92<br/>UI et effets — #5/#7/#8"]

    M --> C
    M --> F
    M --> O
    M --> I
    M --> E
    C --> M
    F --> M
    O --> M
    I --> M
    E --> M

    classDef stable fill:#1d76db,stroke:#333,stroke-width:2px,color:#fff
    classDef todo fill:#0e8a16,stroke:#333,stroke-width:2px,color:#fff
    classDef integrated fill:#1d76db,stroke:#333,stroke-width:2px,color:#fff
    class M stable
    class C,F,O integrated
    class I,E todo
```

- Chaque branche part directement de `main` et sa PR cible `main`.
- **Aucune branche empilée** : une fonctionnalité ne dépend pas de la branche d’une autre fonctionnalité.
- Les branches de talents et d’UI générale seront créées lorsque leur travail commencera.
- Les issues GitHub restent la source de vérité pour les statuts ; `main` est la source de vérité pour le code intégré.

## Ordre de construction recommandé

1. **#6 et #11 — brancher l’affichage** sur le journal de `runFloor`, puis intégrer les graphismes choisis.
2. **#3 et #5** — inventaire persistant et interface d’équipement, une branche à la fois.
3. **#10 → #14** — récompenses puis écran de build ; record persistant dans #11.
4. **#7/#8 → #9 → #12** — finaliser les effets, talents et comparaison.
5. **#13** en continu — étendre les tests et réévaluer son label initial maintenant que Vitest existe.

## Lecture des statuts

- **Bleu** : intégré dans `main`.
- **Vert** : travail priorisé à venir.
- **Gris** : backlog à prioriser.
- **Saumon pointillé** : idée future sans issue dédiée.

Ce document est un instantané à actualiser lors des prochaines fusions et changements de périmètre.
