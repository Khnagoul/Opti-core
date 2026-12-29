# Tech Tree — Opti Core

Arbre des dépendances techniques du prototype. Chaque nœud correspond à un système ; les flèches indiquent « doit exister avant ».

```mermaid
flowchart TB
    subgraph CORE["Core Systems"]
        A["Équation de dégâts (#4)"] --> B["Calcul des stats"]
        B --> C["Boucle de combat auto (#6)"]
    end

    subgraph INV["Inventaire & Équipement"]
        D["Inventaire de base (#3)"] --> E["Équipement arme/armure (#5)"]
        E --> F["Comparaison de stuff (#12)"]
        F --> G["Set bonus"]
    end

    subgraph GEMS["Système de Gemmes"]
        H["Gemmes force/défense (#7)"] --> I["Gemmes combinables"]
        I --> J["Gemmes rares/légendaires"]
        J --> K["Synthèse de gemmes"]
    end

    subgraph ENCH["Enchantements"]
        L["Enchantements basiques (#8)"] --> M["Enchantements élémentaires"]
        M --> N["Enchantements uniques"]
        N --> O["Arbre d'enchantement"]
    end

    subgraph TALENTS["Talents & Sorts"]
        P["Arbre de talents (#9)"] --> Q["Sorts actifs"]
        Q --> R["Synergies talents/sorts"]
        R --> S["Respec / réspécialisation"]
    end

    subgraph PROG["Progression"]
        T["Récompenses & loot (#10)"] --> U["Étages & difficulté (#11)"]
        U --> V["Monnaie & économie"]
        V --> W["Méta-progression / record"]
    end

    subgraph UI["Interface"]
        X["Écran préparation build (#14)"]
    end

    B --> D
    E --> H
    E --> L
    B --> P
    C --> T
    G --> K
    K --> O
    O --> R
    F --> X
    D --> X
    E --> X
    S --> W

    classDef done fill:#1d76db,stroke:#333,stroke-width:2px,color:#fff
    classDef todo fill:#0e8a16,stroke:#333,stroke-width:2px,color:#fff
    classDef backlog fill:#ededed,stroke:#333,stroke-width:2px,color:#000
    classDef idea fill:#f9d0c4,stroke:#333,stroke-width:1px,color:#000,stroke-dasharray: 5 5

    class A,D,E todo
    class C todo
    class H,L,P,T,U,F backlog
    class X backlog
    class I,J,K,M,N,O,Q,R,S,G,V,W idea
```

## Lecture

- **Vert** : à faire (`status/todo`) — le socle du prototype
- **Gris** : backlog priorisable (`status/backlog`)
- **Saumon pointillé** : idées futures, pas encore de ticket

## Ordre de construction recommandé

1. **Socle** : `#4` dégâts → `#3` inventaire → `#5` équipement → `#6` combat (boucle jouable)
2. **Tests** : `#13` en parallèle dès les premiers calculs
3. **Boucle roguelite** : `#10` récompenses → `#11` étages → `#14` écran de build
4. **Optimisation** : `#7` gemmes → `#8` enchantements → `#9` talents → `#12` comparaison
