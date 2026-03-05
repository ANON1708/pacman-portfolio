// Pacman Portfolio Game (MVP)
// - Renders 10x8 grid
// - Places 9 tiles
// - Moves Pacman with Arrow Keys / WASD
// - Collects tiles (+100), greys out + ✓
// - Shows toast: "Collected... Press O to open"
// - Press O opens last collected tile link
// - Win overlay at 900 points, Play Again resets

(() => {
  "use strict";

  // --- Constants ---
  const COLS = 10;
  const ROWS = 8;
  const CELL_SIZE = 60;
  const TOTAL_SCORE = 900;

  // --- DOM ---
  const boardEl = document.getElementById("game-board");
  const pacmanEl = document.getElementById("pacman");
  const scoreEl = document.getElementById("score");
  const toastEl = document.getElementById("toast");
  const winOverlayEl = document.getElementById("win-overlay");
  const restartBtn = document.getElementById("restart-btn");

  // --- State ---
  let pacman = { x: 1, y: 1 }; // starting cell
  let score = 0;
  let collected = new Set(); // tile ids
  let lastCollectedLink = null;
  let toastTimer = null;

  // Precompute tile lookup by coordinate
  const tileByCoord = new Map(); // key: "x,y" -> tile
  const tileById = new Map();    // id -> tile

  // --- Helpers ---
  function keyFor(x, y) {
    return `${x},${y}`;
  }

  function clamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.style.display = "block";

    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.style.display = "none";
      toastEl.textContent = "";
    }, 2500);
  }

  function updateScore() {
    scoreEl.textContent = String(score);
  }

  function updatePacmanPosition() {
    // Position pacman centered inside the cell.
    // Note: we use board's top-left as origin.
    pacmanEl.style.left = `${pacman.x * CELL_SIZE + 10}px`;
    pacmanEl.style.top = `${pacman.y * CELL_SIZE + 10}px`;
  }

  function isInsideBoard(x, y) {
    return x >= 0 && x < COLS && y >= 0 && y < ROWS;
  }

  // --- Rendering ---
  function renderGrid() {
    boardEl.innerHTML = "";
    boardEl.style.position = "relative";

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const cell = document.createElement("div");
        cell.className = "cell";
        cell.dataset.x = String(x);
        cell.dataset.y = String(y);
        boardEl.appendChild(cell);
      }
    }
  }

  function renderTiles() {
    // Place tiles by adding a tile element into the corresponding cell
    for (const tile of TILES) {
      tileById.set(tile.id, tile);
      tileByCoord.set(keyFor(tile.x, tile.y), tile);

      const cellIndex = tile.y * COLS + tile.x;
      const cell = boardEl.children[cellIndex];
      if (!cell) continue;

      const tileEl = document.createElement("div");
      tileEl.className = "tile";
      tileEl.id = `tile-${tile.id}`;

      const labelEl = document.createElement("div");
      labelEl.className = "tile-label";
      labelEl.textContent = tile.label;

      // Placeholder icon (uniform size) — we’ll replace later with real SVG icons
      const iconEl = document.createElement("div");
      iconEl.className = "tile-icon";
      iconEl.textContent = "◆";

      const checkEl = document.createElement("div");
      checkEl.className = "tile-check";
      checkEl.textContent = "✓";
      checkEl.style.display = "none";

      tileEl.appendChild(iconEl);
      tileEl.appendChild(labelEl);
      tileEl.appendChild(checkEl);

      cell.appendChild(tileEl);
    }
  }

  // --- Game logic ---
  function tryCollectTile() {
    const tile = tileByCoord.get(keyFor(pacman.x, pacman.y));
    if (!tile) return;

    if (collected.has(tile.id)) {
      // Already collected: show reminder toast only
      const title = tile.title || tile.label;
      showToast(`Already collected: ${title}. Press O to open.`);
      lastCollectedLink = tile.link;
      return;
    }

    // Collect
    collected.add(tile.id);
    score += tile.points;
    updateScore();

    lastCollectedLink = tile.link;

    // Update tile UI
    const tileEl = document.getElementById(`tile-${tile.id}`);
    if (tileEl) {
      tileEl.classList.add("tile-collected");
      const check = tileEl.querySelector(".tile-check");
      if (check) check.style.display = "block";
    }

    const title = tile.title || tile.label;
    showToast(`Collected: ${title} (+${tile.points}). Press O to open.`);

    if (score >= TOTAL_SCORE) {
      showWin();
    }
  }

  function showWin() {
    winOverlayEl.classList.remove("hidden");
  }

  function hideWin() {
    winOverlayEl.classList.add("hidden");
  }

  function resetGame() {
    score = 0;
    collected = new Set();
    lastCollectedLink = null;
    updateScore();
    hideWin();

    // Reset pacman
    pacman = { x: 1, y: 1 };
    updatePacmanPosition();

    // Reset tile visuals
    for (const tile of TILES) {
      const tileEl = document.getElementById(`tile-${tile.id}`);
      if (!tileEl) continue;
      tileEl.classList.remove("tile-collected");
      const check = tileEl.querySelector(".tile-check");
      if (check) check.style.display = "none";
    }

    showToast("New game started. Collect all tiles!");
  }

  function movePacman(dx, dy) {
    const nx = clamp(pacman.x + dx, 0, COLS - 1);
    const ny = clamp(pacman.y + dy, 0, ROWS - 1);

    if (nx === pacman.x && ny === pacman.y) return;

    pacman.x = nx;
    pacman.y = ny;
    updatePacmanPosition();
    tryCollectTile();
  }

  function handleKeyDown(e) {
    const k = e.key.toLowerCase();

    // Movement
    if (k === "arrowup" || k === "w") return movePacman(0, -1);
    if (k === "arrowdown" || k === "s") return movePacman(0, 1);
    if (k === "arrowleft" || k === "a") return movePacman(-1, 0);
    if (k === "arrowright" || k === "d") return movePacman(1, 0);

    // Open link
    if (k === "o") {
      if (!lastCollectedLink) {
        showToast("Collect a tile first.");
        return;
      }
      window.open(lastCollectedLink, "_blank", "noopener,noreferrer");
      return;
    }
  }

  // --- Init ---
  function init() {
    renderGrid();
    renderTiles();
    updateScore();
    updatePacmanPosition();

    // Optional: first-time hint
    showToast("Use Arrow Keys/WASD. Collect tiles. Press O to open.");

    window.addEventListener("keydown", handleKeyDown);
    restartBtn.addEventListener("click", resetGame);
  }

  init();
})();
