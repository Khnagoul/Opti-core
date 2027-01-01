import './style.css';
import type { FloorDefinition, FloorPlayerBuild } from './domain/progression/floors';
import {
  createRunJournalPage,
  XP_PER_LEVEL,
  type RunJournalPage,
} from './domain/progression/run-journal';
import { runFloor, type FloorRunResult } from './domain/progression/run-floor';
import {
  prepareInitialRun,
  prepareNextRunFloor,
} from './domain/progression/run-scenario';
import {
  createJournalFrames,
  getCombatStartPlayerHp,
  type JournalFrame,
} from './ui/journal';
import { renderNotebookPage } from './ui/notebook';
import { renderInventoryPanel } from './ui/inventory';
import {
  addContentToInventory,
  createInventory,
  getInventoryEntries,
  removeFromInventory,
  type Inventory,
} from './domain/inventory/inventory';
import {
  applyEnchantmentToLoadout,
  createLoadout,
  removeEnchantmentFromLoadout,
  socketGemInLoadout,
  unsocketGemFromLoadout,
  type Loadout,
} from './domain/equipment/loadout';
import { getLoadoutStats } from './domain/shared/equipment';
import { calculateStats } from './domain/shared/stats';
import { createFloorPlayerSnapshot } from './domain/progression/floors';
import { renderPreparationPanel } from './ui/preparation';
import { renderRewardPanel } from './ui/rewards';
import {
  createFloorRewardOffers,
  createStarterOffers,
  pickReward,
  type RewardOffer,
} from './domain/loot/rewards';
import { GEMS } from './data';

const root = document.querySelector<HTMLDivElement>('#app');

if (!root) {
  throw new Error('Racine application introuvable');
}

root.innerHTML = `
  <main class="app">
    <header class="header">
      <p class="eyebrow">OPTI // CORE</p>
      <h1>Journal de run</h1>
      <p>Rejeu du résultat complet de <code>runFloor</code> et carnet textuel persistant pendant la run.</p>
    </header>

    <section class="controls" aria-label="Contrôles de la démonstration">
      <div class="control-field">
        <label for="healing">Soins entre les combats</label>
        <input id="healing" type="number" min="0" step="1" value="0" />
      </div>
      <button id="run" type="button">Lancer l’étage</button>
      <button id="toggle" type="button" disabled>Pause</button>
      <button id="replay" type="button" disabled>Rejouer</button>
      <button id="close-floor" type="button" disabled>Clore dans le carnet</button>
      <button id="next-floor" type="button" disabled>Étage suivant</button>
      <button id="new-run" type="button">Nouvelle run</button>
      <p class="hint">0 conserve l’attrition. 1000 restaure les PV entre les combats pour la démonstration. Le carnet se remplit après la fin du rejeu.</p>
    </section>

    <p id="run-progress" class="run-progress"></p>
    <p id="status" class="status" role="status">Choisis les soins puis lance l’étage.</p>

    <section id="reward-section" aria-label="Récompenses" hidden>
      <div id="reward-panel"></div>
    </section>

    <section class="combatants" aria-label="PV des combattants">
      <article class="combatant">
        <h2 id="player-name">Joueur</h2>
        <progress id="player-hp" max="1" value="0"></progress>
        <p id="player-hp-label">—</p>
      </article>
      <article class="combatant">
        <h2 id="enemy-name">Ennemi</h2>
        <progress id="enemy-hp" max="1" value="0"></progress>
        <p id="enemy-hp-label">—</p>
      </article>
    </section>

    <section class="journal-section" aria-label="Journal des actions">
      <h2>Journal des actions</h2>
      <ol id="journal" class="journal"></ol>
    </section>

    <section id="preparation-section" class="preparation-section" aria-label="Préparation de l’étage" hidden>
      <h2 id="preparation-title">Préparation</h2>
      <div id="preparation" class="preparation"></div>
    </section>

    <section class="inventory-section" aria-label="Inventaire">
      <div class="inventory-toolbar">
        <h2>Inventaire</h2>
        <button id="loot-demo" type="button">Ajouter un objet (démo)</button>
      </div>
      <div id="inventory" class="inventory"></div>
    </section>

    <section id="notebook-section" class="notebook-section" aria-label="Carnet de run" hidden>
      <div class="notebook-toolbar">
        <button id="previous-page" type="button">Page précédente</button>
        <span id="page-label" class="page-label"></span>
        <button id="next-page" type="button">Page suivante</button>
      </div>
      <div id="notebook" class="notebook"></div>
    </section>
  </main>
`;

function getElement<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Élément #${id} introuvable`);
  }
  return element as T;
}

