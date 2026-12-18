
// ========================================
// ASTRALIS：古代魔法の守護者
// 浮遊移動システム
// ========================================

let boss = null;
let bossProjectiles = [];
let bossDamagePopups = [];
let bossShakeTimer = 0;


// ========================================
// 浮遊移動の設定
// ========================================

const BOSS_WIDTH = 72;
const BOSS_HEIGHT = 84;

// 画面端から離す距離
const BOSS_SCREEN_MARGIN = 65;

// 上下の移動範囲
const BOSS_FLOAT_MIN_Y = 48;
const BOSS_FLOAT_MAX_Y = 225;

// 移動速度
const BOSS_FLOAT_SPEED = 150;

// 目標地点を変更する時間
const BOSS_TARGET_MIN_TIME = 1.4;
const BOSS_TARGET_MAX_TIME = 2.5;


// ========================================
// 画面内の出現位置を取得
// ========================================

function getBossSpawnPosition() {

  const w = BOSS_WIDTH;
  const h = BOSS_HEIGHT;

  // 画面中央に出現
  const x =
    camera.x + canvas.width / 2 - w / 2;

  const y = 120;

  return {
    x,
    y,
    w,
    h
  };

}


// ========================================
// ボスの追加要素をリセット
// ========================================

function resetBossExtras() {

  bossProjectiles = [];
  bossDamagePopups = [];
  bossShakeTimer = 0;

}


// ========================================
// ボスをリセット
// ========================================

function resetBoss() {

  boss = null;
  resetBossExtras();

}


// ========================================
// 移動先をランダムに決める
// ========================================

function chooseBossFloatTarget() {

  if (!boss) return;

  // 画面内の左右に余裕を持たせる
  boss.targetScreenX =
    BOSS_SCREEN_MARGIN +
    Math.random() *
    (canvas.width - BOSS_SCREEN_MARGIN * 2);

  // 上下の移動先
  boss.targetY =
    BOSS_FLOAT_MIN_Y +
    Math.random() *
    (BOSS_FLOAT_MAX_Y - BOSS_FLOAT_MIN_Y);

  boss.targetTimer =
    BOSS_TARGET_MIN_TIME +
    Math.random() *
    (BOSS_TARGET_MAX_TIME - BOSS_TARGET_MIN_TIME);

}


// ========================================
// ボスを出現させる
// ========================================

function spawnBoss() {

  const pos = getBossSpawnPosition();

  boss = {

    x: pos.x,
    y: -100,

    w: pos.w,
    h: pos.h,

    // 浮遊用の座標
    floatBaseY: pos.y,

    targetScreenX: canvas.width / 2,
    targetY: pos.y,

    targetTimer: 0,

    floatPhase: 0,

    // 状態
    state: "intro",
    introTimer: 1.5,

    // HP
    hp: 12,
    maxHp: 12,

    // 攻撃
    attackCooldown: 1.5,
    prepareTimer: 0,
    rangedCount: 0,

    // ダメージ演出
    hurtFlashTimer: 0,
    invulnTimer: 0,

    alive: true

  };

  chooseBossFloatTarget();

  resetBossExtras();

  return boss;

}


// ========================================
// ボスにダメージを与える
// ========================================

function damageBoss(amount = 1) {

  if (
    !boss ||
    !boss.alive ||
    boss.state === "intro" ||
    boss.invulnTimer > 0
  ) {
    return;
  }

  boss.hp = Math.max(0, boss.hp - amount);

  boss.hurtFlashTimer = 0.16;
  boss.invulnTimer = 0.25;

  bossShakeTimer = 0.22;

  const cx = boss.x + boss.w / 2;
  const cy = boss.y + boss.h / 2;

  if (typeof createDefeatEffect === "function") {
    createDefeatEffect(cx, cy);
  }

  if (typeof triggerHitStop === "function") {
    triggerHitStop(0.06);
  }

  bossDamagePopups.push({

    x: cx,
    y: boss.y - 10,

    vy: -55,

    text: "-" + amount,

    life: 0.7,
    maxLife: 0.7

  });

  if (boss.hp <= 0) {
    defeatBoss();
  }

}


// ========================================
// ボスを倒す
// ========================================

