import './style.css';
import {
  ALL_CONTENT,
  SPELLS,
  TALENTS,
  getDefinition,
  getEnchantDefinition,
  getGemDefinition,
  getItemDefinition,
  isUnlocked,
} from './domain/content';
import {
  applyEnchant,
  buyOffer,
  chooseReward,
  createCombat,
  createEnemy,
  createRun,
  deriveStats,
  equipItem,
  getBuildScore,
  learnSpell,
  moveSpell,
  playRound,
  rerollShop,
  resolveDefeat,
  resolveVictory,
  socketGem,
  toggleSpell,
  unlockContent,
  upgradeTalent,
} from './domain/engine';
import { loadMeta, saveMeta } from './domain/save';
import type { CombatState, ContentDefinition, ItemInstance, Slot } from './domain/types';
import { ArenaScene } from './game/scene';
import type { ScenePhase } from './game/scene';
import { RARITY_LABELS, SLOT_LABELS, contentDetails, rarityOf, statChips } from './ui/helpers';

type Tab = 'stuff' | 'talents' | 'spells' | 'market' | 'nexus';

const root = document.querySelector<HTMLDivElement>('#app');
if (!root) {
  throw new Error('Racine application introuvable');
}

let meta = loadMeta();
let run = createRun(meta);
let combat: CombatState | null = null;
let activeTab: Tab = 'stuff';
let combatTimer: number | undefined;
let combatSpeed = 1;
let notice = '';
let noticeTimeout: number | undefined;
let runId = 0;
let sceneKey = '';
let scenePhase: ScenePhase | '' = '';
let scene: ArenaScene | null = null;

saveMeta(meta);

root.innerHTML = `
  <div class="app-shell">
    <header id="topbar" class="topbar"></header>
    <main class="game-layout">
      <aside id="hero-panel" class="panel hero-panel"></aside>
      <section class="center-column">
        <div id="arena" class="arena">
          <div id="scene" class="scene"></div>
          <div id="arena-hud" class="arena-hud"></div>
          <div id="overlay" class="overlay"></div>
        </div>
        <div id="action-bar" class="action-bar"></div>
        <section id="combat-log" class="panel combat-log"></section>
      </section>
      <aside id="optimization-panel" class="panel optimization-panel"></aside>
    </main>
    <footer class="footer"><span>OPTI CORE // PROTOTYPE</span><span>Les runs sont éphémères. Les déblocages sont locaux.</span></footer>
    <div id="toast" class="toast" role="status"></div>
  </div>
`;

function element<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) {
    throw new Error(`Élément introuvable : ${id}`);
  }
  return found as T;
}

const sceneHost = element<HTMLDivElement>('scene');
try {
  scene = new ArenaScene(sceneHost);
} catch {
  sceneHost.innerHTML = '<div class="webgl-fallback"><strong>Mode arène simplifié</strong><span>WebGL est indisponible, mais le jeu reste jouable.</span></div>';
}

function canEdit(): boolean {
  return !combat && run.phase === 'forge';
}

function combatRunning(): boolean {
  return combat?.status === 'running';
}

function kindLabel(definition: ContentDefinition): string {
  const labels: Record<ContentDefinition['kind'], string> = {
    item: 'Objet',
    gem: 'Gemme',
    enchant: 'Enchantement',
    talent: 'Talent',
    spell: 'Sort',
  };
  return labels[definition.kind];
}

function healthBar(current: number, max: number, className = ''): string {
  const percent = Math.max(0, Math.min(100, (current / Math.max(1, max)) * 100));
  return `<div class="health-bar ${className}"><span style="width:${percent}%"></span></div>`;
}

function notify(message: string): void {
  notice = message;
  if (noticeTimeout !== undefined) {
    window.clearTimeout(noticeTimeout);
  }
  renderToast();
  noticeTimeout = window.setTimeout(() => {
    notice = '';
    renderToast();
  }, 2400);
}

function stopCombatTimer(): void {
  if (combatTimer !== undefined) {
    window.clearInterval(combatTimer);
    combatTimer = undefined;
  }
}

