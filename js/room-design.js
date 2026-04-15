// ===================================
// ROOM DESIGN GAME - Game Logic
// ===================================
//
// Design your dream bedroom by placing furniture!
// Click furniture from the palette, then click in the room to place it.
// Drag items to move them around. Press DELETE to remove the last item.

// ===== CANVAS SETUP =====
const canvas = document.getElementById('roomCanvas');
const ctx = canvas.getContext('2d');

// ===== FURNITURE LIBRARY =====
const FURNITURE = [
  { id: 'bed',        label: 'BED',       width: 120, height: 120  },
  { id: 'desk',       label: 'DESK',      width: 90,  height: 60  },
  { id: 'chair',      label: 'CHAIR',     width: 45,  height: 45  },
  { id: 'lamp',       label: 'LAMP',      width: 30,  height: 55  },
  { id: 'bookshelf',  label: 'BOOKSHELF', width: 80,  height: 100 },
  { id: 'plant',      label: 'PLANT',     width: 40,  height: 55  },
  { id: 'rug',        label: 'RUG',       width: 140, height: 100 },
  { id: 'nightstand', label: 'TABLE',     width: 50,  height: 45  },
  { id: 'wardrobe',   label: 'CLOSET',    width: 90,  height: 110 },
  { id: 'mirror',     label: 'MIRROR',    width: 50,  height: 70  },
];

// ===== GAME STATE =====
let selectedFurniture = null;
let placedItems = [];
let draggedItem = null;
let dragOffset = { x: 0, y: 0 };
let repaintMode = false;
let customCount = 0;
let customSize = 'small';

const CUSTOM_SIZES = {
  small:  { width: 45,  height: 40  },
  medium: { width: 80,  height: 60  },
  large:  { width: 115, height: 85  },
};

// ===== FURNITURE DRAWING FUNCTIONS =====
// Each function draws furniture at position (x, y) with size (w, h)

function drawBed(c, x, y, w, h) {
  // Footboard
  c.fillStyle = '#6B4320';
  c.fillRect(x, y + h * 0.9, w, h * 0.1);

  // Mattress base
  c.fillStyle = '#EDE0CE';
  c.fillRect(x + 3, y + h * 0.18, w - 6, h * 0.74);

  // Blanket (covers lower 55%)
  c.fillStyle = '#4A7FCC';
  c.fillRect(x + 3, y + h * 0.44, w - 6, h * 0.47);

  // Blanket stripe / fold
  c.fillStyle = '#5B90DD';
  c.fillRect(x + 3, y + h * 0.44, w - 6, h * 0.06);

  // Blanket pattern lines
  c.strokeStyle = '#3A6FBB';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(x + w * 0.3, y + h * 0.55);
  c.lineTo(x + w * 0.3, y + h * 0.88);
  c.moveTo(x + w * 0.6, y + h * 0.55);
  c.lineTo(x + w * 0.6, y + h * 0.88);
  c.stroke();

  // Left pillow
  c.fillStyle = '#FFFFFF';
  const pw = w * 0.3, ph = h * 0.2;
  c.fillRect(x + 6, y + h * 0.22, pw, ph);
  c.strokeStyle = '#DDD';
  c.lineWidth = 1;
  c.strokeRect(x + 6, y + h * 0.22, pw, ph);
  // Right pillow
  c.fillRect(x + w - 6 - pw, y + h * 0.22, pw, ph);
  c.strokeRect(x + w - 6 - pw, y + h * 0.22, pw, ph);

  // Headboard
  c.fillStyle = '#7B5230';
  c.fillRect(x, y, w, h * 0.2);
  // Headboard panels
  c.fillStyle = '#6B4220';
  c.fillRect(x + 4, y + 3, w * 0.42, h * 0.14);
  c.fillRect(x + w * 0.54, y + 3, w * 0.42, h * 0.14);
}

