import { describe, expect, it } from 'vitest';
import type { RunJournalPage } from '../domain/progression/run-journal';
import { getEnemyLore } from './enemy-lore';
import { renderNotebookPage } from './notebook';

function createPage(overrides: Partial<RunJournalPage> = {}): RunJournalPage {
  return {
    depth: 1,
    status: 'victory',
    bossTimeout: false,
    rounds: 12,
    player: {
      attacks: 12,
      rawDamage: 80,
      appliedDamage: 70,
      criticalHits: 2,
      criticalDamage: 16,
      damageTaken: 20,
      damageReduced: 10,
    },
    enemies: {
      attacks: 8,
      rawDamage: 30,
      appliedDamage: 20,
      criticalHits: 0,
      criticalDamage: 0,
      damageTaken: 70,
      damageReduced: 10,
    },
    playerHp: 40,
    playerMaxHp: 60,
    enemyId: 'etage-1-boss',
    enemyName: 'Étage 1 — boss',
    assessment: ['Build validé.', 'Hâte rentable.'],
    levelBefore: 1,
    xpBefore: 10,
    levelAfter: 2,
    xpAfter: 20,
    experienceGained: 40,
    leveledUp: true,
    ...overrides,
  };
}

describe('carnet textuel', () => {
  it('affiche la progression, les totaux, le bilan et la pagination sans dessin', () => {
    const html = renderNotebookPage(createPage(), 2, 3);

    expect(html).toContain('lvl. 1 → 2');
    expect(html).toContain('exp 10/30 → 20/30');
    expect(html).toContain('+40 EXP');
    expect(html).toContain('Niveau supérieur !');
    expect(html).toContain('Bilan des combats');
    expect(html).toContain('Ennemis (cumul)');
    expect(html).toContain('Ce qui a marché / ce qui coince');
    expect(html).toContain('JE VEUX VOIR VOS GEMMES… ET VOS REÇUS !');
    expect(html).toContain('Page 2 / 3');
    expect(html).not.toContain('<svg');
    expect(html).not.toContain('<img');
  });

  it('échappe les textes dynamiques et réutilise le lore par rôle aux étages suivants', () => {
    const html = renderNotebookPage(createPage({
      enemyId: 'autre-ennemi',
      enemyName: '<script>alert("x")</script>',
      assessment: ['<img src=x onerror=alert(1)>'],
    }), 1, 1);
    const deeperLore = getEnemyLore('etage-4-combat-2', 'Ennemi');

    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(deeperLore.name).toBe('Squelette Comptable');
  });

  it('refuse une pagination incohérente', () => {
    expect(() => renderNotebookPage(createPage(), 0, 1)).toThrow(/Pagination/);
    expect(() => renderNotebookPage(createPage(), 2, 1)).toThrow(/Pagination/);
  });
});