const healingInput = getElement<HTMLInputElement>('healing');
const runButton = getElement<HTMLButtonElement>('run');
const toggleButton = getElement<HTMLButtonElement>('toggle');
const replayButton = getElement<HTMLButtonElement>('replay');
const closeFloorButton = getElement<HTMLButtonElement>('close-floor');
const nextFloorButton = getElement<HTMLButtonElement>('next-floor');
const newRunButton = getElement<HTMLButtonElement>('new-run');
const previousPageButton = getElement<HTMLButtonElement>('previous-page');
const nextPageButton = getElement<HTMLButtonElement>('next-page');
const statusElement = getElement<HTMLParagraphElement>('status');
const runProgressElement = getElement<HTMLParagraphElement>('run-progress');
const playerName = getElement<HTMLHeadingElement>('player-name');
const enemyName = getElement<HTMLHeadingElement>('enemy-name');
const playerHpElement = getElement<HTMLProgressElement>('player-hp');
const enemyHpElement = getElement<HTMLProgressElement>('enemy-hp');
const playerHpLabel = getElement<HTMLParagraphElement>('player-hp-label');
const enemyHpLabel = getElement<HTMLParagraphElement>('enemy-hp-label');
const journalElement = getElement<HTMLOListElement>('journal');
const notebookSection = getElement<HTMLElement>('notebook-section');
const notebookElement = getElement<HTMLDivElement>('notebook');
const pageLabel = getElement<HTMLSpanElement>('page-label');
const inventoryElement = getElement<HTMLDivElement>('inventory');
const lootDemoButton = getElement<HTMLButtonElement>('loot-demo');
const preparationSection = getElement<HTMLElement>('preparation-section');
const preparationTitle = getElement<HTMLHeadingElement>('preparation-title');
const preparationElement = getElement<HTMLDivElement>('preparation');
const rewardSection = getElement<HTMLElement>('reward-section');
const rewardPanel = getElement<HTMLDivElement>('reward-panel');

let floor: FloorDefinition | null = null;
let runBuild: FloorPlayerBuild | null = null;
let result: FloorRunResult | null = null;
let frames: JournalFrame[] = [];
let frameIndex = 0;
let healing = 0;
let timer: number | undefined;
let currentCombatIndex = 0;
let playerHp = 0;
let enemyHp = 0;
let pages: RunJournalPage[] = [];
let pageIndex = 0;
let level = 1;
let xp = 10;
let pageRecorded = false;
let replayFinished = false;
let paused = false;
let inventory: Inventory = createInventory();
let loadout: Loadout = createLoadout([]);
let starterOffers: readonly RewardOffer[] = [];
let starterIndex = 0;
let floorRewardOffers: readonly RewardOffer[] = [];
let floorRewardContext = '';
let starterDraftDone = false;

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

function setStatus(text: string, outcome?: 'victory' | 'defeat'): void {
  statusElement.textContent = text;
  if (outcome) {
    statusElement.dataset.outcome = outcome;
  } else {
    delete statusElement.dataset.outcome;
  }
}

function stopTimer(): void {
  if (timer !== undefined) {
    window.clearInterval(timer);
    timer = undefined;
  }
}

function refreshControls(): void {
  const hasResult = result !== null;
  const replaying = timer !== undefined;
  runButton.disabled = pageRecorded || replaying;
  toggleButton.disabled = !hasResult || replayFinished || frames.length === 0;
  toggleButton.textContent = paused ? 'Reprendre' : 'Pause';
  replayButton.disabled = !hasResult || replaying;
  closeFloorButton.disabled = !hasResult || !replayFinished || pageRecorded;
  nextFloorButton.disabled = !pageRecorded || result?.status !== 'victory'
    || !replayFinished || replaying;
}

function updateRunProgress(): void {
  runProgressElement.textContent = `Niveau ${level} · EXP ${xp}/${XP_PER_LEVEL} · Étage ${floor?.depth ?? 1} · ${pages.length} page(s) au carnet`;
}

function updateInventory(): void {
  inventoryElement.innerHTML = renderInventoryPanel(getInventoryEntries(inventory));
}

function updatePreparation(): void {
  const inCombat = result !== null && !replayFinished;
  if (!floor || !runBuild || inCombat) {
    preparationSection.hidden = true;
    return;
  }
  preparationSection.hidden = false;
  preparationTitle.textContent = `Préparation — étage ${floor.depth} (3 combats + boss)`;
  const equipped = loadout.slots
    .map((slot) => slot.instance)
    .filter((instance) => instance !== null);
  const snapshot = createFloorPlayerSnapshot({ ...runBuild, equipment: equipped });
  preparationElement.innerHTML = renderPreparationPanel({
    loadout,
    inventory,
    playerName: 'Joueur',
    level,
    xp,
    xpPerLevel: XP_PER_LEVEL,
    maxHp: snapshot.maxHp,
    stats: getLoadoutStats(equipped, calculateStats(runBuild.baseStats ?? [])),
  });
}

