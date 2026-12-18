// ========================================
// コンボシステム
// ========================================

let combo = 0;
let comboTimer = 0;
const COMBO_TIME = 3;

let comboPulse = 0;
let comboBreakEffects = [];

// ========================================
// コンボを増やす
// ========================================

function addCombo() {

  combo++;

  comboTimer = COMBO_TIME;

  comboPulse = 1;

  console.log(combo + " COMBO!");

}


// ========================================
// コンボ終了エフェクトを作る
// ========================================

function createComboBreakEffect() {

  const cx = canvas.width / 2;
  const cy = 105;

  const particles = [];

  for (let i = 0; i < 36; i++) {

    const angle = Math.random() * Math.PI * 2;
    const speed = 50 + Math.random() * 150;

    particles.push({

      x: Math.cos(angle) * 55,
      y: Math.sin(angle) * 28,

      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,

      size: 2 + Math.random() * 3

    });

  }

  comboBreakEffects.push({

    x: cx,
    y: cy,

    life: 0.8,
    maxLife: 0.8,

    particles: particles

  });

}


// ========================================
// コンボ時間と演出を更新
// ========================================

function updateCombo(dt) {

  comboPulse = Math.max(0, comboPulse - dt * 4);

  for (const effect of comboBreakEffects) {

    effect.life -= dt;

    for (const p of effect.particles) {

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.vx *= 0.96;
      p.vy *= 0.96;

    }

  }

  comboBreakEffects = comboBreakEffects.filter(
    effect => effect.life > 0
  );

  if (combo <= 0) {
    return;
  }

  comboTimer -= dt;

  if (comboTimer <= 0) {

    createComboBreakEffect();

    combo = 0;
    comboTimer = 0;

  }

}

// ========================================
// コンボ魔法陣の描画
// ========================================

function drawCombo() {

  if (combo <= 0) {
    return;
  }

  const cx = canvas.width / 2;
  const cy = 100;

  const stage = Math.floor(combo / 5);

  const colors = [
    "#8ceee9",
    "#8ceee9",
    "#82cfff",
    "#c49cff",
    "#f0baff"
  ];

  const color = colors[Math.min(stage, 4)];
  const scale = 1 + comboPulse * 0.18;

  ctx.save();

  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = color;
  ctx.shadowBlur = 15;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 25px serif";

  ctx.fillText(combo + " COMBO", 0, 0);

  if (combo < 5) {

    ctx.fillStyle = color;

    ctx.beginPath();
    ctx.arc(0, 24, 2 + comboPulse * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  const radius = 65 + Math.min(stage, 4) * 5;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();

  const rotation = performance.now() * 0.0004;

  ctx.rotate(rotation);

  ctx.setLineDash([4, 5]);

  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.arc(0, 0, radius - 12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);

  const runeCount = 4 + stage * 4;

  for (let i = 0; i < runeCount; i++) {

    const angle = i * Math.PI * 2 / runeCount;

    const x1 = Math.cos(angle) * (radius - 5);
    const y1 = Math.sin(angle) * (radius - 5);

    const x2 = Math.cos(angle) * (radius + 5);
    const y2 = Math.sin(angle) * (radius + 5);

    ctx.beginPath();

    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);

    ctx.stroke();

    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.arc(x2, y2, 2, 0, Math.PI * 2);
    ctx.fill();

  }

  ctx.restore();

  if (combo >= 20) {

    ctx.save();

    ctx.rotate(-rotation * 1.5);

    ctx.strokeStyle = "#f0baff";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(0, 0, radius + 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();

  }

  ctx.restore();

}


// ========================================
// コンボ終了時の破片を描画
// ========================================

function drawComboBreakEffects() {

  for (const effect of comboBreakEffects) {

    const alpha = effect.life / effect.maxLife;

    ctx.save();

    ctx.translate(effect.x, effect.y);
    ctx.globalAlpha = alpha;

    ctx.shadowColor = "#8ceee9";
    ctx.shadowBlur = 12;

    for (const p of effect.particles) {

      ctx.fillStyle = "#cfffff";

      ctx.beginPath();

      ctx.arc(
        p.x,
        p.y,
        p.size * alpha,
        0,
        Math.PI * 2
      );

      ctx.fill();

    }

    ctx.restore();

  }

}
