

// ========================================
// 敵を作る関数
// ========================================

function createEnemy(x, vx, type = "normal", startY = null) {

  const y = startY ?? floor.y - 32;

  return {
    x: x,
    y: y,
    w: 32,
    h: 32,

    vx: vx,
    vy: 0,

    grounded: false,
    type: type,

    // ジャンプ敵
    jumpPower: 500,
    jumpTimer: 0.5,
    isGrounded: true,

    // 空中敵
    flyY: y,
    state: type === "spiral" ? "walk" : "fly",

    attackTimer: 2.5,
    attackInterval: 2.5,

    // 攻撃準備
    prepareTimer: 0,
    prepareDuration: 0.6,

    // 急降下
    targetX: x,
    startX: x,
    startY: y,
    diveTimer: 0,
    diveDuration: 0.7,

    // 復帰
    returnSpeed: 250,

    // ========================================
    // 螺旋敵
    // ========================================

    spiralCenterX: 0,
    spiralStartRadius: 0,
    spiralStartAngle: 0,
    spiralDirection: 1,

    spiralTimer: 0,
    spiralDuration: 3.0,

    spiralStartY: y,

    spiralRiseTimer: 0,
    spiralRiseDuration: 0.6,
    spiralRiseHeight: 150,

    alive: true
  };
}


// ========================================
// 敵の登録
// ========================================

let enemies = [];


// ========================================
// ステージごとの敵を作る
// ========================================

function resetEnemies(stage = 1) {

  enemies = [];

  // ステージごとの敵の数
  const enemyCount = Math.min(2 + stage - 1, 8);

  for (let i = 0; i < enemyCount; i++) {

    const x = 100 + i * (400 / Math.max(enemyCount - 1, 1));

    const vx = i % 2 === 0 ? 60 : -60;

    let type = "normal";
    let y = null;

    // STAGE 2からジャンプ敵
    if (stage >= 2 && i === 2) {
      type = "jumper";
    }

    // STAGE 3から空中敵
    if (stage >= 3 && i === 3) {
      type = "flyer";
      y = 100;
    }

    // STAGE 4から空中敵をもう1体
    if (stage >= 4 && i === 4) {
      type = "flyer";
      y = 40;
    }

    // STAGE 5から螺旋敵
    if (stage >= 5 && i === 5) {
      type = "spiral";
      y = floor.y - 32;
    }

    enemies.push(
      createEnemy(x, vx, type, y)
    );

  }

}


// ========================================
// 螺旋攻撃を開始する関数
// ========================================

function startSpiralAttack(enemy) {

  const enemyCenterX = enemy.x + enemy.w / 2;
  const playerCenterX = player.x + player.w / 2;

  // プレイヤーのX座標を固定
  enemy.spiralCenterX = playerCenterX;

  // 最初の半径
  enemy.spiralStartRadius = Math.abs(
    enemyCenterX - playerCenterX
  );

  // 敵がプレイヤーの左右どちらにいるか
  enemy.spiralStartAngle =
    enemyCenterX >= playerCenterX ? 0 : Math.PI;

  // 回転方向をランダムにする
  enemy.spiralDirection =
    Math.random() < 0.5 ? 1 : -1;

  // 上昇前の位置
  enemy.spiralStartY = enemy.y;

  // 上昇タイマーをリセット
  enemy.spiralRiseTimer = 0;

  // 上昇開始
  enemy.state = "rise";

}


// ========================================
// 敵が画面内にいるか判定
// ========================================

function isEnemyOnScreen(enemy) {

  const screenLeft = camera.x;
  const screenRight = camera.x + canvas.width;

  return (
    enemy.x + enemy.w > screenLeft &&
    enemy.x < screenRight
  );
}
// ========================================
// 敵の地形との衝突処理
// ========================================

