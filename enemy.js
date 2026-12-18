// ========================================
// 敵を作る関数（通常・ジャンプ・空中・螺旋・突進）
// ========================================

function createEnemy(x, vx, type = "normal", startY = null) {

  const w = 32;
  const h = 32;
  const y = startY ?? (floor.y - h);

  return {
    x: x,
    y: y,
    w: w,
    h: h,

    vx: vx,
    vy: 0,

    grounded: false,
    type: type,

    // ひるみ
    stunTimer: 0,
    stunDuration: 0.8,

    // ジャンプ敵
    jumpPower: 500,
    jumpTimer: 0.8,
    isGrounded: true,

    // 空中敵
    flyY: y,
    state: type === "spiral" ? "walk" : (type === "flyer" ? "fly" : "walk"),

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

    // ========================================
    // チャージャー
    // ========================================

    chargeState: "patrol",
    chargeTimer: 0,
    chargeCooldown: 1.2,

    chargeDirection: 1,
    chargeSpeed: 340,

    chargePrepareDuration: 0.65,
    chargeDuration: 0.55,
    chargeRecoverDuration: 0.45,

    alive: true
  };
}


// ========================================
// 敵の登録
// ========================================

let enemies = [];


// ========================================
// 初期配置で他の敵と重ならない位置に調整
// ========================================

function findNonOverlappingSpawnX(desiredX, width, placedEnemies) {

  let x = Math.max(40, Math.min(STAGE_W - width - 40, desiredX));
  const minGap = 44;

  for (let attempt = 0; attempt < 12; attempt++) {

    let overlapping = false;

    for (const other of placedEnemies) {

      if (!other.alive) continue;

      const dx = Math.abs(
        (x + width / 2) - (other.x + other.w / 2)
      );

      const requiredDist = (width + other.w) / 2 + minGap;

      if (dx < requiredDist) {

        overlapping = true;

        const dir = x + width / 2 < STAGE_W / 2 ? 1 : -1;

        x += dir * requiredDist;

        x = Math.max(
          40,
          Math.min(STAGE_W - width - 40, x)
        );

        break;
      }
    }

    if (!overlapping) {
      return x;
    }
  }

  return x;
}


// ========================================
// ステージごとの敵を作る
// ========================================

function resetEnemies(stage = 1) {

  enemies = [];

  const enemyCount = Math.min(2 + stage - 1, 8);

  for (let i = 0; i < enemyCount; i++) {

    const rawX =
      100 + i * (400 / Math.max(enemyCount - 1, 1));

    const vx = i % 2 === 0 ? 60 : -60;

    let type = "normal";
    let y = null;

    // ステージ2：新しい突進敵
    if (stage >= 2 && i === 2) {
      type = "charger";
    }

    if (stage >= 3 && i === 3) {
      type = "flyer";
      y = 100;
    }

    if (stage >= 4 && i === 4) {
      type = "flyer";
      y = 40;
    }

    if (stage >= 5 && i === 5) {
      type = "spiral";
      y = floor.y - 32;
    }

    const x = findNonOverlappingSpawnX(
      rawX,
      32,
      enemies
    );

    enemies.push(
      createEnemy(x, vx, type, y)
    );
  }
}




