function scheduleCombat(): void {
  stopCombatTimer();
  if (combatRunning()) {
    combatTimer = window.setInterval(advanceCombat, 900 / combatSpeed);
  }
}

function startBattle(): void {
  if (!canEdit()) {
    return;
  }
  combat = createCombat(run);
  scheduleCombat();
  render();
}

function advanceCombat(): void {
  if (!combat || combat.status !== 'running') {
    stopCombatTimer();
    return;
  }
  const events = playRound(combat);
  scene?.playEvents(events);
  const status = combat.status as CombatState['status'];
  if (status === 'victory') {
    stopCombatTimer();
    resolveVictory(run, meta, combat);
    saveMeta(meta);
  } else if (status === 'defeat') {
    stopCombatTimer();
    resolveDefeat(run, meta);
    saveMeta(meta);
  }
  render();
}

function newRun(): void {
  stopCombatTimer();
  combat = null;
  combatSpeed = 1;
  runId += 1;
  run = createRun(meta);
  activeTab = 'stuff';
  sceneKey = '';
  saveMeta(meta);
  notify('Nouvelle run initialisée. Le Nexus conserve tes déblocages.');
  render();
}

function currentScenePhase(): ScenePhase {
  if (run.phase === 'reward' || run.phase === 'gameover') {
    return run.phase;
  }
  return combat ? 'combat' : 'forge';
}

function syncScene(): void {
  if (!scene) {
    return;
  }
  const nextKey = `${runId}:${run.floor}`;
  if (sceneKey !== nextKey) {
    scene.setFloor(run.floor, createEnemy(run.floor));
    sceneKey = nextKey;
    scenePhase = '';
  }
  const nextPhase = currentScenePhase();
  if (scenePhase !== nextPhase) {
    scene.setPhase(nextPhase);
    scenePhase = nextPhase;
  }
}

function renderTopbar(): void {
  element<HTMLElement>('topbar').innerHTML = `
    <div class="brand"><span class="brand-mark">O//C</span><div><strong>OPTI CORE</strong><small>PROTOCOLE D’OPTIMISATION</small></div></div>
    <div class="resource-bar">
      <div class="resource"><small>ÉTAGE</small><strong>${run.floor}</strong></div>
      <div class="resource"><small>RECORD</small><strong>${meta.bestFloor}</strong></div>
      <div class="resource essence"><small>ESSENCE</small><strong>◆ ${run.essence}</strong></div>
      <div class="resource talent"><small>TALENTS</small><strong>✦ ${run.talentPoints}</strong></div>
      <div class="resource fragments"><small>FRAGMENTS</small><strong>⬡ ${meta.fragments}</strong></div>
    </div>
  `;
}

function renderHero(): void {
  const stats = deriveStats(run);
  const currentHp = combat ? combat.playerHp : run.hp;
  const maxHp = combat ? combat.playerMaxHp : stats.maxHp;
  const equipment = (Object.entries(SLOT_LABELS) as [Slot, string][]).map(([slot, label]) => {
    const uid = run.equipped[slot];
    const item = run.items.find((candidate) => candidate.uid === uid);
    const definition = item ? getItemDefinition(item.definitionId) : null;
    return `<div class="equipment-line"><span>${label}</span><strong class="rarity-text-${definition ? rarityOf(definition) : 'commun'}">${definition?.name ?? 'Vide'}</strong></div>`;
  }).join('');

  element<HTMLElement>('hero-panel').innerHTML = `
    <div class="panel-heading"><span>01</span><h2>CORE</h2></div>
    <div class="core-orb"><div></div><span>${getBuildScore(run)}</span><small>INDICE DE BUILD</small></div>
    <div class="vitals">
      <div class="vital-label"><span>INTÉGRITÉ</span><strong>${Math.ceil(currentHp)} / ${maxHp}</strong></div>
      ${healthBar(currentHp, maxHp, 'hp-bar')}
      ${combat ? `<div class="vital-label mana-label"><span>MANA</span><strong>${Math.floor(combat.mana)} / ${combat.maxMana}</strong></div>${healthBar(combat.mana, combat.maxMana, 'mana-bar')}` : ''}
      ${combat && combat.shield > 0 ? `<div class="shield-label">◇ Bouclier : ${combat.shield}</div>` : ''}
    </div>
    <div class="stats-grid">
      <div><small>ATTAQUE</small><strong>${Math.round(stats.attack)}</strong></div>
      <div><small>DÉFENSE</small><strong>${Math.round(stats.defense)}</strong></div>
      <div><small>CRITIQUE</small><strong>${Math.round(stats.crit * 100)}<em>%</em></strong></div>
      <div><small>HÂTE</small><strong>${Math.round(stats.haste)}</strong></div>
      <div><small>PUISSANCE</small><strong>${Math.round(stats.power * 100)}<em>%</em></strong></div>
      <div><small>PV MAX</small><strong>${stats.maxHp}</strong></div>
    </div>
    <div class="equipment-list">${equipment}</div>
    <p class="panel-tip">Seuls les objets équipés et leurs gemmes alimentent le Core.</p>
  `;
}