// 左右移動と壁の反射
function moveEnemyX(enemy, dt) {

  const previousX = enemy.x;
  enemy.x += enemy.vx * dt;

  for (const block of blocksOf()) {

    // 上下に重なっていなければ無視
    const overlapY =
      enemy.y < block.y + block.h &&
      enemy.y + enemy.h > block.y;

    if (!overlapY) continue;

    // ブロックと重なったら反射
    const overlapX =
      enemy.x < block.x + block.w &&
      enemy.x + enemy.w > block.x;

    if (overlapX) {

      if (enemy.vx > 0 && previousX + enemy.w <= block.x) {
        enemy.x = block.x - enemy.w;
      }
      else if (enemy.vx < 0 && previousX >= block.x + block.w) {
        enemy.x = block.x + block.w;
      }
      else {
        enemy.x = previousX;
      }

      enemy.vx *= -1;
    }
  }

  // ステージの左右端でも反射
  if (enemy.x < 0) {
    enemy.x = 0;
    enemy.vx = Math.abs(enemy.vx);
  }

  if (enemy.x + enemy.w > STAGE_W) {
    enemy.x = STAGE_W - enemy.w;
    enemy.vx = -Math.abs(enemy.vx);
  }
}


// 上下移動と床・足場の判定
function moveEnemyY(enemy, dt) {

  const previousY = enemy.y;

  // 重力
  enemy.vy += GRAVITY * dt;

  // 落下・上昇
  enemy.y += enemy.vy * dt;

  enemy.grounded = false;

  for (const block of blocksOf()) {

    const overlapX =
      enemy.x < block.x + block.w &&
      enemy.x + enemy.w > block.x;

    if (!overlapX) continue;

    const overlapY =
      enemy.y < block.y + block.h &&
      enemy.y + enemy.h > block.y;

    if (!overlapY) continue;

    // 下方向に移動して床に着地
    if (
      enemy.vy >= 0 &&
      previousY + enemy.h <= block.y + 4
    ) {
      enemy.y = block.y - enemy.h;
      enemy.vy = 0;
      enemy.grounded = true;
    }

    // 上方向に移動して天井に衝突
    else if (
      enemy.vy < 0 &&
      previousY >= block.y + block.h - 4
    ) {
      enemy.y = block.y + block.h;
      enemy.vy = 0;
    }
  }
}


// 地面を歩く敵の移動
function moveGroundEnemy(enemy, dt) {

  moveEnemyX(enemy, dt);
  moveEnemyY(enemy, dt);
}


// ========================================
// 敵の更新処理
// ========================================


// ========================================
// 敵の更新処理
// ========================================

