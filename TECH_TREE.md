# Tech Tree — Opti Core

Arbre des dépendances techniques et fonctionnelles du prototype. Les flèches indiquent « doit exister avant ».

**Lecture des identifiants :** les issues `#3` à `#14` décrivent les fonctionnalités ; les PR `#15` à `#19` portent leur implémentation technique. Une PR en draft signale du travail existant, **pas une fonctionnalité terminée ou fusionnée**. À cette révision, aucune PR fonctionnelle n’est fusionnée : `main` contient uniquement l’initialisation du projet.

## État technique actuel

```mermaid
flowchart TB
    P19["PR #19 — draft<br/>Socle commun : types, stats, registre, 80 contenus"]
    P18["PR #18 — draft<br/>Stockage : contenants, capacité en emplacements, storageSize"]
    P16["PR #16 — draft<br/>Sertissage des gemmes et enchantements"]
    P17["PR #17 — draft optionnel<br/>Labels français des emplacements d’armure"]
    P15["PR #15 — draft<br/>Kanban et Tech Tree"]

    P19 --> P18
    P19 --> P16
    P19 --> P17

    classDef draft fill:#1d76db,stroke:#333,stroke-width:2px,color:#fff
    class P19,P18,P16,P17,P15 draft
```

- **PR #19** doit être revue et fusionnée en premier ; les PR #16, #17 et #18 sont actuellement empilées sur sa branche.
- **PR #18** couvre le domaine du stockage. L’interface et la persistance de l’inventaire de l’issue #3 restent à faire.
- **PR #16** couvre les modifications d’équipement. Les effets en combat et les interfaces des issues #7 et #8 restent à faire.
- **PR #17** est optionnelle et ne constitue pas une dépendance du noyau métier.

## Arbre fonctionnel cible

```mermaid
flowchart TB
    subgraph CORE["Core Systems"]
        A["Équation de dégâts — issue #4"] --> B["Calcul des stats<br/>PR #19 — draft"]
        B --> C["Boucle de combat auto — issue #6"]
    end

    subgraph INV["Inventaire & Équipement"]
        D["Inventaire de base — issue #3<br/>Domaine partiel : PR #18 draft"] --> E["Interface équipement — issue #5"]
        E --> F["Comparaison de stuff — issue #12"]
        F --> G["Set bonus"]
    end

    subgraph GEMS["Système de Gemmes"]
        H["Gemmes de base — issue #7<br/>Contenu et sertissage partiels : PR #19/#16 draft"] --> I["Gemmes combinables"]
        I --> J["Gemmes rares/légendaires"]
        J --> K["Synthèse de gemmes"]
    end

    subgraph ENCH["Enchantements"]
        L["Enchantements basiques — issue #8<br/>Contenu et application partiels : PR #19/#16 draft"] --> M["Enchantements élémentaires"]
        M --> N["Enchantements uniques"]
        N --> O["Arbre d’enchantement"]
    end

    subgraph TALENTS["Talents & Sorts"]
        P["Arbre de talents — issue #9"] --> Q["Sorts actifs"]
        Q --> R["Synergies talents/sorts"]
        R --> S["Respec / réspécialisation"]
    end

    subgraph PROG["Progression"]
        T["Récompenses & loot — issue #10"] --> U["Étages & difficulté — issue #11"]
        U --> V["Monnaie & économie"]
        V --> W["Méta-progression / record"]
    end

    subgraph UI["Interface"]
        X["Écran préparation build — issue #14"]
    end

    B --> D
    B --> H
    B --> L
    B --> P
    C --> T
    G --> K
    K --> O
    O --> R
    F --> X
    D --> X
    E --> X
    S --> W

    classDef draft fill:#1d76db,stroke:#333,stroke-width:2px,color:#fff
    classDef todo fill:#0e8a16,stroke:#333,stroke-width:2px,color:#fff
    classDef backlog fill:#ededed,stroke:#333,stroke-width:2px,color:#000
    classDef idea fill:#f9d0c4,stroke:#333,stroke-width:1px,color:#000,stroke-dasharray:5 5

    class B draft
    class A,C,D,E todo
    class F,H,L,P,T,U,X backlog
    class G,I,J,K,M,N,O,Q,R,S,V,W idea
```

### Lecture des statuts

- **Bleu** : brique technique portée par une PR en draft.
- **Vert** : issue priorisée avec `status/todo`.
- **Gris** : issue en `status/backlog`.
- **Saumon pointillé** : idée future sans issue dédiée.
- Une mention « partiel » dans un nœud vert ou gris indique une implémentation en draft : **le statut de l’issue reste inchangé tant que le travail n’est pas validé et fusionné**.

Les modifications de gemmes et d’enchantements dépendent désormais du socle d’équipement partagé, pas de l’interface #5. L’interface #5 reste nécessaire pour la comparaison #12 et l’écran de préparation #14.

## Ordre de construction actualisé

1. **Structurer et fusionner le socle** : traiter l’issue #20, finaliser la documentation #15, puis revoir et fusionner la PR #19.
2. **Finaliser les PR empilées** : après #19, rebaser et recibler #18 et #16 vers `main` ; décider si #17 est conservée. Compléter l’interface et la persistance de #3, ainsi que les effets en combat de #7/#8.
3. **Obtenir la boucle jouable** : #4 dégâts → compléter #3 inventaire → #5 interface d’équipement → #6 combat. Maintenir les tests en parallèle.
4. **Construire la boucle roguelite** : #10 récompenses → #11 étages → #14 écran de build.
5. **Développer l’optimisation** : finaliser #7 et #8 avec la PR #16, puis #9 talents et #12 comparaison ; réserver les nœuds saumon aux itérations suivantes.

## Synchronisation à effectuer

- **Issue #13 — tests** : Vitest et des tests de calcul existent déjà dans les PR #18/#19. Réévaluer son périmètre et son label au lieu de la considérer comme non commencée.
- **Issues #7 et #8** : elles restent en backlog alors que la PR #16 est en draft. Les passer en revue uniquement lorsque leur périmètre réel est terminé, sans les marquer done avant fusion.
- **Issue #20 — structuration du projet** : elle est ouverte sans label et absente du Kanban initial ; l’ajouter au suivi transverse.
- **Source de vérité** : les issues GitHub pour le statut fonctionnel, les PR pour l’avancement technique. Ce document est un instantané à actualiser lors des fusions et changements de périmètre.