function defeatBoss() {

  if (!boss || !boss.alive) return;

  const cx = boss.x + boss.w / 2;
  const cy = boss.y + boss.h / 2;

  boss.alive = false;

  bossProjectiles = [];

  bossShakeTimer = 0.3;

  if (typeof createDefeatEffect === "function") {
    createDefeatEffect(cx, cy);
  }

  if (typeof triggerHitStop === "function") {
    triggerHitStop(0.15);
  }

  if (typeof addCombo === "function") {
    addCombo();
  }

  if (typeof score === "number") {
    score += (typeof combo === "number" ? combo : 1) * 10;
  }

  if (typeof tryDropHealItem === "function") {
    tryDropHealItem(cx, cy, true);
  }

  boss = null;

}


// ========================================
// ボスの移動補助
// ========================================

function moveBossToward(current, target, speed, dt) {

  const difference = target - current;

  const maxMove = speed * dt;

  if (Math.abs(difference) <= maxMove) {
    return target;
  }

  return current + Math.sign(difference) * maxMove;

}


// ========================================
// 浮遊移動
// ========================================

function updateBossFloat(dt) {

  if (!boss) return;

  // 移動先の変更タイマー
  boss.targetTimer -= dt;

  // 目標に近づいたら次の目標を決める
  const targetWorldX =
    camera.x +
    boss.targetScreenX -
    boss.w / 2;

  const closeX =
    Math.abs(boss.x - targetWorldX) < 12;

  const closeY =
    Math.abs(boss.floatBaseY - boss.targetY) < 12;

  if (
    boss.targetTimer <= 0 ||
    (closeX && closeY)
  ) {
    chooseBossFloatTarget();
  }

  // カメラに合わせて目標座標を更新
  const targetX =
    camera.x +
    boss.targetScreenX -
    boss.w / 2;

  // 左右に移動
  boss.x = moveBossToward(
    boss.x,
    targetX,
    BOSS_FLOAT_SPEED,
    dt
  );

  // 上下に移動
  boss.floatBaseY = moveBossToward(
    boss.floatBaseY,
    boss.targetY,
    BOSS_FLOAT_SPEED * 0.75,
    dt
  );

  // 浮遊する揺れ
  boss.floatPhase += dt * 2.5;

  const floatOffset =
    Math.sin(boss.floatPhase) * 7;

  boss.y = boss.floatBaseY + floatOffset;

  // 画面外に出ないように制限
  const minX = camera.x + 25;

  const maxX =
    camera.x + canvas.width - boss.w - 25;

  boss.x = Math.max(
    minX,
    Math.min(maxX, boss.x)
  );

  // 上下も画面内に制限
  boss.y = Math.max(
    25,
    Math.min(canvas.height - boss.h - 35, boss.y)
  );

}


// ========================================
// 3方向の魔法弾を発射
// ========================================

function fireBossRangedAttack() {

  if (!boss || !boss.alive) return;

  const cx = boss.x + boss.w / 2;
  const cy = boss.y + boss.h / 2;

  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;

  const baseAngle =
    Math.atan2(pcy - cy, pcx - cx);

  const spreadAngles = [-0.22, 0, 0.22];

  for (const offset of spreadAngles) {

    const angle = baseAngle + offset;

    const speed = 235;

    bossProjectiles.push({

      x: cx - 7,
      y: cy - 7,

      w: 14,
      h: 14,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      life: 3.5,

      alive: true

    });

  }

}


// ========================================
// ボスの弾を更新
// ========================================

function updateBossProjectiles(dt) {

  for (const proj of bossProjectiles) {

    if (!proj.alive) continue;

    proj.x += proj.vx * dt;
    proj.y += proj.vy * dt;

    proj.life -= dt;

    if (
      proj.life <= 0 ||
      proj.x < -40 ||
      proj.x > STAGE_W + 40 ||
      proj.y < -40 ||
      proj.y > floor.y + 20
    ) {

      proj.alive = false;
      continue;

    }

    // プレイヤーとの当たり判定
    if (
      player.hitTimer <= 0 &&
      aabb(player, proj)
    ) {

      proj.alive = false;

      player.hp -= 1;
      player.hitTimer = HIT_TIME;

    }

  }

  bossProjectiles =
    bossProjectiles.filter(p => p.alive);

}


// ========================================
// ダメージ表示・画面揺れを更新
// ========================================

function updateBossPopups(dt) {

  for (const pop of bossDamagePopups) {

    pop.y += pop.vy * dt;

    pop.vy *= 0.92;

    pop.life -= dt;

  }

  bossDamagePopups =
    bossDamagePopups.filter(p => p.life > 0);

  if (bossShakeTimer > 0) {

    bossShakeTimer = Math.max(
      0,
      bossShakeTimer - dt
    );

  }

}


