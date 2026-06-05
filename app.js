// ============================================================
//  APP.JS — Logique principale
// ============================================================

let currentDrawing = null;
let currentStep = 0;
let currentTheme = 'tous';
let favorites = JSON.parse(localStorage.getItem('dessin-favoris') || '[]');

// ============================================================
//  INITIALISATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  renderGrid();
});

// ============================================================
//  NAVIGATION
// ============================================================
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function goHome() {
  showScreen('screen-home');
  renderGrid();
}

// ============================================================
//  GRILLE D'ACCUEIL
// ============================================================
function renderGrid() {
  const grid = document.getElementById('drawings-grid');
  const search = (document.getElementById('search-input').value || '').toLowerCase().trim();

  let list = DRAWINGS;

  // Filtre thème
  if (currentTheme === 'favoris') {
    list = list.filter(d => favorites.includes(d.id));
  } else if (currentTheme !== 'tous') {
    list = list.filter(d => d.theme === currentTheme);
  }

  // Filtre recherche
  if (search) {
    list = list.filter(d => d.name.toLowerCase().includes(search) || d.theme.toLowerCase().includes(search));
  }

  if (list.length === 0) {
    grid.innerHTML = '<div class="no-results">😕 Aucun dessin trouvé…</div>';
    return;
  }

  grid.innerHTML = list.map((d, i) => `
    <div class="drawing-card" onclick="startDrawing('${d.id}')" style="animation-delay:${i * 0.06}s">
      <div class="card-preview">
        <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">
          ${buildSVGContent(d.steps[d.steps.length - 1].paths)}
        </svg>
      </div>
      <div class="card-fav ${favorites.includes(d.id) ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavById('${d.id}', this)">⭐</div>
      <div class="card-name">${d.emoji} ${d.name}</div>
      <div class="card-steps">${d.steps.length} étapes</div>
    </div>
  `).join('');
}

function filterDrawings() {
  renderGrid();
}

