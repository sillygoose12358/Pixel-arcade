/**
 * TACTICAL BATTLE GAME
 *
 * Turn-based strategy with 10 escalating levels.
 * Each level increases enemy budget, unit variety, and difficulty.
 */

const COLS=8, ROWS=6;
const PLAYER_ROWS=[4,5];
const ENEMY_ROWS=[0,1];

const UNITS = [
  {id:'sword',  name:'Swordsman', icon:'🗡️', hp:3, atk:2, range:1, cost:2, color:'#4488ff'},
  {id:'archer', name:'Archer',    icon:'🏹', hp:2, atk:2, range:8, cost:3, color:'#44cc88'},
  {id:'knight', name:'Knight',    icon:'🛡️', hp:4, atk:1, range:1, cost:4, color:'#aaaaff'},
  {id:'mage',   name:'Mage',      icon:'🔮', hp:2, atk:3, range:3 , cost:6, color:'#cc44ff'},
  {id:'cannon', name:'Cannon',    icon:'💣', hp:2, atk:4, range:4, cost:5, color:'#ff8800'},
];

// ===== LEVEL DEFINITIONS =====
// enemyBudget: how much gold the enemy spends placing units
// enemyPool:   which unit types the enemy can use
// playerGold:  starting gold for the player
const LEVELS = [
  { level:1,  name:'Training Camp',    playerGold:16 , enemyBudget:9,  enemyPool:['sword'],                           desc:'A handful of swordsmen block your path.' },
  { level:2,  name:'Border Skirmish',  playerGold:16, enemyBudget:12, enemyPool:['sword','archer'],                  desc:'Archers join the enemy — watch your range!' },
  { level:3,  name:'River Crossing',   playerGold:16, enemyBudget:14, enemyPool:['sword','archer','knight'],         desc:'Enemy knights have heavy armour.' },
  { level:4,  name:'Forest Ambush',    playerGold:16, enemyBudget:18, enemyPool:['sword','archer','knight'],         desc:'More units, tighter budget for you.' },
  { level:5,  name:'Castle Gates',     playerGold:16, enemyBudget:22, enemyPool:['archer','knight','mage'],          desc:'Enemy mages cast devastating spells!' },
  { level:6,  name:'The Siege',        playerGold:16, enemyBudget:26, enemyPool:['sword','archer','knight','mage'],  desc:'Heavy resistance on all fronts.' },
  { level:7,  name:'Dark Valley',      playerGold:16, enemyBudget:30, enemyPool:['archer','knight','mage','cannon'], desc:'Enemy cannons unleash long-range fire!' },
  { level:8,  name:'Enemy Stronghold', playerGold:16, enemyBudget:34, enemyPool:['knight','mage','cannon'],          desc:'Elite forces guard their fortress.' },
  { level:9,  name:'Final Fortress',   playerGold:16, enemyBudget:38, enemyPool:['mage','cannon'],                   desc:'Nothing but mages and cannons. Brutal.' },
  { level:10, name:'Last Stand',       playerGold:16, enemyBudget:42, enemyPool:['sword','archer','knight','mage','cannon'], desc:'The ultimate battle. All enemy forces unleashed!' },
];

// ===== GAME STATE =====
let currentLevel = 1;
let grid=[], gold=12, phase='deploy', selectedUnit=null, battleInterval=null;
let playerHpPool=10, enemyHpPool=10;

// ===== NEW GAME / LEVEL START =====
function newGame(lvl) {
  if (lvl !== undefined) currentLevel = lvl;
  clearInterval(battleInterval);
  const cfg = LEVELS[currentLevel - 1];

  grid = Array.from({length:ROWS}, () => Array(COLS).fill(null));
  gold = cfg.playerGold;
  phase = 'deploy';
  selectedUnit = UNITS[0].id;
  playerHpPool = 10;
  enemyHpPool = 10;

  document.getElementById('log').innerHTML = '';
  document.getElementById('fightBtn').disabled = false;
  document.getElementById('winnerOverlay').classList.remove('show');

  log(`⚔️ LEVEL ${currentLevel}: ${cfg.name}`, 'important');
  log(cfg.desc, 'important');
  log('Deploy your soldiers in the BLUE zone (bottom 2 rows), then press START BATTLE!', 'important');

  placeEnemyAI(cfg);
  updateGold();
  renderBattlefield();
  renderUnits();
  renderLevelBar();

  document.getElementById('phaseBanner').textContent = `LVL ${currentLevel} — ${cfg.name.toUpperCase()} — DEPLOY YOUR SOLDIERS`;
  document.getElementById('phaseBanner').style.borderColor = 'var(--accent)';
  updateHpBars();
}