// ========================================
// ボスの更新
// ========================================

function updateBoss(dt) {

  updateBossProjectiles(dt);
  updateBossPopups(dt);

  if (!boss || !boss.alive) return;

  // ダメージ演出のタイマー
  if (boss.hurtFlashTimer > 0) {

    boss.hurtFlashTimer = Math.max(
      0,
      boss.hurtFlashTimer - dt
    );

  }

  if (boss.invulnTimer > 0) {

    boss.invulnTimer = Math.max(
      0,
      boss.invulnTimer - dt
    );

  }


  // ------------------------------------
  // 登場演出
  // ------------------------------------

  if (boss.state === "intro") {

    boss.introTimer -= dt;

    const progress =
      1 - Math.max(0, boss.introTimer) / 1.5;

    const easeOut =
      1 - Math.pow(1 - progress, 3);

    const startY = -100;
    const endY = 120;

    boss.x =
      camera.x + canvas.width / 2 - boss.w / 2;

    boss.y =
      startY + (endY - startY) * easeOut;

    boss.floatBaseY = boss.y;

    if (boss.introTimer <= 0) {

      boss.y = endY;
      boss.floatBaseY = endY;

      boss.state = "float";

      boss.attackCooldown = 1.5;

      chooseBossFloatTarget();

      bossShakeTimer = 0.18;

    }

    return;

  }


  // ------------------------------------
  // 浮遊中
  // ------------------------------------

  updateBossFloat(dt);


  // ------------------------------------
  // 遠距離攻撃の準備
  // ------------------------------------

  if (boss.state === "ranged_prepare") {

    boss.prepareTimer -= dt;

    if (boss.prepareTimer <= 0) {

      fireBossRangedAttack();

      boss.state = "float";

      boss.attackCooldown = 1.8;

    }

    return;

  }


  // ------------------------------------
  // 攻撃タイマー
  // ------------------------------------

  if (boss.state === "float") {

    boss.attackCooldown -= dt;

    if (boss.attackCooldown <= 0) {

      boss.state = "ranged_prepare";

      boss.prepareTimer = 0.65;

    }

  }

}


// ========================================
// プレイヤーとボスの当たり判定
// ========================================

function collideWithBoss(prevBottom) {

  if (!boss || !boss.alive) return;

  if (!aabb(player, boss)) return;

  // 登場中は当たり判定なし
  if (boss.state === "intro") return;

  const stompRange = 20;

  const isStomping =
    player.vy > 0 &&
    prevBottom <= boss.y + stompRange &&
    player.y + player.h >= boss.y;

  if (isStomping) {

    // 踏んだら跳ね返る
    player.vy = -JUMP_SPEED * 0.72;

    player.jumpsLeft = MAX_JUMPS;

    damageBoss(1);

  } else if (player.hitTimer <= 0) {

    player.hp -= 1;

    player.hitTimer = HIT_TIME;

  }

}


// ========================================
// ASTRALIS 本体の描画
// ========================================