function drawDesk(c, x, y, w, h) {
  const legW = Math.max(5, w * 0.09);

  // Legs (behind tabletop)
  c.fillStyle = '#7A5020';
  c.fillRect(x + legW * 0.6, y + h * 0.2, legW, h * 0.8);
  c.fillRect(x + w - legW * 1.6, y + h * 0.2, legW, h * 0.8);

  // Crossbar stretcher
  c.fillStyle = '#6A4010';
  c.fillRect(x + legW * 0.6, y + h * 0.68, w - legW * 1.2, h * 0.06);

  // Tabletop
  c.fillStyle = '#C09040';
  c.fillRect(x, y, w, h * 0.2);
  // Edge shadow under tabletop
  c.fillStyle = '#8A6010';
  c.fillRect(x, y + h * 0.2, w, h * 0.03);

  // Drawer panel
  c.fillStyle = '#B08030';
  c.fillRect(x + legW * 1.8, y + h * 0.26, w - legW * 3.6, h * 0.32);
  c.strokeStyle = '#7A5020';
  c.lineWidth = 1;
  c.strokeRect(x + legW * 1.8, y + h * 0.26, w - legW * 3.6, h * 0.32);
  // Drawer handle
  c.fillStyle = '#AAA';
  c.fillRect(x + w * 0.43, y + h * 0.37, w * 0.14, h * 0.09);
  c.strokeStyle = '#888';
  c.lineWidth = 1;
  c.strokeRect(x + w * 0.43, y + h * 0.37, w * 0.14, h * 0.09);
}

function drawChair(c, x, y, w, h) {
  const legW = Math.max(3, w * 0.1);

  // Back legs (further from viewer - drawn first)
  c.fillStyle = '#4A2A08';
  c.fillRect(x + 3, y + h * 0.35, legW, h * 0.65);
  c.fillRect(x + w - 3 - legW, y + h * 0.35, legW, h * 0.65);

  // Seat
  c.fillStyle = '#B08060';
  c.fillRect(x, y + h * 0.45, w, h * 0.14);
  c.fillStyle = '#9A6A4A';
  c.fillRect(x, y + h * 0.56, w, h * 0.03);

  // Front legs
  c.fillStyle = '#5A3A10';
  c.fillRect(x + 3, y + h * 0.59, legW, h * 0.41);
  c.fillRect(x + w - 3 - legW, y + h * 0.59, legW, h * 0.41);

  // Backrest
  c.fillStyle = '#A07050';
  c.fillRect(x + 3, y, w - 6, h * 0.47);

  // Backrest horizontal bars
  c.fillStyle = '#886040';
  c.fillRect(x + 3, y + h * 0.08, w - 6, h * 0.04);
  c.fillRect(x + 3, y + h * 0.22, w - 6, h * 0.04);
  c.fillRect(x + 3, y + h * 0.36, w - 6, h * 0.04);

  // Seat cushion highlight
  c.fillStyle = 'rgba(255,255,255,0.12)';
  c.fillRect(x + 4, y + h * 0.46, w - 8, h * 0.06);
}