function updateEnemies(dt) {

  for (const enemy of enemies) {

    // --------------------------------
    // 螺旋敵
    // --------------------------------

    if (enemy.type === "spiral") {

      // 画面外で攻撃中なら攻撃を中断
      if (
        enemy.state !== "walk" &&
        !isEnemyOnScreen(enemy)
      ) {
        enemy.state = "walk";
        enemy.vy = 0;
        enemy.grounded = false;
        enemy.attackTimer = enemy.attackInterval;
        continue;
      }

      // 通常移動
      if (enemy.state === "walk") {

        moveGroundEnemy(enemy, dt);

        // 画面内にいるときだけ攻撃タイマーを進める
        if (
          isEnemyOnScreen(enemy) &&
          enemy.grounded
        ) {
          enemy.attackTimer -= dt;
        }

        const enemyCenterX = enemy.x + enemy.w / 2;
        const playerCenterX = player.x + player.w / 2;

        const distanceX = Math.abs(
          enemyCenterX - playerCenterX
        );

        // 画面内にいる場合だけ攻撃開始
        if (
          isEnemyOnScreen(enemy) &&
          distanceX >= 100 &&
          enemy.attackTimer <= 0 &&
          enemy.grounded
        ) {
          startSpiralAttack(enemy);
        }
      }

      // 上昇
      else if (enemy.state === "rise") {

        enemy.spiralRiseTimer += dt;

        const t = Math.min(
          enemy.spiralRiseTimer / enemy.spiralRiseDuration,
          1
        );

        enemy.y =
          enemy.spiralStartY -
          enemy.spiralRiseHeight * t;

        if (t >= 1) {
          enemy.spiralTimer = 0;
          enemy.state = "spiral";
        }
      }

      // 螺旋降下
      else if (enemy.state === "spiral") {

        enemy.spiralTimer += dt;

        const progress = Math.min(
          enemy.spiralTimer / enemy.spiralDuration,
          1
        );

        const radius =
          enemy.spiralStartRadius * (1 - progress);

        const angle =
          enemy.spiralStartAngle +
          enemy.spiralDirection * progress * Math.PI * 8;

        enemy.x =
          enemy.spiralCenterX +
          Math.cos(angle) * radius -
          enemy.w / 2;

        const spiralStartY =
          enemy.spiralStartY -
          enemy.spiralRiseHeight;

        enemy.y =
          spiralStartY +
          (floor.y - enemy.h - spiralStartY) * progress;

        if (progress >= 1) {

          enemy.state = "walk";
          enemy.vy = 0;
          enemy.grounded = false;
          enemy.attackTimer = enemy.attackInterval;
        }
      }

      continue;
    }


    // --------------------------------
    // 空中敵
    // --------------------------------

    if (enemy.type === "flyer") {

      // 画面外で攻撃中なら中断
      if (
        enemy.state !== "fly" &&
        !isEnemyOnScreen(enemy)
      ) {
        enemy.state = "fly";
        enemy.attackTimer = enemy.attackInterval;
        enemy.y = enemy.flyY;
        continue;
      }

      // 飛行
      if (enemy.state === "fly") {

        enemy.x += enemy.vx * dt;

        if (enemy.x < 0) {
          enemy.x = 0;
          enemy.vx = Math.abs(enemy.vx);
        }

        if (enemy.x + enemy.w > STAGE_W) {
          enemy.x = STAGE_W - enemy.w;
          enemy.vx = -Math.abs(enemy.vx);
        }

        // 画面内にいるときだけ攻撃タイマーを進める
        if (isEnemyOnScreen(enemy)) {
          enemy.attackTimer -= dt;
        }

        if (
          isEnemyOnScreen(enemy) &&
          enemy.attackTimer <= 0
        ) {

          enemy.targetX = player.x + player.w / 2;

          enemy.targetX = Math.max(
            enemy.w / 2,
            Math.min(STAGE_W - enemy.w / 2, enemy.targetX)
          );

          enemy.state = "prepare";
          enemy.prepareTimer = enemy.prepareDuration;
        }
      }

      // 攻撃準備
      else if (enemy.state === "prepare") {

        enemy.prepareTimer -= dt;

        if (enemy.prepareTimer <= 0) {

          enemy.startX = enemy.x;
          enemy.startY = enemy.y;

          enemy.diveTimer = 0;
          enemy.state = "dive";
        }
      }

      // 急降下
      else if (enemy.state === "dive") {

        const previousY = enemy.y;

        enemy.diveTimer += dt;

        const t = Math.min(
          enemy.diveTimer / enemy.diveDuration,
          1
        );

        const targetLeft = enemy.targetX - enemy.w / 2;

        enemy.x =
          enemy.startX + (targetLeft - enemy.startX) * t;

        const groundY = floor.y - enemy.h;

        enemy.y =
          enemy.startY + (groundY - enemy.startY) * t * t;

        // 足場に着地したか調べる
        for (const block of blocksOf()) {

          const overlapX =
            enemy.x < block.x + block.w &&
            enemy.x + enemy.w > block.x;

          const crossedTop =
            previousY + enemy.h <= block.y + 4 &&
            enemy.y + enemy.h >= block.y;

          if (overlapX && crossedTop) {

            enemy.y = block.y - enemy.h;
            enemy.state = "return";
            break;
          }
        }

        // 最後まで降下した場合
        if (t >= 1 && enemy.state === "dive") {

          enemy.y = groundY;
          enemy.state = "return";
        }
      }

      // 元の高さに戻る
      else if (enemy.state === "return") {

        enemy.y -= enemy.returnSpeed * dt;

        if (enemy.y <= enemy.flyY) {

          enemy.y = enemy.flyY;
          enemy.state = "fly";
          enemy.attackTimer = enemy.attackInterval;
        }
      }

      continue;
    }


    // --------------------------------
    // 通常敵・ジャンプ敵
    // --------------------------------

    moveEnemyX(enemy, dt);

    if (enemy.type === "jumper") {

      if (enemy.grounded) {

        enemy.jumpTimer -= dt;

        if (enemy.jumpTimer <= 0) {

          enemy.vy = -enemy.jumpPower;
          enemy.grounded = false;
        }
      }
    }

    // 重力と着地判定
    moveEnemyY(enemy, dt);
  }
}


