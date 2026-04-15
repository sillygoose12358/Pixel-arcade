/**
 * UNO CARD GAME
 *
 * A digital implementation of the classic UNO card game where you play against AI opponents.
 * Supports 2–4 total players (you + 1–3 AIs).
 */

const COLORS = ['red','blue','green','yellow'];
const VALUES = ['0','1','2','3','4','5','6','7','8','9','Skip','Reverse','+2'];
const WILDS = ['Wild','Wild+4'];
const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'];

let difficulty = 1;
const numPlayers = 2;

function cycleDifficulty() {
  difficulty = (difficulty + 1) % 3;
  document.getElementById('diffBtn').textContent = 'DIFFICULTY: ' + DIFFICULTIES[difficulty];
  newGame();
}

// Game state
let deck, hands, discardPile, currentColor, currentValue, direction, currentPlayerIndex;
let unoCalledBy, pendingWild, unoTimer, justDrewCard, drawnCardIndex, pendingEffect;

function buildDeck() {
  const d = [];
  COLORS.forEach(c => {
    VALUES.forEach(v => {
      d.push({color:c,value:v});
      if(v !== '0') d.push({color:c,value:v});
    });
  });
  WILDS.forEach(w => {
    for(let i = 0; i < 4; i++) d.push({color:'black',value:w});
  });
  return d;
}

