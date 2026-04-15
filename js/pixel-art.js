// ===================================
// PIXEL ART GAME - Game Logic
// ===================================
//
// What this game does:
// Draw pixel-by-pixel artwork on a grid canvas with colors and tools.
//
// How it works:
// - Canvas is divided into a grid (16x16, 32x32, 48x48, or 64x64)
// - Click to paint pixels with the selected color
// - Use tools: draw, erase, fill bucket, color picker
// - Save your artwork as a PNG file

// ===== COLOR PALETTE =====
// 30 preset colors to choose from
const PALETTE = [
  '#000000', '#ffffff', '#ff0000', '#ff8800', '#ffff00', '#00cc00',
  '#0066ff', '#9900cc', '#ff00aa', '#00ffcc', '#ff6644', '#88cc00',
  '#004488', '#660033', '#cc9900', '#336633', '#aaaaaa', '#555555',
  '#ff99cc', '#99ccff', '#ffcc88', '#88ffcc', '#ff4400', '#0044ff',
  '#2a2a3a', '#e0e0f0', '#12121a', '#3a1a00', '#001a33', '#1a0033'
];

// ===== DRAWING STATE =====
let currentColor = '#00ffcc';  // Currently selected color
let currentTool = 'draw';      // Current tool: 'draw', 'erase', 'fill', 'eyedrop'
let brushSize = 1;             // Size of the brush (1-8 pixels)
let painting = false;          // Is the user currently painting?
let history = [];              // Undo history (stores up to 40 states)
let redoHistory = [];          // Redo history (stores undone states)

// ===== CANVAS SETUP =====
const canvas = document.getElementById('pixelCanvas');
const ctx = canvas.getContext('2d');

let GRID = 32;  // Number of pixels per side (changes with canvas size)
let CELL = 16;  // Size of each pixel cell in actual pixels

// 2D array to store the color of each pixel (empty string = no color)
let pixelData = [];

// ===== CANVAS INITIALIZATION =====
function initCanvas() {
  // Get selected canvas size from dropdown
  GRID = parseInt(document.getElementById('canvasSize').value);

  // Calculate pixel cell size (fit within 480px, leave room for sidebar)
  CELL = Math.floor(Math.min(480, window.innerWidth - 300) / GRID);
  if (CELL < 4) CELL = 4;  // Minimum cell size

  // Set canvas dimensions
  canvas.width = GRID * CELL;
  canvas.height = GRID * CELL;
  canvas.style.width = canvas.width + 'px';
  canvas.style.height = canvas.height + 'px';

  // Initialize empty pixel data
  pixelData = Array.from({length: GRID}, () => Array(GRID).fill(''));

  // Draw the initial canvas
  redrawAll();
}

function resizeCanvas() {
  saveHistory();
  initCanvas();
}

// ===== DRAWING FUNCTIONS =====

// Redraw the entire canvas (called after each change)
function redrawAll() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw background
  ctx.fillStyle = '#1a1a2a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw all colored pixels
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (pixelData[r][c]) {
        ctx.fillStyle = pixelData[r][c];
        ctx.fillRect(c * CELL, r * CELL, CELL, CELL);
      }
    }
  }

  // Draw grid lines
  ctx.strokeStyle = '#2a2a3a';
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= GRID; i++) {
    // Vertical lines
    ctx.beginPath();
    ctx.moveTo(i * CELL, 0);
    ctx.lineTo(i * CELL, canvas.height);
    ctx.stroke();

    // Horizontal lines
    ctx.beginPath();
    ctx.moveTo(0, i * CELL);
    ctx.lineTo(canvas.width, i * CELL);
    ctx.stroke();
  }
}

// Convert mouse position to grid cell coordinates
function getCell(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const x = (e.clientX - rect.left) * scaleX;
  const y = (e.clientY - rect.top) * scaleY;
  return { r: Math.floor(y / CELL), c: Math.floor(x / CELL) };
}

// Paint a cell (and surrounding cells based on brush size)
function paintCell(r, c, color) {
  // Calculate offset to center the brush on the clicked pixel
  const offset = Math.floor(brushSize / 2);

  // Paint a square of exactly brushSize × brushSize pixels
  for (let dr = 0; dr < brushSize; dr++) {
    for (let dc = 0; dc < brushSize; dc++) {
      const nr = r - offset + dr;
      const nc = c - offset + dc;
      if (nr >= 0 && nr < GRID && nc >= 0 && nc < GRID) {
        pixelData[nr][nc] = color;
      }
    }
  }
}

// Flood fill algorithm (bucket fill tool)
function floodFill(r, c, targetColor, newColor) {
  if (targetColor === newColor) return;
  if (r < 0 || r >= GRID || c < 0 || c >= GRID) return;
  if (pixelData[r][c] !== targetColor) return;

  pixelData[r][c] = newColor;

  // Fill in all 4 directions (recursive)
  floodFill(r - 1, c, targetColor, newColor);  // Up
  floodFill(r + 1, c, targetColor, newColor);  // Down
  floodFill(r, c - 1, targetColor, newColor);  // Left
  floodFill(r, c + 1, targetColor, newColor);  // Right
}