// ========================================
// 敵の描画処理
// ========================================

function drawEnemies() {

  for (const enemy of enemies) {

    if (enemy.type === "jumper") {

      ctx.fillStyle = "#06d6a0";

    } else if (enemy.type === "flyer") {

      if (enemy.state === "prepare") {
        ctx.fillStyle = "#ffd166";

      } else if (enemy.state === "dive") {
        ctx.fillStyle = "#ef476f";

      } else {
        ctx.fillStyle = "#9b5de5";
      }

    } else if (enemy.type === "spiral") {

      if (enemy.state === "walk") {
        ctx.fillStyle = "#00b4d8";

      } else if (enemy.state === "rise") {
        ctx.fillStyle = "#ffd166";

      } else {
        ctx.fillStyle = "#f9c74f";
      }

    } else {

      ctx.fillStyle = "#ff6b6b";

    }

    ctx.fillRect(
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h
    );

    // 空中敵の攻撃準備マーク
    if (
      enemy.type === "flyer" &&
      enemy.state === "prepare"
    ) {

      ctx.fillStyle = "white";
      ctx.font = "bold 20px sans-serif";

      ctx.fillText(
        "!",
        enemy.x + enemy.w / 2 - 3,
        enemy.y - 8
      );

    }

    // 螺旋敵の攻撃マーク
    if (
      enemy.type === "spiral" &&
      enemy.state !== "walk"
    ) {

      ctx.fillStyle = "white";
      ctx.font = "bold 20px sans-serif";

      ctx.fillText(
        "!",
        enemy.x + enemy.w / 2 - 3,
        enemy.y - 8
      );

    }

  }

}


// ========================================
// プレイヤーとの衝突判定
// ========================================




function collideWithEnemies(prevBottom) {

  for (const enemy of enemies) {

    if (!enemy.alive) {
      continue;
    }

    // プレイヤーと敵が重なっているか
    if (!aabb(player, enemy)) {
      continue;
    }

    // 敵の頭付近に踏みつけ判定を広げる
    const stompRange = 12;

    const isStomping =
      player.vy > 0 &&
      prevBottom <= enemy.y + stompRange &&
      player.y + player.h >= enemy.y;

    // --------------------------------
    // 上から踏んだ場合
    // --------------------------------

    if (isStomping) {

      // 敵の中心座標を取得
      const effectX = enemy.x + enemy.w / 2;
      const effectY = enemy.y + enemy.h / 2;

      // 撃破エフェクトを発生
      createDefeatEffect(effectX, effectY);

      // ヒットストップ
      triggerHitStop(0.05);

      // 敵を倒す
      enemy.alive = false;

      // プレイヤーを跳ね返す
player.vy = -JUMP_SPEED / 2;

// ジャンプ回数を最大まで回復
player.jumpsLeft = MAX_JUMPS;

// スコア加算
// コンボ加算
addCombo();

// スコア加算
score += combo;

      // ========================================
// 回復アイテムのドロップ判定
// ========================================

// 5コンボごとの節目か判定
const isComboMilestone = combo % 5 === 0;

// 通常20%、節目なら確定ドロップ
tryDropHealItem(
  effectX,
  effectY,
  isComboMilestone
);

    }

    // --------------------------------
    // 横からぶつかった場合
    // --------------------------------

    else if (player.hitTimer <= 0) {

      player.hp -= 1;

      player.hitTimer = HIT_TIME;

      

    }

  }

  // 倒された敵を削除
  enemies = enemies.filter(
    enemy => enemy.alive
  );

}