function drawLamp(c, x, y, w, h) {
  const cx = x + w / 2;

  // Base (weighted circle)
  c.fillStyle = '#888';
  c.beginPath();
  c.ellipse(cx, y + h * 0.94, w * 0.32, h * 0.06, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#777';
  c.fillRect(cx - w * 0.12, y + h * 0.88, w * 0.24, h * 0.06);

  // Pole
  c.fillStyle = '#999';
  c.fillRect(cx - w * 0.05, y + h * 0.38, w * 0.1, h * 0.5);

  // Lampshade (trapezoid)
  c.fillStyle = '#F5E070';
  c.beginPath();
  c.moveTo(x + w * 0.08, y + h * 0.38);   // bottom-left
  c.lineTo(x + w * 0.92, y + h * 0.38);   // bottom-right
  c.lineTo(x + w * 0.72, y + h * 0.04);   // top-right
  c.lineTo(x + w * 0.28, y + h * 0.04);   // top-left
  c.closePath();
  c.fill();
  c.strokeStyle = '#C8B830';
  c.lineWidth = 1.5;
  c.stroke();

  // Shade interior shadow
  c.fillStyle = 'rgba(180,140,0,0.18)';
  c.beginPath();
  c.moveTo(x + w * 0.5, y + h * 0.38);
  c.lineTo(x + w * 0.92, y + h * 0.38);
  c.lineTo(x + w * 0.72, y + h * 0.04);
  c.lineTo(x + w * 0.5, y + h * 0.04);
  c.closePath();
  c.fill();

  // Warm glow ring
  c.fillStyle = 'rgba(255, 235, 100, 0.25)';
  c.beginPath();
  c.ellipse(cx, y + h * 0.38, w * 0.55, h * 0.1, 0, 0, Math.PI * 2);
  c.fill();
}

function drawBookshelf(c, x, y, w, h) {
  const sw = Math.max(5, w * 0.09); // side wall thickness

  // Back panel
  c.fillStyle = '#C09A60';
  c.fillRect(x + sw, y + sw, w - sw * 2, h - sw * 2);

  // Frame sides, top, bottom
  c.fillStyle = '#7A5020';
  c.fillRect(x, y, sw, h);
  c.fillRect(x + w - sw, y, sw, h);
  c.fillRect(x, y, w, sw);
  c.fillRect(x, y + h - sw, w, sw);

  // Shelves (3 dividers = 4 sections)
  const innerH = h - sw * 2;
  const numShelves = 3;
  const sectionH = innerH / (numShelves + 1);
  c.fillStyle = '#7A5020';
  for (let i = 1; i <= numShelves; i++) {
    c.fillRect(x + sw, y + sw + sectionH * i - 3, w - sw * 2, 5);
  }

  // Books on each shelf section
  const bookColors = ['#CC4444','#4488CC','#44AA44','#CC8844','#AA44AA','#44AACC','#CCCC44','#CC6688','#FF8844','#44CCAA'];
  const bookWidths  = [8, 10, 9, 11, 8, 12, 9, 10, 11, 8, 9];

  for (let shelf = 0; shelf <= numShelves; shelf++) {
    const shelfTop = y + sw + sectionH * shelf + 2;
    const availH = sectionH - 8;
    let bx = x + sw + 2;
    let idx = shelf * 4;

    while (bx < x + w - sw - 4) {
      const bw = bookWidths[idx % bookWidths.length];
      if (bx + bw > x + w - sw - 4) break;
      // Vary book heights deterministically
      const heightFrac = 0.6 + 0.38 * ((idx * 13 + shelf * 7) % 5) / 4;
      const bh = availH * heightFrac;
      c.fillStyle = bookColors[idx % bookColors.length];
      c.fillRect(bx, shelfTop + availH - bh, bw - 1, bh);
      c.strokeStyle = 'rgba(0,0,0,0.25)';
      c.lineWidth = 0.5;
      c.strokeRect(bx, shelfTop + availH - bh, bw - 1, bh);
      // Book spine line
      c.strokeStyle = 'rgba(255,255,255,0.2)';
      c.beginPath();
      c.moveTo(bx + bw * 0.4, shelfTop + availH - bh + 2);
      c.lineTo(bx + bw * 0.4, shelfTop + availH - 2);
      c.stroke();
      bx += bw;
      idx++;
    }
  }
}

function drawPlant(c, x, y, w, h) {
  const cx = x + w / 2;
  const potTop = y + h * 0.55;

  // Leaves (back layer, darker)
  const backLeaves = [
    { ox: -0.18, oy: -0.38, rx: 0.22, ry: 0.32, angle: -0.4 },
    { ox:  0.18, oy: -0.38, rx: 0.22, ry: 0.32, angle:  0.4 },
    { ox:  0,    oy: -0.48, rx: 0.18, ry: 0.28, angle:  0   },
  ];
  backLeaves.forEach(l => {
    c.fillStyle = '#1A6B1A';
    c.beginPath();
    c.ellipse(cx + l.ox * w, potTop + l.oy * h, l.rx * w, l.ry * h, l.angle, 0, Math.PI * 2);
    c.fill();
  });

  // Front leaves (brighter)
  const frontLeaves = [
    { ox: -0.05, oy: -0.2,  rx: 0.28, ry: 0.22, angle:  0.1 },
    { ox: -0.22, oy: -0.28, rx: 0.2,  ry: 0.26, angle: -0.5 },
    { ox:  0.22, oy: -0.28, rx: 0.2,  ry: 0.26, angle:  0.5 },
  ];
  frontLeaves.forEach(l => {
    c.fillStyle = '#2EAA2E';
    c.beginPath();
    c.ellipse(cx + l.ox * w, potTop + l.oy * h, l.rx * w, l.ry * h, l.angle, 0, Math.PI * 2);
    c.fill();
    // Leaf vein
    c.strokeStyle = 'rgba(0,100,0,0.4)';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(cx + l.ox * w, potTop + l.oy * h - l.ry * h * 0.8);
    c.lineTo(cx + l.ox * w, potTop + l.oy * h + l.ry * h * 0.6);
    c.stroke();
  });

  // Soil
  c.fillStyle = '#4A2A10';
  c.fillRect(x + w * 0.12, potTop - h * 0.02, w * 0.76, h * 0.04);

  // Pot body (trapezoid)
  c.fillStyle = '#C1440E';
  c.beginPath();
  c.moveTo(x + w * 0.12, potTop);
  c.lineTo(x + w * 0.88, potTop);
  c.lineTo(x + w * 0.78, y + h);
  c.lineTo(x + w * 0.22, y + h);
  c.closePath();
  c.fill();

  // Pot rim highlight
  c.fillStyle = '#D45520';
  c.fillRect(x + w * 0.1, potTop - h * 0.04, w * 0.8, h * 0.06);

  // Pot shadow stripe
  c.fillStyle = 'rgba(0,0,0,0.12)';
  c.fillRect(x + w * 0.6, potTop, w * 0.2, h * 0.45);
}

function drawRug(c, x, y, w, h) {
  // Main rug body
  c.fillStyle = '#B0302A';
  c.fillRect(x, y, w, h);

  // Fringe edges (short lines on left/right)
  c.strokeStyle = '#C85040';
  c.lineWidth = 1.5;
  const fringeCount = Math.floor(h / 6);
  for (let i = 0; i < fringeCount; i++) {
    const fy = y + (i / fringeCount) * h + 3;
    c.beginPath(); c.moveTo(x, fy); c.lineTo(x - 5, fy); c.stroke();
    c.beginPath(); c.moveTo(x + w, fy); c.lineTo(x + w + 5, fy); c.stroke();
  }

  // Outer border
  c.strokeStyle = '#8A1A14';
  c.lineWidth = 3;
  c.strokeRect(x + 5, y + 5, w - 10, h - 10);

  // Inner border
  c.strokeStyle = '#E06858';
  c.lineWidth = 1.5;
  c.strokeRect(x + 11, y + 11, w - 22, h - 22);

  // Center diamond
  const cx = x + w / 2, cy = y + h / 2;
  const dw = w * 0.25, dh = h * 0.3;
  c.strokeStyle = '#F08070';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(cx, cy - dh);
  c.lineTo(cx + dw, cy);
  c.lineTo(cx, cy + dh);
  c.lineTo(cx - dw, cy);
  c.closePath();
  c.stroke();

  // Center fill
  c.fillStyle = 'rgba(240, 128, 112, 0.2)';
  c.beginPath();
  c.moveTo(cx, cy - dh);
  c.lineTo(cx + dw, cy);
  c.lineTo(cx, cy + dh);
  c.lineTo(cx - dw, cy);
  c.closePath();
  c.fill();

  // Small corner dots
  c.fillStyle = '#E06858';
  const corners = [[x + 17, y + 17],[x + w - 17, y + 17],[x + 17, y + h - 17],[x + w - 17, y + h - 17]];
  corners.forEach(([px, py]) => {
    c.beginPath(); c.arc(px, py, 3, 0, Math.PI * 2); c.fill();
  });
}

function drawNightstand(c, x, y, w, h) {
  const legW = Math.max(4, w * 0.1);

  // Legs
  c.fillStyle = '#5A3A10';
  c.fillRect(x + 3, y + h * 0.7, legW, h * 0.3);
  c.fillRect(x + w - 3 - legW, y + h * 0.7, legW, h * 0.3);

  // Body
  c.fillStyle = '#B08840';
  c.fillRect(x, y, w, h * 0.72);

  // Top drawer
  c.fillStyle = '#9A7830';
  c.fillRect(x + 4, y + h * 0.06, w - 8, h * 0.28);
  c.strokeStyle = '#6A4810';
  c.lineWidth = 1;
  c.strokeRect(x + 4, y + h * 0.06, w - 8, h * 0.28);
  // Top drawer handle
  c.fillStyle = '#CCC';
  c.beginPath();
  c.arc(x + w / 2, y + h * 0.2, w * 0.07, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#999';
  c.lineWidth = 1;
  c.stroke();

  // Bottom shelf/open space
  c.fillStyle = '#8A6820';
  c.fillRect(x + 4, y + h * 0.4, w - 8, h * 0.28);
  c.strokeStyle = '#6A4810';
  c.lineWidth = 1;
  c.strokeRect(x + 4, y + h * 0.4, w - 8, h * 0.28);

  // Top surface
  c.fillStyle = '#C09A50';
  c.fillRect(x, y, w, h * 0.06);
}

function drawWardrobe(c, x, y, w, h) {
  // Main body
  c.fillStyle = '#A07840';
  c.fillRect(x, y, w, h);

  // Left door panel
  c.fillStyle = '#B08A50';
  c.fillRect(x + 4, y + h * 0.04, w * 0.46, h * 0.92);
  c.strokeStyle = '#7A5820';
  c.lineWidth = 1.5;
  c.strokeRect(x + 4, y + h * 0.04, w * 0.46, h * 0.92);

  // Right door panel
  c.fillStyle = '#B08A50';
  c.fillRect(x + w * 0.54, y + h * 0.04, w * 0.44, h * 0.92);
  c.strokeStyle = '#7A5820';
  c.lineWidth = 1.5;
  c.strokeRect(x + w * 0.54, y + h * 0.04, w * 0.44, h * 0.92);

  // Door panel insets
  c.strokeStyle = '#8A6830';
  c.lineWidth = 1;
  c.strokeRect(x + 8, y + h * 0.08, w * 0.38, h * 0.4);
  c.strokeRect(x + 8, y + h * 0.52, w * 0.38, h * 0.4);
  c.strokeRect(x + w * 0.58, y + h * 0.08, w * 0.36, h * 0.4);
  c.strokeRect(x + w * 0.58, y + h * 0.52, w * 0.36, h * 0.4);

  // Left handle
  c.fillStyle = '#D4A050';
  c.fillRect(x + w * 0.44, y + h * 0.46, w * 0.05, h * 0.08);
  c.strokeStyle = '#9A7030';
  c.lineWidth = 1;
  c.strokeRect(x + w * 0.44, y + h * 0.46, w * 0.05, h * 0.08);

  // Right handle
  c.fillStyle = '#D4A050';
  c.fillRect(x + w * 0.51, y + h * 0.46, w * 0.05, h * 0.08);
  c.strokeStyle = '#9A7030';
  c.lineWidth = 1;
  c.strokeRect(x + w * 0.51, y + h * 0.46, w * 0.05, h * 0.08);

  // Top cornice
  c.fillStyle = '#7A5820';
  c.fillRect(x, y, w, h * 0.04);

  // Bottom baseboard
  c.fillStyle = '#7A5820';
  c.fillRect(x, y + h * 0.96, w, h * 0.04);
}

function drawMirror(c, x, y, w, h) {
  const fw = Math.max(5, w * 0.1); // frame width

  // Outer frame
  c.fillStyle = '#8B5E2A';
  c.fillRect(x, y, w, h);

  // Frame carved detail (inner border)
  c.strokeStyle = '#6B3E0A';
  c.lineWidth = 1;
  c.strokeRect(x + 2, y + 2, w - 4, h - 4);

  // Glass surface
  c.fillStyle = '#B8D8EA';
  c.fillRect(x + fw, y + fw, w - fw * 2, h - fw * 2);

  // Reflection highlight (triangle)
  c.fillStyle = 'rgba(255, 255, 255, 0.45)';
  c.beginPath();
  c.moveTo(x + fw + 2, y + fw + 2);
  c.lineTo(x + fw + (w - fw * 2) * 0.45, y + fw + 2);
  c.lineTo(x + fw + 2, y + fw + (h - fw * 2) * 0.4);
  c.closePath();
  c.fill();

  // Second subtle highlight
  c.fillStyle = 'rgba(255, 255, 255, 0.15)';
  c.beginPath();
  c.moveTo(x + fw + 4, y + fw + (h - fw * 2) * 0.5);
  c.lineTo(x + fw + (w - fw * 2) * 0.3, y + fw + (h - fw * 2) * 0.5);
  c.lineTo(x + fw + 4, y + fw + (h - fw * 2) * 0.75);
  c.closePath();
  c.fill();

  // Frame corner decorations
  c.fillStyle = '#6B3E0A';
  const cs = Math.max(4, fw - 1);
  [[x, y],[x + w - cs, y],[x, y + h - cs],[x + w - cs, y + h - cs]].forEach(([px, py]) => {
    c.fillRect(px, py, cs, cs);
  });
}

// ===== CUSTOM FURNITURE =====
function drawCustomFurniture(c, x, y, w, h, color, name) {
  // Fill
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
  // Top highlight
  c.fillStyle = shiftColor(color, 35);
  c.fillRect(x, y, w, h * 0.1);
  // Border
  c.strokeStyle = shiftColor(color, -40);
  c.lineWidth = 2;
  c.strokeRect(x, y, w, h);
  // Label
  const fs = Math.max(6, Math.min(w * 0.17, 11));
  c.font = `${fs}px 'Press Start 2P', monospace`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = 'rgba(255,255,255,0.92)';
  const display = name.length > 8 ? name.slice(0, 7) + '.' : name;
  c.fillText(display, x + w / 2, y + h / 2);
}

function shiftColor(hex, amount) {
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + amount));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + amount));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + amount));
  return `rgb(${r},${g},${b})`;
}

