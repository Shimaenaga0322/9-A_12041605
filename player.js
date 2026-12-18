

// プレイヤー：決まった数・今の値・キー・動き・描き方

// ------------------------------
// 定数
// ------------------------------

const GRAVITY = 2000;
const JUMP_SPEED = 700;
const MOVE_SPEED = 240;
const MAX_JUMPS = 2;
const FALL_GRAVITY_RATE = 2;
const MAX_HP = 10;
const HIT_TIME = 1;

// ------------------------------
// 状態ごとの色
// ------------------------------

const STATE_COLORS = {
  idle: "#7ef5e1",
  run: "#06d6a0",
  jump: "#ffd166",
  fall: "#ef476f",
  shoot: "#48cae4"
};

// ------------------------------
// プレイヤーの情報
// ------------------------------

const player = {
  x: 80,
  y: 20,
  w: 32,
  h: 32,
  vx: 0,
  vy: 0,
  isGrounded: false,
  jumpsLeft: MAX_JUMPS,
  state: "idle",
  frameIndex: 0,
  frameTimer: 0,
  shootTimer: 0,
  hp: MAX_HP,
  hitTimer: 0,
  facing: 1
};

// 通常アニメーション画像
const playerImg = new Image();
playerImg.src = "player.png";

// 射撃アニメーション画像
const playerShootImg = new Image();
playerShootImg.src = "player_shoot.png";

const FRAME_SIZE = 32;
const SHOOT_FRAME_SIZE = 64;
const FRAME_TIME = 0.12;

// 状態ごとのアニメーション設定
const ANIMS = {
  idle: { row: 0, count: 2, frameSize: FRAME_SIZE },
  run:  { row: 1, count: 4, frameSize: FRAME_SIZE },
  jump: { row: 2, count: 2, frameSize: FRAME_SIZE },
  fall: { row: 3, count: 2, frameSize: FRAME_SIZE },

  // 射撃画像は64×64のコマが4つ
  shoot: { row: 0, count: 4, frameSize: SHOOT_FRAME_SIZE }
};

// ------------------------------
// キー入力
// ------------------------------

const keys = {};