function renderArenaHud(): void {
  const enemy = combat?.enemy ?? createEnemy(run.floor);
  const currentHp = combat ? enemy.hp : enemy.maxHp;
  element<HTMLElement>('arena-hud').innerHTML = `
    <div class="arena-topline"><span>ÉTAGE ${String(run.floor).padStart(2, '0')}</span><span>${run.floor % 5 === 0 ? '◈ BOSS' : '◇ ARÈNE'}</span></div>
    <div class="enemy-hud"><div><small>${combat ? 'CIBLE ACTIVE' : 'PROCHAINE CIBLE'}</small><strong>${enemy.name}</strong></div><span>${Math.ceil(currentHp)} / ${enemy.maxHp}</span></div>
    ${healthBar(currentHp, enemy.maxHp, 'enemy-bar')}
    ${combat ? `<div class="round-badge">ROUND ${combat.round}</div>` : ''}
  `;
}

function renderOverlay(): void {
  const overlay = element<HTMLElement>('overlay');
  if (run.phase === 'reward') {
    overlay.innerHTML = `
      <div class="overlay-card reward-overlay">
        <span class="eyebrow">ÉTAGE ${run.cleared} VALIDÉ</span>
        <h2>Choisis ton butin</h2>
        <p>Une seule récompense. Les deux autres sont perdues.</p>
        <div class="reward-grid">
          ${run.rewards.map((reward) => {
            const definition = getDefinition(reward.definitionId);
            const rarity = rarityOf(definition);
            return `<article class="reward-card rarity-border-${rarity}"><span class="rarity rarity-${rarity}">${RARITY_LABELS[rarity]}</span><small>${kindLabel(definition)}</small><h3>${definition.name}</h3>${contentDetails(definition)}<button class="secondary-button" data-action="reward" data-id="${reward.id}">Prendre</button></article>`;
          }).join('')}
        </div>
        <div class="reward-summary">+${10 + run.cleared * 4} ◆ essence · +1 ✦ talent · +${1 + Math.floor(run.cleared / 3)} ⬡ fragment${run.cleared >= 3 ? 's' : ''}</div>
      </div>
    `;
  } else if (run.phase === 'gameover') {
    overlay.innerHTML = `
      <div class="overlay-card gameover-overlay">
        <span class="eyebrow">CORE FRACTURÉ</span>
        <h2>Run terminée</h2>
        <p>Ton build a atteint l’étage <strong>${run.floor}</strong>. Les fragments permettent de débloquer de nouvelles options, même après un échec.</p>
        <div class="gameover-stats"><div><small>RECORD</small><strong>${meta.bestFloor}</strong></div><div><small>VICTOIRES</small><strong>${meta.victories}</strong></div><div><small>FRAGMENTS</small><strong>${meta.fragments}</strong></div></div>
        <button class="primary-button" data-action="new-run">Relancer une run →</button>
      </div>
    `;
  } else if (!combat && run.floor === 1 && run.cleared === 0) {
    overlay.innerHTML = '<div class="arena-caption"><strong>À toi de breaker le Core.</strong><span>Sertis une gemme, choisis un talent, puis lance le combat.</span></div>';
  } else {
    overlay.innerHTML = '';
  }
}