// ===== UNDO/REDO SYSTEM =====

function saveHistory() {
  // Deep copy of pixel data
  history.push(pixelData.map(r => [...r]));
  if (history.length > 40) history.shift();  // Keep only last 40 states

  // Clear redo history when a new action is taken
  // (You can't redo after making a new change)
  redoHistory = [];
}

function undoLast() {
  if (history.length > 0) {
    // Save current state to redo history before undoing
    redoHistory.push(pixelData.map(r => [...r]));
    if (redoHistory.length > 40) redoHistory.shift();  // Keep only last 40 states

    // Restore previous state
    pixelData = history.pop();
    redrawAll();
  }
}

function redoLast() {
  if (redoHistory.length > 0) {
    // Save current state to undo history before redoing
    history.push(pixelData.map(r => [...r]));
    if (history.length > 40) history.shift();

    // Restore undone state
    pixelData = redoHistory.pop();
    redrawAll();
  }
}

// ===== MOUSE EVENTS =====

canvas.addEventListener('mousedown', e => {
  saveHistory();
  painting = true;
  const {r, c} = getCell(e);

  if (currentTool === 'fill') {
    // Bucket fill
    floodFill(r, c, pixelData[r][c], currentColor);
    redrawAll();
  } else if (currentTool === 'eyedrop') {
    // Color picker - pick color from canvas
    const col = pixelData[r][c];
    if (col) {
      setColor(col);
    }
    setTool('draw');  // Switch back to draw tool
  } else {
    // Draw or erase
    paintCell(r, c, currentTool === 'erase' ? '' : currentColor);
    redrawAll();
  }
});

canvas.addEventListener('mousemove', e => {
  if (!painting) return;
  if (currentTool === 'draw' || currentTool === 'erase') {
    const {r, c} = getCell(e);
    paintCell(r, c, currentTool === 'erase' ? '' : currentColor);
    redrawAll();
  }
});

canvas.addEventListener('mouseup', () => painting = false);
canvas.addEventListener('mouseleave', () => painting = false);

// ===== TOUCH SUPPORT (for mobile/tablet) =====

canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  canvas.dispatchEvent(new MouseEvent('mousedown', {
    clientX: e.touches[0].clientX,
    clientY: e.touches[0].clientY
  }));
}, {passive: false});

canvas.addEventListener('touchmove', e => {
  e.preventDefault();
  canvas.dispatchEvent(new MouseEvent('mousemove', {
    clientX: e.touches[0].clientX,
    clientY: e.touches[0].clientY
  }));
}, {passive: false});

canvas.addEventListener('touchend', e => {
  e.preventDefault();
  canvas.dispatchEvent(new MouseEvent('mouseup'));
}, {passive: false});

// ===== UI FUNCTIONS =====

function setColor(hex) {
  currentColor = hex;
  document.getElementById('currentSwatch').style.background = hex;
  document.getElementById('currentHex').textContent = hex;
  document.getElementById('customColor').value = hex;
  document.querySelectorAll('.swatch').forEach(s => s.classList.remove('active'));
}

function setTool(t) {
  currentTool = t;
  document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('tool-' + t)?.classList.add('active');
}

function clearCanvas() {
  if (!confirm('Clear the entire canvas?')) return;
  saveHistory();
  pixelData = Array.from({length: GRID}, () => Array(GRID).fill(''));
  redrawAll();
}

function saveImage() {
  // Create a new canvas at actual pixel resolution (no grid lines)
  const exp = document.createElement('canvas');
  exp.width = GRID;
  exp.height = GRID;
  const ec = exp.getContext('2d');

  // Draw background
  ec.fillStyle = '#1a1a2a';
  ec.fillRect(0, 0, GRID, GRID);

  // Draw pixels (1px each in the export)
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (pixelData[r][c]) {
        ec.fillStyle = pixelData[r][c];
        ec.fillRect(c, r, 1, 1);
      }
    }
  }

  // Download as PNG
  const a = document.createElement('a');
  a.download = 'pixel-art.png';
  a.href = exp.toDataURL();
  a.click();
}

// ===== INITIALIZE PALETTE =====

// Build color palette swatches
const paletteEl = document.getElementById('palette');
PALETTE.forEach((col, i) => {
  const s = document.createElement('div');
  s.className = 'swatch' + (i === 9 ? ' active' : '');  // Default to color #9 (cyan)
  s.style.background = col;
  s.title = col;
  s.onclick = () => {
    setColor(col);
    document.querySelectorAll('.swatch').forEach(x => x.classList.remove('active'));
    s.classList.add('active');
  };
  paletteEl.appendChild(s);
});

// ===== BRUSH SIZE SLIDER =====

document.getElementById('brushSize').addEventListener('input', function() {
  brushSize = parseInt(this.value);
  document.getElementById('brushDisplay').textContent = brushSize;
});

// ===== START THE GAME =====

setColor('#00ffcc');  // Set initial color
initCanvas();         // Initialize canvas
