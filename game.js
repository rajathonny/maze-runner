const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const TILE_SIZE = 32;
const COLS = 20;
const ROWS = 15;

const levels = [
    {
        map: [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,1],
            [1,0,1,1,1,0,1,0,1,1,1,0,1,0,1,1,1,1,0,1],
            [1,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,1],
            [1,0,1,0,1,1,1,1,1,0,1,1,1,1,1,1,0,1,0,1],
            [1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0,1,0,1],
            [1,1,1,0,1,0,1,0,1,1,1,1,1,1,0,1,0,1,0,1],
            [1,0,0,0,0,0,1,0,0,0,0,0,0,1,0,1,0,0,0,1],
            [1,0,1,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,1,1],
            [1,0,1,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,1],
            [1,0,1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,1,0,1],
            [1,0,0,0,1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1],
            [1,1,1,0,1,0,1,1,0,1,1,1,1,1,1,1,0,1,0,1],
            [1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        start: { x: 1, y: 1 },
        key: { x: 18, y: 2 },
        door: { x: 18, y: 13 }
    },
    {
        map: [
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
            [1,0,0,0,1,0,0,0,0,0,0,0,1,0,1,1,1,1,0,1],
            [1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,0,0,0,1],
            [1,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,1],
            [1,0,1,1,1,1,1,1,1,0,1,1,1,0,1,0,0,0,0,1],
            [1,0,0,0,0,0,0,0,1,0,0,0,1,0,1,1,1,1,0,1],
            [1,1,1,1,1,1,1,0,1,1,1,0,1,0,0,0,0,1,0,1],
            [1,0,0,0,0,0,1,0,0,0,1,0,1,1,1,1,0,1,0,1],
            [1,0,1,1,1,0,1,1,1,0,1,0,0,0,0,1,0,1,0,1],
            [1,0,1,0,1,0,0,0,0,0,1,1,1,1,0,1,0,1,0,1],
            [1,0,1,0,1,1,1,1,1,1,1,0,0,0,0,1,0,1,0,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,0,1,0,0,0,1,1,1,1],
            [1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
        ],
        start: { x: 1, y: 13 },
        key: { x: 18, y: 1 },
        door: { x: 18, y: 13 }
    }
];

let currentLevel = 0;
let map = [];
let player = { x: 0, y: 0, hasKey: false };
let key = { x: 0, y: 0, collected: false };
let door = { x: 0, y: 0 };
let steps = 0;
let startTime = Date.now();
let elapsedTime = 0;
let won = false;
let lastMove = 0;
const MOVE_DELAY = 120; // milliseconds
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

const levelLabel = document.getElementById('level');
const timeLabel = document.getElementById('time');
const stepsLabel = document.getElementById('steps');
const bestLabel = document.getElementById('best');
const infoLabel = document.getElementById('info');
const hintLabel = document.getElementById('hint');

function playTone(freq, duration = 0.1, type = 'triangle', volume = 0.18) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = freq;
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function playSound(name) {
    switch (name) {
        case 'step':
            playTone(880, 0.05, 'square', 0.08);
            break;
        case 'key':
            playTone(660, 0.18, 'sine', 0.12);
            setTimeout(() => playTone(880, 0.12, 'sine', 0.1), 120);
            break;
        case 'win':
            playTone(440, 0.18, 'triangle', 0.15);
            setTimeout(() => playTone(660, 0.22, 'triangle', 0.15), 180);
            setTimeout(() => playTone(880, 0.28, 'triangle', 0.15), 420);
            break;
    }
}

function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const seconds = String(totalSeconds % 60).padStart(2, '0');
    return `${minutes}:${seconds}`;
}

function getBestStats(levelIndex) {
    const bestSteps = localStorage.getItem(`maze-best-steps-${levelIndex}`);
    const bestTime = localStorage.getItem(`maze-best-time-${levelIndex}`);
    return bestSteps && bestTime ? { steps: Number(bestSteps), time: Number(bestTime) } : null;
}

function saveBestStats(levelIndex, timeMs, stepCount) {
    const existing = getBestStats(levelIndex);
    if (!existing || timeMs < existing.time || stepCount < existing.steps) {
        localStorage.setItem(`maze-best-time-${levelIndex}`, timeMs);
        localStorage.setItem(`maze-best-steps-${levelIndex}`, stepCount);
    }
}

function updateStats() {
    levelLabel.textContent = currentLevel + 1;
    timeLabel.textContent = formatTime(elapsedTime);
    stepsLabel.textContent = steps;
    const best = getBestStats(currentLevel);
    bestLabel.textContent = best ? `${best.steps} langkah / ${formatTime(best.time)}` : '-';
}

function updateInfo() {
    if (won) {
        if (currentLevel < levels.length - 1) {
            infoLabel.textContent = 'Menang! Tekan N untuk level berikutnya.';
            hintLabel.textContent = 'N: lanjut ke level berikutnya.';
        } else {
            infoLabel.textContent = 'Semua level selesai! Tekan N untuk ulang dari Level 1.';
            hintLabel.textContent = 'N: ulangi dari awal.';
        }
    } else {
        infoLabel.textContent = 'Gunakan ← ↑ → ↓ atau WASD | Temukan kunci lalu ke pintu keluar!';
        hintLabel.textContent = 'Kunci membuat pintu berubah hijau. N hanya aktif setelah menang.';
    }
}

function loadLevel(index) {
    currentLevel = index;
    const level = levels[currentLevel];
    map = level.map.map(row => row.slice());
    player = { x: level.start.x, y: level.start.y, hasKey: false };
    key = { x: level.key.x, y: level.key.y, collected: false };
    door = { x: level.door.x, y: level.door.y };
    steps = 0;
    elapsedTime = 0;
    startTime = Date.now();
    won = false;
    updateStats();
    updateInfo();
}

function drawMap() {
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            ctx.fillStyle = map[y][x] === 1 ? '#333' : '#111';
            ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
        }
    }
}