function handlePreparationAction(target: HTMLButtonElement): void {
  const { action, slot, socket, gem, enchantment } = target.dataset;
  if (!action || !slot) {
    return;
  }
  try {
    if (action === 'socket' && socket !== undefined && gem) {
      const result = socketGemInLoadout(loadout, inventory, slot, Number(socket), gem);
      loadout = result.loadout;
      inventory = result.inventory;
    } else if (action === 'unsocket' && socket !== undefined) {
      const result = unsocketGemFromLoadout(loadout, inventory, slot, Number(socket));
      loadout = result.loadout;
      inventory = result.inventory;
    } else if (action === 'enchant' && enchantment) {
      const result = applyEnchantmentToLoadout(loadout, inventory, slot, enchantment);
      loadout = result.loadout;
      inventory = result.inventory;
    } else if (action === 'unenchant') {
      const result = removeEnchantmentFromLoadout(loadout, inventory, slot);
      loadout = result.loadout;
      inventory = result.inventory;
    } else {
      return;
    }
    updatePreparation();
    updateInventory();
    setStatus('Équipement modifié.');
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Modification impossible.');
  }
}

function updateRewards(): void {
  if (starterIndex < starterOffers.length) {
    rewardSection.hidden = false;
    rewardPanel.innerHTML = renderRewardPanel(
      'Début de run — choisis tes récompenses de départ',
      [starterOffers[starterIndex]],
      'starter',
    );
    return;
  }
  if (floorRewardOffers.length > 0) {
    rewardSection.hidden = false;
    rewardPanel.innerHTML = renderRewardPanel(
      `Récompenses de l’étage ${floor?.depth ?? 1} — une par combat`,
      floorRewardOffers,
      floorRewardContext,
    );
    return;
  }
  rewardSection.hidden = true;
  rewardPanel.replaceChildren();
}

function handleRewardPick(target: HTMLButtonElement): void {
  const { context, offer: offerId, choice } = target.dataset;
  if (!context || !offerId || choice === undefined) {
    return;
  }
  const choiceIndex = Number(choice);
  try {
    if (context === 'starter') {
      const offer = starterOffers[starterIndex];
      if (!offer || offer.id !== offerId) {
        return;
      }
      inventory = pickReward(inventory, offer, choiceIndex);
      starterIndex += 1;
      setStatus(`${offer.choices[choiceIndex].name} ajouté à l’inventaire.`);
      updateRewards();
      updateInventory();
      if (starterIndex >= starterOffers.length) {
        starterDraftDone = true;
        runDemo();
      }
      return;
    }
    const offer = floorRewardOffers.find((candidate) => candidate.id === offerId);
    if (!offer) {
      return;
    }
    inventory = pickReward(inventory, offer, choiceIndex);
    floorRewardOffers = floorRewardOffers.filter((candidate) => candidate.id !== offerId);
    setStatus(`${offer.choices[choiceIndex].name} ajouté à l’inventaire.`);
    updateRewards();
    updateInventory();
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Récompense invalide.');
  }
}

function beginStarterDraft(): void {
  starterOffers = createStarterOffers();
  starterIndex = 0;
  floorRewardOffers = [];
  floorRewardContext = '';
  updateRewards();
}

function offerFloorRewards(): void {
  if (!result || result.status !== 'victory') {
    return;
  }
  floorRewardContext = `floor-${result.depth}`;
  floorRewardOffers = createFloorRewardOffers(result.combats.length);
  updateRewards();
}

function addDemoLoot(): void {
  try {
    inventory = addContentToInventory(inventory, GEMS[0]);
    updateInventory();
    setStatus(`${GEMS[0].name} ajouté à l’inventaire.`);
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Ajout impossible.');
  }
}

function updateNotebook(): void {
  const hasPages = pages.length > 0;
  notebookSection.hidden = !hasPages;
  previousPageButton.disabled = !hasPages || pageIndex <= 0;
  nextPageButton.disabled = !hasPages || pageIndex >= pages.length - 1;
  pageLabel.textContent = hasPages ? `Page ${pageIndex + 1} / ${pages.length}` : 'Aucune page';
  if (hasPages) {
    notebookElement.innerHTML = renderNotebookPage(pages[pageIndex], pageIndex + 1, pages.length);
  } else {
    notebookElement.replaceChildren();
  }
}

