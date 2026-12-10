
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const livesText = document.getElementById("lives");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

let score = 0;
let lives = 3;
let level = 1;
let running = false;
let animationId;
let shieldTime = 0;
let frame = 0;

const keys = {};

let player;
let crystals = [];
let asteroids = [];
let powerups = [];
let backgroundStars = [];

function resetGame() {
    score = 0;
    lives = 3;
    level = 1;
    shieldTime = 0;
    frame = 0;

    player = {
        x: 380,
        y: 400,
        width: 40,
        height: 40,
        speed: 5
    };

    crystals = [];
    asteroids = [];
    powerups = [];

    backgroundStars = Array.from(
        { length: 100 },
        () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2 + 1
        })
    );

    updateInfo();
}

function updateInfo() {
    scoreText.textContent = score;
    livesText.textContent = lives;
}

function drawBackground() {
    const gradient = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    gradient.addColorStop(0, "#080824");
    gradient.addColorStop(1, "#241044");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Bintang di galaksi
    backgroundStars.forEach(star => {
        ctx.fillStyle = "white";
        ctx.globalAlpha = Math.random() * 0.5 + 0.5;

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();

        star.y += 0.7;

        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    ctx.globalAlpha = 1;

    // Planet Saturnus
    ctx.save();
    ctx.translate(690, 90);

    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#a879ff";
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(0, 0, 70, 15, -0.3, 0, Math.PI * 2);
    ctx.strokeStyle = "#e0b7ff";
    ctx.lineWidth = 7;
    ctx.stroke();

    ctx.restore();
}

function drawPlayer() {
    ctx.save();

    if (shieldTime > 0) {
        ctx.beginPath();
        ctx.arc(
            player.x + 20,
            player.y + 20,
            32,
            0,
            Math.PI * 2
        );

        ctx.strokeStyle = "#00eaff";
        ctx.lineWidth = 4;
        ctx.shadowColor = "#00eaff";
        ctx.shadowBlur = 20;
        ctx.stroke();
    }

    ctx.font = "40px Arial";
    ctx.fillText("🚀", player.x, player.y + 35);

    ctx.restore();
}

function movePlayer() {
    if (keys["ArrowLeft"] || keys["a"]) {
        player.x -= player.speed;
    }

    if (keys["ArrowRight"] || keys["d"]) {
        player.x += player.speed;
    }

    if (keys["ArrowUp"] || keys["w"]) {
        player.y -= player.speed;
    }

    if (keys["ArrowDown"] || keys["s"]) {
        player.y += player.speed;
    }

    player.x = Math.max(
        0,
        Math.min(canvas.width - 40, player.x)
    );

    player.y = Math.max(
        0,
        Math.min(canvas.height - 40, player.y)
    );
}

function spawnObjects() {
    const asteroidRate = 0.012 + level * 0.003;
    const crystalRate = 0.025;

    if (Math.random() < crystalRate) {
        crystals.push({
            x: 20 + Math.random() * 740,
            y: -30
        });
    }

    if (Math.random() < asteroidRate) {
        asteroids.push({
            x: 20 + Math.random() * 740,
            y: -30,
            speed: 2 + level * 0.4
        });
    }

    // Power-up shield
    if (Math.random() < 0.002) {
        powerups.push({
            x: 20 + Math.random() * 740,
            y: -30
        });
    }
}

function collision(a, b, distance = 30) {
    return (
        a.x < b.x + distance &&
        a.x + a.width > b.x &&
        a.y < b.y + distance &&
        a.y + a.height > b.y
    );
}

function drawObjects() {
    // Crystal
    crystals.forEach(crystal => {
        ctx.font = "25px Arial";
        ctx.fillText("💎", crystal.x, crystal.y);
        crystal.y += 2.5 + level * 0.2;
    });

    // Asteroid
    asteroids.forEach(asteroid => {
        ctx.font = "30px Arial";
        ctx.fillText("☄️", asteroid.x, asteroid.y);
        asteroid.y += asteroid.speed;
    });

    // Shield power-up
    powerups.forEach(powerup => {
        ctx.font = "27px Arial";
        ctx.fillText("🛡️", powerup.x, powerup.y);
        powerup.y += 2;
    });
}

function checkCollisions() {
    // Mengumpulkan kristal
    crystals = crystals.filter(crystal => {
        if (collision(player, crystal)) {
            score += 10;
            updateInfo();
            return false;
        }

        return crystal.y < canvas.height + 30;
    });

    // Terkena asteroid
    asteroids = asteroids.filter(asteroid => {
        if (collision(player, asteroid)) {
            if (shieldTime <= 0) {
                lives--;
                updateInfo();

                if (lives <= 0) {
                    endGame(false);
                }
            }

            return false;
        }

        return asteroid.y < canvas.height + 30;
    });

    // Mengambil shield
    powerups = powerups.filter(powerup => {
        if (collision(player, powerup)) {
            shieldTime = 600;
            return false;
        }

        return powerup.y < canvas.height + 30;
    });
}

function drawHUD() {
    ctx.fillStyle = "white";
    ctx.font = "18px Arial";

    ctx.fillText("LEVEL " + level, 20, 30);

    if (shieldTime > 0) {
        ctx.fillStyle = "#00eaff";
        ctx.fillText("🛡️ SHIELD ACTIVE", 20, 55);
    }
}

function gameLoop() {
    if (!running) return;

    frame++;

    drawBackground();
    movePlayer();
    spawnObjects();
    drawObjects();
    checkCollisions();

    if (!running) return;

    drawPlayer();
    drawHUD();

    if (shieldTime > 0) {
        shieldTime--;
    }

    // Naik level setiap 100 poin
    const newLevel = Math.floor(score / 100) + 1;

    if (newLevel > level) {
        level = newLevel;
        updateInfo();
    }

    // Misi kemenangan
    if (score >= 300) {
        endGame(true);
        return;
    }

    animationId = requestAnimationFrame(gameLoop);
}

function endGame(won) {
    running = false;
    cancelAnimationFrame(animationId);

    drawBackground();

    ctx.fillStyle = won ? "#7dffb2" : "#ff7777";
    ctx.textAlign = "center";
    ctx.font = "bold 42px Arial";

    ctx.fillText(
        won ? "🏆 YOU WIN!" : "GAME OVER!",
        canvas.width / 2,
        210
    );

    ctx.fillStyle = "white";
    ctx.font = "24px Arial";

    ctx.fillText(
        "Your Score: " + score,
        canvas.width / 2,
        260
    );

    ctx.font = "18px Arial";

    ctx.fillText(
        won ? "Galaxy Explorer Champion!" : "Try Again, Space Explorer!",
        canvas.width / 2,
        305
    );

    ctx.textAlign = "left";
}

function startGame() {
    if (running) return;

    cancelAnimationFrame(animationId);
    resetGame();

    running = true;
    gameLoop();
}

document.addEventListener("keydown", event => {
    keys[event.key] = true;

    if ([
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        " "
    ].includes(event.key)) {
        event.preventDefault();
    }
});

document.addEventListener("keyup", event => {
    keys[event.key] = false;
});

startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", startGame);

resetGame();
drawBackground();
drawPlayer();