// ===== ENEMY PLACEMENT =====
function placeEnemyAI(cfg) {
  let budget = cfg.enemyBudget;
  const pool = UNITS.filter(u => cfg.enemyPool.includes(u.id));
  for (let a = 0; a < 50 && budget > 0; a++) {
    const r = ENEMY_ROWS[Math.floor(Math.random() * ENEMY_ROWS.length)];
    const c = Math.floor(Math.random() * COLS);
    if (grid[r][c]) continue;
    const afford = pool.filter(u => u.cost <= budget);
    if (!afford.length) break;
    const u = afford[Math.floor(Math.random() * afford.length)];
    grid[r][c] = {...u, owner:'enemy', maxHp:u.hp, id:u.id+'-e-'+a};
    budget -= u.cost;
  }
}

// ===== LEVEL BAR =====
function renderLevelBar() {
  const bar = document.getElementById('levelBar');
  bar.innerHTML = '';
  for (let i = 1; i <= 10; i++) {
    const dot = document.createElement('div');
    dot.className = 'level-dot';
    if (i < currentLevel)      dot.classList.add('done');
    else if (i === currentLevel) dot.classList.add('current');
    dot.title = `Level ${i}: ${LEVELS[i-1].name}`;
    dot.textContent = i;
    bar.appendChild(dot);
  }
}

// ===== RENDER BATTLEFIELD =====
function renderBattlefield() {
  const bf = document.getElementById('battlefield');
  bf.style.gridTemplateColumns = `repeat(${COLS},52px)`;
  bf.innerHTML = '';
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.id = `cell-${r}-${c}`;
      if (ENEMY_ROWS.includes(r))  cell.classList.add('enemy-zone');
      if (PLAYER_ROWS.includes(r)) cell.classList.add('player-zone');
      const unit = grid[r][c];
      if (unit) {
        cell.classList.add('occupied');
        cell.textContent = unit.icon;
        cell.style.fontSize = '24px';
        cell.style.filter = unit.owner === 'player'
          ? 'drop-shadow(0 0 6px #4488ff)'
          : 'drop-shadow(0 0 6px #ff4444)';
        const bar = document.createElement('div'); bar.className = 'hp-bar';
        const fill = document.createElement('div'); fill.className = 'hp-fill';
        fill.style.width = (unit.hp / unit.maxHp * 100) + '%';
        bar.appendChild(fill); cell.appendChild(bar);
      } else {
        if (PLAYER_ROWS.includes(r) && phase === 'deploy') {
          cell.onclick = () => placeUnit(r, c);
          cell.title = 'Click to place unit';
        }
      }
      bf.appendChild(cell);
    }
  }
}

// ===== RENDER UNIT PALETTE =====
function renderUnits() {
  const el = document.getElementById('unitButtons');
  el.innerHTML = '';
  UNITS.forEach(u => {
    const b = document.createElement('button');
    b.className = 'unit-btn' + (selectedUnit === u.id ? ' active' : '');
    b.disabled = phase !== 'deploy';
    b.innerHTML = `<span class="unit-icon">${u.icon}</span><div class="unit-info"><div class="unit-name">${u.name}</div><div class="unit-stats">HP:${u.hp} ATK:${u.atk} RNG:${u.range}</div></div><span class="unit-cost">💰${u.cost}</span>`;
    b.onclick = () => { selectedUnit = u.id; renderUnits(); };
    el.appendChild(b);
  });
}

