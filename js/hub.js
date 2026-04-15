// ===================================
// HUB JAVASCRIPT - Index Page Only
// ===================================
//
// Creates the animated background effects for the main hub:
// - Twinkling stars
// - Blinking pixel strip decoration

// ===== GENERATE TWINKLING STARS =====
// Creates 120 small white dots that twinkle at random intervals
const starsEl = document.getElementById('stars');
for (let i = 0; i < 120; i++) {
  const s = document.createElement('div');
  s.className = 'star';

  // Random size between 0.5px and 3px
  const size = Math.random() * 2.5 + 0.5;

  // Random position (top and left as percentages)
  // Random animation duration (2-6 seconds)
  // Random animation delay for staggered twinkling
  s.style.cssText = `
    width: ${size}px;
    height: ${size}px;
    top: ${Math.random() * 100}%;
    left: ${Math.random() * 100}%;
    --d: ${2 + Math.random() * 4}s;
    animation-delay: ${Math.random() * 4}s;
  `;

  starsEl.appendChild(s);
}

// ===== GENERATE COLORFUL PIXEL STRIP =====
// Creates 40 small colored squares that blink in the header
const strip = document.getElementById('pixelStrip');
const colors = ['#00ffcc', '#ff00aa', '#ffcc00', '#4488ff', '#ff6644', '#44ff88'];

for (let i = 0; i < 40; i++) {
  const p = document.createElement('div');
  p.className = 'px';

  // Random color from the palette
  const randomColor = colors[Math.floor(Math.random() * colors.length)];

  // Random animation duration (1-4 seconds)
  // Random animation delay for staggered blinking
  p.style.cssText = `
    background: ${randomColor};
    --d: ${1 + Math.random() * 3}s;
    animation-delay: ${Math.random() * 3}s;
  `;

  strip.appendChild(p);
}