function shuffle(a) {
  for(let i = a.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

function deal(n) {
  const h = [];
  for(let i = 0; i < n; i++) {
    if(!deck.length) reshuffleDeck();
    h.push(deck.pop());
  }
  return h;
}

function reshuffleDeck() {
  const top = discardPile.pop();
  deck = [...discardPile];
  shuffle(deck);
  discardPile = [top];
  log('Reshuffled discard pile into deck.');
}

function playerLabel(idx) {
  if(idx === 0) return 'You';
  return numPlayers > 2 ? `CPU ${idx}` : 'AI';
}

function newGame() {
  deck = shuffle(buildDeck());
  hands = Array.from({length: numPlayers}, () => deal(7));
  discardPile = [];
  let first;
  do { first = deck.pop(); } while(first.color==='black' || first.value==='+2' || first.value==='Skip');
  discardPile.push(first);
  currentColor = first.color;
  currentValue = first.value;
  direction = 1;
  currentPlayerIndex = 0;
  unoCalledBy = null;
  pendingWild = null;
  justDrewCard = false;
  drawnCardIndex = -1;
  pendingEffect = null;
  if(unoTimer) { clearTimeout(unoTimer); unoTimer = null; }
  document.getElementById('skipBtn').style.display = 'none';
  document.getElementById('winnerOverlay').classList.remove('show');
  document.getElementById('log').innerHTML = '';
  log('New game started! You go first.', 'important');
  if(first.value === 'Reverse') {
    direction *= -1;
    log('Direction reversed!' + (direction===1?' → ':' ←'), 'important');
  }
  render();
}

function canPlay(card) {
  return card.color === 'black' || card.color === currentColor || card.value === currentValue;
}

function nextIdx(from) {
  return ((from + direction) % numPlayers + numPlayers) % numPlayers;
}

// Apply card effect: returns {skipNext, drawNext}
function applyEffect(card) {
  let skipNext = false, drawNext = 0;
  if(card.value === 'Skip') {
    skipNext = true;
  } else if(card.value === 'Reverse') {
    direction *= -1;
    log('Direction reversed!' + (direction===1?' → ':' ←'), 'important');
    if(numPlayers === 2) skipNext = true; // In 2-player, Reverse acts as Skip
  } else if(card.value === '+2') {
    drawNext = 2; skipNext = true;
  } else if(card.value === 'Wild+4') {
    drawNext = 4; skipNext = true;
  }
  return {skipNext, drawNext};
}

// Advance turn, applying card effects to next player
function advanceTurnWithEffect(card) {
  const {skipNext, drawNext} = applyEffect(card);
  currentPlayerIndex = nextIdx(currentPlayerIndex);
  if(drawNext > 0) {
    hands[currentPlayerIndex].push(...deal(drawNext));
    if(currentPlayerIndex === 0) {
      log(`You draw ${drawNext}!`, 'important');
    } else {
      log(`${playerLabel(currentPlayerIndex)} draws ${drawNext}!`, 'important');
    }
  }
  if(skipNext) {
    if(currentPlayerIndex === 0) {
      log('Your turn is skipped!', 'important');
    } else {
      log(`${playerLabel(currentPlayerIndex)} is skipped!`, 'important');
    }
    currentPlayerIndex = nextIdx(currentPlayerIndex);
  }
}

function scheduleNextTurn() {
  render();
  if(currentPlayerIndex !== 0) {
    setTimeout(runAiTurn, 800);
  }
}

function addShake(idx) {
  const cardEls = document.getElementById('playerCards').children;
  if(cardEls[idx]) {
    cardEls[idx].style.animation = 'shake 0.3s';
    setTimeout(() => { if(cardEls[idx]) cardEls[idx].style.animation = ''; }, 300);
  }
}

function playCard(idx) {
  if(currentPlayerIndex !== 0) return;
  const card = hands[0][idx];
  if(!canPlay(card)) { addShake(idx); return; }

  hands[0].splice(idx, 1);
  discardPile.push(card);
  currentColor = card.color;
  currentValue = card.value;
  log(`You played: ${cardLabel(card)}`);

  if(justDrewCard) {
    justDrewCard = false;
    drawnCardIndex = -1;
    document.getElementById('skipBtn').style.display = 'none';
  }

  if(hands[0].length === 0) { endGame(0); return; }

  if(card.color === 'black') {
    pendingWild = card;
    document.getElementById('colorOverlay').classList.add('show');
    return;
  }

  if(hands[0].length === 1 && unoCalledBy !== 'player') {
    log('⚠️ You have 1 card! Call UNO within 3 seconds or get penalty!', 'important');
    render();
    pendingEffect = card;
    unoTimer = setTimeout(() => {
      if(unoCalledBy !== 'player' && hands[0].length === 1) {
        log('You forgot to call UNO! Drawing 2 penalty cards.', 'important');
        hands[0].push(...deal(2));
        render();
      }
      unoTimer = null;
      advanceTurnWithEffect(pendingEffect);
      pendingEffect = null;
      scheduleNextTurn();
    }, 3000);
    return;
  }

  advanceTurnWithEffect(card);
  scheduleNextTurn();
}

function chooseColor(col) {
  document.getElementById('colorOverlay').classList.remove('show');
  currentColor = col;
  log(`You chose color: ${col}`, 'important');
  const card = pendingWild;
  pendingWild = null;
  advanceTurnWithEffect(card);
  scheduleNextTurn();
}

function drawCard() {
  if(currentPlayerIndex !== 0) return;
  if(!deck.length) reshuffleDeck();
  const c = deck.pop();
  hands[0].push(c);
  drawnCardIndex = hands[0].length - 1;
  log(`You drew: ${cardLabel(c)}`);
  if(canPlay(c)) {
    log('You can play it or skip your turn!', 'important');
    justDrewCard = true;
    document.getElementById('skipBtn').style.display = 'inline-block';
    render();
  } else {
    log('Card cannot be played. Turn skipped.');
    justDrewCard = false;
    drawnCardIndex = -1;
    currentPlayerIndex = nextIdx(currentPlayerIndex);
    render();
    if(currentPlayerIndex !== 0) setTimeout(runAiTurn, 800);
  }
}

function skipTurn() {
  if(!justDrewCard) return;
  log('You chose to skip your turn.');
  justDrewCard = false;
  drawnCardIndex = -1;
  document.getElementById('skipBtn').style.display = 'none';
  currentPlayerIndex = nextIdx(currentPlayerIndex);
  render();
  if(currentPlayerIndex !== 0) setTimeout(runAiTurn, 800);
}

function callUno() {
  unoCalledBy = 'player';
  log('✅ You called UNO!', 'important');
  if(unoTimer) {
    clearTimeout(unoTimer);
    unoTimer = null;
    advanceTurnWithEffect(pendingEffect);
    pendingEffect = null;
    scheduleNextTurn();
  }
}

function aiChooseCard(playable, hand) {
  if(difficulty === 0) {
    return playable[Math.floor(Math.random()*playable.length)];
  }
  if(difficulty === 1) {
    const priority = ['Wild+4','+2','Skip','Reverse','Wild'];
    for(const p of priority) {
      const f = playable.find(({c}) => c.value === p);
      if(f) return f;
    }
    return playable[Math.floor(Math.random()*playable.length)];
  }
  // Hard: smart strategy
  const playerLow = hands[0].length <= 3;
  if(playerLow) {
    const attackPriority = ['Wild+4','+2','Skip'];
    for(const p of attackPriority) {
      const f = playable.find(({c}) => c.value === p);
      if(f) return f;
    }
  }
  const softPriority = ['+2','Skip','Reverse'];
  for(const p of softPriority) {
    const f = playable.find(({c}) => c.value === p);
    if(f) return f;
  }
  const colorCounts = {red:0,blue:0,green:0,yellow:0};
  hand.forEach(c => { if(c.color !== 'black') colorCounts[c.color]++; });
  const bestColor = Object.entries(colorCounts).sort((a,b)=>b[1]-a[1])[0][0];
  const colorMatch = playable.find(({c}) => c.color === bestColor && c.color !== 'black');
  if(colorMatch) return colorMatch;
  const wild = playable.find(({c}) => c.color === 'black');
  if(wild) return wild;
  return playable[Math.floor(Math.random()*playable.length)];
}

function runAiTurn() {
  if(currentPlayerIndex === 0) return;
  const aiIdx = currentPlayerIndex;
  const hand = hands[aiIdx];
  const playable = hand.map((c,i)=>({c,i})).filter(({c})=>canPlay(c));

  if(!playable.length) {
    if(!deck.length) reshuffleDeck();
    const drawn = deck.pop();
    hand.push(drawn);
    log(`${playerLabel(aiIdx)} drew a card.`);
    if(canPlay(drawn)) {
      setTimeout(() => aiPlayCard(aiIdx, hand.length-1, drawn), 600);
      return;
    }
    currentPlayerIndex = nextIdx(currentPlayerIndex);
    render();
    if(currentPlayerIndex !== 0) setTimeout(runAiTurn, 800);
    return;
  }

  const chosen = aiChooseCard(playable, hand);
  setTimeout(() => aiPlayCard(aiIdx, chosen.i, chosen.c), 600);
}

function aiPlayCard(aiIdx, cardIdx, card) {
  if(currentPlayerIndex !== aiIdx) return; // stale callback guard
  hands[aiIdx].splice(cardIdx, 1);
  discardPile.push(card);
  log(`${playerLabel(aiIdx)} played: ${cardLabel(card)}`);
  if(hands[aiIdx].length === 1) log(`${playerLabel(aiIdx)} calls UNO!`, 'important');
  if(hands[aiIdx].length === 0) { endGame(aiIdx); return; }

  if(card.color === 'black') {
    const counts = {red:0,blue:0,green:0,yellow:0};
    hands[aiIdx].forEach(c => { if(c.color !== 'black') counts[c.color]++; });
    const best = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0][0];
    currentColor = best;
    currentValue = card.value;
    log(`${playerLabel(aiIdx)} chose color: ${best}`, 'important');
  } else {
    currentColor = card.color;
    currentValue = card.value;
  }

  advanceTurnWithEffect(card);
  scheduleNextTurn();
}

function endGame(winnerIdx) {
  render();
  const overlay = document.getElementById('winnerOverlay');
  if(winnerIdx === 0) {
    document.getElementById('winnerTitle').textContent = '🎉 YOU WIN!';
    document.getElementById('winnerDesc').textContent = 'You played all your cards!';
  } else {
    document.getElementById('winnerTitle').textContent = `🤖 ${playerLabel(winnerIdx).toUpperCase()} WINS!`;
    document.getElementById('winnerDesc').textContent = 'Better luck next time!';
  }
  overlay.classList.add('show');
}

function cardLabel(c) { return c.value + (c.color !== 'black' ? ' (' + c.color + ')' : ''); }

function log(msg, cls='') {
  const l = document.getElementById('log');
  const e = document.createElement('div');
  e.className = 'log-entry ' + (cls||'');
  e.textContent = '> ' + msg;
  l.appendChild(e);
  l.scrollTop = l.scrollHeight;
}

function makeCardEl(card, idx, clickable) {
  const isPlayerTurn = currentPlayerIndex === 0;
  const d = document.createElement('div');
  d.className = 'card ' + card.color + ((!clickable || (!canPlay(card) && isPlayerTurn && clickable)) ? ' disabled' : '');
  if(clickable && canPlay(card) && isPlayerTurn) { d.onclick = () => playCard(idx); }
  const sym = card.value==='Wild'?'🌈':card.value==='Wild+4'?'🌈+4':card.value==='Skip'?'🚫':card.value==='Reverse'?'↺':card.value==='+2'?'+2':card.value;
  d.innerHTML = `<span class="card-corner tl">${sym}</span><span class="card-symbol">${sym}</span><span class="card-corner br">${sym}</span>`;
  return d;
}

function faceDownCard() {
  return '<div class="card back"><div class="uno-back-inner"><span class="uno-back-text">UNO</span></div></div>';
}

function renderTopOpponent(playerIdx) {
  const el = document.getElementById('opponentTop');
  const hand = hands[playerIdx];
  const active = currentPlayerIndex === playerIdx;
  el.innerHTML = `
    <div class="area-label">${active ? '▶ ' : ''}🤖 ${playerLabel(playerIdx)} (<span>${hand.length}</span> cards)</div>
    <div class="cards-row">${hand.map(() => faceDownCard()).join('')}</div>`;
}

function renderSideOpponent(zoneId, playerIdx) {
  const el = document.getElementById(zoneId);
  if(!playerIdx) { el.style.display = 'none'; el.innerHTML = ''; return; }
  el.style.display = 'flex';
  const hand = hands[playerIdx];
  const active = currentPlayerIndex === playerIdx;
  const showCount = Math.min(hand.length, 8);
  let cards = '';
  for(let i = 0; i < showCount; i++) {
    cards += `<div class="rot-card-wrap" style="top:${i*12}px">${faceDownCard()}</div>`;
  }
  el.innerHTML = `
    <div class="area-label">${active ? '▶ ' : ''}🤖 ${playerLabel(playerIdx)}<br>(${hand.length} cards)</div>
    <div class="rotated-cards">${cards}</div>`;
}

function render() {
  // Update data-players attribute for CSS layout
  document.getElementById('gameArea').setAttribute('data-players', numPlayers);

  // Assign CPUs to zones based on player count
  // 2p: top=CPU1 | 3p: top=CPU1, right=CPU2 | 4p: left=CPU1, top=CPU2, right=CPU3
  const zones = numPlayers === 4 ? {top: 2, left: 1, right: 3}
              : numPlayers === 3 ? {top: 1, left: null, right: 2}
              :                    {top: 1, left: null, right: null};

  renderTopOpponent(zones.top);
  renderSideOpponent('opponentLeft', zones.left);
  renderSideOpponent('opponentRight', zones.right);

  // Player hand
  const playerEl = document.getElementById('playerCards');
  playerEl.innerHTML = '';
  hands[0].forEach((card,i) => playerEl.appendChild(makeCardEl(card,i,true)));
  document.getElementById('playerCount').textContent = hands[0].length;

  // Discard pile
  const disc = document.getElementById('discardPile');
  disc.innerHTML = '';
  if(discardPile.length) {
    const top = discardPile[discardPile.length-1];
    const d = makeCardEl({...top,color:top.color==='black'?currentColor:top.color},-1,false);
    d.style.cursor = 'default';
    d.classList.remove('disabled');
    disc.appendChild(d);
  }

  // Color indicator
  const ci = document.getElementById('colorInd');
  const colorMap = {red:'#ff4444',blue:'#4488ff',green:'#44cc44',yellow:'#ffcc00'};
  ci.style.background = colorMap[currentColor] || '#333';

  // Direction
  document.getElementById('dirLabel').textContent = direction === 1 ? '→' : '←';
  document.getElementById('dirArrow').style.transform = direction === 1 ? 'scaleX(1)' : 'scaleX(-1)';

  // Turn label
  document.getElementById('turnLabel').textContent = currentPlayerIndex === 0 ? 'YOUR TURN' : `${playerLabel(currentPlayerIndex).toUpperCase()} THINKING...`;
  document.getElementById('deckCount').textContent = deck.length;
}

newGame();
