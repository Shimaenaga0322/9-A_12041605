// ========================================
// 弾：作る・撃つ・動かす・描く・当たり判定
// ========================================


// ------------------------------
// 定数
// ------------------------------

const BULLET_SPEED = 400;
const BULLET_SIZE = 8;
const SHOOT_TIME = 0.5;

// 敵がひるむ時間
const STUN_DURATION = 0.8;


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

    angle: angle,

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

  pendingBullet = null;

  bullets = [];

  shootTimer = 0;

  shootKeyDown = false;
}


// ------------------------------
// 射撃する
// ------------------------------

// 発射待ちの弾
let pendingBullet = null;

function shoot() {

  if (gameState !== "play") return;
  if (shootTimer > 0) return;

  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  const tipX =
    pcx + Math.cos(player.aim) * 28;

  const tipY =
    pcy + Math.sin(player.aim) * 28;

  // 弾をすぐ出さず、発射位置を記録
  pendingBullet = {
    x: tipX,
    y: tipY,
    angle: player.aim
  };

  // 射撃アニメーション開始
  startShootAnimation();

  shootTimer = SHOOT_TIME;
}


// ------------------------------
// キー・マウス入力
// ------------------------------

// Sキーを押したら射撃開始
window.addEventListener("keydown", (e) => {

  if (
    e.code === "KeyS" &&
    gameState === "play"
  ) {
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

  // 3コマ目になったら弾を発射！
// 3コマ目になったら弾を発射
if (
  player.state === "shoot" &&
  player.frameIndex >= 2 &&
  !player.shootFired
) {
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  const angle = Math.atan2(
    mouse.y - pcy,
    mouse.x + camera.x - pcx
  );

  const tipX = pcx + Math.cos(angle) * 28;
  const tipY = pcy + Math.sin(angle) * 28;

  bullets.push(
    createBullet(tipX, tipY, angle)
  );

  player.shootFired = true;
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
  bullets = bullets.filter(
    b => b.alive
  );
}


// ------------------------------
// 弾を描く
// ------------------------------

function drawBullets() {

  for (const b of bullets) {

    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;

    ctx.save();

    ctx.translate(cx, cy);
    ctx.rotate(b.angle);

    // 光の色
    ctx.shadowColor = "#48cae4";
    ctx.shadowBlur = 8;

    // 外側の弾
    ctx.fillStyle = "#48cae4";

    ctx.beginPath();

    ctx.moveTo(7, 0);
    ctx.lineTo(0, -4);
    ctx.lineTo(-7, 0);
    ctx.lineTo(0, 4);

    ctx.closePath();
    ctx.fill();

    // 中心の光
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#e0fbff";

    ctx.fillRect(-2, -2, 4, 4);

    ctx.restore();
  }

  // デバッグ表示
  ctx.fillStyle = "#e8eeff";

  ctx.fillText(
    "弾 = " + bullets.length,
    10,
    60
  );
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

        // すでにひるんでいる敵には
        // ひるみ時間を重ねない
        if (enemy.stunTimer <= 0) {

          // 敵をひるませる
          enemy.stunTimer = STUN_DURATION;

          // チャージャーの場合は
          // 突進を中断して隙を作る
          if (enemy.type === "charger") {

            enemy.chargeState = "recover";

            enemy.chargeTimer =
              enemy.chargeRecoverDuration;

            enemy.vx = 0;
          }

          // 軽いヒットストップ
          triggerHitStop(0.025);
        }

        // この弾の敵判定を終了
        break;
      }
    }
  }

  // 生きている弾だけ残す
  bullets = bullets.filter(
    b => b.alive
  );
}