// ===== DISPATCHER: pick the right draw function by furniture id =====
function drawFurnitureByType(c, id, x, y, w, h, customColor, customLabel) {
  if (id.startsWith('custom_')) {
    drawCustomFurniture(c, x, y, w, h, customColor || '#9966ff', customLabel || 'CUSTOM');
    return;
  }
  switch (id) {
    case 'bed':        drawBed(c, x, y, w, h);        break;
    case 'desk':       drawDesk(c, x, y, w, h);       break;
    case 'chair':      drawChair(c, x, y, w, h);      break;
    case 'lamp':       drawLamp(c, x, y, w, h);       break;
    case 'bookshelf':  drawBookshelf(c, x, y, w, h);  break;
    case 'plant':      drawPlant(c, x, y, w, h);      break;
    case 'rug':        drawRug(c, x, y, w, h);        break;
    case 'nightstand': drawNightstand(c, x, y, w, h); break;
    case 'wardrobe':   drawWardrobe(c, x, y, w, h);   break;
    case 'mirror':     drawMirror(c, x, y, w, h);     break;
  }
}

// ===== INITIALIZE FURNITURE PALETTE =====
function initFurniturePalette() {
  const grid = document.getElementById('furnitureGrid');
  FURNITURE.forEach(furniture => {
    const item = document.createElement('div');
    item.className = 'furniture-item';
    item.onclick = () => selectFurniture(furniture);
    item.dataset.id = furniture.id;

    // Mini canvas preview
    const preview = document.createElement('canvas');
    preview.width = 64;
    preview.height = 54;
    preview.style.display = 'block';
    preview.style.pointerEvents = 'none';

    const pc = preview.getContext('2d');
    const padding = 6;
    const scale = Math.min((64 - padding * 2) / furniture.width, (54 - padding * 2) / furniture.height);
    const pw = furniture.width * scale;
    const ph = furniture.height * scale;
    const px = (64 - pw) / 2;
    const py = (54 - ph) / 2;
    drawFurnitureByType(pc, furniture.id, px, py, pw, ph);

    const label = document.createElement('div');
    label.className = 'furniture-label';
    label.textContent = furniture.label;

    item.appendChild(preview);
    item.appendChild(label);
    grid.appendChild(item);
  });
}

