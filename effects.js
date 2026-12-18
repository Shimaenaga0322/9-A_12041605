// ========================================
// 敵撃破エフェクト
// ========================================

let defeatEffects = [];
let hitStopTimer = 0;

// ========================================
// 撃破エフェクトを作る
// ========================================

function createDefeatEffect(x, y) {

  defeatEffects.push({

    x: x,
    y: y,

    life: 0.35,
    maxLife: 0.35,

    shockwave: true,

    particles: Array.from({ length: 12 }, () => {

      const angle = Math.random() * Math.PI * 2;
      const speed = 100 + Math.random() * 220;

      return {

        x: 0,
        y: 0,

        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,

        length: 8 + Math.random() * 12

      };

    })

  });

}


// ========================================
// ヒットストップ開始
// ========================================

function triggerHitStop(time) {
  hitStopTimer = Math.max(hitStopTimer, time);
}

// ========================================
// 撃破エフェクトの更新
// ========================================

function updateDefeatEffects(dt) {

  for (const effect of defeatEffects) {

    effect.life -= dt;

    for (const p of effect.particles) {

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.vx *= 0.94;
      p.vy *= 0.94;

    }

  }

  defeatEffects = defeatEffects.filter(
    effect => effect.life > 0
  );

}


// ========================================
// 撃破エフェクトの描画
// ========================================

function drawDefeatEffects() {

  for (const effect of defeatEffects) {

    const progress = 1 - effect.life / effect.maxLife;

    ctx.save();

    ctx.globalAlpha = effect.life / effect.maxLife;

    const radius = 8 + progress * 55;

    ctx.strokeStyle = "#b8f7ff";
    ctx.lineWidth = 3 * (1 - progress);

    ctx.shadowColor = "#48dfff";
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.arc(effect.x, effect.y, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowBlur = 10;

    for (const p of effect.particles) {

      ctx.strokeStyle =
        Math.random() > 0.5 ? "#ffffff" : "#65eaff";

      ctx.lineWidth = 2;

      ctx.beginPath();

      ctx.moveTo(
        effect.x + p.x,
        effect.y + p.y
      );

      ctx.lineTo(
        effect.x + p.x - p.vx * 0.025,
        effect.y + p.y - p.vy * 0.025
      );

      ctx.stroke();

    }

    ctx.restore();

  }

}