function renderActionBar(): void {
  const actionBar = element<HTMLElement>('action-bar');
  if (combatRunning() && combat) {
    actionBar.innerHTML = `<div class="combat-status"><span class="pulse-dot"></span><div><strong>Combat automatique</strong><small>La rotation utilise tes sorts par ordre de priorité.</small></div></div><button class="secondary-button speed-button" data-action="speed">Vitesse ×${combatSpeed}</button>`;
  } else if (run.phase === 'reward') {
    actionBar.innerHTML = '<div class="combat-status"><div><strong>Récompense en attente</strong><small>Choisis une carte dans l’arène pour continuer.</small></div></div>';
  } else if (run.phase === 'gameover') {
    actionBar.innerHTML = '<button class="primary-button" data-action="new-run">Nouvelle run →</button>';
  } else {
    actionBar.innerHTML = `<div class="combat-status"><div><strong>Phase d’optimisation</strong><small>Chaque ressource dépensée doit servir ton prochain combat.</small></div></div><button class="primary-button" data-action="start">Lancer l’étage ${run.floor} <span>→</span></button>`;
  }
}

function renderLog(): void {
  const events = combat?.events ?? [];
  element<HTMLElement>('combat-log').innerHTML = `
    <div class="log-heading"><span>JOURNAL</span><small>${combat ? `ROUND ${combat.round}` : 'EN VEILLE'}</small></div>
    <div class="log-lines">
      ${events.length ? events.slice(-7).map((event) => `<p class="log-${event.type}"><span>›</span>${event.message}</p>`).join('') : '<p><span>01</span>Équipe ton stuff et sertis tes gemmes.</p><p><span>02</span>Les sorts suivent l’ordre de ta rotation.</p><p><span>03</span>Les échecs rapportent aussi des fragments.</p>'}
    </div>
  `;
}

function gemOptions(current: string | null): string {
  const ids = [...new Set([...run.gems, ...(current ? [current] : [])])];
  return `<option value="">— vide —</option>${ids.map((id) => {
    const definition = getGemDefinition(id);
    const count = run.gems.filter((gemId) => gemId === id).length;
    const suffix = current === id && count === 0 ? ' (serti)' : count > 1 ? ` ×${count}` : '';
    return `<option value="${id}" ${current === id ? 'selected' : ''}>${definition.name}${suffix}</option>`;
  }).join('')}`;
}

function enchantOptions(current: string | null): string {
  const ids = [...new Set([...run.enchantments, ...(current ? [current] : [])])];
  return `<option value="">— aucun —</option>${ids.map((id) => {
    const definition = getEnchantDefinition(id);
    const count = run.enchantments.filter((enchantId) => enchantId === id).length;
    const suffix = current === id && count === 0 ? ' (appliqué)' : count > 1 ? ` ×${count}` : '';
    return `<option value="${id}" ${current === id ? 'selected' : ''}>${definition.name}${suffix}</option>`;
  }).join('')}`;
}

function renderItemCard(item: ItemInstance): string {
  const definition = getItemDefinition(item.definitionId);
  const rarity = rarityOf(definition);
  const equipped = Object.values(run.equipped).includes(item.uid);
  const disabled = canEdit() ? '' : 'disabled';
  return `
    <article class="item-card rarity-border-${rarity} ${equipped ? 'is-equipped' : ''}">
      <div class="item-card-header"><div><small>${SLOT_LABELS[definition.slot]}</small><h3>${definition.name}</h3></div><span class="rarity rarity-${rarity}">${RARITY_LABELS[rarity]}</span></div>
      <div class="stat-chips">${statChips(definition.stats)}</div>
      <div class="socket-list">
        ${item.gems.map((gemId, index) => `<label class="select-row"><span>◇ Socket ${index + 1}</span><select data-action="socket" data-uid="${item.uid}" data-index="${index}" ${disabled}>${gemOptions(gemId)}</select></label>`).join('')}
        <label class="select-row"><span>✦ Enchantement</span><select data-action="enchant" data-uid="${item.uid}" ${disabled}>${enchantOptions(item.enchantId)}</select></label>
      </div>
      <button class="secondary-button equip-button" data-action="equip" data-id="${item.uid}" ${equipped || !canEdit() ? 'disabled' : ''}>${equipped ? '✓ Équipé' : 'Équiper'}</button>
    </article>
  `;
}