function drawPlayer() {
    ctx.fillStyle = '#0f0';
    ctx.fillRect(player.x * TILE_SIZE + 4, player.y * TILE_SIZE + 4, TILE_SIZE - 8, TILE_SIZE - 8);
}

function drawKey() {
    if (!key.collected) {
        ctx.fillStyle = '#ff0';
        ctx.font = '20px Arial';
        ctx.fillText('🔑', key.x * TILE_SIZE + 6, key.y * TILE_SIZE + 26);
    }
}

function drawDoor() {
    ctx.fillStyle = player.hasKey ? '#0f0' : '#f00';
    ctx.fillRect(door.x * TILE_SIZE + 8, door.y * TILE_SIZE + 8, TILE_SIZE - 16, TILE_SIZE - 16);
    ctx.fillStyle = '#000';
    ctx.fillRect(door.x * TILE_SIZE + 12, door.y * TILE_SIZE + 12, TILE_SIZE - 24, TILE_SIZE - 24);
}

function renderWinOverlay() {
    ctx.fillStyle = 'rgba(0, 255, 0, 0.78)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#000';
    ctx.font = '36px Arial';
    ctx.fillText('🎉 YOU WIN!', canvas.width / 2 - 130, canvas.height / 2 - 10);
    ctx.font = '18px Arial';
    const message = currentLevel < levels.length - 1 ? 'Tekan N untuk lanjut.' : 'Tekan N untuk ulang.';
    ctx.fillText(message, canvas.width / 2 - 110, canvas.height / 2 + 30);
}

function rectsOverlap(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

function getPlayerRect(x, y) {
    const size = TILE_SIZE - 8;
    return {
        x: x * TILE_SIZE + 4,
        y: y * TILE_SIZE + 4,
        width: size,
        height: size
    };
}

function canMoveTo(x, y) {
    if (y < 0 || y >= ROWS || x < 0 || x >= COLS) return false;
    const playerRect = getPlayerRect(x, y);
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (map[row][col] === 1) {
                const wallRect = {
                    x: col * TILE_SIZE,
                    y: row * TILE_SIZE,
                    width: TILE_SIZE,
                    height: TILE_SIZE
                };
                if (rectsOverlap(playerRect, wallRect)) {
                    return false;
                }
            }
        }
    }
    return true;
}

function checkWin() {
    if (player.x === door.x && player.y === door.y && player.hasKey) {
        if (!won) {
            won = true;
            playSound('win');
            const totalTime = Date.now() - startTime;
            saveBestStats(currentLevel, totalTime, steps);
            elapsedTime = totalTime;
            updateStats();
            updateInfo();
        }
        renderWinOverlay();
    }
}

function movePlayer(dx, dy) {
    if (won) return;
    const newX = player.x + dx;
    const newY = player.y + dy;
    if (canMoveTo(newX, newY)) {
        player.x = newX;
        player.y = newY;
        steps += 1;
        playSound('step');
        if (!key.collected && player.x === key.x && player.y === key.y) {
            key.collected = true;
            player.hasKey = true;
            playSound('key');
        }
        updateStats();
    }
}

function handleKeydown(e) {
    const now = Date.now();
    if (now - lastMove < MOVE_DELAY) return;
    lastMove = now;

    switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W': movePlayer(0, -1); break;
        case 'ArrowDown':
        case 's':
        case 'S': movePlayer(0, 1); break;
        case 'ArrowLeft':
        case 'a':
        case 'A': movePlayer(-1, 0); break;
        case 'ArrowRight':
        case 'd':
        case 'D': movePlayer(1, 0); break;
        case 'n':
        case 'N':
            if (won) {
                const nextLevel = currentLevel < levels.length - 1 ? currentLevel + 1 : 0;
                loadLevel(nextLevel);
            }
            break;
    }
}

document.addEventListener('keydown', handleKeydown);

function gameLoop() {
    if (!won) {
        elapsedTime = Date.now() - startTime;
    }
    updateStats();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawMap();
    drawKey();
    drawDoor();
    drawPlayer();
    checkWin();
    requestAnimationFrame(gameLoop);
}

loadLevel(0);
requestAnimationFrame(gameLoop);