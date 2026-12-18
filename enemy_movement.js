// ========================================
// 螺旋攻撃を開始する関数
// ========================================

function startSpiralAttack(enemy) {

  const enemyCenterX = enemy.x + enemy.w / 2;
  const playerCenterX = player.x + player.w / 2;

  enemy.spiralCenterX = playerCenterX;

  enemy.spiralStartRadius = Math.abs(
    enemyCenterX - playerCenterX
  );

  enemy.spiralStartAngle =
    enemyCenterX >= playerCenterX ? 0 : Math.PI;

  enemy.spiralDirection =
    Math.random() < 0.5 ? 1 : -1;

  enemy.spiralStartY = enemy.y;
  enemy.spiralRiseTimer = 0;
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

function moveEnemyX(enemy, dt) {

  const previousX = enemy.x;

  enemy.x += enemy.vx * dt;

  for (const block of blocksOf()) {

    const overlapY =
      enemy.y < block.y + block.h &&
      enemy.y + enemy.h > block.y;

    if (!overlapY) continue;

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

  if (enemy.x < 0) {
    enemy.x = 0;
    enemy.vx = Math.abs(enemy.vx);
  }

  if (enemy.x + enemy.w > STAGE_W) {
    enemy.x = STAGE_W - enemy.w;
    enemy.vx = -Math.abs(enemy.vx);
  }
}


function moveEnemyY(enemy, dt) {

  const previousY = enemy.y;

  enemy.vy += GRAVITY * dt;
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

    if (
      enemy.vy >= 0 &&
      previousY + enemy.h <= block.y + 4
    ) {
      enemy.y = block.y - enemy.h;
      enemy.vy = 0;
      enemy.grounded = true;
    }
    else if (
      enemy.vy < 0 &&
      previousY >= block.y + block.h - 4
    ) {
      enemy.y = block.y + block.h;
      enemy.vy = 0;
    }
  }
}


function moveGroundEnemy(enemy, dt) {

  moveEnemyX(enemy, dt);
  moveEnemyY(enemy, dt);
}

// ========================================
// チャージャー専用：敵を連鎖的に押し出す
// ========================================

function planEnemyPush(enemy, direction, distance, plans, visiting) {

  if (visiting.has(enemy)) {
    return false;
  }

  visiting.add(enemy);

  const currentX = plans.has(enemy)
    ? plans.get(enemy)
    : enemy.x;

  const targetX = currentX + direction * distance;

  // ステージ外には出さない
  if (
    targetX < 0 ||
    targetX + enemy.w > STAGE_W
  ) {
    visiting.delete(enemy);
    return false;
  }

  // ブロックにめり込まないか確認
  for (const block of blocksOf()) {

    const overlapY =
      enemy.y < block.y + block.h &&
      enemy.y + enemy.h > block.y;

    const overlapX =
      targetX < block.x + block.w &&
      targetX + enemy.w > block.x;

    if (overlapX && overlapY) {
      visiting.delete(enemy);
      return false;
    }
  }

  // 移動先を仮登録
  plans.set(enemy, targetX);

  // 移動先にいる敵も押し出す
  for (const other of enemies) {

    if (!other.alive || other === enemy) continue;

    const otherX = plans.has(other)
      ? plans.get(other)
      : other.x;

    const overlapY =
      enemy.y < other.y + other.h &&
      enemy.y + enemy.h > other.y;

    if (!overlapY) continue;

    const overlapX =
      targetX < otherX + other.w &&
      targetX + enemy.w > otherX;

    if (!overlapX) continue;

    let pushAmount;

    if (direction > 0) {
      pushAmount = targetX + enemy.w - otherX;
    } else {
      pushAmount = otherX + other.w - targetX;
    }

    if (
      !planEnemyPush(
        other,
        direction,
        pushAmount + 0.5,
        plans,
        visiting
      )
    ) {
      visiting.delete(enemy);
      return false;
    }
  }

  visiting.delete(enemy);

  return true;
}


// ========================================
// チャージャーの細かい移動処理
// ========================================

function moveChargerWithPush(enemy, dt) {

  const totalDistance = enemy.vx * dt;

  if (totalDistance === 0) {
    moveEnemyY(enemy, dt);
    return;
  }

  const direction = Math.sign(totalDistance);

  // 1回の移動を最大4pxに分割
  const steps = Math.max(
    1,
    Math.ceil(Math.abs(totalDistance) / 4)
  );

  const stepDistance =
    Math.abs(totalDistance) / steps;

  for (let i = 0; i < steps; i++) {

    // 壁にぶつかったら破壊する
    const nextX =
      enemy.x + direction * stepDistance;

    breakWallsForCharger(enemy, nextX);

    const plans = new Map();
    const success = planEnemyPush(
      enemy,
      direction,
      stepDistance,
      plans,
      new Set()
    );

    // 押し出せない場合は突撃を終了
    if (!success) {

      enemy.chargeState = "recover";
      enemy.chargeTimer = enemy.chargeRecoverDuration;
      enemy.vx = 0;

      break;
    }

    // 全員の移動を確定
    for (const [target, newX] of plans) {

      target.x = newX;

      // 通常敵とジャンプ敵には押し出された勢いを与える
      if (
        target !== enemy &&
        (target.type === "normal" || target.type === "jumper")
      ) {
        target.vx =
          direction * Math.max(Math.abs(target.vx), 100);
      }
    }
  }

  moveEnemyY(enemy, dt);
}

// ========================================
// チャージャーの更新
// ========================================

function updateCharger(enemy, dt) {

  // ------------------------------
  // 通常移動
  // ------------------------------

  if (enemy.chargeState === "patrol") {

    moveGroundEnemy(enemy, dt);

    if (enemy.chargeCooldown > 0) {
      enemy.chargeCooldown -= dt;
    }

    const enemyCenterX = enemy.x + enemy.w / 2;
    const playerCenterX = player.x + player.w / 2;

    const enemyCenterY = enemy.y + enemy.h / 2;
    const playerCenterY = player.y + player.h / 2;

    const distanceX = Math.abs(
      playerCenterX - enemyCenterX
    );

    const distanceY = Math.abs(
      playerCenterY - enemyCenterY
    );

    // プレイヤーが近づいたら突進準備
    if (
      enemy.chargeCooldown <= 0 &&
      distanceX < 220 &&
      distanceY < 100 &&
      enemy.grounded
    ) {

      enemy.chargeDirection =
        playerCenterX >= enemyCenterX ? 1 : -1;

      enemy.vx = 0;

      enemy.chargeState = "prepare";
      enemy.chargeTimer = enemy.chargePrepareDuration;
    }
  }

  // ------------------------------
  // 突進準備
  // ------------------------------

  else if (enemy.chargeState === "prepare") {

    enemy.vx = 0;

    moveEnemyY(enemy, dt);

    enemy.chargeTimer -= dt;

    if (enemy.chargeTimer <= 0) {

      enemy.chargeState = "charge";
      enemy.chargeTimer = enemy.chargeDuration;

      enemy.vx =
        enemy.chargeDirection * enemy.chargeSpeed;
    }
  }

  // ------------------------------
  // 突進
  // ------------------------------

else if (enemy.chargeState === "charge") {

  moveChargerWithPush(enemy, dt);

  // 押し出せずにrecoverへ移行した場合は
  // 突撃時間の更新を行わない
  if (enemy.chargeState !== "charge") {
    return;
  }

  enemy.chargeTimer -= dt;

  if (enemy.chargeTimer <= 0) {

    enemy.chargeState = "recover";
    enemy.chargeTimer = enemy.chargeRecoverDuration;

    enemy.vx = enemy.chargeDirection * 60;
  }
}

  // ------------------------------
  // 突進後の隙
  // ------------------------------

  else if (enemy.chargeState === "recover") {

    moveGroundEnemy(enemy, dt);

    enemy.chargeTimer -= dt;

    if (enemy.chargeTimer <= 0) {

      enemy.chargeState = "patrol";
      enemy.chargeCooldown = 1.2;

      enemy.vx = enemy.chargeDirection * 60;
    }
  }
}

// ========================================
// 敵同士が重ならないように分離する処理
// ========================================

function separateEnemies(dt) {

  const pushSpeed = 140;

  for (let i = 0; i < enemies.length; i++) {

    const a = enemies[i];

    if (!a.alive) continue;

    const aBusy =
      a.state === "dive" ||
      a.state === "spiral" ||
      a.state === "rise" ||
      (a.type === "charger" && a.chargeState === "charge");

    for (let j = i + 1; j < enemies.length; j++) {

      const b = enemies[j];

      if (!b.alive) continue;

      const bBusy =
        b.state === "dive" ||
        b.state === "spiral" ||
        b.state === "rise" ||
        (b.type === "charger" && b.chargeState === "charge");

      if (aBusy && bBusy) continue;

      if (!aabb(a, b)) continue;

      const aCenterX = a.x + a.w / 2;
      const bCenterX = b.x + b.w / 2;

      const overlapX =
        Math.min(a.x + a.w, b.x + b.w) -
        Math.max(a.x, b.x);

      const overlapY =
        Math.min(a.y + a.h, b.y + b.h) -
        Math.max(a.y, b.y);

      if (overlapX <= overlapY) {

        const pushDir = aCenterX <= bCenterX ? -1 : 1;

        const moveAmount = Math.min(
          overlapX * 0.6,
          pushSpeed * dt
        );

        if (!aBusy) {
          a.x += pushDir * moveAmount;
          a.x = Math.max(0, Math.min(STAGE_W - a.w, a.x));
          a.vx = pushDir * Math.abs(a.vx || 100);
        }

        if (!bBusy) {
          b.x -= pushDir * moveAmount;
          b.x = Math.max(0, Math.min(STAGE_W - b.w, b.x));
          b.vx = -pushDir * Math.abs(b.vx || 100);
        }
      } else {

        const aCenterY = a.y + a.h / 2;
        const bCenterY = b.y + b.h / 2;

        const dirY = aCenterY <= bCenterY ? -1 : 1;

        const moveY = Math.min(
          overlapY * 0.5,
          pushSpeed * dt
        );

        if (!aBusy && a.type === "flyer" && a.state === "fly") {
          a.flyY = Math.max(
            30,
            Math.min(floor.y - a.h - 40, a.flyY + dirY * moveY)
          );

          a.y = a.flyY;
        }

        if (!bBusy && b.type === "flyer" && b.state === "fly") {
          b.flyY = Math.max(
            30,
            Math.min(floor.y - b.h - 40, b.flyY - dirY * moveY)
          );

          b.y = b.flyY;
        }
      }
    }
  }
}


// ========================================
// 通常敵の更新処理
// ========================================

function updateEnemies(dt) {

  for (const enemy of enemies) {

    if (!enemy.alive) continue;

    // --------------------------------
    // ひるみ中
    // --------------------------------

    if (enemy.stunTimer > 0) {

      enemy.stunTimer -= dt;

      if (enemy.stunTimer < 0) {
        enemy.stunTimer = 0;
      }

      // ひるみ中は行動しない
      if (enemy.stunTimer > 0) {
        continue;
      }
    }

    // --------------------------------
    // チャージャー
    // --------------------------------

    if (enemy.type === "charger") {

      updateCharger(enemy, dt);

      continue;
    }

    // --------------------------------
    // 螺旋敵
    // --------------------------------

    if (enemy.type === "spiral") {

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

      if (enemy.state === "walk") {

        moveGroundEnemy(enemy, dt);

        if (isEnemyOnScreen(enemy) && enemy.grounded) {
          enemy.attackTimer -= dt;
        }

        const enemyCenterX = enemy.x + enemy.w / 2;
        const playerCenterX = player.x + player.w / 2;

        const distanceX = Math.abs(
          enemyCenterX - playerCenterX
        );

        if (
          isEnemyOnScreen(enemy) &&
          distanceX >= 100 &&
          enemy.attackTimer <= 0 &&
          enemy.grounded
        ) {
          startSpiralAttack(enemy);
        }
      }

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

      if (
        enemy.state !== "fly" &&
        !isEnemyOnScreen(enemy)
      ) {
        enemy.state = "fly";
        enemy.attackTimer = enemy.attackInterval;
        enemy.y = enemy.flyY;

        continue;
      }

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

      else if (enemy.state === "prepare") {

        enemy.prepareTimer -= dt;

        if (enemy.prepareTimer <= 0) {

          enemy.startX = enemy.x;
          enemy.startY = enemy.y;

          enemy.diveTimer = 0;
          enemy.state = "dive";
        }
      }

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

        if (t >= 1 && enemy.state === "dive") {

          enemy.y = groundY;
          enemy.state = "return";
        }
      }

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
          enemy.jumpTimer = 0.8;
        }
      }
    }

    moveEnemyY(enemy, dt);
  }

  separateEnemies(dt);
}
