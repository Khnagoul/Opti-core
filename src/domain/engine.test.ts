import { describe, expect, it } from 'vitest';
import { getItemDefinition, isUnlocked } from './content';
import {
  applyEnchant,
  buyOffer,
  chooseReward,
  createCombat,
  createMeta,
  createRun,
  deriveStats,
  learnSpell,
  playRound,
  resolveDefeat,
  resolveVictory,
  socketGem,
  unlockContent,
  upgradeTalent,
} from './engine';
import type { RunState } from './types';

const fixedRandom = () => 0.5;
const noCrit = () => 0.99;

function newRun() {
  const meta = createMeta();
  const run = createRun(meta, fixedRandom);
  return { meta, run };
}

function equippedWeapon(run: RunState): string {
  const uid = run.equipped.arme;
  if (!uid) {
    throw new Error('Arme attendue');
  }
  return uid;
}

describe('optimisation du build', () => {
  it('calcule les statistiques des équipements équipés', () => {
    const { run } = newRun();
    const stats = deriveStats(run);
    expect(stats.attack).toBe(14);
    expect(stats.defense).toBe(4);
    expect(stats.maxHp).toBe(85);
    expect(stats.power).toBeCloseTo(1.05);
  });

  it('sert et retire une gemme sans la perdre', () => {
    const { run } = newRun();
    const weapon = equippedWeapon(run);
    expect(socketGem(run, weapon, 0, 'rubis')).toBe(true);
    expect(deriveStats(run).attack).toBe(17);
    expect(run.gems).toHaveLength(0);
    expect(socketGem(run, weapon, 0, null)).toBe(true);
    expect(deriveStats(run).attack).toBe(14);
    expect(run.gems).toEqual(['rubis']);
  });

  it('remet l’ancien enchantement dans l’inventaire', () => {
    const { run } = newRun();
    const weapon = equippedWeapon(run);
    expect(applyEnchant(run, weapon, 'thorns')).toBe(true);
    expect(run.enchantments).toHaveLength(0);
    expect(applyEnchant(run, weapon, null)).toBe(true);
    expect(run.enchantments).toEqual(['thorns']);
  });

  it('dépense les points de talent et respecte le maximum', () => {
    const { meta, run } = newRun();
    expect(upgradeTalent(run, meta, 'talent-attack')).toBe(true);
    expect(run.talentPoints).toBe(0);
    expect(deriveStats(run).attack).toBe(17);
    expect(upgradeTalent(run, meta, 'talent-attack')).toBe(false);
    expect(run.talents['talent-attack']).toBe(1);
  });

  it('respecte l’étage requis pour apprendre un sort', () => {
    const { meta, run } = newRun();
    meta.fragments = 4;
    run.essence = 99;
    expect(unlockContent(meta, 'nova')).toBe(true);
    expect(learnSpell(run, meta, 'nova')).toBe(false);
    run.floor = 2;
    expect(learnSpell(run, meta, 'nova')).toBe(true);
    expect(run.loadout).toContain('nova');
  });

  it('refuse un achat trop cher puis encaisse le bon prix', () => {
    const { run } = newRun();
    run.shop = [{ id: 'test', kind: 'gem', definitionId: 'rubis', price: 99, sold: false }];
    const essence = run.essence;
    expect(buyOffer(run, 'test')).toBe(false);
    expect(run.essence).toBe(essence);
    run.shop[0].price = 5;
    expect(buyOffer(run, 'test')).toBe(true);
    expect(run.essence).toBe(essence - 5);
    expect(run.gems).toContain('rubis');
    expect(run.shop[0].sold).toBe(true);
  });

  it('débloque durablement un contenu avec des fragments', () => {
    const meta = createMeta();
    meta.fragments = 2;
    expect(isUnlocked(meta.unlocked, 'lame-onde')).toBe(false);
    expect(unlockContent(meta, 'lame-onde')).toBe(true);
    expect(meta.fragments).toBe(0);
    expect(isUnlocked(meta.unlocked, 'lame-onde')).toBe(true);
    expect(unlockContent(meta, 'lame-onde')).toBe(false);
  });
});

describe('boucle de combat', () => {
  it('utilise les sorts dans l’ordre de la rotation', () => {
    const { run } = newRun();
    run.spells.push('nova');
    run.loadout = ['nova', 'etincelle'];
    const combat = createCombat(run);
    const events = playRound(combat, noCrit);
    expect(events[0].spellId).toBe('nova');
    expect(combat.mana).toBe(22);
    expect(combat.spells[0].cooldown).toBe(2);
    playRound(combat, noCrit);
    expect(combat.events.at(-2)?.spellId).toBe('etincelle');
  });

  it('permet de gagner le premier étage avec le build initial', () => {
    const { run } = newRun();
    const combat = createCombat(run);
    let rounds = 0;
    while (combat.status === 'running' && rounds < 20) {
      playRound(combat, noCrit);
      rounds += 1;
    }
    expect(combat.status).toBe('victory');
    expect(rounds).toBeLessThan(10);
  });

  it('distribue une récompense et prépare l’étage suivant', () => {
    const { meta, run } = newRun();
    const combat = createCombat(run);
    combat.enemy.hp = 1;
    playRound(combat, noCrit);
    expect(combat.status).toBe('victory');
    const rewards = resolveVictory(run, meta, combat, fixedRandom);
    expect(rewards).toHaveLength(3);
    expect(run.phase).toBe('reward');
    expect(run.essence).toBe(28);
    expect(meta.bestFloor).toBe(1);
    expect(meta.fragments).toBe(1);
    expect(chooseReward(run, meta, rewards[0].id, fixedRandom)).toBe(true);
    expect(run.floor).toBe(2);
    expect(run.phase).toBe('forge');
    expect(run.shop).toHaveLength(3);
  });

  it('termine la run sur défaite et accorde un fragment de consolation', () => {
    const { meta, run } = newRun();
    const combat = createCombat(run);
    combat.spells = [];
    combat.playerHp = 1;
    combat.enemy.attack = 999;
    combat.enemy.hp = 999;
    combat.enemy.maxHp = 999;
    playRound(combat, noCrit);
    expect(combat.status).toBe('defeat');
    resolveDefeat(run, meta);
    expect(run.phase).toBe('gameover');
    expect(meta.fragments).toBe(1);
  });

  it('ne propose que des contenus débloqués dans le marché', () => {
    const { meta, run } = newRun();
    for (const offer of run.shop) {
      expect(isUnlocked(meta.unlocked, offer.definitionId)).toBe(true);
      if (offer.kind === 'item') {
        expect(getItemDefinition(offer.definitionId).minFloor).toBeLessThanOrEqual(run.floor);
      }
    }
  });
});
