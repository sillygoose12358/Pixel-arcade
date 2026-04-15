const gridContainer = document.getElementById('grid-container');
const undoButton = document.getElementById('undo-button');
const redoButton = document.getElementById('redo-button');
const clearButton = document.getElementById('clear-button');

let selectedColor = '#000000';
let history = [];
let redoStack = [];

Coloris({
  parent: '#game-container',
  onChange: (color) => {
    selectedColor = color;
  },
});

// Create grid
for (let i = 0; i < 6560; i++) {
    const pixel = document.createElement('div');
    pixel.classList.add('pixel');
    pixel.addEventListener('click', () => {
        history.push({ pixel, color: pixel.style.backgroundColor });
        pixel.style.backgroundColor = selectedColor;
        redoStack = []; // Clear redo stack on new action
    });
    gridContainer.appendChild(pixel);
}

// Undo button
undoButton.addEventListener('click', () => {
    if (history.length > 0) {
        const lastAction = history.pop();
        redoStack.push({ pixel: lastAction.pixel, color: lastAction.pixel.style.backgroundColor });
        lastAction.pixel.style.backgroundColor = lastAction.color;
    }
});

// Redo button
redoButton.addEventListener('click', () => {
    if (redoStack.length > 0) {
        const lastUndoneAction = redoStack.pop();
        history.push({ pixel: lastUndoneAction.pixel, color: lastUndoneAction.pixel.style.backgroundColor });
        lastUndoneAction.pixel.style.backgroundColor = lastUndoneAction.color;
    }
});

// Clear button
clearButton.addEventListener('click', () => {
    const pixels = document.querySelectorAll('.pixel');
    pixels.forEach(pixel => {
        pixel.style.backgroundColor = '#fff';
    });
    history = [];
    redoStack = [];
});