function renderStuff(): string {
  const sortedItems = [...run.items].sort((left, right) => {
    const leftEquipped = Object.values(run.equipped).includes(left.uid) ? 1 : 0;
    const rightEquipped = Object.values(run.equipped).includes(right.uid) ? 1 : 0;
    return rightEquipped - leftEquipped;
  });
  const gemSummary = [...new Set(run.gems)].map((id) => `${getGemDefinition(id).name} ×${run.gems.filter((gemId) => gemId === id).length}`).join(' · ') || 'Aucune gemme libre';
  const enchantSummary = [...new Set(run.enchantments)].map((id) => `${getEnchantDefinition(id).name} ×${run.enchantments.filter((enchantId) => enchantId === id).length}`).join(' · ') || 'Aucun enchantement libre';
  return `
    <div class="tab-intro"><strong>Inventaire</strong><span>${run.items.length} objets</span></div>
    <div class="inventory-summary"><p><span>Gemmes libres</span>${gemSummary}</p><p><span>Enchantements libres</span>${enchantSummary}</p></div>
    <div class="card-list">${sortedItems.map(renderItemCard).join('')}</div>
  `;
}

function renderTalents(): string {
  const unlocked = TALENTS.filter((talent) => isUnlocked(meta.unlocked, talent.id));
  return `
    <div class="tab-intro"><strong>Talents</strong><span>${run.talentPoints} point${run.talentPoints > 1 ? 's' : ''} disponible${run.talentPoints > 1 ? 's' : ''}</span></div>
    <p class="tab-help">Un point est gagné à chaque étage validé. Les rangs sont réinitialisés à la fin de la run.</p>
    <div class="card-list">${unlocked.map((talent) => {
      const rank = run.talents[talent.id] ?? 0;
      const maxed = rank >= talent.maxRank;
      return `<article class="compact-card"><div class="item-card-header"><div><small>TALENT</small><h3>${talent.name}</h3></div><span class="rank-label">${rank}/${talent.maxRank}</span></div><div class="rank-pips">${Array.from({ length: talent.maxRank }, (_, index) => `<span class="${index < rank ? 'filled' : ''}"></span>`).join('')}</div><p class="content-description">${talent.description}</p><button class="secondary-button" data-action="talent" data-id="${talent.id}" ${!canEdit() || run.talentPoints < 1 || maxed ? 'disabled' : ''}>${maxed ? 'Rang maximum' : '+ 1 point de talent'}</button></article>`;
    }).join('')}</div>
    <button class="text-button" data-action="tab" data-id="nexus">Voir les talents à débloquer →</button>
  `;
}

