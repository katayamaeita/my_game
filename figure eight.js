// 八の字に動く敵：作る・入れる・動かす・描く（足すものの形）
// 持つもの：create8・figure8s・reset8
// 毎回どう変えるか：update8・collideWith8
// どう描くか：figure8Of・draw8

const FIGURE8_RADIUS = 60;
const FIGURE8_SIZE = 28;
//作る
function create8(cx, cy, speed) {
  return { cx: cx, cy: cy, angle: 0, speed: speed, alive: true };
}
//入れる
let figure8s = [];

function reset8() {
  figure8s = [];
  figure8s.push(create8(320, 170, 2.0));
}

function figure8Of(figure8) {
    const x = figure8.cx + Math.sin(figure8.angle * 2) * (FIGURE8_RADIUS * 0.6);
    const y = figure8.cy + Math.cos(figure8.angle) * FIGURE8_RADIUS * 1.5;
    return {
    x: x - FIGURE8_SIZE / 2,
    y: y - FIGURE8_SIZE / 2,
    w: FIGURE8_SIZE,
    h: FIGURE8_SIZE
  };
}
//動かす
function update8(dt) {
  for (const figure8 of figure8s) {
        figure8.angle = figure8.angle + figure8.speed * dt;
    if(figure8.angle > Math.PI * 2){
        figure8.angle = figure8.angle - Math.PI * 2;
    }
  }
}
// プレイヤーとの当たり判定（敵と同じく踏むと倒す・横から当たるとHPが減る）
function collideWith8(prevBottom) {
  for (const item of figure8s) {
    const box = figure8Of(item);
    if (aabb(player, box) && prevBottom <= box.y && player.vy > 0) {
      item.alive = false;
      player.vy = -JUMP_SPEED / 2;
      score = score + 1;
    } else if (aabb(player, box) && player.hitTimer <= 0) {
      player.hp = player.hp - 1;
      player.hitTimer = HIT_TIME;
    }
  }
  figure8s = figure8s.filter((item) => item.alive);
}
//描く
function draw8() {
  ctx.fillStyle = "#48ae5e";
  for (const item of figure8s) {
    const box = figure8Of(item);
    ctx.fillRect(box.x, box.y, box.w, box.h);
  }
}