function updateHp(): void {
  if (!result) {
    playerName.textContent = 'Joueur';
    enemyName.textContent = 'Ennemi';
    playerHpElement.value = 0;
    enemyHpElement.value = 0;
    playerHpLabel.textContent = '—';
    enemyHpLabel.textContent = '—';
    return;
  }

  const combat = result.combats.find((candidate) => candidate.combatIndex === currentCombatIndex)
    ?? result.combats[0];
  playerName.textContent = combat.player.name;
  enemyName.textContent = combat.enemy.name;
  playerHpElement.max = combat.player.maxHp;
  playerHpElement.value = playerHp;
  enemyHpElement.max = combat.enemy.maxHp;
  enemyHpElement.value = enemyHp;
  playerHpLabel.textContent = `${formatNumber(playerHp)} / ${formatNumber(combat.player.maxHp)} PV`;
  enemyHpLabel.textContent = `${formatNumber(enemyHp)} / ${formatNumber(combat.enemy.maxHp)} PV`;
}

function appendJournalFrame(frame: JournalFrame): void {
  const item = document.createElement('li');
  const critical = frame.event.critical ? ' · CRITIQUE' : '';
  item.textContent = `C${frame.event.combatIndex} · R${frame.event.round} · A${frame.event.attackIndex} · ${frame.event.attackerId} → ${frame.event.defenderId} · brut ${formatNumber(frame.event.rawDamage)} / appliqué ${formatNumber(frame.event.amount)}${critical} · PV défenseur ${formatNumber(frame.event.defenderHp)}`;
  journalElement.append(item);
  journalElement.scrollTop = journalElement.scrollHeight;
}

function finishReplay(): void {
  stopTimer();
  replayFinished = true;
  paused = false;
  updatePreparation();
  refreshControls();
  if (!result) {
    return;
  }
  if (result.status === 'victory') {
    setStatus('Victoire — tu peux maintenant clore l’étage dans le carnet.', 'victory');
    return;
  }

  const lastCombat = result.combats.at(-1);
  const bossTimeout = lastCombat
    && lastCombat.enemy.id === floor?.boss.id
    && lastCombat.rounds === floor?.boss.roundLimit
    && lastCombat.player.hp > 0
    && lastCombat.enemy.hp > 0;
  setStatus(
    bossTimeout ? 'Défaite — limite de rounds du boss atteinte. Tu peux clore le bilan.' : 'Défaite — le joueur est à 0 PV. Tu peux clore le bilan.',
    'defeat',
  );
}

function showNextFrame(): void {
  if (!result) {
    stopTimer();
    refreshControls();
    return;
  }
  const frame = frames[frameIndex];
  if (!frame) {
    finishReplay();
    return;
  }

  currentCombatIndex = frame.event.combatIndex;
  playerHp = frame.playerHp;
  enemyHp = frame.enemyHp;
  updateHp();
  appendJournalFrame(frame);
  frameIndex += 1;
  setStatus(`Combat ${currentCombatIndex}/${result.combats.length} · round ${frame.event.round} · ${frame.event.attackerId} → ${frame.event.defenderId}`);

  if (frameIndex >= frames.length) {
    finishReplay();
  }
}

function startTimer(): void {
  if (!result || frames.length === 0 || frameIndex >= frames.length) {
    refreshControls();
    return;
  }
  stopTimer();
  paused = false;
  replayFinished = false;
  timer = window.setInterval(showNextFrame, 600);
  refreshControls();
  showNextFrame();
}

function resetReplay(): void {
  stopTimer();
  frameIndex = 0;
  replayFinished = false;
  paused = false;
  journalElement.replaceChildren();
  if (!result) {
    updateHp();
    refreshControls();
    return;
  }

  currentCombatIndex = result.combats[0].combatIndex;
  playerHp = getCombatStartPlayerHp(result, currentCombatIndex, healing);
  enemyHp = result.combats[0].enemy.maxHp;
  updateHp();
  setStatus(`Prêt à rejouer ${frames.length} événements.`);
  updatePreparation();
  refreshControls();
}

