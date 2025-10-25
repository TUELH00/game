const gameArea = document.getElementById('gameArea');
const player = document.getElementById('player');
const startBtn = document.getElementById('startBtn');
const depositBtn = document.getElementById('depositBtn');
const buyLifeBtn = document.getElementById('buyLifeBtn');
const moneyEl = document.getElementById('money');
const livesEl = document.getElementById('lives');
const reserveEl = document.getElementById('reserve');
const depositModal = document.getElementById('depositModal');
const depositAmount = document.getElementById('depositAmount');
const availableMoney = document.getElementById('availableMoney');
const confirmDeposit = document.getElementById('confirmDeposit');
const cancelDeposit = document.getElementById('cancelDeposit');

let money = 0;
let lives = 10;
let maxLives = 10;
let reserve = 0;
let gameRunning = false;
let playerPos = 50;
let balls = [];
let gameInterval;
let spawnInterval;

function updateDisplay() {
    moneyEl.textContent = `R$ ${money}`;
    livesEl.textContent = `❤️ ${lives}`;
    reserveEl.textContent = `R$ ${reserve}`;
    
    buyLifeBtn.disabled = lives > 3 || reserve < 200;
}

function movePlayer(direction) {
    if (!gameRunning) return;
    
    if (direction === 'left' && playerPos > 5) {
        playerPos -= 5;
    } else if (direction === 'right' && playerPos < 95) {
        playerPos += 5;
    }
    
    player.style.left = playerPos + '%';
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') movePlayer('left');
    if (e.key === 'ArrowRight') movePlayer('right');
});

let touchStartX = 0;
gameArea.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
});

gameArea.addEventListener('touchmove', (e) => {
    if (!gameRunning) return;
    const touchX = e.touches[0].clientX;
    const diff = touchX - touchStartX;
    
    if (diff > 10) {
        movePlayer('right');
        touchStartX = touchX;
    } else if (diff < -10) {
        movePlayer('left');
        touchStartX = touchX;
    }
});

depositBtn.addEventListener('click', () => {
    availableMoney.textContent = `R$ ${money}`;
    depositAmount.value = '';
    depositAmount.max = money;
    depositModal.style.display = 'flex';
});

cancelDeposit.addEventListener('click', () => {
    depositModal.style.display = 'none';
});

confirmDeposit.addEventListener('click', () => {
    const amount = parseInt(depositAmount.value) || 0;
    if (amount > 0 && amount <= money) {
        money -= amount;
        reserve += amount;
        updateDisplay();
        showFeedback(`💰 Depositado: R$ ${amount}`, '#48c6ef');
    } else {
        showFeedback('❌ Valor inválido!', 'red');
    }
    depositModal.style.display = 'none';
});

buyLifeBtn.addEventListener('click', () => {
    if (lives <= 3 && reserve >= 200) {
        reserve -= 200;
        lives += 1;
        maxLives += 1;
        updateDisplay();
        showFeedback('❤️ +1 Vida comprada! Próximo jogo inicia com mais vida!', '#e74c3c');
    }
});

function createBall() {
    const ball = document.createElement('div');
    ball.className = 'ball';
    
    const types = ['red', 'blue', 'yellow'];
    const randomType = types[Math.floor(Math.random() * types.length)];
    ball.classList.add(randomType);
    ball.dataset.type = randomType;
    
    const randomX = Math.random() * 90 + 5;
    ball.style.left = randomX + '%';
    ball.style.top = '-40px';
    
    const duration = Math.random() * 1 + 1.5;
    ball.style.animationDuration = duration + 's';
    
    gameArea.appendChild(ball);
    balls.push({element: ball, x: randomX, type: randomType});
}

function checkCollision() {
    const playerRect = player.getBoundingClientRect();
    
    balls.forEach((ball, index) => {
        const ballRect = ball.element.getBoundingClientRect();
        
        if (
            ballRect.left < playerRect.right &&
            ballRect.right > playerRect.left &&
            ballRect.top < playerRect.bottom &&
            ballRect.bottom > playerRect.top
        ) {
            handleCollision(ball.type);
            ball.element.remove();
            balls.splice(index, 1);
        }
        
        if (ballRect.top > window.innerHeight) {
            ball.element.remove();
            balls.splice(index, 1);
        }
    });
}

function handleCollision(type) {
    if (type === 'red') {
        lives -= 1;
        showFeedback('💔 -1 Vida!', 'red');
        if (lives <= 0) {
            endGame();
            showFeedback('☠️☠️ Game Over ☠️☠️!', 'red');
        }
    } else if (type === 'blue') {
        money += 10;
        showFeedback('💰 +R$ 10!', 'blue');
    } else if (type === 'yellow') {
        const random = Math.random();
        if (random > 0.5) {
            money += 20;
            showFeedback('🌟 +R$ 20! Sorte!', 'gold');
        } else {
            money -= 5;
            if (money < 0) money = 0;
            showFeedback('😱 -R$ 5! Azar!', 'orange');
        }
    }
    
    updateDisplay();
}

function showFeedback(text, color) {
    const feedback = document.createElement('div');
    feedback.textContent = text;
    feedback.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 2em;
        font-weight: bold;
        color: ${color};
        text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        z-index: 1000;
        pointer-events: none;
        animation: fadeOut 1s forwards;
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fadeOut {
            from { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            to { opacity: 0; transform: translate(-50%, -70%) scale(1.5); }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(feedback);
    setTimeout(() => feedback.remove(), 1000);
}

function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    money = 0;
    lives = maxLives;
    playerPos = 50;
    balls = [];
    
    player.style.left = '50%';
    updateDisplay();
    
    document.querySelectorAll('.ball').forEach(b => b.remove());
    
    startBtn.textContent = 'Jogo em Andamento...';
    startBtn.disabled = true;
    depositBtn.disabled = true;
    
    spawnInterval = setInterval(createBall, 800);
    gameInterval = setInterval(checkCollision, 50);
}

function endGame() {
    gameRunning = false;
    clearInterval(spawnInterval);
    clearInterval(gameInterval);
    
    startBtn.textContent = 'Jogar Novamente';
    startBtn.disabled = false;
    depositBtn.disabled = false;
    
    const total = money + reserve;
    showFeedback(`Fim! Total: R$ ${total}`, '#667eea');
}

startBtn.addEventListener('click', startGame);
updateDisplay();