// ===== PLACE / REMOVE UNIT =====
function placeUnit(r, c) {
  if (phase !== 'deploy') return;
  if (grid[r][c]) {
    const u = grid[r][c];
    gold += u.cost;
    grid[r][c] = null;
    updateGold(); renderBattlefield();
    log(`Removed ${u.name}. Got ${u.cost} gold back.`);
    return;
  }
  const uDef = UNITS.find(u => u.id === selectedUnit);
  if (!uDef) { log('Select a unit first!', 'important'); return; }
  if (gold < uDef.cost) { log(`Not enough gold! Need ${uDef.cost}, have ${gold}.`, 'important'); return; }
  grid[r][c] = {...uDef, owner:'player', maxHp:uDef.hp, id:uDef.id+'-p-'+r+'-'+c};
  gold -= uDef.cost;
  updateGold(); renderBattlefield();
  log(`Placed ${uDef.name} at (${c+1},${ROWS-r})`, 'player');
}

function updateGold() { document.getElementById('goldDisplay').textContent = gold; }
function countUnits(owner) { return grid.flat().filter(c => c && c.owner === owner).length; }

// ===== START BATTLE =====
function startFight() {
  if (countUnits('player') === 0) { log('Place at least one soldier!', 'important'); return; }
  phase = 'battle';
  document.getElementById('fightBtn').disabled = true;
  const cfg = LEVELS[currentLevel - 1];
  document.getElementById('phaseBanner').textContent = `LVL ${currentLevel} — ${cfg.name.toUpperCase()} — BATTLE!`;
  document.getElementById('phaseBanner').style.borderColor = '#ff4444';
  renderUnits();
  log('⚔️ BATTLE BEGINS!', 'important');
  battleInterval = setInterval(battleTick, 900);
}

// ===== BATTLE TICK =====
function battleTick() {
  let anyAction = false;
  const attacks = [];

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const unit = grid[r][c];
      if (!unit) continue;
      const targets = findTargets(unit, r, c);
      if (targets.length > 0) {
        attacks.push({attacker:{r,c,unit}, target:targets[0]});
        anyAction = true;
      }
    }
  }

  if (!anyAction) {
    const breached = moveUnits();
    if (breached) {
      clearInterval(battleInterval);
      log('💀 Enemy forces have breached your base!', 'important');
      setTimeout(() => endGame('enemy'), 500);
      return;
    }
  } else {
    attacks.forEach(({attacker, target}) => {
      const tu = grid[target.r][target.c];
      if (!tu) return;
      tu.hp -= attacker.unit.atk;
      const aEl = document.getElementById(`cell-${attacker.r}-${attacker.c}`);
      const tEl = document.getElementById(`cell-${target.r}-${target.c}`);
      if (aEl) { aEl.classList.add('attacking'); setTimeout(() => aEl.classList.remove('attacking'), 400); }
      if (tEl) { tEl.classList.add('shaking');   setTimeout(() => tEl.classList.remove('shaking'), 300); }
      log(`${attacker.unit.icon}${attacker.unit.name} attacks ${tu.icon}${tu.name} for ${attacker.unit.atk} dmg (${tu.hp}/${tu.maxHp} HP)`, attacker.unit.owner);
      if (tu.hp <= 0) {
        const dEl = document.getElementById(`cell-${target.r}-${target.c}`);
        if (dEl) dEl.classList.add('dying');
        grid[target.r][target.c] = null; // remove immediately so win check is accurate
        log(`💀 ${tu.name} was destroyed!`, tu.owner === 'player' ? 'enemy' : 'player');
      }
    });
  }

  updateHpBars();
  setTimeout(renderBattlefield, 450);

  // Check win condition synchronously now that grid is up to date
  const pAlive = countUnits('player');
  const eAlive = countUnits('enemy');
  if (eAlive === 0 || pAlive === 0) {
    clearInterval(battleInterval);
    const playerWon = eAlive === 0 && pAlive > 0;
    const tie = eAlive === 0 && pAlive === 0;
    setTimeout(() => endGame(tie ? 'tie' : playerWon ? 'player' : 'enemy'), 500);
    return;
  }
}

// ===== MOVE UNITS =====
// Returns true if an enemy unit breaches the player's end of the board
function moveUnits() {
  const moves = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const unit = grid[r][c];
      if (!unit) continue;
      if (unit.id === 'mage') continue; // Mages are stationary
      const dr = unit.owner === 'player' ? -1 : 1;
      const nr = r + dr;
      if (unit.owner === 'enemy' && nr >= ROWS) return true; // Enemy reached player's end
      if (nr < 0 || nr >= ROWS) continue;
      if (!grid[nr][c]) moves.push({r, c, nr, nc:c});
    }
  }
  moves.forEach(({r, c, nr, nc}) => {
    if (!grid[nr][nc] && grid[r][c]) {
      grid[nr][nc] = grid[r][c];
      grid[r][c] = null;
    }
  });
  if (moves.length > 0) log('Armies advance...', 'important');
  renderBattlefield();
  return false;
}