function renderSpells(): string {
  const unlocked = SPELLS.filter((spell) => isUnlocked(meta.unlocked, spell.id));
  return `
    <div class="tab-intro"><strong>Rotation</strong><span>${run.loadout.length}/3 sorts équipés</span></div>
    <p class="tab-help">Le premier sort utilisable est lancé. Utilise les flèches pour changer les priorités.</p>
    <div class="card-list">${unlocked.map((spell) => {
      const known = run.spells.includes(spell.id);
      const rotationIndex = run.loadout.indexOf(spell.id);
      const equipped = rotationIndex !== -1;
      return `<article class="compact-card ${equipped ? 'is-equipped' : ''}"><div class="item-card-header"><div><small>${equipped ? `PRIORITÉ ${rotationIndex + 1}` : known ? 'CONNU' : 'À APPRENDRE'}</small><h3>${spell.name}</h3></div><span class="mana-cost">${spell.mana} mana</span></div>${contentDetails(spell)}<div class="spell-actions">${known ? `<button class="secondary-button" data-action="toggle-spell" data-id="${spell.id}" ${!canEdit() || (!equipped && run.loadout.length >= 3) ? 'disabled' : ''}>${equipped ? 'Retirer' : 'Équiper'}</button>` : `<button class="secondary-button" data-action="learn" data-id="${spell.id}" ${!canEdit() || run.essence < spell.price || run.floor < spell.minFloor ? 'disabled' : ''}>${run.floor < spell.minFloor ? `Étage ${spell.minFloor} requis` : `Apprendre · ${spell.price} ◆`}</button>`}${equipped ? `<button class="icon-button" data-action="move-spell" data-id="${spell.id}" data-offset="-1" ${!canEdit() || rotationIndex === 0 ? 'disabled' : ''} aria-label="Monter ${spell.name}">↑</button><button class="icon-button" data-action="move-spell" data-id="${spell.id}" data-offset="1" ${!canEdit() || rotationIndex === run.loadout.length - 1 ? 'disabled' : ''} aria-label="Descendre ${spell.name}">↓</button>` : ''}</div></article>`;
    }).join('')}</div>
  `;
}

function renderMarket(): string {
  return `
    <div class="tab-intro"><strong>Marché du vide</strong><span>◆ ${run.essence} essence</span></div>
    <p class="tab-help">Stock limité. Les prix sont payés avec l’essence de la run.</p>
    <div class="card-list">${run.shop.map((offer) => {
      const definition = getDefinition(offer.definitionId);
      const rarity = rarityOf(definition);
      return `<article class="compact-card rarity-border-${rarity}"><div class="item-card-header"><div><small>${kindLabel(definition)}</small><h3>${definition.name}</h3></div><span class="rarity rarity-${rarity}">${RARITY_LABELS[rarity]}</span></div>${contentDetails(definition)}<button class="secondary-button" data-action="buy" data-id="${offer.id}" ${!canEdit() || offer.sold || run.essence < offer.price ? 'disabled' : ''}>${offer.sold ? 'Vendu' : `Acheter · ${offer.price} ◆`}</button></article>`;
    }).join('')}</div>
    <button class="secondary-button reroll-button" data-action="reroll" ${!canEdit() || run.essence < run.rerollCost ? 'disabled' : ''}>Relancer le marché · ${run.rerollCost} ◆</button>
  `;
}

function renderNexus(): string {
  const locked = ALL_CONTENT.filter((definition) => definition.unlockCost > 0 && !isUnlocked(meta.unlocked, definition.id)).sort((left, right) => left.unlockCost - right.unlockCost);
  return `
    <div class="tab-intro"><strong>Nexus permanent</strong><span>⬡ ${meta.fragments} fragments</span></div>
    <div class="meta-grid"><div><small>RUNS</small><strong>${meta.runs}</strong></div><div><small>VICTOIRES</small><strong>${meta.victories}</strong></div><div><small>RECORD</small><strong>${meta.bestFloor}</strong></div><div><small>DÉBLOCAGES</small><strong>${meta.unlocked.length}/${ALL_CONTENT.length}</strong></div></div>
    <p class="tab-help">Les fragments survivent aux défaites. Un contenu débloqué rejoint les futurs marchés et butins ; les sorts doivent encore être appris avec de l’essence.</p>
    <div class="card-list">${locked.length ? locked.map((definition) => {
      const rarity = rarityOf(definition);
      return `<article class="compact-card locked-card rarity-border-${rarity}"><div class="item-card-header"><div><small>${kindLabel(definition)}${definition.minFloor > 0 ? ` · ÉTAGE ${definition.minFloor}+` : ''}</small><h3>${definition.name}</h3></div><span class="fragment-cost">⬡ ${definition.unlockCost}</span></div>${contentDetails(definition)}<button class="secondary-button" data-action="unlock" data-id="${definition.id}" ${combatRunning() || meta.fragments < definition.unlockCost ? 'disabled' : ''}>Débloquer · ${definition.unlockCost} ⬡</button></article>`;
    }).join('') : '<div class="empty-state"><strong> Nexus complètement éveillé</strong><span>Tous les contenus sont débloqués.</span></div>'}</div>
  `;
}

