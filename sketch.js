let stars = [];
let missiles = [];
let explosions = [];
const palette = ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff', '#fffffc'];
let lastSpawnTime = 0;
let score = 0;
let gameStartTime;
let gameDuration = 30; // 30秒倒數
let gameState = 'PLAYING'; // 'PLAYING' 或 'GAME_OVER'

function setup() {
  createCanvas(windowWidth, windowHeight);
  resetGame();
}

function resetGame() {
  stars = [];
  missiles = [];
  explosions = [];
  score = 0;
  gameState = 'PLAYING';
  // 初始化 20 個星星
  for (let i = 0; i < 20; i++) {
    stars.push(new Star());
  }
  gameStartTime = millis();
  lastSpawnTime = millis();
  loop(); 
}

function draw() {
  if (gameState === 'PLAYING') {
    updateAndDrawGame();
    drawUI();
    
    // 檢查時間是否結束
    let elapsed = (millis() - gameStartTime) / 1000;
    if (elapsed >= gameDuration) {
      gameState = 'GAME_OVER';
    }
  } else {
    drawGameOverScreen();
  }
}

function updateAndDrawGame() {
  // 拖影背景
  background(0, 50);

  // 每 3 秒產生一個新物件
  if (millis() - lastSpawnTime > 3000) {
    stars.push(new Star());
    lastSpawnTime = millis();
  }

  for (let i = 0; i < stars.length; i++) {
    // 更新位置與狀態
    stars[i].update();
    
    // 粒子間的碰撞偵測
    for (let j = i + 1; j < stars.length; j++) {
      stars[i].checkCollision(stars[j]);
    }
    
    stars[i].display();
  }

  // 更新與顯示飛彈
  for (let i = missiles.length - 1; i >= 0; i--) {
    missiles[i].update();
    missiles[i].display();

    // 飛彈與星星碰撞偵測
    for (let j = stars.length - 1; j >= 0; j--) {
      let d = p5.Vector.dist(missiles[i].pos, stars[j].pos);
      if (d < stars[j].size / 2) {
        // 產生爆炸效果
        score += 10; // 擊中加10分
        explosions.push(new Explosion(stars[j].pos.x, stars[j].pos.y, stars[j].color));
        // 移除星星與飛彈
        stars.splice(j, 1);
        missiles.splice(i, 1);
        break;
      }
    }

    // 移除超出螢幕的飛彈
    if (missiles[i] && (missiles[i].pos.x < 0 || missiles[i].pos.x > width || missiles[i].pos.y < 0 || missiles[i].pos.y > height)) {
      missiles.splice(i, 1);
    }
  }

  // 更新與顯示爆炸
  for (let i = explosions.length - 1; i >= 0; i--) {
    explosions[i].update();
    explosions[i].display();
    if (explosions[i].isFinished()) {
      explosions.splice(i, 1);
    }
  }

  drawCenterArrow();

  if (stars.length > 100) {
    stars.shift();
  }
}

function drawUI() {
  push();
  fill(0, 150);
  noStroke();
  rect(10, 10, 150, 80, 10);
  
  fill(255);
  textSize(20);
  textAlign(LEFT, TOP);
  text(`Score: ${score}`, 25, 25);
  
  let elapsed = (millis() - gameStartTime) / 1000;
  let timeLeft = max(0, ceil(gameDuration - elapsed));
  text(`Time: ${timeLeft}s`, 25, 55);
  pop();
}

function drawGameOverScreen() {
  background(0, 200);
  textAlign(CENTER, CENTER);
  fill(255);
  textSize(60);
  text("GAME OVER", width / 2, height / 2 - 80);
  
  textSize(32);
  text(`Final Score: ${score}`, width / 2, height / 2);
  
  // 繪製按鈕
  drawButton("Continue", width / 2 - 100, height / 2 + 80, 180, 50);
  drawButton("End Game", width / 2 + 100, height / 2 + 80, 180, 50);
}

function drawButton(txt, x, y, w, h) {
  push();
  rectMode(CENTER);
  fill(255, 50);
  stroke(255);
  rect(x, y, w, h, 10);
  fill(255);
  noStroke();
  textSize(24);
  text(txt, x, y);
  pop();
}

function mousePressed() {
  if (gameState === 'PLAYING') {
    if (mouseButton === LEFT) {
      let angle = atan2(mouseY - height / 2, mouseX - width / 2);
      missiles.push(new Missile(width / 2, height / 2, angle));
    }
  } else {
    // 遊戲結束畫面點擊偵測
    // 繼續遊戲
    if (mouseX > width/2 - 190 && mouseX < width/2 - 10 && mouseY > height/2 + 55 && mouseY < height/2 + 105) {
      resetGame();
    }
    // 結束遊戲
    if (mouseX > width/2 + 10 && mouseX < width/2 + 190 && mouseY > height/2 + 55 && mouseY < height/2 + 105) {
      noLoop();
      background(0);
      fill(255);
      text("Thanks for playing!", width/2, height/2);
    }
  }
}