// ===== SELECT FURNITURE =====
function selectFurniture(furniture) {
  selectedFurniture = furniture;
  document.querySelectorAll('.furniture-item').forEach(item => {
    item.classList.toggle('selected', item.dataset.id === furniture.id);
  });
}

// ===== DRAW ROOM =====
function drawRoom() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Floor (beige/tan)
  ctx.fillStyle = '#f5f5dc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Floor tile grid
  ctx.strokeStyle = '#e8e8d0';
  ctx.lineWidth = 1;
  for (let i = 0; i < canvas.width; i += 50) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height); ctx.stroke();
  }
  for (let i = 0; i < canvas.height; i += 50) {
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(canvas.width, i); ctx.stroke();
  }

  // Left wall
  ctx.fillStyle = '#d4a373';
  ctx.fillRect(0, 0, 15, canvas.height);

  // Right wall
  ctx.fillRect(canvas.width - 15, 0, 15, canvas.height);

  // Back wall (top)
  ctx.fillStyle = '#c9956f';
  ctx.fillRect(0, 0, canvas.width, 15);

  // Wall shadows for depth
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  ctx.fillRect(15, 15, 5, canvas.height - 15);
  ctx.fillRect(0, 15, canvas.width, 5);
}

// ===== DRAW A PLACED FURNITURE ITEM =====
function drawFurnitureItem(item, isHovered = false) {
  ctx.save();

  // Translate to item center, rotate, then draw from top-left
  const cx = item.x + item.width / 2;
  const cy = item.y + item.height / 2;
  ctx.translate(cx, cy);
  ctx.rotate((item.rotation || 0) * Math.PI / 180);
  ctx.translate(-item.width / 2, -item.height / 2);

  drawFurnitureByType(ctx, item.id, 0, 0, item.width, item.height, item.customColor, item.label);

  // Color tint overlay (from repaint tool)
  if (item.tint) {
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = item.tint;
    ctx.fillRect(0, 0, item.width, item.height);
    ctx.globalAlpha = 1;
  }

  // Hover outline
  if (isHovered) {
    ctx.strokeStyle = '#9966ff';
    ctx.lineWidth = 3;
    ctx.strokeRect(-2, -2, item.width + 4, item.height + 4);
  }

  ctx.restore();
}

