import {
  XP_PER_LEVEL,
  type JournalSideStats,
  type RunJournalPage,
} from '../domain/progression/run-journal';
import { getEnemyLore } from './enemy-lore';

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Readonly<Record<string, string>> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character];
  });
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function renderSideRow(label: string, stats: JournalSideStats): string {
  return `<tr><th scope="row">${escapeHtml(label)}</th><td>${formatNumber(stats.attacks)}</td><td>${formatNumber(stats.rawDamage)}</td><td>${formatNumber(stats.appliedDamage)}</td><td>${formatNumber(stats.criticalHits)}</td><td>${formatNumber(stats.criticalDamage)}</td><td>${formatNumber(stats.damageTaken)}</td><td>${formatNumber(stats.damageReduced)}</td></tr>`;
}

function getStatusLabel(page: RunJournalPage): string {
  if (page.status === 'victory') {
    return 'Victoire';
  }
  return page.bossTimeout ? 'Défaite — limite de rounds du boss' : 'Défaite — joueur à 0 PV';
}

export function renderNotebookPage(
  page: RunJournalPage,
  pageNumber: number,
  totalPages: number,
): string {
  if (!Number.isInteger(pageNumber) || !Number.isInteger(totalPages)
    || pageNumber < 1 || totalPages < 1 || pageNumber > totalPages) {
    throw new Error('Pagination du carnet invalide');
  }

  const lore = getEnemyLore(page.enemyId, page.enemyName);
  const levelUp = page.leveledUp ? '<span class="notebook-level-up">Niveau supérieur !</span>' : '';
  const assessment = page.assessment.map((note) => `<li>${escapeHtml(note)}</li>`).join('');

  return `<article class="notebook-page" data-status="${escapeHtml(page.status)}">
  <header class="notebook-header">
    <div>
      <p class="notebook-kicker">CARNET DE RUN · ÉTAGE ${formatNumber(page.depth)}</p>
      <h2>${escapeHtml(lore.name)}</h2>
      <p class="notebook-subtitle">${escapeHtml(page.enemyName)}</p>
    </div>
    <div class="notebook-level" aria-label="Progression du personnage">
      <span class="notebook-character">Personnage</span>
      <strong>lvl. ${formatNumber(page.levelBefore)} → ${formatNumber(page.levelAfter)}</strong>
      <span>exp ${formatNumber(page.xpBefore)}/${XP_PER_LEVEL} → ${formatNumber(page.xpAfter)}/${XP_PER_LEVEL}</span>
      <span>+${formatNumber(page.experienceGained)} EXP</span>
      ${levelUp}
    </div>
  </header>
  <section class="notebook-summary" aria-label="Résumé de l’étage">
    <p><strong>Résultat :</strong> ${escapeHtml(getStatusLabel(page))}</p>
    <p><strong>Rounds :</strong> ${formatNumber(page.rounds)}</p>
    <p><strong>PV finaux :</strong> ${formatNumber(page.playerHp)} / ${formatNumber(page.playerMaxHp)}</p>
  </section>
  <section class="notebook-stats">
    <h3>Bilan des combats</h3>
    <div class="notebook-table-wrapper">
      <table>
        <thead><tr><th scope="col">Côté</th><th scope="col">Attaques</th><th scope="col">Bruts</th><th scope="col">Appliqués</th><th scope="col">Critiques</th><th scope="col">Dégâts crit.</th><th scope="col">Subis</th><th scope="col">Réduits</th></tr></thead>
        <tbody>${renderSideRow('Joueur', page.player)}${renderSideRow('Ennemis (cumul)', page.enemies)}</tbody>
      </table>
    </div>
  </section>
  <section class="notebook-assessment">
    <h3>Ce qui a marché / ce qui coince</h3>
    <ul>${assessment}</ul>
  </section>
  <section class="notebook-lore">
    <h3>Parole de l’adversaire</h3>
    <blockquote>« ${escapeHtml(lore.quote)} »</blockquote>
    <p>${escapeHtml(lore.lore)}</p>
  </section>
  <footer class="notebook-footer">Page ${pageNumber} / ${totalPages}</footer>
</article>`;
}
