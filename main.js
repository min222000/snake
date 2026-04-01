const GRID_SIZE = 30;
const board = document.getElementById('gameBoard');
const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('highScore');
const statusEl = document.getElementById('status');
const overlay = document.getElementById('overlay');
const overlayText = document.getElementById('overlayText');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const restartBtn = document.getElementById('restartBtn');

let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let food = { x: 0, y: 0 };
let score = 0;
let speed = 200;
let gameState = 'ready';
let intervalId = null;
let isRunning = false;

function initBoard() {
  board.innerHTML = '';
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const cell = document.createElement('div');
      cell.classList.add('cell');
      cell.dataset.x = x;
      cell.dataset.y = y;
      board.appendChild(cell);
    }
  }
}

function getCell(x, y) {
  return board.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
}

function randomFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
  } while (snake.some(seg => seg.x === pos.x && seg.y === pos.y));
  return pos;
}

function wrapPosition(pos) {
  const wrapped = { x: pos.x, y: pos.y };
  if (wrapped.x < 0) wrapped.x = GRID_SIZE - 1;
  if (wrapped.x >= GRID_SIZE) wrapped.x = 0;
  if (wrapped.y < 0) wrapped.y = GRID_SIZE - 1;
  if (wrapped.y >= GRID_SIZE) wrapped.y = 0;
  return wrapped;
}

function isCollision(pos) {
  if (snake.length <= 1) return false;
  return snake.some(seg => seg.x === pos.x && seg.y === pos.y);
}

function moveSnake() {
  direction = nextDirection;
  const head = snake[0];
  const newHead = {
    x: head.x + direction.x,
    y: head.y + direction.y
  };
  return wrapPosition(newHead);
}

function updateScore() {
  scoreEl.textContent = score;
}

function updateHighScore() {
  highScoreEl.textContent = getHighScore();
}

function getHighScore() {
  const stored = localStorage.getItem('snake-highscore');
  return stored ? Number(stored) : 0;
}

function saveHighScore() {
  const high = getHighScore();
  if (score > high) {
    localStorage.setItem('snake-highscore', String(score));
    updateHighScore();
  }
}

function setStatus(text) {
  statusEl.textContent = text;
}

function clearBoard() {
  board.querySelectorAll('.cell.snake, .cell.food').forEach(c => {
    c.classList.remove('snake', 'food');
  });
}

function drawFood() {
  const foodCell = getCell(food.x, food.y);
  if (foodCell) foodCell.classList.add('food');
}

function drawSnake() {
  snake.forEach((seg, index) => {
    const cell = getCell(seg.x, seg.y);
    if (cell) cell.classList.add('snake');
  });
}

function draw() {
  clearBoard();
  drawFood();
  drawSnake();
}

function handleFood(head) {
  if (head.x === food.x && head.y === food.y) {
    score++;
    updateScore();
    food = randomFood();
    speed = Math.max(10, speed - 2);
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = setInterval(gameLoop, speed);
    }
    return true;
  }
  return false;
}

function gameOver() {
  isRunning = false;
  gameState = 'gameover';
  setStatus('Game Over');
  overlayText.textContent = `Game Over\nScore: ${score}`;
  overlay.classList.remove('hidden');
  saveHighScore();
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function gameLoop() {
  if (!isRunning) return;
  const newHead = moveSnake();
  if (isCollision(newHead)) {
    gameOver();
    return;
  }
  snake.unshift(newHead);
  if (!handleFood(newHead)) {
    snake.pop();
  }
  draw();
}

function startGame() {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  snake = [
    { x: 2, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 0 }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = 200;
  food = randomFood();
  isRunning = true;
  gameState = 'running';
  updateScore();
  updateHighScore();
  setStatus('Running');
  overlay.classList.add('hidden');
  draw();
  intervalId = setInterval(gameLoop, speed);
}

function togglePause() {
  if (gameState === 'running') {
    gameState = 'paused';
    isRunning = false;
    setStatus('Paused');
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    return;
  }
  if (gameState === 'paused') {
    gameState = 'running';
    isRunning = true;
    setStatus('Running');
    intervalId = setInterval(gameLoop, speed);
  }
}

function handleKey(e) {
  if (gameState !== 'running') return;
  const dirMap = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }
  };
  if (!dirMap[e.key]) return;
  const newDir = dirMap[e.key];
  if (newDir.x + direction.x === 0 && newDir.y + direction.y === 0) return;
  nextDirection = newDir;
}

startBtn.addEventListener('click', () => {
  startGame();
});

pauseBtn.addEventListener('click', () => {
  togglePause();
});

restartBtn.addEventListener('click', () => {
  overlay.classList.add('hidden');
  startGame();
});

document.addEventListener('keydown', handleKey);

(function init() {
  initBoard();
  updateHighScore();
  setStatus('Ready');
  gameState = 'ready';
})();