// ===== FIND TARGETS =====
function findTargets(unit, r, c) {
  const enemy = unit.owner === 'player' ? 'enemy' : 'player';
  const results = [];
  for (let tr = 0; tr < ROWS; tr++) {
    for (let tc = 0; tc < COLS; tc++) {
      const t = grid[tr][tc];
      if (!t || t.owner !== enemy) continue;
      const dist = Math.abs(tr - r) + Math.abs(tc - c);
      if (dist <= unit.range) results.push({r:tr, c:tc, dist});
    }
  }
  return results.sort((a, b) => a.dist - b.dist);
}

// ===== HP BARS =====
function updateHpBars() {
  const ph = countUnits('player');
  const eh = countUnits('enemy');
  const pMax = 8, eMax = Math.max(8, Math.ceil(LEVELS[currentLevel-1].enemyBudget / 3));
  document.getElementById('playerHpBar').style.width = Math.min(100, ph / pMax * 100) + '%';
  document.getElementById('enemyHpBar').style.width  = Math.min(100, eh / eMax * 100) + '%';
  document.getElementById('playerHpText').textContent = ph + '/' + pMax;
  document.getElementById('enemyHpText').textContent  = eh + '/' + eMax;
}

// ===== END GAME =====
function endGame(winner) {
  const cfg = LEVELS[currentLevel - 1];
  document.getElementById('phaseBanner').textContent = 'BATTLE OVER!';

  const nextBtn  = document.getElementById('nextLevelBtn');
  const retryBtn = document.getElementById('retryBtn');

  if (winner === 'player') {
    document.getElementById('winnerTitle').textContent = '🏆 VICTORY!';
    document.getElementById('phaseBanner').style.borderColor = '#44ff44';
    log('🏆 YOU WIN! Your army is victorious!', 'important');
    if (currentLevel < 10) {
      document.getElementById('winnerDesc').textContent = `Level ${currentLevel} complete! Next: ${LEVELS[currentLevel].name}`;
      nextBtn.style.display  = 'inline-block';
      retryBtn.textContent   = 'REPLAY LEVEL';
    } else {
      document.getElementById('winnerDesc').textContent = '🎉 YOU BEAT ALL 10 LEVELS! Master tactician!';
      nextBtn.style.display = 'none';
      retryBtn.textContent  = 'PLAY AGAIN (LVL 1)';
    }
  } else if (winner === 'enemy') {
    document.getElementById('winnerTitle').textContent = '💀 DEFEAT!';
    document.getElementById('winnerDesc').textContent  = 'The enemy reached your base! Try a different strategy.';
    document.getElementById('phaseBanner').style.borderColor = '#ff4444';
    log('💀 DEFEAT! The enemy army wins.', 'important');
    nextBtn.style.display = 'none';
    retryBtn.textContent  = 'TRY AGAIN';
  } else {
    document.getElementById('winnerTitle').textContent = '⚔️ TIE!';
    document.getElementById('winnerDesc').textContent  = 'Both armies wiped each other out!';
    log('⚔️ MUTUAL DESTRUCTION!', 'important');
    nextBtn.style.display = 'none';
    retryBtn.textContent  = 'TRY AGAIN';
  }

  document.getElementById('winnerOverlay').classList.add('show');
}

function nextLevel() {
  document.getElementById('winnerOverlay').classList.remove('show');
  newGame(currentLevel + 1);
}

function retryLevel() {
  document.getElementById('winnerOverlay').classList.remove('show');
  // If beat level 10, restart from 1; otherwise replay current level
  newGame(currentLevel === 10 ? 1 : currentLevel);
}

// ===== LOG =====
function log(msg, cls='') {
  const l = document.getElementById('log');
  const e = document.createElement('div');
  e.className = 'log-entry ' + (cls || '');
  e.textContent = '> ' + msg;
  l.appendChild(e);
  l.scrollTop = l.scrollHeight;
}

newGame();
