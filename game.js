// Game constants
const GRID_SIZE = 28;
const CELL_SIZE = 20;
const DIRECTIONS = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }
};

// Classic Pac-Man maze layout
const MAZE_LAYOUT = [
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "W............WW............W",
    "W.WWWW.WWWW.WW.WWWW.WWWW.W",
    "W.WWWW.WWWW.WW.WWWW.WWWW.W",
    "W.WWWW.WWWW.WW.WWWW.WWWW.W",
    "W..........................W",
    "W.WWWW.WW.WWWWWWWW.WW.WWWW.W",
    "W.WWWW.WW.WWWWWWWW.WW.WWWW.W",
    "W......WW....WW....WW......W",
    "WWWWWW.WWWWW.WW.WWWWW.WWWWWW",
    "WWWWWW.WWWWW.WW.WWWWW.WWWWWW",
    "WWWWWW.WW....WW....WW.WWWWWW",
    "WWWWWW.WW.WWGGWW.WW.WW.WWWWWW",
    "WWWWWW.WW.W----W.WW.WW.WWWWWW",
    "..........W----W............",
    "WWWWWW.WW.WWWWWW.WW.WW.WWWWWW",
    "W............WW............W",
    "W.WWWW.WWWW.WW.WWWW.WWWW.W",
    "W.WWWW.WWWW.WW.WWWW.WWWW.W",
    "W...WW................WW...W",
    "WWW.WW.WW.WWWWWWWW.WW.WW.WWW",
    "WWW.WW.WW.WWWWWWWW.WW.WW.WWW",
    "W......WW....WW....WW......W",
    "W.WWWWWWWWWW.WW.WWWWWWWWW.W",
    "W.WWWWWWWWWW.WW.WWWWWWWWW.W",
    "W..........................W",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWW"
];

// Game state
let gameBoard;
let pacman;
let ghost;
let score = 0;
let lives = 3;
let dotsRemaining = 0;
let gameInterval;
let currentDirection = DIRECTIONS.ArrowRight;
let nextDirection = DIRECTIONS.ArrowRight;
let gameStarted = false;
let canMove = false;

// Initialize game
function initGame() {
    const board = document.getElementById('game-board');
    board.style.gridTemplateColumns = `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`;
    createGameBoard();
    setupEventListeners();
    document.getElementById('ready-screen').classList.remove('hidden');
    gameStarted = false;
    canMove = false;
    updateLives();
}

// Create the game board
function createGameBoard() {
    gameBoard = [];
    const board = document.getElementById('game-board');
    board.innerHTML = '';
    dotsRemaining = 0;

    for (let y = 0; y < MAZE_LAYOUT.length; y++) {
        const row = [];
        for (let x = 0; x < MAZE_LAYOUT[y].length; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell';

            switch(MAZE_LAYOUT[y][x]) {
                case 'W':
                    cell.classList.add('wall');
                    row.push('wall');
                    break;
                case '.':
                    cell.classList.add('dot');
                    row.push('dot');
                    dotsRemaining++;
                    break;
                case ' ':
                    row.push('');
                    break;
                case '-':
                    cell.classList.add('ghost-house');
                    row.push('ghost-house');
                    break;
                default:
                    row.push('');
                    break;
            }
            board.appendChild(cell);
        }
        gameBoard.push(row);
    }

    // Place Pac-Man
    pacman = { x: 1, y: 1 };
    gameBoard[pacman.y][pacman.x] = 'pacman';
    updateCell(pacman.x, pacman.y, 'pacman');
    dotsRemaining--;

    // Place Ghost
    ghost = { x: GRID_SIZE - 2, y: GRID_SIZE - 2 };
    gameBoard[ghost.y][ghost.x] = 'ghost';
    updateCell(ghost.x, ghost.y, 'ghost');
}

// Update cell appearance
function updateCell(x, y, type) {
    const index = y * GRID_SIZE + x;
    const cell = document.getElementById('game-board').children[index];
    cell.className = 'cell' + (type ? ' ' + type : '');
}

// Set up event listeners
function setupEventListeners() {
    document.addEventListener('keydown', (event) => {
        if (DIRECTIONS[event.key]) {
            nextDirection = DIRECTIONS[event.key];
            if (!gameStarted && !canMove) {
                startGame();
            }
        } else if (event.code === 'Space' && !gameStarted) {
            startGame();
        }
    });
}

function startGame() {
    gameStarted = true;
    canMove = true;
    document.getElementById('ready-screen').classList.add('hidden');
    startGameLoop();
}