// ===== ROTATE ITEM 90° CLOCKWISE =====
function rotateItem(item) {
  item.rotation = ((item.rotation || 0) + 90) % 360;
  // Swap width/height keeping the same center
  const cx = item.x + item.width / 2;
  const cy = item.y + item.height / 2;
  [item.width, item.height] = [item.height, item.width];
  item.x = Math.max(20, Math.min(cx - item.width / 2, canvas.width - item.width - 20));
  item.y = Math.max(20, Math.min(cy - item.height / 2, canvas.height - item.height - 20));
}

// ===== RENDER EVERYTHING =====
function render() {
  drawRoom();
  placedItems.forEach(item => {
    drawFurnitureItem(item, draggedItem === item);
  });
}

// ===== MOUSE EVENTS =====
let mouseDownX = 0, mouseDownY = 0;

canvas.addEventListener('mousedown', e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  mouseDownX = e.clientX;
  mouseDownY = e.clientY;

  // Repaint mode: click item to tint it
  if (repaintMode) {
    for (let i = placedItems.length - 1; i >= 0; i--) {
      const item = placedItems[i];
      if (x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height) {
        item.tint = document.getElementById('repaintColor').value;
        render();
        document.getElementById('repaintStatus').textContent = item.label + ' repainted!';
        return;
      }
    }
    return;
  }

  // Check existing items (top to bottom in reverse so topmost is picked first)
  for (let i = placedItems.length - 1; i >= 0; i--) {
    const item = placedItems[i];
    if (x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height) {
      // Move item to end of array so it renders on top
      placedItems.splice(i, 1);
      placedItems.push(item);
      draggedItem = item;
      dragOffset.x = x - item.x;
      dragOffset.y = y - item.y;
      canvas.style.cursor = 'move';
      return;
    }
  }

  // Place new item then deselect so you must click palette again to add another
  if (selectedFurniture) {
    const newItem = {
      ...selectedFurniture,
      x: Math.max(20, Math.min(x - selectedFurniture.width / 2, canvas.width - selectedFurniture.width - 20)),
      y: Math.max(20, Math.min(y - selectedFurniture.height / 2, canvas.height - selectedFurniture.height - 20)),
    };
    placedItems.push(newItem);
    selectedFurniture = null;
    document.querySelectorAll('.furniture-item').forEach(item => item.classList.remove('selected'));
    canvas.style.cursor = 'default';
    render();
  }
});

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (draggedItem) {
    draggedItem.x = Math.max(20, Math.min(x - dragOffset.x, canvas.width - draggedItem.width - 20));
    draggedItem.y = Math.max(20, Math.min(y - dragOffset.y, canvas.height - draggedItem.height - 20));
    render();
  } else {
    let hovering = placedItems.some(item =>
      x >= item.x && x <= item.x + item.width && y >= item.y && y <= item.y + item.height
    );
    canvas.style.cursor = hovering ? 'move' : (selectedFurniture ? 'crosshair' : 'default');
  }
});

