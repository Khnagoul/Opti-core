import './style.css';

const root = document.querySelector<HTMLDivElement>('#app');

if (!root) {
  throw new Error('Racine application introuvable');
}

root.innerHTML = '<main class="boot"><p>OPTI // CORE</p><h1>Initialisation du noyau</h1></main>';