// Move Pac-Man
function movePacman() {
    if (!canMove) return;

    // Try to move in the next direction first
    let newX = pacman.x + nextDirection.x;
    let newY = pacman.y + nextDirection.y;

    // If we can't move in the next direction, try the current direction
    if (gameBoard[newY][newX] === 'wall' || gameBoard[newY][newX] === 'ghost-house') {
        newX = pacman.x + currentDirection.x;
        newY = pacman.y + currentDirection.y;
    } else {
        currentDirection = nextDirection;
    }

    // If we can move in either direction
    if (gameBoard[newY][newX] !== 'wall' && gameBoard[newY][newX] !== 'ghost-house') {
        // Remove Pac-Man from current position
        gameBoard[pacman.y][pacman.x] = '';
        updateCell(pacman.x, pacman.y, '');

        // Check if dot is eaten
        if (gameBoard[newY][newX] === 'dot') {
            score += 10;
            document.getElementById('score').textContent = score;
            dotsRemaining--;
            checkWin();
        }

        // Move Pac-Man to new position
        pacman.x = newX;
        pacman.y = newY;
        gameBoard[pacman.y][pacman.x] = 'pacman';
        updateCell(pacman.x, pacman.y, 'pacman');

        // Check collision with ghost
        checkGhostCollision();
    }
}

// Move Ghost
function moveGhost() {
    if (!gameStarted) return;

    // Calculate all possible directions
    const possibleMoves = [];
    const directions = [
        { x: -1, y: 0 }, // left
        { x: 1, y: 0 },  // right
        { x: 0, y: -1 }, // up
        { x: 0, y: 1 }   // down
    ];

    // Check which directions are valid (not walls or ghost house)
    for (const dir of directions) {
        const newX = ghost.x + dir.x;
        const newY = ghost.y + dir.y;
        if (gameBoard[newY][newX] !== 'wall' && gameBoard[newY][newX] !== 'ghost-house') {
            possibleMoves.push({
                x: newX,
                y: newY,
                distance: Math.abs(pacman.x - newX) + Math.abs(pacman.y - newY)
            });
        }
    }

    // Choose the direction that gets closest to Pac-Man
    if (possibleMoves.length > 0) {
        // Sort by distance to Pac-Man (closest first)
        possibleMoves.sort((a, b) => a.distance - b.distance);
        const bestMove = possibleMoves[0];

        // Remove ghost from current position
        gameBoard[ghost.y][ghost.x] = '';
        updateCell(ghost.x, ghost.y, '');

        // Move ghost to new position
        ghost.x = bestMove.x;
        ghost.y = bestMove.y;
        gameBoard[ghost.y][ghost.x] = 'ghost';
        updateCell(ghost.x, ghost.y, 'ghost');

        // Check collision with Pac-Man
        checkGhostCollision();
    }

    // Move ghost to new position
    ghost.x = newX;
    ghost.y = newY;
    gameBoard[ghost.y][ghost.x] = 'ghost';
    updateCell(ghost.x, ghost.y, 'ghost');

    // Check collision with Pac-Man
    checkGhostCollision();
}

// Check for collision between Pac-Man and Ghost
function checkGhostCollision() {
    if (pacman.x === ghost.x && pacman.y === ghost.y) {
        lives--;
        document.getElementById('lives').textContent = lives;

        if (lives <= 0) {
            gameOver();
        } else {
            resetPositions();
        }
    }
}

// Reset Pac-Man and Ghost positions
function resetPositions() {
    // Reset Pac-Man
    gameBoard[pacman.y][pacman.x] = '';
    updateCell(pacman.x, pacman.y, '');
    pacman = { x: 1, y: 1 };
    gameBoard[pacman.y][pacman.x] = 'pacman';
    updateCell(pacman.x, pacman.y, 'pacman');

    // Reset Ghost
    gameBoard[ghost.y][ghost.x] = '';
    updateCell(ghost.x, ghost.y, '');
    ghost = { x: GRID_SIZE - 2, y: GRID_SIZE - 2 };
    gameBoard[ghost.y][ghost.x] = 'ghost';
    updateCell(ghost.x, ghost.y, 'ghost');

    currentDirection = DIRECTIONS.ArrowRight;
}

// Check for win condition
function checkWin() {
    if (dotsRemaining <= 0) {
        clearInterval(gameInterval);
        document.getElementById('win-screen').classList.remove('hidden');
    }
}

// Game over
function gameOver() {
    clearInterval(gameInterval);
    document.getElementById('game-over').classList.remove('hidden');
}

// Start game loop
function startGameLoop() {
    gameInterval = setInterval(() => {
        movePacman();
        moveGhost();
    }, 200);
}

// Restart game
function restartGame() {
    score = 0;
    lives = 3;
    dotsRemaining = 0;
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
    document.getElementById('game-over').classList.add('hidden');
    document.getElementById('win-screen').classList.add('hidden');
    createGameBoard();
    currentDirection = DIRECTIONS.ArrowRight;
    startGameLoop();
}

// Initialize the game when the page loads
window.onload = initGame;