function drawBoss() {

  if (!boss || !boss.alive) return;

  const cx = boss.x + boss.w / 2;
  const cy = boss.y + boss.h / 2;

  const time = boss.floatPhase || 0;

  ctx.save();

  // ------------------------------------
  // 登場演出
  // ------------------------------------

  if (boss.state === "intro") {

    ctx.strokeStyle = "rgba(120, 240, 255, 0.8)";

    ctx.lineWidth = 2;

    ctx.setLineDash([6, 6]);

    ctx.beginPath();

    ctx.arc(
      cx,
      boss.y + boss.h + 12,
      38,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    ctx.setLineDash([]);

    ctx.fillStyle = "#ffe7a3";

    ctx.font = "bold 16px serif";

    ctx.textAlign = "center";

    ctx.fillText(
      "ANCIENT GUARDIAN",
      cx,
      boss.y - 18
    );

  }


  // ------------------------------------
  // ダメージ時の白い点滅
  // ------------------------------------

  if (boss.hurtFlashTimer > 0) {

    ctx.globalAlpha = 0.65;

  }


  // ------------------------------------
  // 魔法の輪
  // ------------------------------------

  ctx.save();

  ctx.translate(cx, cy);

  ctx.rotate(time * 0.35);

  ctx.strokeStyle = "rgba(112, 232, 255, 0.7)";

  ctx.lineWidth = 2;

  ctx.shadowColor = "#68eaff";

  ctx.shadowBlur = 14;

  ctx.beginPath();

  ctx.ellipse(
    0,
    0,
    49,
    23,
    0,
    0,
    Math.PI * 2
  );

  ctx.stroke();

  ctx.restore();


  // ------------------------------------
  // 左右の浮遊する装飾
  // ------------------------------------

  const armOffset =
    Math.sin(time * 1.8) * 5;

  ctx.fillStyle = "#c7d9df";

  ctx.shadowColor = "#8ceeff";

  ctx.shadowBlur = 12;

  ctx.beginPath();

  ctx.moveTo(
    boss.x + 7,
    cy - 15 + armOffset
  );

  ctx.lineTo(
    boss.x - 9,
    cy - 25 + armOffset
  );

  ctx.lineTo(
    boss.x - 5,
    cy + 17 + armOffset
  );

  ctx.lineTo(
    boss.x + 13,
    cy + 24 + armOffset
  );

  ctx.closePath();

  ctx.fill();


  ctx.beginPath();

  ctx.moveTo(
    boss.x + boss.w - 7,
    cy - 15 - armOffset
  );

  ctx.lineTo(
    boss.x + boss.w + 9,
    cy - 25 - armOffset
  );

  ctx.lineTo(
    boss.x + boss.w + 5,
    cy + 17 - armOffset
  );

  ctx.lineTo(
    boss.x + boss.w - 13,
    cy + 24 - armOffset
  );

  ctx.closePath();

  ctx.fill();


  // ------------------------------------
  // 本体：古代の石の外装
  // ------------------------------------

  ctx.fillStyle =
    boss.hurtFlashTimer > 0
      ? "#ffffff"
      : "#dce5df";

  ctx.strokeStyle = "#9fb7bc";

  ctx.lineWidth = 2;

  ctx.shadowColor = "#7beaff";

  ctx.shadowBlur = 12;

  ctx.beginPath();

  ctx.moveTo(cx, boss.y + 3);

  ctx.lineTo(
    boss.x + boss.w - 9,
    boss.y + 23
  );

  ctx.lineTo(
    boss.x + boss.w - 5,
    boss.y + boss.h - 15
  );

  ctx.lineTo(
    cx,
    boss.y + boss.h
  );

  ctx.lineTo(
    boss.x + 5,
    boss.y + boss.h - 15
  );

  ctx.lineTo(
    boss.x + 9,
    boss.y + 23
  );

  ctx.closePath();

  ctx.fill();

  ctx.stroke();


  // ------------------------------------
  // 顔の紋様
  // ------------------------------------

  ctx.shadowBlur = 8;

  ctx.strokeStyle = "#78949f";

  ctx.lineWidth = 2;

  ctx.beginPath();

  ctx.moveTo(cx - 15, boss.y + 27);

  ctx.lineTo(cx, boss.y + 18);

  ctx.lineTo(cx + 15, boss.y + 27);

  ctx.stroke();


  // ------------------------------------
  // 中央の魔法結晶
  // ------------------------------------

  const crystalPulse =
    1 + Math.sin(time * 3) * 0.12;

  ctx.save();

  ctx.translate(cx, cy);

  ctx.scale(crystalPulse, crystalPulse);

  ctx.fillStyle = "#a7f4ff";

  ctx.shadowColor = "#51ddff";

  ctx.shadowBlur = 24;

  ctx.beginPath();

  ctx.moveTo(0, -19);

  ctx.lineTo(12, -2);

  ctx.lineTo(0, 20);

  ctx.lineTo(-12, -2);

  ctx.closePath();

  ctx.fill();

  ctx.strokeStyle = "#ffffff";

  ctx.lineWidth = 1.5;

  ctx.stroke();

  ctx.restore();


  // ------------------------------------
  // 紫色の小さな装飾
  // ------------------------------------

  ctx.fillStyle = "#c7a5ff";

  ctx.shadowColor = "#a77aff";

  ctx.shadowBlur = 12;

  for (let i = 0; i < 4; i++) {

    const angle =
      time * 0.8 + i * Math.PI / 2;

    const px =
      cx + Math.cos(angle) * 35;

    const py =
      cy + Math.sin(angle) * 24;

    ctx.beginPath();

    ctx.arc(px, py, 3, 0, Math.PI * 2);

    ctx.fill();

  }


  // ------------------------------------
  // 攻撃準備中の魔力
  // ------------------------------------

  if (boss.state === "ranged_prepare") {

    ctx.strokeStyle = "#ffffff";

    ctx.lineWidth = 2;

    ctx.shadowColor = "#a5f4ff";

    ctx.shadowBlur = 22;

    ctx.beginPath();

    ctx.arc(
      cx,
      cy,
      43 + Math.sin(time * 8) * 5,
      0,
      Math.PI * 2
    );

    ctx.stroke();

  }


  // ------------------------------------
  // 名前
  // ------------------------------------

  ctx.globalAlpha = 1;

  ctx.fillStyle = "#e8faff";

  ctx.shadowColor = "#69eaff";

  ctx.shadowBlur = 12;

  ctx.font = "bold 13px serif";

  ctx.textAlign = "center";

  ctx.fillText(
    "ASTRALIS",
    cx,
    boss.y - 10
  );

  ctx.restore();

}


// ========================================
// ボスの弾・ダメージ表示
// ========================================

function drawBossExtras() {

  // ------------------------------------
  // 魔法弾
  // ------------------------------------

  for (const proj of bossProjectiles) {

    ctx.save();

    const cx = proj.x + proj.w / 2;
    const cy = proj.y + proj.h / 2;

    ctx.fillStyle = "#a5f4ff";

    ctx.shadowColor = "#65eaff";

    ctx.shadowBlur = 18;

    ctx.beginPath();

    ctx.arc(
      cx,
      cy,
      proj.w / 2,
      0,
      Math.PI * 2
    );

    ctx.fill();

    ctx.strokeStyle = "#ffffff";

    ctx.lineWidth = 1;

    ctx.stroke();

    ctx.restore();

  }


  // ------------------------------------
  // ダメージ表示
  // ------------------------------------

  for (const pop of bossDamagePopups) {

    const alpha =
      Math.max(0, pop.life / pop.maxLife);

    ctx.save();

    ctx.globalAlpha = alpha;

    ctx.fillStyle = "#ffe7a3";

    ctx.strokeStyle = "#173044";

    ctx.lineWidth = 3;

    ctx.font = "bold 18px sans-serif";

    ctx.textAlign = "center";

    ctx.strokeText(
      pop.text,
      pop.x,
      pop.y
    );

    ctx.fillText(
      pop.text,
      pop.x,
      pop.y
    );

    ctx.restore();

  }

}


// ========================================
// ボスHPバー
// ========================================

function drawBossHud() {

  if (!boss || !boss.alive) return;

  const barW = 280;
  const barH = 14;

  const x = (canvas.width - barW) / 2;
  const y = 20;

  ctx.save();

  ctx.fillStyle = "rgba(12, 24, 43, 0.82)";

  ctx.fillRect(
    x - 8,
    y - 16,
    barW + 16,
    barH + 34
  );

  ctx.strokeStyle = "#d9bd7b";

  ctx.lineWidth = 1.5;

  ctx.strokeRect(
    x - 8,
    y - 16,
    barW + 16,
    barH + 34
  );

  ctx.fillStyle = "#a5f4ff";

  ctx.font = "bold 11px serif";

  ctx.textAlign = "center";

  ctx.fillText(
    "✧ ASTRALIS - ANCIENT GUARDIAN ✧",
    canvas.width / 2,
    y - 3
  );

  // HPバー背景
  ctx.fillStyle = "rgba(0, 0, 0, 0.65)";

  ctx.fillRect(
    x,
    y + 4,
    barW,
    barH
  );

  // HPバー
  const rate = Math.max(
    0,
    Math.min(1, boss.hp / boss.maxHp)
  );

  ctx.fillStyle =
    rate <= 0.35 ? "#b78cff" : "#69dff0";

  ctx.fillRect(
    x,
    y + 4,
    barW * rate,
    barH
  );

  // 枠
  ctx.strokeStyle = "#f5dfa9";

  ctx.lineWidth = 1;

  ctx.strokeRect(
    x,
    y + 4,
    barW,
    barH
  );

  // HP数値
  ctx.fillStyle = "#ffffff";

  ctx.font = "bold 10px monospace";

  ctx.fillText(
    `HP ${Math.max(0, boss.hp)} / ${boss.maxHp}`,
    canvas.width / 2,
    y + 30
  );

  ctx.restore();

}
