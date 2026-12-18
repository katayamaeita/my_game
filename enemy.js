// 敵：作る・入れる・動かす・描く（足すものの形）

const MAX_ENEMIES = 6;   // 敵は、同時にこの数まで

// 爆発用の設定（1コマ 64x64px、横8コマ、1コマの表示時間 0.05秒）
const EXPLOSION_FRAME_W = 64;
const EXPLOSION_FRAME_H = 64;
const EXPLOSION_FRAMES = 8;
const EXPLOSION_FRAME_TIME = 0.05;

const explosionImg = new Image();
explosionImg.src = "explosion.png";

// ① 作る：敵を1体作って返す関数（呼ぶたびに、新しい敵が1体できる）
function createEnemy(x, vx,vy = 0) {
  return { x: x,startX: x, y: floor.y - 32, w: 32, h: 32, vx: vx, vy: vy,alive: true };
}

// ② 入れる：敵をまとめて入れる配列（７-６で入れ直すので let）
let enemies = [];
let explosions = [];
let spawnTimer = 0;   // 敵を出すタイマー
let nextSpawn = 2;    // 次の敵を出すまでの時間（秒）
let spTimer = 0;
let unTimer = 0;

// 最初の敵を入れ直す（★ main.js の resetGame から呼ばれる）
function resetEnemies() {
  enemies = [];
  explosions = [];
  enemies.push(createEnemy(200, 80));
  enemies.push(createEnemy(720, -120));
  enemies.push(createEnemy(500, 60));
  const special = createEnemy(1400, 50);  //見張りの敵初期,位置から左右に80px
  special.type="look";
  enemies.push(special);
  // ↑ 授業でくじの敵を足した人は、その行（const special = … から enemies.push(special); まで）もここへ
  spawnTimer = 0;
  nextSpawn = 2;
}