function drawCenterArrow() {
  push();
  translate(width / 2, height / 2);
  let angle = atan2(mouseY - height / 2, mouseX - width / 2);
  rotate(angle);
  
  // 繪製箭頭
  noStroke();
  fill(255, 200);
  rectMode(CENTER);
  rect(0, 0, 40, 10, 5); // 箭身
  triangle(15, -15, 15, 15, 40, 0); // 箭頭
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

class Star {
  constructor() {
    this.pos = createVector(random(width), random(height));
    this.vel = createVector(random(-2, 2), random(-2, 2)); // 稍微加快初始速度
    this.size = random(30, 70);
    this.color = color(random(palette));
    this.angle = 0;
    this.isScared = false;
  }

  update() {
    let mouseVec = createVector(mouseX, mouseY);
    let distToMouse = p5.Vector.dist(this.pos, mouseVec);

    // 偵測滑鼠靠近 (距離小於 100)
    if (distToMouse < 100) {
      this.isScared = true;
      // 往反方向跳動
      let push = p5.Vector.sub(this.pos, mouseVec);
      push.setMag(5); 
      this.pos.add(push);
    } else {
      this.isScared = false;
      // 一般漂浮移動
      this.pos.add(this.vel);
    }

    // 邊界檢查
    if (this.pos.x < 0 || this.pos.x > width) this.vel.x *= -1;
    if (this.pos.y < 0 || this.pos.y > height) this.vel.y *= -1;
  }

  checkCollision(other) {
    // 使用向量計算距離
    let distanceVect = p5.Vector.sub(other.pos, this.pos);
    let distanceVectMag = distanceVect.mag();
    let minDistance = (this.size + other.size) * 0.4; // 碰撞半徑設定

    if (distanceVectMag < minDistance) {
      // 計算碰撞後的簡單反彈速度 (交換向量或取反)
      let normal = distanceVect.copy().normalize();
      let relativeVelocity = p5.Vector.sub(this.vel, other.vel);
      let speed = relativeVelocity.dot(normal);
      
      if (speed < 0) return; // 避免粒子重疊時卡住

      let impulse = normal.mult(speed);
      this.vel.sub(impulse);
      other.vel.add(impulse);
    }
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    
    // 繪製圓弧星星主體
    fill(this.color);
    noStroke();
    this.drawRoundedStar(0, 0, this.size, this.size / 2, 5);

    // 眼睛參數
    let eyeOffset = this.size * 0.2;
    let eyeSize = this.isScared ? this.size * 0.25 : this.size * 0.15;
    let pupilSize = this.isScared ? eyeSize * 0.7 : eyeSize * 0.5;

    // 繪製兩隻眼睛
    this.drawEye(-eyeOffset, -eyeOffset / 2, eyeSize, pupilSize);
    this.drawEye(eyeOffset, -eyeOffset / 2, eyeSize, pupilSize);

    // 繪製嘴巴
    stroke(0);
    strokeWeight(2);
    noFill();
    if (this.isScared) {
      fill(0);
      ellipse(0, eyeOffset / 2, this.size * 0.2, this.size * 0.2); // 驚嚇圓形
    } else {
      arc(0, eyeOffset / 2, this.size * 0.3, this.size * 0.2, 0, PI); // 笑臉
    }
    
    pop();
  }

  drawRoundedStar(x, y, radius1, radius2, npoints) {
    let angle = TWO_PI / npoints;
    let halfAngle = angle / 2.0;
    beginShape();
    for (let a = 0; a < TWO_PI; a += angle) {
      let sx = x + cos(a) * radius1;
      let sy = y + sin(a) * radius1;
      curveVertex(sx, sy); // 使用 curveVertex 達成圓弧感
      let ex = x + cos(a + halfAngle) * radius2;
      let ey = y + sin(a + halfAngle) * radius2;
      curveVertex(ex, ey);
    }
    endShape(CLOSE);
  }

  drawEye(ox, oy, eSize, pSize) {
    fill(255);
    noStroke();
    ellipse(ox, oy, eSize, eSize);
    
    // 眼球轉動邏輯
    let angle = atan2(mouseY - (this.pos.y + oy), mouseX - (this.pos.x + ox));
    let pDist = (eSize - pSize) / 2.5;
    fill(0);
    ellipse(ox + cos(angle) * pDist, oy + sin(angle) * pDist, pSize, pSize);
  }
}

class Missile {
  constructor(x, y, angle) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.fromAngle(angle).mult(8);
    this.color = color('#ccff00'); // 螢光黃
  }

  update() {
    this.pos.add(this.vel);
  }

  display() {
    push();
    fill(this.color);
    noStroke();
    // 飛彈發光效果
    drawingContext.shadowBlur = 15;
    drawingContext.shadowColor = '#ccff00';
    ellipse(this.pos.x, this.pos.y, 10, 10);
    pop();
  }
}

class Explosion {
  constructor(x, y, starColor) {
    this.pos = createVector(x, y);
    this.particles = [];
    this.life = 255;
    for (let i = 0; i < 15; i++) {
      this.particles.push({
        p: createVector(0, 0),
        v: p5.Vector.random2D().mult(random(2, 6)),
        c: starColor
      });
    }
  }

  update() {
    for (let p of this.particles) {
      p.p.add(p.v);
    }
    this.life -= 8;
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    noStroke();
    for (let p of this.particles) {
      let col = color(red(p.c), green(p.c), blue(p.c), this.life);
      fill(col);
      ellipse(p.p.x, p.p.y, 5, 5);
    }
    pop();
  }

  isFinished() {
    return this.life <= 0;
  }
}
