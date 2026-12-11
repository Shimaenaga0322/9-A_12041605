
// ========================================
// 弾：作る・撃つ・動かす・描く・当たり判定
// ========================================

// ------------------------------
// 定数
// ------------------------------

const BULLET_SPEED = 500;
const BULLET_SIZE = 8;
const SHOOT_TIME = 0.25;

// ------------------------------
// 弾を作る
// ------------------------------

function createBullet(cx, cy, angle) {
  return {
    x: cx - BULLET_SIZE / 2,
    y: cy - BULLET_SIZE / 2,
    w: BULLET_SIZE,
    h: BULLET_SIZE,

    vx: Math.cos(angle) * BULLET_SPEED,
    vy: Math.sin(angle) * BULLET_SPEED,

    alive: true
  };
}



// ------------------------------
// 弾の管理
// ------------------------------

let bullets = [];
let shootTimer = 0;

// Sキーが押されているか
let shootKeyDown = false;

// ------------------------------
// 弾を初期状態に戻す
// ------------------------------

function resetBullets() {
  bullets = [];
  shootTimer = 0;
  shootKeyDown = false;
}

// ------------------------------
// 射撃する
// ------------------------------

function shoot() {

  // プレイ中でなければ撃たない
  if (gameState !== "play") return;

  // 連射間隔が残っていたら撃たない
  if (shootTimer > 0) return;

  // プレイヤーの中心
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  // 砲身の先端から弾を発射
  const tipX = pcx + Math.cos(player.aim) * 28;
  const tipY = pcy + Math.sin(player.aim) * 28;

  // 3方向に弾を発射
const spreadAngle = Math.PI / 12; // 15度

bullets.push(
  createBullet(tipX, tipY, player.aim - spreadAngle)
);

bullets.push(
  createBullet(tipX, tipY, player.aim)
);

bullets.push(
  createBullet(tipX, tipY, player.aim + spreadAngle)
);

  // 次に撃てるまでの時間
  shootTimer = SHOOT_TIME;
}

// ------------------------------
// キー・マウス入力
// ------------------------------

// Sキーを押したら射撃開始
window.addEventListener("keydown", (e) => {

  if (e.code === "KeyS" && gameState === "play") {
    shootKeyDown = true;
  }

});

// Sキーを離したら射撃停止
window.addEventListener("keyup", (e) => {

  if (e.code === "KeyS") {
    shootKeyDown = false;
  }

});

// マウスクリックでも射撃
canvas.addEventListener("pointerdown", () => {

  if (gameState === "play") {
    shoot();
  }

});

// ------------------------------
// 弾を動かす
// ------------------------------

function updateBullets(dt) {

  // 射撃タイマーを減らす
  if (shootTimer > 0) {
    shootTimer -= dt;
  }

  // Sキーを押している間は連射
  if (
    gameState === "play" &&
    shootKeyDown &&
    shootTimer <= 0
  ) {
    shoot();
  }

  // 弾を移動させる
  for (const b of bullets) {

    b.x += b.vx * dt;
    b.y += b.vy * dt;

    // カメラを考慮して画面外の弾を消す
if (
  b.x < camera.x - 20 ||
  b.x > camera.x + canvas.width + 20 ||
  b.y < -20 ||
  b.y > canvas.height + 20
) {
  b.alive = false;
}
  }

  // 生きている弾だけ残す
  bullets = bullets.filter(b => b.alive);
}

// ------------------------------
// 弾を描く
// ------------------------------

function drawBullets() {

  ctx.fillStyle = "#ffd166";

  for (const b of bullets) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }

  // デバッグ表示
  ctx.fillStyle = "#e8eeff";
  ctx.fillText("弾 = " + bullets.length, 10, 60);
}

// ------------------------------
// 弾と敵の当たり判定
// ------------------------------

function collideBullets() {

  for (const b of bullets) {

    for (const enemy of enemies) {

      if (
        b.alive &&
        enemy.alive &&
        aabb(b, enemy)
      ) {

        // 弾を消す
        b.alive = false;

        // 敵を倒す
        enemy.alive = false;

        // 敵の撃破エフェクト
        createDefeatEffect(
          enemy.x + enemy.w / 2,
          enemy.y + enemy.h / 2
        );

        // ヒットストップ
        triggerHitStop(0.05);

        // スコア加算
        score++;

        addCombo();

        // この弾の敵判定を終了
        break;
      }
    }
  }

  // 生きている弾だけ残す
  bullets = bullets.filter(b => b.alive);

  // 生きている敵だけ残す
  enemies = enemies.filter(enemy => enemy.alive);
}
