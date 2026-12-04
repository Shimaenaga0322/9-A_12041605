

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
// 敵の更新処理
// ========================================

function updateEnemies(dt) {

  for (const enemy of enemies) {

    // --------------------------------
    // 螺旋敵
    // --------------------------------

    if (enemy.type === "spiral") {

      const groundY = floor.y - enemy.h;

      // --------------------------------
      // 通常移動
      // --------------------------------

      if (enemy.state === "walk") {

        // 地面を歩く
        enemy.x += enemy.vx * dt;

        if (enemy.x < 0) {
          enemy.x = 0;
          enemy.vx = -enemy.vx;
        }

        if (enemy.x + enemy.w > canvas.width) {
          enemy.x = canvas.width - enemy.w;
          enemy.vx = -enemy.vx;
        }

        // 攻撃までの時間
        enemy.attackTimer -= dt;

        // プレイヤーとのX座標の距離
        const enemyCenterX = enemy.x + enemy.w / 2;
        const playerCenterX = player.x + player.w / 2;

        const distanceX = Math.abs(
          enemyCenterX - playerCenterX
        );

        // 100px以上離れていたら攻撃
        if (
          distanceX >= 100 &&
          enemy.attackTimer <= 0
        ) {

          startSpiralAttack(enemy);

        }

      }

      // --------------------------------
      // 上昇
      // --------------------------------

      else if (enemy.state === "rise") {

        enemy.spiralRiseTimer += dt;

        const t = Math.min(
          enemy.spiralRiseTimer / enemy.spiralRiseDuration,
          1
        );

        // 地面から上昇
        enemy.y =
          enemy.spiralStartY -
          enemy.spiralRiseHeight * t;

        // 上昇終了
        if (t >= 1) {

          enemy.spiralTimer = 0;

          enemy.state = "spiral";

        }

      }

      // --------------------------------
      // 4周しながら螺旋降下
      // --------------------------------

      else if (enemy.state === "spiral") {

        enemy.spiralTimer += dt;

        // 進行度 0～1
        const progress = Math.min(
          enemy.spiralTimer / enemy.spiralDuration,
          1
        );

        // 半径を徐々に小さくする
        const radius =
          enemy.spiralStartRadius * (1 - progress);

        // 4周する角度
        const angle =
          enemy.spiralStartAngle +
          enemy.spiralDirection *
          progress * Math.PI * 8;

        // X座標
        enemy.x =
          enemy.spiralCenterX +
          Math.cos(angle) * radius -
          enemy.w / 2;

        // Y座標
        // 上昇した位置から地面まで降りる
        const spiralStartY =
          enemy.spiralStartY -
          enemy.spiralRiseHeight;

        enemy.y =
          spiralStartY +
          (groundY - spiralStartY) * progress;

        // 降下終了
        if (progress >= 1) {

          enemy.y = groundY;

          enemy.state = "walk";

          // 次の攻撃までの待ち時間
          enemy.attackTimer = enemy.attackInterval;

        }

      }

      continue;
    }


    // --------------------------------
    // 空中敵
    // --------------------------------

    if (enemy.type === "flyer") {

      if (enemy.state === "fly") {

        enemy.x += enemy.vx * dt;

        if (enemy.x < 0) {
          enemy.x = 0;
          enemy.vx = -enemy.vx;
        }

        if (enemy.x + enemy.w > canvas.width) {
          enemy.x = canvas.width - enemy.w;
          enemy.vx = -enemy.vx;
        }

        enemy.attackTimer -= dt;

        if (enemy.attackTimer <= 0) {

          enemy.targetX = player.x + player.w / 2;

          enemy.targetX = Math.max(
            enemy.w / 2,
            Math.min(canvas.width - enemy.w / 2, enemy.targetX)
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

        if (t >= 1) {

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

    enemy.x += enemy.vx * dt;

    if (enemy.x < 0) {
      enemy.x = 0;
      enemy.vx = -enemy.vx;
    }

    if (enemy.x + enemy.w > canvas.width) {
      enemy.x = canvas.width - enemy.w;
      enemy.vx = -enemy.vx;
    }


    // ジャンプ敵
    if (enemy.type === "jumper") {

      if (enemy.isGrounded) {

        enemy.jumpTimer -= dt;

        if (enemy.jumpTimer <= 0) {

          enemy.vy = -enemy.jumpPower;
          enemy.isGrounded = false;

        }

      } else {

        enemy.vy += GRAVITY * dt;
        enemy.y += enemy.vy * dt;

        const groundY = floor.y - enemy.h;

        if (enemy.y >= groundY) {

          enemy.y = groundY;
          enemy.vy = 0;
          enemy.isGrounded = true;
          enemy.jumpTimer = 0.5;

        }

      }

    }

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

    // すでに倒した敵は無視
    if (!enemy.alive) {
      continue;
    }

    // 上から踏んだ場合
    if (
      aabb(player, enemy) &&
      prevBottom <= enemy.y &&
      player.vy > 0
    ) {

      enemy.alive = false;

      player.vy = -JUMP_SPEED / 2;

      score++;

      // 敵を倒したことを回復システムに通知
      registerEnemyDefeat();

    }

    // 横からぶつかった場合
    else if (
      aabb(player, enemy) &&
      player.hitTimer <= 0
    ) {

      player.hp -= 1;

      player.hitTimer = HIT_TIME;

      applyHealingCharges();

    }

  }

  // 倒された敵を削除
  enemies = enemies.filter(
    (enemy) => enemy.alive
  );

}
