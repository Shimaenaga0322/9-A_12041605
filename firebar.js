
// ファイアバー：作る・入れる・動かす・描く

const BALL_COUNT = 5;    // 1本の火の玉の数
const BALL_GAP = 20;     // 火の玉の間（px）
const BALL_SIZE = 14;    // 火の玉の大きさ

// ① 作る
function createBar(cx, cy, speed) {
  return { cx: cx, cy: cy, angle: 0, speed: speed };
}

// ② 入れる
let bars = [];

// 最初の値

function resetBars() {

  bars = [];

  // STAGE 3からファイアバーを出現させる
  if (stageNumber >= 3) {
    bars.push(createBar(320, 190, 1.5));
  }

}


// 火の玉の場所を配列にして返す
function ballsOf(bar) {
  const balls = [];

  for (let i = 1; i <= BALL_COUNT; i++) {
    const dist = i * BALL_GAP;

    const x = bar.cx + Math.cos(bar.angle) * dist;
    const y = bar.cy + Math.sin(bar.angle) * dist;

    balls.push({
      x: x - BALL_SIZE / 2,
      y: y - BALL_SIZE / 2,
      w: BALL_SIZE,
      h: BALL_SIZE
    });
  }

  return balls;
}

// ③ 動かす
function updateBars(dt) {
  for (const bar of bars) {
    bar.angle = bar.angle + bar.speed * dt;
  }
}

// ④ 描く
function drawBars() {
  for (const bar of bars) {

    // 中心
    ctx.fillStyle = "#64748b";
    ctx.fillRect(bar.cx - 5, bar.cy - 5, 10, 10);

    // 火の玉
    ctx.fillStyle = "#f97316";

    for (const ball of ballsOf(bar)) {
      ctx.fillRect(ball.x, ball.y, ball.w, ball.h);
    }
  }
}

// ⑤ 当たり判定
function collideWithBars() {

  // 無敵時間中なら何もしない
  if (player.hitTimer > 0) {
    return;
  }

  for (const bar of bars) {

    for (const ball of ballsOf(bar)) {

      if (aabb(player, ball)) {

        player.hp = player.hp - 1;
player.hitTimer = HIT_TIME;

// 貯まっている回復権を使用
applyHealingCharges();

return;
      }
    }
  }
}
