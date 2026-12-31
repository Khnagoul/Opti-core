import './style.css';
import { createOptimizedFloorBuild } from './domain/progression/floor-scenario';
import { createFloor, type FloorDefinition } from './domain/progression/floors';
import { runFloor, type FloorRunResult } from './domain/progression/run-floor';
import {
  createJournalFrames,
  getCombatStartPlayerHp,
  type JournalFrame,
} from './ui/journal';

const root = document.querySelector<HTMLDivElement>('#app');

if (!root) {
  throw new Error('Racine application introuvable');
}

root.innerHTML = `
  <main class="app">
    <header class="header">
      <p class="eyebrow">OPTI // CORE</p>
      <h1>Journal d’étage</h1>
      <p>Rejeu du résultat complet de <code>runFloor</code>, sans moteur graphique.</p>
    </header>

    <section class="controls" aria-label="Contrôles de la démonstration">
      <label for="healing">Soins entre les combats</label>
      <input id="healing" type="number" min="0" step="1" value="0" />
      <button id="run" type="button">Lancer l’étage</button>
      <button id="toggle" type="button" disabled>Pause</button>
      <button id="replay" type="button" disabled>Rejouer</button>
      <p class="hint">0 conserve l’attrition. 1000 restaure les PV entre les combats pour la démonstration.</p>
    </section>

    <p id="status" class="status" role="status">Choisis les soins puis lance l’étage.</p>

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
const statusElement = getElement<HTMLParagraphElement>('status');
const playerName = getElement<HTMLHeadingElement>('player-name');
const enemyName = getElement<HTMLHeadingElement>('enemy-name');
const playerHpElement = getElement<HTMLProgressElement>('player-hp');
const enemyHpElement = getElement<HTMLProgressElement>('enemy-hp');
const playerHpLabel = getElement<HTMLParagraphElement>('player-hp-label');
const enemyHpLabel = getElement<HTMLParagraphElement>('enemy-hp-label');
const journalElement = getElement<HTMLOListElement>('journal');

let floor: FloorDefinition | null = null;
let result: FloorRunResult | null = null;
let frames: JournalFrame[] = [];
let frameIndex = 0;
let healing = 0;
let timer: number | undefined;
let currentCombatIndex = 0;
let playerHp = 0;
let enemyHp = 0;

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

function updateHp(): void {
  if (!result) {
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
  toggleButton.disabled = true;
  toggleButton.textContent = 'Pause';
  replayButton.disabled = false;
  if (!result) {
    return;
  }
  if (result.status === 'victory') {
    setStatus('Victoire — tous les combats et le boss sont terminés.', 'victory');
    return;
  }

  const lastCombat = result.combats.at(-1);
  const bossTimeout = lastCombat
    && lastCombat.enemy.id === floor?.boss.id
    && lastCombat.rounds === floor?.boss.roundLimit
    && lastCombat.player.hp > 0
    && lastCombat.enemy.hp > 0;
  setStatus(
    bossTimeout ? 'Défaite — limite de rounds du boss atteinte.' : 'Défaite — le joueur est à 0 PV.',
    'defeat',
  );
}

function showNextFrame(): void {
  if (!result) {
    stopTimer();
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
    return;
  }
  stopTimer();
  toggleButton.disabled = false;
  toggleButton.textContent = 'Pause';
  replayButton.disabled = true;
  timer = window.setInterval(showNextFrame, 600);
  showNextFrame();
}

function resetReplay(): void {
  stopTimer();
  frameIndex = 0;
  journalElement.replaceChildren();
  toggleButton.disabled = true;
  toggleButton.textContent = 'Pause';
  replayButton.disabled = true;
  if (!result) {
    updateHp();
    return;
  }

  currentCombatIndex = result.combats[0].combatIndex;
  playerHp = getCombatStartPlayerHp(result, currentCombatIndex, healing);
  enemyHp = result.combats[0].enemy.maxHp;
  updateHp();
  setStatus(`Prêt à rejouer ${frames.length} événements.`);
}

function runDemo(): void {
  const selectedHealing = healingInput.valueAsNumber;
  if (!Number.isFinite(selectedHealing) || selectedHealing < 0) {
    setStatus('Le nombre de soins doit être un nombre positif ou nul.');
    return;
  }

  stopTimer();
  healing = selectedHealing;
  const build = createOptimizedFloorBuild();
  floor = createFloor(1, build);
  result = runFloor(floor, build, {
    random: () => 0.99,
    healingBetweenCombats: healing,
  });
  frames = createJournalFrames(result, healing);
  resetReplay();
  startTimer();
}

function togglePause(): void {
  if (timer !== undefined) {
    stopTimer();
    toggleButton.textContent = 'Reprendre';
    replayButton.disabled = false;
    setStatus('Rejeu en pause.');
    return;
  }
  startTimer();
}

function replay(): void {
  if (!result) {
    return;
  }
  resetReplay();
  startTimer();
}

runButton.addEventListener('click', runDemo);
toggleButton.addEventListener('click', togglePause);
replayButton.addEventListener('click', replay);
updateHp();
