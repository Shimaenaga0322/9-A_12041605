// ========================================
// 回復アイテム
// ========================================

let healItems = [];
let healEffects = [];

const HEAL_DROP_RATE = 0.20;
const MAX_HEAL_ITEMS = 5;
const HEAL_ITEM_LIFE = 15;

// ========================================
// 回復アイテムを出現させる
// ========================================

function spawnHealItem(x, y) {

  if (healItems.length >= MAX_HEAL_ITEMS) {
    return;
  }

  healItems.push({

    x: x - 11,
    y: y - 11,

    w: 22,
    h: 22,

    baseY: y - 11,

    phase: Math.random() * Math.PI * 2,

    life: HEAL_ITEM_LIFE,

    alive: true

  });

}


// ========================================
// 回復アイテムのドロップ判定
// ========================================

function tryDropHealItem(x, y, guaranteed = false) {

  if (healItems.length >= MAX_HEAL_ITEMS) {
    return;
  }

  if (guaranteed || Math.random() < HEAL_DROP_RATE) {
    spawnHealItem(x, y);
  }

}


// ========================================
// 回復エフェクトを作る
// ========================================

function createHealEffect(x, y) {

  healEffects.push({

    x: x,
    y: y,

    life: 1.2,
    maxLife: 1.2,

    particles: Array.from({ length: 24 }, () => {

      const angle = Math.random() * Math.PI * 2;
      const speed = 30 + Math.random() * 110;

      return {

        x: 0,
        y: 0,

        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,

        size: 2 + Math.random() * 3

      };

    })

  });

}


// ========================================
// 回復アイテムの更新・取得判定
// ========================================

function updateHealItems(dt) {

  for (const item of healItems) {

    item.life -= dt;
    item.phase += dt * 2.5;

    item.y = item.baseY + Math.sin(item.phase) * 5;

    if (item.life <= 0) {
      item.alive = false;
      continue;
    }

    if (player.hp >= MAX_HP) {
      continue;
    }

    if (aabb(player, item)) {

      item.alive = false;

      player.hp = Math.min(
        player.hp + 1,
        MAX_HP
      );

      createHealEffect(
        player.x + player.w / 2,
        player.y + player.h / 2
      );

    }

  }

  healItems = healItems.filter(
    item => item.alive
  );

}


// ========================================
// 回復アイテムの描画
// ========================================

function drawHealItems() {

  for (const item of healItems) {

    ctx.save();

    const cx = item.x + item.w / 2;
    const cy = item.y + item.h / 2;

    const pulse = 1 + Math.sin(item.phase * 2) * 0.12;

    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    ctx.shadowColor = "#75eaff";
    ctx.shadowBlur = 18;

    ctx.strokeStyle = "#75eaff";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowColor = "#ffe7a3";
    ctx.shadowBlur = 12;

    ctx.strokeStyle = "#ffe7a3";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ff829f";

    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-13, -2, -5, -10, 0, -4);
    ctx.bezierCurveTo(5, -10, 13, -2, 0, 6);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.shadowBlur = 10;

    for (let i = 0; i < 4; i++) {

      const angle = item.phase + i * Math.PI / 2;

      const px = Math.cos(angle) * 16;
      const py = Math.sin(angle) * 16;

      ctx.beginPath();
      ctx.arc(px, py, 1.5, 0, Math.PI * 2);
      ctx.fill();

    }

    ctx.restore();

  }

}

// ========================================
// 回復エフェクトの更新
// ========================================

function updateHealEffects(dt) {

  for (const effect of healEffects) {

    effect.life -= dt;

    for (const p of effect.particles) {

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.vx *= 0.97;
      p.vy *= 0.97;

      p.vy -= 15 * dt;

    }

  }

  healEffects = healEffects.filter(
    effect => effect.life > 0
  );

}

// ========================================
// 神秘的な回復エフェクトの描画
// ========================================

function drawHealEffects() {

  for (const effect of healEffects) {

    const progress = 1 - effect.life / effect.maxLife;
    const alpha = 1 - progress;

    ctx.save();

    ctx.translate(effect.x, effect.y);
    ctx.globalAlpha = alpha;

    const radius = 12 + progress * 42;

    ctx.shadowColor = "#70eaff";
    ctx.shadowBlur = 18;

    ctx.strokeStyle = "#8beaff";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();

    ctx.rotate(progress * Math.PI * 2);

    ctx.strokeStyle = "#ffe7a3";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

    ctx.setLineDash([]);

    const coreSize = 5 + progress * 12;

    const gradient = ctx.createRadialGradient(
      0, 0, 0,
      0, 0, coreSize
    );

    gradient.addColorStop(0, "#ffffff");
    gradient.addColorStop(0.4, "#a5f4ff");
    gradient.addColorStop(1, "rgba(100,220,255,0)");

    ctx.fillStyle = gradient;

    ctx.beginPath();
    ctx.arc(0, 0, coreSize, 0, Math.PI * 2);
    ctx.fill();

    for (const p of effect.particles) {

      ctx.fillStyle = "#b8f7ff";
      ctx.shadowColor = "#65eaff";
      ctx.shadowBlur = 12;

      ctx.beginPath();

      ctx.arc(
        p.x,
        p.y,
        p.size * (1 - progress * 0.5),
        0,
        Math.PI * 2
      );

      ctx.fill();

    }

    ctx.shadowBlur = 12;
    ctx.shadowColor = "#ffe7a3";

    ctx.fillStyle = "#fff1bd";
    ctx.font = "bold 18px serif";
    ctx.textAlign = "center";

    ctx.fillText(
      "✧ HP +1 ✧",
      0,
      -25 - progress * 40
    );

    ctx.restore();

  }

}