canvas.addEventListener('mouseup', e => {
  if (draggedItem) {
    const dx = e.clientX - mouseDownX;
    const dy = e.clientY - mouseDownY;
    // If mouse barely moved, treat as a click → rotate
    if (Math.sqrt(dx * dx + dy * dy) < 5) {
      rotateItem(draggedItem);
      render();
    }
  }
  draggedItem = null;
  canvas.style.cursor = selectedFurniture ? 'crosshair' : 'default';
});

canvas.addEventListener('mouseleave', () => {
  draggedItem = null;
  canvas.style.cursor = 'default';
});

// ===== KEYBOARD EVENTS =====
document.addEventListener('keydown', e => {
  if ((e.key === 'Delete' || e.key === 'Backspace') && placedItems.length > 0) {
    placedItems.pop();
    render();
  }
});

// ===== MODAL =====
function openModal() {
  document.getElementById('customModal').classList.add('open');
}

function closeModal() {
  document.getElementById('customModal').classList.remove('open');
}

function switchTab(tab) {
  document.getElementById('createTab').style.display = tab === 'create' ? 'block' : 'none';
  document.getElementById('repaintTab').style.display = tab === 'repaint' ? 'block' : 'none';
  document.getElementById('tabCreate').classList.toggle('active', tab === 'create');
  document.getElementById('tabRepaint').classList.toggle('active', tab === 'repaint');
}