function runDemo(): void {
  if (pageRecorded) {
    return;
  }
  if (!floor && !starterDraftDone) {
    beginStarterDraft();
    return;
  }
  const selectedHealing = healingInput.valueAsNumber;
  if (!Number.isFinite(selectedHealing) || selectedHealing < 0) {
    setStatus('Le nombre de soins doit être un nombre positif ou nul.');
    return;
  }

  stopTimer();
  healing = selectedHealing;
  if (!floor || !runBuild) {
    const initial = prepareInitialRun();
    floor = initial.floor;
    runBuild = initial.build;
    loadout = createLoadout(initial.build.equipment);
    updatePreparation();
  }
  const equippedBuild: FloorPlayerBuild = {
    ...runBuild,
    equipment: loadout.slots
      .map((slot) => slot.instance)
      .filter((instance) => instance !== null),
  };
  result = runFloor(floor, equippedBuild, {
    random: () => 0.99,
    healingBetweenCombats: healing,
  });
  frames = createJournalFrames(result, healing);
  updateRunProgress();
  resetReplay();
  startTimer();
}

function togglePause(): void {
  if (timer !== undefined) {
    stopTimer();
    paused = true;
    refreshControls();
    setStatus('Rejeu en pause.');
    return;
  }
  if (result && !replayFinished) {
    startTimer();
  }
}

function replay(): void {
  if (!result) {
    return;
  }
  resetReplay();
  startTimer();
}

function closeFloor(): void {
  if (!floor || !result || !replayFinished || pageRecorded) {
    return;
  }
  const page = createRunJournalPage(floor, result, level, xp);
  pages = [...pages, page];
  level = page.levelAfter;
  xp = page.xpAfter;
  pageIndex = pages.length - 1;
  pageRecorded = true;
  updateNotebook();
  updateRunProgress();
  refreshControls();
  setStatus(`Étage ${page.depth} ajouté au carnet. ${page.experienceGained} EXP gagnés.`, page.status);
  if (page.status === 'victory') {
    offerFloorRewards();
  }
}

function goToNextFloor(): void {
  if (!floor || !pageRecorded || result?.status !== 'victory' || !replayFinished) {
    return;
  }
  try {
    const next = prepareNextRunFloor(floor);
    floor = next.floor;
    runBuild = next.build;
    loadout = createLoadout(next.build.equipment);
    floorRewardOffers = [];
    floorRewardContext = '';
    result = null;
    frames = [];
    frameIndex = 0;
    pageRecorded = false;
    replayFinished = false;
    paused = false;
    journalElement.replaceChildren();
    updateHp();
    updateRunProgress();
    updatePreparation();
    updateRewards();
    refreshControls();
    runDemo();
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Impossible de préparer l’étage suivant.');
  }
}

function startNewRun(): void {
  stopTimer();
  floor = null;
  runBuild = null;
  result = null;
  frames = [];
  frameIndex = 0;
  pages = [];
  pageIndex = 0;
  level = 1;
  xp = 10;
  pageRecorded = false;
  replayFinished = false;
  paused = false;
  currentCombatIndex = 0;
  playerHp = 0;
  enemyHp = 0;
  inventory = createInventory();
  loadout = createLoadout([]);
  starterDraftDone = false;
  journalElement.replaceChildren();
  updateNotebook();
  updateInventory();
  updatePreparation();
  updateHp();
  updateRunProgress();
  refreshControls();
  beginStarterDraft();
}

function showPage(index: number): void {
  if (index < 0 || index >= pages.length) {
    return;
  }
  pageIndex = index;
  updateNotebook();
}

runButton.addEventListener('click', runDemo);
toggleButton.addEventListener('click', togglePause);
replayButton.addEventListener('click', replay);
closeFloorButton.addEventListener('click', closeFloor);
nextFloorButton.addEventListener('click', goToNextFloor);
newRunButton.addEventListener('click', startNewRun);
previousPageButton.addEventListener('click', () => showPage(pageIndex - 1));
nextPageButton.addEventListener('click', () => showPage(pageIndex + 1));
lootDemoButton.addEventListener('click', addDemoLoot);
preparationElement.addEventListener('click', (event) => {
  const target = event.target;
  if (target instanceof HTMLButtonElement && target.dataset.action) {
    handlePreparationAction(target);
  }
});
rewardPanel.addEventListener('click', (event) => {
  const target = event.target;
  if (target instanceof HTMLButtonElement && target.dataset.offer) {
    handleRewardPick(target);
  }
});
inventoryElement.addEventListener('click', (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement) || !target.dataset.itemId) {
    return;
  }
  try {
    inventory = removeFromInventory(inventory, target.dataset.itemId);
    updateInventory();
    setStatus('Objet retiré de l’inventaire.');
  } catch (error) {
    setStatus(error instanceof Error ? error.message : 'Retrait impossible.');
  }
});
updateNotebook();
updateInventory();
updatePreparation();
updateRewards();
updateRunProgress();
updateHp();
refreshControls();
