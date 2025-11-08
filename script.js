const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let dotsEaten = 0;


// Dot respawn
let dotSpawnInterval = 100; // spawn a new dot every 2 seconds
let lastDotSpawn = Date.now();

// Level-up message
let showLevelUp = false;
let levelUpTime = 1000; // show message for 1 second
let levelUpTimestamp = 0;

// Speed increase
let lastSpeedUp = Date.now();
let speedIncreaseInterval = 15000; // 15 seconds
let speedIncrement = 1;
// Player (Pac-Man)
let pacman = {
  x: 50,
  y: 50,
  size: 20,
  dx: 0,
  dy: 0,
  speed: 2
};

// Player lives
let lives = 3;

// Enemy array
let enemies = [];
let spawnInterval = 5000; // spawn every 5 seconds
let lastSpawn = Date.now();

// Dots
let dots = [];
for (let i = 0; i < 50; i++) {
  dots.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    eaten: false
  });
}

// Spawn enemies
function spawnEnemy() {
  const size = 15 + Math.random() * 10;
  const speed = 1 + Math.random() * 2;
  const enemy = {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    dx: speed * (Math.random() < 0.5 ? -1 : 1),
    dy: speed * (Math.random() < 0.5 ? -1 : 1),
    size: size,
  };
  enemies.push(enemy);
}

// Spawn dots
function spawnDot() {
  dots.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    eaten: false
  });
}

// Movement controls
document.addEventListener("keydown", e => {
  if (e.key === "ArrowUp") { pacman.dx = 0; pacman.dy = -pacman.speed; }
  if (e.key === "ArrowDown") { pacman.dx = 0; pacman.dy = pacman.speed; }
  if (e.key === "ArrowLeft") { pacman.dx = -pacman.speed; pacman.dy = 0; }
  if (e.key === "ArrowRight") { pacman.dx = pacman.speed; pacman.dy = 0; }
});

// Draw Pac-Man
function drawPacman() {
  ctx.font = `${pacman.size * 2}px Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("👾", pacman.x, pacman.y);
}

// Draw dots
function drawDots() {
  ctx.fillStyle = "white";
  dots.forEach(dot => {
    if (!dot.eaten) ctx.fillRect(dot.x, dot.y, 4, 4);
  });
}

// Draw enemies
function drawEnemies() {
  enemies.forEach(enemy => {
    ctx.font = `${enemy.size * 2}px Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👹", enemy.x, enemy.y);
  });
}

// Draw lives
function drawHearts() {
  ctx.font = "20px Arial";
  ctx.fillStyle = "white";
  ctx.textAlign = "left";
  ctx.fillText("❤️".repeat(lives), 10, 25);
}

function drawDotsEaten() {
  ctx.font = "20px Arial";
  ctx.fillStyle = "white";
  ctx.textAlign = "right";
  ctx.fillText("Score: " + dotsEaten, canvas.width - 10, 25);
}



// Move enemies
function moveEnemies() {
  enemies.forEach(enemy => {
    enemy.x += enemy.dx;
    enemy.y += enemy.dy;

    // Bounce off walls
    if (enemy.x < enemy.size || enemy.x > canvas.width - enemy.size) enemy.dx *= -1;
    if (enemy.y < enemy.size || enemy.y > canvas.height - enemy.size) enemy.dy *= -1;
  });
}

function eatDots() {
  dots.forEach(dot => {
    const dist = Math.hypot(dot.x - pacman.x, dot.y - pacman.y);
    if (dist < pacman.size && !dot.eaten) {
      dot.eaten = true;
      dotsEaten++; // increment when Pac-Man eats a dot
    }
  });
}


// Check collisions with enemies
function checkCollisions() {
  enemies.forEach(enemy => {
    const dist = Math.hypot(enemy.x - pacman.x, enemy.y - pacman.y);
    if (dist < enemy.size + pacman.size) {
      loseLife();
      enemy.x = -100; // move enemy offscreen after hit
    }
  });
}

// Lose life
function loseLife() {
  lives--;
  if (lives <= 0) {
    alert("Game Over! Refresh to try again.");
    document.location.reload();
  }
}

// Move Pac-Man
function movePacman() {
  pacman.x += pacman.dx;
  pacman.y += pacman.dy;

  // Keep inside walls
  if (pacman.x < pacman.size) pacman.x = pacman.size;
  if (pacman.y < pacman.size) pacman.y = pacman.size;
  if (pacman.x > canvas.width - pacman.size) pacman.x = canvas.width - pacman.size;
  if (pacman.y > canvas.height - pacman.size) pacman.y = canvas.height - pacman.size;
}

// Main game loop
function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Increase speed every 15 seconds
  if (Date.now() - lastSpeedUp > speedIncreaseInterval) {
    pacman.speed += speedIncrement;
    lastSpeedUp = Date.now();
    showLevelUp = true;
    levelUpTimestamp = Date.now();
  }

  // Spawn enemies over time
  if (Date.now() - lastSpawn > spawnInterval) {
    spawnEnemy();
    lastSpawn = Date.now();
  }

  // Spawn dots gradually
  if (Date.now() - lastDotSpawn > dotSpawnInterval) {
    spawnDot();
    lastDotSpawn = Date.now();
  }

  // Update game state
  eatDots();
  movePacman();
  moveEnemies();
  checkCollisions();

  // Draw everything
  drawDots();
  drawPacman();
  drawEnemies();
  drawHearts();
  drawDotsEaten();

  // Draw level-up message
  if (showLevelUp) {
    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Level Up!", canvas.width / 2, canvas.height / 2);
    if (Date.now() - levelUpTimestamp > levelUpTime) {
      showLevelUp = false;
    }
  }

  requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
 