function renderOptimization(): void {
  const tabs: [Tab, string][] = [['stuff', 'Stuff'], ['talents', 'Talents'], ['spells', 'Sorts'], ['market', 'Marché'], ['nexus', 'Nexus']];
  const content = activeTab === 'stuff' ? renderStuff() : activeTab === 'talents' ? renderTalents() : activeTab === 'spells' ? renderSpells() : activeTab === 'market' ? renderMarket() : renderNexus();
  element<HTMLElement>('optimization-panel').innerHTML = `
    <div class="panel-heading"><span>02</span><h2>OPTIMISATION</h2></div>
    <div class="tabs">${tabs.map(([id, label]) => `<button class="${activeTab === id ? 'active' : ''}" data-action="tab" data-id="${id}">${label}</button>`).join('')}</div>
    <div class="tab-content">${content}</div>
  `;
}

function renderToast(): void {
  const toast = element<HTMLElement>('toast');
  toast.textContent = notice;
  toast.classList.toggle('visible', Boolean(notice));
}

function render(): void {
  renderTopbar();
  renderHero();
  renderArenaHud();
  renderOverlay();
  renderActionBar();
  renderLog();
  renderOptimization();
  renderToast();
  syncScene();
}

root.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-action]');
  if (!button) {
    return;
  }
  const action = button.dataset.action;
  const id = button.dataset.id ?? '';
  if (action === 'tab') {
    activeTab = id as Tab;
  } else if (action === 'start') {
    startBattle();
    return;
  } else if (action === 'new-run') {
    newRun();
    return;
  } else if (action === 'speed') {
    combatSpeed = combatSpeed === 1 ? 2 : 1;
    scheduleCombat();
  } else if (action === 'reward') {
    if (chooseReward(run, meta, id)) {
      combat = null;
      activeTab = 'stuff';
    }
  } else if (action === 'unlock') {
    if (unlockContent(meta, id)) {
      saveMeta(meta);
      notify(`${getDefinition(id).name} rejoint le Nexus.`);
    } else {
      notify('Fragments insuffisants ou contenu déjà débloqué.');
    }
  } else if (!canEdit()) {
    return;
  } else if (action === 'equip') {
    equipItem(run, id);
  } else if (action === 'buy') {
    if (!buyOffer(run, id)) {
      notify('Achat impossible : essence ou stock insuffisant.');
    }
  } else if (action === 'reroll') {
    if (!rerollShop(run, meta, Math.random)) {
      notify('Pas assez d’essence pour relancer le marché.');
    }
  } else if (action === 'talent') {
    if (!upgradeTalent(run, meta, id)) {
      notify('Point de talent indisponible ou rang maximum atteint.');
    }
  } else if (action === 'learn') {
    if (!learnSpell(run, meta, id)) {
      notify('Apprentissage impossible : essence ou étage requis insuffisant.');
    }
  } else if (action === 'toggle-spell') {
    if (!toggleSpell(run, id)) {
      notify('Rotation pleine : trois sorts maximum.');
    }
  } else if (action === 'move-spell') {
    moveSpell(run, id, Number(button.dataset.offset));
  }
  render();
});

root.addEventListener('change', (event) => {
  const select = (event.target as HTMLElement).closest<HTMLSelectElement>('select[data-action]');
  if (!select || !canEdit()) {
    return;
  }
  const uid = select.dataset.uid ?? '';
  if (select.dataset.action === 'socket') {
    if (!socketGem(run, uid, Number(select.dataset.index), select.value || null)) {
      notify('Cette gemme n’est plus disponible.');
    }
  } else if (select.dataset.action === 'enchant') {
    if (!applyEnchant(run, uid, select.value || null)) {
      notify('Cet enchantement n’est plus disponible.');
    }
  }
  render();
});

window.addEventListener('beforeunload', () => {
  stopCombatTimer();
  scene?.dispose();
});

render();
