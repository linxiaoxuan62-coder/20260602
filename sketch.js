let stars = [];
const palette = ['#ffadad', '#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff', '#fffffc'];
let lastSpawnTime = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  // 初始化 20 個星星
  for (let i = 0; i < 20; i++) {
    stars.push(new Star());
  }
  lastSpawnTime = millis();
}

function draw() {
  // 使用帶透明度的背景達成拖影效果 (0-255，值越小拖影越長)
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

  // 限制星星數量避免效能下降 (可選)
  if (stars.length > 100) {
    stars.shift();
  }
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