// 敵を時間で出す（タイマーの形・くり返す）
function spawnEnemies(dt) {
  spawnTimer = spawnTimer + dt;
  spTimer = spTimer + dt;
  unTimer = unTimer + dt;
  if (spawnTimer >= nextSpawn) {
    if (enemies.length < MAX_ENEMIES) {
      // 左の端か右の端か、くじで決める
      if (Math.random() < 0.5) {
        enemies.push(createEnemy(camera.x, 100));                      // 画面の左の端から、右へ（１１-５）                    // 左の端から、右へ
      } else {
        enemies.push(createEnemy(camera.x + canvas.width - 32, -100)); // 画面の右の端から、左へ（１１-５）
      }
    }
  }
    spawnTimer = 0;
    nextSpawn = 1 + Math.random() * 2;   // 次は 1〜3 秒のどれか

  if (spTimer >= 5) {
    if (enemies.length < MAX_ENEMIES) {
      const special = createEnemy(1400, 80);  //見張りの敵初期,位置から左右に80px
      special.type="look";
      enemies.push(special);
    }
    spTimer = 0;
  }
  if (unTimer >= 5) {
    if (enemies.length < MAX_ENEMIES) {
      const unique = createEnemy(camera.x + 80, 100, -JUMP_SPEED * 0.8);
      unique.type = "jump";
      enemies.push(unique);
    }
    unTimer = 0;
  } 
}
// ③ 動かす：配列の敵を1体ずつ取り出して、同じ処理をする
function updateEnemies(dt) {
  for (const enemy of enemies) {
    enemy.x = enemy.x + enemy.vx * dt;
    // 端を越えたら、位置を戻して、向きを反対に（５-４の跳ね返り）
    if (enemy.x < 0) {
      enemy.x = 0;
      enemy.vx = -enemy.vx;
    }
    if (enemy.x + enemy.w > STAGE_W) {      // ステージの右の端（１１-５）
      enemy.x = STAGE_W - enemy.w;
      enemy.vx = -enemy.vx;
    }

    for (const b of blocksOf()) {
    if (aabb(enemy, b)) {
      if (enemy.vx > 0) {
        enemy.vx = -enemy.vx;    // 右へ動いていた：ブロックの左に戻す
      } else if (enemy.vx < 0) {
        enemy.vx = -enemy.vx;          // 左へ動いていた：ブロックの右に戻す
      }
    }
    if (aabb(enemy, b)) {
      if (enemy.vy > 0) {
        enemy.y = b.y - enemy.h;     // 落ちていた：ブロックの上に乗せる
        enemy.vy = 0;
      } else if (enemy.vy < 0) {
        enemy.y = b.y + b.h;          // 上がっていた：ブロックの下に戻す
        enemy.vy = 0;
      }
    }
  }

    if(enemy.type === "look"){
      if(enemy.x > enemy.startX + 80){
        enemy.x = enemy.startX + 80
        enemy.vx = -enemy.vx;
      }
      if(enemy.x < enemy.startX - 80){
        enemy.x = enemy.startX - 80
        enemy.vx = -enemy.vx;
      }
    }
    if (enemy.type === "jump") {
      const g = enemy.vy > 0 ? GRAVITY * FALL_GRAVITY_RATE : GRAVITY;
      enemy.vy = enemy.vy + g * dt;
      enemy.y = enemy.y + enemy.vy * dt;

      if (enemy.y + enemy.h >= floor.y) {
        enemy.y = floor.y - enemy.h;
        enemy.vy = -JUMP_SPEED * 0.8;
      }
    }
  }
}
// プレイヤーとぶつかったとき：上から落ちてきたときだけ、敵を倒す
function collideWithEnemies(prevBottom) {
  let stomped = false;

  for (const enemy of enemies) {
    if (aabb(player, enemy) && prevBottom <= enemy.y && player.vy > 0) {
      enemy.alive = false;            // 倒した（状態を書き換える）
      score = score + 1;              // 点数を足す（★ main.js の score を書き換える）
      stomped = true;

      // 倒した敵の中心に爆発を出す
      spawnExplosion(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2);
      }
    }
    
    if (stomped) {
    player.vy = -JUMP_SPEED / 2;
    }

  for (const enemy of enemies) {
    if (enemy.alive && aabb(player, enemy) && player.hitTimer <= 0) {
      player.hp = player.hp - 1;      // 横から当たった：HP を減らす（★ player.js の値を書き換える）
      player.hitTimer = HIT_TIME;     // しばらく当たらない
    }
  }
  enemies = enemies.filter((enemy) => enemy.alive);   // 生きている敵だけを残す
}  

// 爆発を発生させる関数
function spawnExplosion(x, y) {
  explosions.push({
    x: x,
    y: y,
    timer: 0,
    frameIndex: 0
  });
}

 // 爆発のコマを進める（最後のコマを超えたら配列から外す）
function updateExplosions(dt) {
  for (const exp of explosions) {
    exp.timer += dt;
    if (exp.timer >= EXPLOSION_FRAME_TIME) {
      exp.timer = 0;
      exp.frameIndex += 1;
    }
  }
  explosions = explosions.filter((exp) => exp.frameIndex < EXPLOSION_FRAMES);
}

// 爆発を描く
function drawExplosions() {
  if (!explosionImg.complete || explosionImg.naturalWidth === 0) return;

  for (const exp of explosions) {
    const sx = exp.frameIndex * EXPLOSION_FRAME_W;
    ctx.drawImage(
      explosionImg,
      sx, 0, EXPLOSION_FRAME_W, EXPLOSION_FRAME_H,
      exp.x - EXPLOSION_FRAME_W / 2,
      exp.y - EXPLOSION_FRAME_H / 2,
      EXPLOSION_FRAME_W,
      EXPLOSION_FRAME_H
    );
  }
}  
// ④ 描く：配列の敵を1体ずつ取り出して描く
function drawEnemies() {
  ctx.fillStyle = "#ff6b6b";
  for (const enemy of enemies) {
    ctx.fillStyle = "#ff6b6b";
    if(enemy.type === "look"){
      ctx.fillStyle = "#6bc4ff";
    }
    if(enemy.type === "jump"){
      ctx.fillStyle = "#fffc46";
    }
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
  }
  ctx.fillStyle = "#e8eeff";
  ctx.fillText("敵 = " + enemies.length, 10, 40);
}