document.addEventListener("keydown", (e) => {
  keys[e.code] = true;

  // Wキー または 上矢印でジャンプ
  if (
    (e.code === "KeyW" || e.code === "ArrowUp") &&
    !e.repeat &&
    player.jumpsLeft > 0
  ) {
    player.vy = -JUMP_SPEED;
    player.jumpsLeft--;
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

// ------------------------------
// プレイヤーの射撃アニメーション開始
// bullet.js の shoot() から呼ぶ
// ------------------------------

function startShootAnimation() {
  player.shootTimer = FRAME_TIME * ANIMS.shoot.count;
  player.shootFired = false;

  player.state = "shoot";
  player.frameIndex = 0;
  player.frameTimer = 0;
}

// ------------------------------
// プレイヤーを初期状態に戻す
// ------------------------------

function resetPlayer() {
  player.x = 80;
  player.y = 20;

  player.vx = 0;
  player.vy = 0;

  player.isGrounded = false;
  player.jumpsLeft = MAX_JUMPS;

  player.state = "idle";
  player.frameIndex = 0;
  player.frameTimer = 0;
  player.shootTimer = 0;

  player.hp = MAX_HP;
  player.hitTimer = 0;

  player.facing = 1;

  for (const key in keys) {
    keys[key] = false;
  }
}

// ------------------------------
// 床との衝突判定
// ------------------------------

function collideX() {
  for (const b of blocksOf()) {
    if (aabb(player, b)) {
      if (player.vx > 0) {
        player.x = b.x - player.w;
      } else if (player.vx < 0) {
        player.x = b.x + b.w;
      }
    }
  }
}

function collideY() {
  player.isGrounded = false;

  for (const b of blocksOf()) {
    if (aabb(player, b)) {
      if (player.vy > 0) {
        player.y = b.y - player.h;
        player.vy = 0;
        player.isGrounded = true;
        player.jumpsLeft = MAX_JUMPS;
      } else if (player.vy < 0) {
        player.y = b.y + b.h;
        player.vy = 0;
      }
    }
  }
}

// ------------------------------
// プレイヤーの状態を決める
// ------------------------------

function decideState() {
  if (!player.isGrounded) {
    if (player.vy < 0) {
      return "jump";
    }
    return "fall";
  }

  if (player.vx !== 0) {
    return "run";
  }

  return "idle";
}

// ------------------------------
// プレイヤーを動かす
// ------------------------------

function updatePlayer(dt) {

  // 横の速さをキーで決める
  player.vx = 0;

  if (keys["KeyD"] || keys["ArrowRight"]) {
    player.vx = MOVE_SPEED;
  }

  if (keys["KeyA"] || keys["ArrowLeft"]) {
    player.vx = -MOVE_SPEED;
  }

  // 横方向の移動
  player.x = player.x + player.vx * dt;
  collideX();

  // 向き：動いているときだけ変える
 // 射撃中はマウスの左右だけを見る
if (player.shootTimer > 0) {

  const pcx = player.x + player.w / 2;

  if (mouse.x + camera.x > pcx) {
    player.facing = 1;
  } else if (mouse.x + camera.x < pcx) {
    player.facing = -1;
  }

} else {

  // 通常時は移動方向を見る
  if (player.vx > 0) {
    player.facing = 1;
  }

  if (player.vx < 0) {
    player.facing = -1;
  }
}

  // ステージの左右端から出ないようにする
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  }

  if (player.x + player.w > 1600) {
    player.x = 1600 - player.w;
    player.vx = 0;
  }

  // 重力による落下
  const g = player.vy > 0
    ? GRAVITY * FALL_GRAVITY_RATE
    : GRAVITY;

  player.vy = player.vy + g * dt;
  player.y = player.y + player.vy * dt;

  collideY();

  // 射撃中ならshoot、それ以外は通常状態
  const newState = player.shootTimer > 0
    ? "shoot"
    : decideState();

  // 状態が変わったらコマを最初に戻す
  if (newState !== player.state) {
    player.state = newState;
    player.frameIndex = 0;
    player.frameTimer = 0;
  }

  // コマ送り
  const anim = ANIMS[player.state];

  player.frameTimer += dt;

  if (player.frameTimer >= FRAME_TIME) {
    player.frameIndex =
      (player.frameIndex + 1) % anim.count;

    player.frameTimer = 0;
  }

  // 射撃アニメーションの時間を減らす
  if (player.shootTimer > 0) {
    player.shootTimer -= dt;

    if (player.shootTimer < 0) {
      player.shootTimer = 0;
    }
  }

  // 当たらない時間
  if (player.hitTimer > 0) {
    player.hitTimer -= dt;

    if (player.hitTimer < 0) {
      player.hitTimer = 0;
    }
  }

  // 照準の向き
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  player.aim = Math.atan2(
    mouse.y - pcy,
    mouse.x + camera.x - pcx
  );
}

// ------------------------------
// プレイヤーを描く
// ------------------------------

function drawPlayer() {

  // 当たらない時間は半透明
  if (player.hitTimer > 0) {
    ctx.globalAlpha = 0.4;
  }

  const anim = ANIMS[player.state];

  const frameSize = anim.frameSize;

  const sx = player.frameIndex * frameSize;
  const sy = anim.row * frameSize;

  // 射撃中だけ別画像を使う
  const img = player.state === "shoot"
    ? playerShootImg
    : playerImg;

  ctx.save();

  ctx.translate(
    player.x + player.w / 2,
    player.y + player.h / 2
  );

  ctx.scale(player.facing, 1);

  // 表示サイズ
  const drawW = 48;
  const drawH = 48;

  ctx.imageSmoothingEnabled = false;

  // 画像が読み込まれてから描く
  if (img.complete && img.naturalWidth > 0) {
    ctx.drawImage(
      img,
      sx,
      sy,
      frameSize,
      frameSize,
      -drawW / 2,
      player.h / 2 - drawH,
      drawW,
      drawH
    );
  }

  ctx.restore();

  // 半透明を元に戻す
  ctx.globalAlpha = 1;
}

// ------------------------------
// 砲身を描く
// 現在は使用していない
// ------------------------------

function drawCannon() {
  ctx.save();

  ctx.translate(
    player.x + player.w / 2,
    player.y + player.h / 2
  );

  ctx.rotate(player.aim);

  ctx.fillStyle = "#ffd166";
  ctx.fillRect(0, -3, 28, 6);

  ctx.restore();
}