function setTheme(theme, btn) {
  currentTheme = theme;
  document.querySelectorAll('.theme-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderGrid();
}

// ============================================================
//  FAVORIS
// ============================================================
function toggleFavById(id, el) {
  const idx = favorites.indexOf(id);
  if (idx === -1) {
    favorites.push(id);
    el.classList.add('active');
  } else {
    favorites.splice(idx, 1);
    el.classList.remove('active');
  }
  localStorage.setItem('dessin-favoris', JSON.stringify(favorites));
}

function toggleFav() {
  if (!currentDrawing) return;
  const btn = document.getElementById('btn-fav');
  toggleFavById(currentDrawing.id, { classList: btn.classList });
  btn.classList.toggle('active');
  localStorage.setItem('dessin-favoris', JSON.stringify(favorites));
}

// ============================================================
//  DÉMARRER UN DESSIN
// ============================================================
function startDrawing(id) {
  currentDrawing = DRAWINGS.find(d => d.id === id);
  if (!currentDrawing) return;

  currentStep = 0;
  showScreen('screen-draw');
  document.getElementById('draw-title').textContent = `${currentDrawing.emoji} ${currentDrawing.name}`;

  // Bouton favori
  const favBtn = document.getElementById('btn-fav');
  favBtn.classList.toggle('active', favorites.includes(id));

  // Dots de progression
  const dotsEl = document.getElementById('steps-dots');
  dotsEl.innerHTML = currentDrawing.steps.map((_, i) => `<div class="step-dot" id="dot-${i}"></div>`).join('');

  document.getElementById('step-total').textContent = currentDrawing.steps.length;
  renderStep(true);
}

function restartDrawing() {
  document.getElementById('finish-overlay').classList.add('hidden');
  document.getElementById('confetti-container').innerHTML = '';
  currentStep = 0;
  renderStep(true);
}

// ============================================================
//  NAVIGATION ÉTAPES
// ============================================================
function nextStep() {
  if (!currentDrawing) return;
  if (currentStep < currentDrawing.steps.length - 1) {
    currentStep++;
    renderStep(true);
  } else {
    showFinish();
  }
}

function prevStep() {
  if (!currentDrawing || currentStep === 0) return;
  currentStep--;
  renderStep(false);
}

function replayAnimation() {
  renderStep(true);
}

// ============================================================
//  RENDU D'UNE ÉTAPE
// ============================================================
function renderStep(animate) {
  const step = currentDrawing.steps[currentStep];
  const svg = document.getElementById('drawing-svg');

  // Mise à jour compteur
  document.getElementById('step-current').textContent = currentStep + 1;
  document.getElementById('step-instruction').textContent = step.instruction;

  // Dots
  document.querySelectorAll('.step-dot').forEach((dot, i) => {
    dot.classList.remove('active', 'done');
    if (i < currentStep) dot.classList.add('done');
    if (i === currentStep) dot.classList.add('active');
  });

  // Boutons
  document.getElementById('btn-prev').disabled = currentStep === 0;
  const nextBtn = document.getElementById('btn-next');
  nextBtn.textContent = currentStep === currentDrawing.steps.length - 1 ? '🎉 Terminer' : 'Suivant ▶';

  // Construire le SVG
  svg.innerHTML = '';

  const allPaths = step.paths;
  const prevCount = currentStep > 0 ? currentDrawing.steps[currentStep - 1].paths.length : 0;

  allPaths.forEach((pathData, i) => {
    const isNew = i >= prevCount;
    const el = createSVGElement(pathData, isNew && animate);
    svg.appendChild(el);
  });
}

// ============================================================
//  CRÉATION ÉLÉMENT SVG
// ============================================================
function createSVGElement(pathData, animate) {
  let el;

  if (pathData.cx !== undefined) {
    el = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    el.setAttribute('cx', pathData.cx);
    el.setAttribute('cy', pathData.cy);
    el.setAttribute('r', pathData.r);
  } else {
    el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    el.setAttribute('d', pathData.d);
  }

  el.setAttribute('fill', pathData.fill ? '#222' : 'none');
  el.setAttribute('stroke', '#222');
  el.setAttribute('stroke-width', '3.5');
  el.setAttribute('stroke-linecap', 'round');
  el.setAttribute('stroke-linejoin', 'round');

  if (animate && !pathData.fill) {
    // Calcul dynamique de la longueur du chemin
    const tempSvg = document.getElementById('drawing-svg');
    // On applique la classe d'animation via CSS
    el.style.strokeDasharray = '3000';
    el.style.strokeDashoffset = '3000';
    el.style.animation = 'none';

    // Force reflow puis animation
    requestAnimationFrame(() => {
      const length = el.getTotalLength ? el.getTotalLength() + 20 : 2000;
      el.style.strokeDasharray = length;
      el.style.strokeDashoffset = length;
      el.style.transition = 'stroke-dashoffset 1.2s ease';
      requestAnimationFrame(() => {
        el.style.strokeDashoffset = '0';
      });
    });
  } else {
    el.style.strokeDasharray = 'none';
    el.style.strokeDashoffset = '0';
  }

  return el;
}

// ============================================================
//  CONSTRUCTION SVG STATIQUE (pour les cartes)
// ============================================================
function buildSVGContent(paths) {
  return paths.map(p => {
    if (p.cx !== undefined) {
      return `<circle cx="${p.cx}" cy="${p.cy}" r="${p.r}" fill="${p.fill ? '#222' : 'none'}" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>`;
    }
    return `<path d="${p.d}" fill="${p.fill ? '#222' : 'none'}" stroke="#222" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join('');
}

// ============================================================
//  ÉCRAN DE FIN
// ============================================================
function showFinish() {
  document.getElementById('finish-overlay').classList.remove('hidden');
  launchConfetti();
}

function launchConfetti() {
  const container = document.getElementById('confetti-container');
  container.innerHTML = '';
  const colors = ['#FF6B6B','#FFE66D','#4ECDC4','#A8E6CF','#FF8B94','#FFD3B6','#B8F0E6'];

  for (let i = 0; i < 70; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${1.5 + Math.random() * 2}s;
      animation-delay: ${Math.random() * 0.8}s;
      transform: rotate(${Math.random() * 360}deg);
      width: ${8 + Math.random() * 10}px;
      height: ${8 + Math.random() * 10}px;
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
    `;
    container.appendChild(piece);
  }

  // Nettoyer après
  setTimeout(() => { container.innerHTML = ''; }, 4000);
}