// ===== CUSTOM FURNITURE CREATION =====
function setCustomSize(size) {
  customSize = size;
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  const id = 'size' + size.charAt(0).toUpperCase() + size.slice(1);
  document.getElementById(id).classList.add('active');
}

function addCustomFurniture() {
  const name = (document.getElementById('customName').value.trim().toUpperCase() || 'CUSTOM');
  const color = document.getElementById('customColor').value;
  const size = CUSTOM_SIZES[customSize];
  customCount++;

  const newFurniture = {
    id: `custom_${customCount}`,
    label: name,
    customColor: color,
    width: size.width,
    height: size.height,
  };

  FURNITURE.push(newFurniture);

  // Build palette item with mini canvas preview
  const grid = document.getElementById('furnitureGrid');
  const item = document.createElement('div');
  item.className = 'furniture-item';
  item.onclick = () => selectFurniture(newFurniture);
  item.dataset.id = newFurniture.id;

  const preview = document.createElement('canvas');
  preview.width = 64;
  preview.height = 54;
  preview.style.display = 'block';
  preview.style.pointerEvents = 'none';
  const pc = preview.getContext('2d');
  const padding = 6;
  const scale = Math.min((64 - padding * 2) / newFurniture.width, (54 - padding * 2) / newFurniture.height);
  const pw = newFurniture.width * scale;
  const ph = newFurniture.height * scale;
  drawCustomFurniture(pc, (64 - pw) / 2, (54 - ph) / 2, pw, ph, color, name);

  const label = document.createElement('div');
  label.className = 'furniture-label';
  label.textContent = name;

  item.appendChild(preview);
  item.appendChild(label);
  grid.appendChild(item);

  document.getElementById('customName').value = '';
  closeModal();
  selectFurniture(newFurniture);
}

// ===== REPAINT MODE =====
function toggleRepaintMode() {
  repaintMode = !repaintMode;
  const btn = document.getElementById('repaintToggle');
  const status = document.getElementById('repaintStatus');
  if (repaintMode) {
    btn.textContent = '⏹ STOP REPAINTING';
    btn.style.background = '#cc4444';
    status.textContent = 'Click furniture in the room...';
    canvas.style.cursor = 'cell';
  } else {
    btn.textContent = '🎨 START REPAINTING';
    btn.style.background = '';
    status.textContent = '';
    canvas.style.cursor = 'default';
  }
}

// ===== ACTIONS =====
function undoPlace() {
  if (placedItems.length > 0) {
    placedItems.pop();
    render();
  }
}

function clearRoom() {
  if (confirm('Clear all furniture from the room?')) {
    placedItems = [];
    render();
  }
}

function saveRoom() {
  const link = document.createElement('a');
  link.download = 'my-room-design.png';
  link.href = canvas.toDataURL();
  link.click();
}

// ===== INITIALIZE =====
initFurniturePalette();
render();
selectFurniture(FURNITURE[0]);
