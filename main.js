

// ========================================
// ゲーム全体の流れ
// ========================================

let gameState = "title";
let score = 0;


// ========================================
// 回復アイテム
// ========================================

let healItems = [];
let healEffects = [];

const HEAL_DROP_RATE = 0.20;
const MAX_HEAL_ITEMS = 3;
const HEAL_ITEM_LIFE = 15;


// ========================================
// コンボシステム
// ========================================

let combo = 0;
let comboTimer = 0;
const COMBO_TIME = 3;

// コンボ表示の拡大演出
let comboPulse = 0;

// コンボ終了時の破片エフェクト
let comboBreakEffects = [];


// ========================================
// 敵撃破エフェクト
// ========================================

let defeatEffects = [];

// ヒットストップの残り時間
let hitStopTimer = 0;


// ========================================
// ステージ・ウェーブ管理
// ========================================

let stageNumber = 1;
let waveNumber = 1;

let stageTime = 10;
let waveClearTimer = 0;
let stageClearTimer = 0;


// ========================================
// ウェーブの構成
// ========================================

const waveData = [
  [{ type: "normal", count: 5 }],

  [
    { type: "normal", count: 5 },
    { type: "jumper", count: 3 }
  ],

  [
    { type: "normal", count: 5 },
    { type: "jumper", count: 3 },
    { type: "flyer", count: 2 }
  ],

  [
    { type: "normal", count: 4 },
    { type: "jumper", count: 3 },
    { type: "flyer", count: 3 }
  ],

  [
    { type: "normal", count: 4 },
    { type: "jumper", count: 4 },
    { type: "flyer", count: 3 },
    { type: "spiral", count: 2 }
  ],

  [
    { type: "normal", count: 5 },
    { type: "jumper", count: 4 },
    { type: "flyer", count: 3 },
    { type: "spiral", count: 3 }
  ],

  [
    { type: "normal", count: 5 },
    { type: "jumper", count: 5 },
    { type: "flyer", count: 4 },
    { type: "spiral", count: 3 }
  ],

  [
    { type: "normal", count: 6 },
    { type: "jumper", count: 5 },
    { type: "flyer", count: 5 },
    { type: "spiral", count: 4 }
  ]
];


// ========================================
// Waveごとの制限時間（秒）
// ========================================

const WAVE_TIME = [
  30,
  35,
  40,
  35,
  45,
  50,
  55,
  60
];


// ========================================
// ウェーブに敵を出現させる
// ========================================

function spawnWave() {

  enemies.length = 0;

  // Waveに合わせて地形を変更
  setStageMap(waveNumber);

  const currentWave = waveData[waveNumber - 1];

  // 今回のWaveの敵を全部まとめる
  const spawnList = [];

  for (const group of currentWave) {
    for (let i = 0; i < group.count; i++) {
      spawnList.push(group.type);
    }
  }

  // 敵をステージ全体に均等配置
  const margin = 180;
  const usableWidth = STAGE_W - margin * 2;
  const spacing = usableWidth / spawnList.length;

  for (let i = 0; i < spawnList.length; i++) {

    const type = spawnList[i];

    // ステージ全体に均等に配置
    const x = margin + spacing * (i + 0.5);

    // 移動方向を交互にする
    const vx = i % 2 === 0 ? 120 : -120;

    let startY = null;

    if (type === "flyer") {

      // 飛行敵は空中に配置
      startY = 100;

    } else {

      // 地面に立つ敵は安全な足場を探す
      startY = findEnemySpawnY(x);

    }

    const enemy = createEnemy(x, vx, type, startY);

    enemies.push(enemy);
  }

  // Waveごとの制限時間を設定
  stageTime = WAVE_TIME[waveNumber - 1];

}


// ========================================
// ゲームを最初の値に戻す
// ========================================

function resetGame() {

  resetPlayer();

  // カメラを最初の位置に戻す
  camera.x = 0;

  // ゲーム開始直後の無敵時間
  player.hitTimer = 1.5;

  stageNumber = 1;
  waveNumber = 1;

  stageTime = 10;
  waveClearTimer = 0;
  stageClearTimer = 0;

  resetBullets();
  resetChasers();

  score = 0;

  // 回復アイテムをリセット
  healItems = [];
  healEffects = [];

  // コンボをリセット
  combo = 0;
  comboTimer = 0;
  comboPulse = 0;
  comboBreakEffects = [];

  // 撃破エフェクトをリセット
  defeatEffects = [];

  hitStopTimer = 0;

  spawnWave();

  resetBars();

}


// ========================================
// ゲーム開始
// ========================================

function startGame() {

  resetGame();

  gameState = "play";

}


// ========================================
// 回復アイテムを出現させる
// ========================================

function spawnHealItem(x, y) {

  // 画面内のアイテム数を制限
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

  // アイテムがいっぱいなら出さない
  if (healItems.length >= MAX_HEAL_ITEMS) {
    return;
  }

  // 確定ドロップ、または20%の抽選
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

    // 残り時間を減らす
    item.life -= dt;

    // ゆっくり上下に浮かぶ
    item.phase += dt * 2.5;

    item.y =
      item.baseY + Math.sin(item.phase) * 5;

    // 時間切れなら消す
    if (item.life <= 0) {

      item.alive = false;
      continue;

    }

    // HP満タンなら取得しない
    if (player.hp >= MAX_HP) {
      continue;
    }

    // プレイヤーが触れたら取得
    if (aabb(player, item)) {

      item.alive = false;

      player.hp = Math.min(
        player.hp + 1,
        MAX_HP
      );

      // 神秘的な回復エフェクト
      createHealEffect(
        player.x + player.w / 2,
        player.y + player.h / 2
      );

    }

  }

  // 取得済み・時間切れのアイテムを削除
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

    const pulse =
      1 + Math.sin(item.phase * 2) * 0.12;

    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    // 光の外側
    ctx.shadowColor = "#75eaff";
    ctx.shadowBlur = 18;

    // 外側の魔法の輪
    ctx.strokeStyle = "#75eaff";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.stroke();

    // 内側の金色の輪
    ctx.shadowColor = "#ffe7a3";
    ctx.shadowBlur = 12;

    ctx.strokeStyle = "#ffe7a3";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();

    // 中央のハート
    ctx.fillStyle = "#ff829f";

    ctx.beginPath();

    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-13, -2, -5, -10, 0, -4);
    ctx.bezierCurveTo(5, -10, 13, -2, 0, 6);

    ctx.fill();

    // 周囲の小さな光
    ctx.fillStyle = "#ffffff";
    ctx.shadowBlur = 10;

    for (let i = 0; i < 4; i++) {

      const angle =
        item.phase + i * Math.PI / 2;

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
// 次のウェーブへ
// ========================================

function nextWave() {

  waveNumber++;
  // 弾をすべて消す
resetBullets();



  spawnWave();

  gameState = "play";
  

}


// ========================================
// 次のステージへ
// ========================================

function nextStage() {

  stageNumber++;

  waveNumber = 1;

  const savedHP = player.hp;

  resetPlayer();

  player.hp = savedHP;

  // カメラも最初の位置に戻す
  camera.x = 0;

  resetBars();

  spawnWave();

  gameState = "play";

}


// ========================================
// キーボードイベント
// ========================================

document.addEventListener("keydown", (e) => {

  if (e.code === "Enter") {

    if (gameState === "title" || gameState === "gameover") {
      startGame();
    }

  }

  if (e.code === "KeyP") {

    if (gameState === "play") {

      gameState = "pause";

    } else if (gameState === "pause") {

      gameState = "play";

    }

  }

});


// ========================================
// クリックでもゲーム開始
// ========================================

canvas.addEventListener("pointerdown", () => {

  if (gameState === "title" || gameState === "gameover") {
    startGame();
  }

});


// ========================================
// ゲーム全体の更新
// ========================================

function update(dt) {

  // ----------------------------------------
  // ウェーブクリア中
  // ----------------------------------------

  if (gameState === "waveclear") {

    if (hitStopTimer > 0) {
      hitStopTimer -= dt;
      return;
    }

    updatePlayer(dt);
    updateCombo(dt);
    updateCamera();

    // 回復アイテム・エフェクトを更新
    updateHealItems(dt);
    updateHealEffects(dt);
    updateDefeatEffects(dt);

    if (!player.isGrounded) {
      return;
    }

    if (
      defeatEffects.length > 0 ||
      healEffects.length > 0
    ) {
      return;
    }

    waveClearTimer -= dt;

    if (waveClearTimer <= 0) {

      if (waveNumber >= waveData.length) {

        gameState = "stageclear";
        stageClearTimer = 1.5;

      } else {

        nextWave();

      }

    }

    return;
  }


  // ----------------------------------------
  // ステージクリア中
  // ----------------------------------------

  if (gameState === "stageclear") {

    stageClearTimer -= dt;

    if (stageClearTimer <= 0) {
      nextStage();
    }

    return;
  }


  // ----------------------------------------
  // プレイ中でなければ動かさない
  // ----------------------------------------

  if (gameState !== "play") {
    return;
  }


  // ----------------------------------------
  // ヒットストップ
  // ----------------------------------------

  if (hitStopTimer > 0) {

    hitStopTimer -= dt;
    return;

  }


  // プレイヤーの前回の足元を記録
  const prevBottom = player.y + player.h;


  // ----------------------------------------
  // プレイヤーと敵を動かす
  // ----------------------------------------

  updatePlayer(dt);

  // 11-5 カメラを更新
  updateCamera();

  // コンボの制限時間を更新
  updateCombo(dt);

  // 敵を動かす
  updateEnemies(dt);

  // 回復アイテム・エフェクトを更新
  updateHealItems(dt);
  updateHealEffects(dt);
  updateDefeatEffects(dt);


  // ----------------------------------------
  // 当たり判定
  // ----------------------------------------

  collideWithEnemies(prevBottom);

  updateBars(dt);
  collideWithBars();

  updateBullets(dt);
  collideBullets();

  updateChasers(dt);


  // ----------------------------------------
  // HPがなくなったらゲームオーバー
  // ----------------------------------------

  if (player.hp <= 0) {

    gameState = "gameover";
    return;

  }


  // ----------------------------------------
  // 敵を全滅させたら次のウェーブへ
  // ----------------------------------------

  if (enemies.length === 0) {

    gameState = "waveclear";
    waveClearTimer = 0.5;

    return;

  }


  // ----------------------------------------
  // 制限時間を減らす
  // ----------------------------------------

  stageTime -= dt;

  if (stageTime <= 0) {

    stageTime = 0;
    gameState = "gameover";

  }

}


// ========================================
// メッセージ表示
// ========================================

function drawMessage(text, sub) {

  ctx.fillStyle = "#e8eeff";
  ctx.textAlign = "center";

  ctx.font = "32px sans-serif";
  ctx.fillText(text, canvas.width / 2, 150);

  ctx.font = "16px sans-serif";
  ctx.fillText(sub, canvas.width / 2, 190);

  ctx.textAlign = "left";
  ctx.font = "14px monospace";

}


// ========================================
// ゲームオーバー画面
// ========================================

function drawGameOver() {

  // 画面を暗くする
  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // GAME OVER
  ctx.shadowColor = "#ff6b8a";
  ctx.shadowBlur = 20;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "GAME OVER",
    canvas.width / 2,
    canvas.height / 2 - 40
  );

  // スコア表示
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffe7a3";
  ctx.font = "20px sans-serif";

  ctx.fillText(
    "SCORE : " + score,
    canvas.width / 2,
    canvas.height / 2 + 15
  );

  // リスタート案内
  ctx.fillStyle = "#b9d8e8";
  ctx.font = "15px sans-serif";

  ctx.fillText(
    "PRESS ENTER TO RETRY",
    canvas.width / 2,
    canvas.height / 2 + 75
  );

  ctx.restore();

}

// ========================================
// ポーズ画面
// ========================================

function drawPause() {

  // 画面全体を暗くする
  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // PAUSED
  ctx.shadowColor = "#8ceee9";
  ctx.shadowBlur = 25;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "PAUSED",
    canvas.width / 2,
    canvas.height / 2 - 35
  );

  // 説明
  ctx.shadowBlur = 8;
  ctx.fillStyle = "#b9d8e8";
  ctx.font = "16px serif";

  ctx.fillText(
    "GAME PAUSED",
    canvas.width / 2,
    canvas.height / 2 + 15
  );

  // 再開案内
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#ffe7a3";
  ctx.font = "bold 16px sans-serif";

  ctx.fillText(
    "PRESS P TO RESUME",
    canvas.width / 2,
    canvas.height / 2 + 70
  );

  ctx.restore();

}

// ========================================
// ウェーブクリア画面
// ========================================

function drawWaveClear() {

  ctx.save();

  // 背景を少し暗くする
  ctx.fillStyle = "rgba(5, 10, 25, 0.55)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // メッセージ
  drawMessage(
    "WAVE CLEAR!",
    "GET READY FOR THE NEXT WAVE..."
  );

  ctx.restore();

}


// ========================================
// ステージクリア画面
// ========================================

function drawStageClear() {

  ctx.save();

  // 背景を少し暗くする
  ctx.fillStyle = "rgba(5, 10, 25, 0.65)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // メッセージ
  drawMessage(
    "STAGE CLEAR!",
    "A NEW ADVENTURE AWAITS..."
  );

  ctx.restore();

}



// ========================================
// タイトル画面の描画
// ========================================

function drawTitle() {

  // 画面全体を暗くする
  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // タイトル
  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // タイトルの光
  ctx.shadowColor = "#8ceee9";
  ctx.shadowBlur = 25;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "MAGIC ADVENTURE",
    canvas.width / 2,
    canvas.height / 2 - 45
  );

  // サブタイトル
  ctx.shadowBlur = 8;
  ctx.fillStyle = "#b9d8e8";
  ctx.font = "16px serif";

  ctx.fillText(
    "A MYSTIC WORLD",
    canvas.width / 2,
    canvas.height / 2 + 5
  );

  // 開始案内
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#ffe7a3";
  ctx.font = "bold 17px sans-serif";

  ctx.fillText(
    "PRESS ENTER TO START",
    canvas.width / 2,
    canvas.height / 2 + 75
  );

  ctx.restore();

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

      // 少しずつ減速
      p.vx *= 0.97;
      p.vy *= 0.97;

      // 上昇する力
      p.vy -= 15 * dt;

    }

  }

  healEffects = healEffects.filter(
    effect => effect.life > 0
  );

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
// 神秘的な回復エフェクトの描画
// ========================================

function drawHealEffects() {

  for (const effect of healEffects) {

    const progress =
      1 - effect.life / effect.maxLife;

    const alpha = 1 - progress;

    ctx.save();

    ctx.translate(effect.x, effect.y);

    ctx.globalAlpha = alpha;

    // 魔法陣の外側の輪
    const radius = 12 + progress * 42;

    ctx.shadowColor = "#70eaff";
    ctx.shadowBlur = 18;

    ctx.strokeStyle = "#8beaff";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // 内側の金色の輪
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

    // 魔法陣の中心の光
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

    // 浮かび上がる光の粒子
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

    // HP回復文字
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


// ========================================
// コンボ魔法陣の描画
// ========================================

function drawCombo() {

  if (combo <= 0) {
    return;
  }

  const cx = canvas.width / 2;
  const cy = 100;

  // 5コンボごとに段階が上がる
  const stage = Math.floor(combo / 5);

  // 段階ごとの色
  const colors = [
    "#8ceee9",
    "#8ceee9",
    "#82cfff",
    "#c49cff",
    "#f0baff"
  ];

  const color = colors[Math.min(stage, 4)];

  // 数字の拡大率
  const scale = 1 + comboPulse * 0.18;

  ctx.save();

  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // コンボ数の表示
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = color;
  ctx.shadowBlur = 15;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 25px serif";

  ctx.fillText(
    combo + " COMBO",
    0,
    0
  );

  // 5コンボ未満は小さな光だけ
  if (combo < 5) {

    ctx.fillStyle = color;

    ctx.beginPath();
    ctx.arc(0, 24, 2 + comboPulse * 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // 魔法陣の外側
  const radius = 65 + Math.min(stage, 4) * 5;

  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // 回転する内側の魔法陣
  ctx.save();

  const rotation = performance.now() * 0.0004;

  ctx.rotate(rotation);

  ctx.setLineDash([4, 5]);

  ctx.lineWidth = 1;

  ctx.beginPath();
  ctx.arc(0, 0, radius - 12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);

  // 5コンボごとに紋様を追加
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

    // 紋様の先端に光
    ctx.fillStyle = "#ffffff";

    ctx.beginPath();
    ctx.arc(x2, y2, 2, 0, Math.PI * 2);
    ctx.fill();

  }

  ctx.restore();

  // 20コンボ以上の進化演出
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


// ========================================
// 撃破エフェクトの描画
// ========================================

function drawDefeatEffects() {

  for (const effect of defeatEffects) {

    const progress =
      1 - effect.life / effect.maxLife;

    ctx.save();

    ctx.globalAlpha = effect.life / effect.maxLife;

    // 衝撃波
    const radius = 8 + progress * 55;

    ctx.strokeStyle = "#b8f7ff";
    ctx.lineWidth = 3 * (1 - progress);

    ctx.shadowColor = "#48dfff";
    ctx.shadowBlur = 15;

    ctx.beginPath();

    ctx.arc(
      effect.x,
      effect.y,
      radius,
      0,
      Math.PI * 2
    );

    ctx.stroke();

    // 光の破片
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


// ========================================
// カウントダウン表示
// ========================================

function drawCountdown() {

  if (stageTime > 5 || stageTime <= 0) {
    return;
  }

  const count = Math.ceil(stageTime);

  ctx.save();

  ctx.globalAlpha = 0.55;

  ctx.fillStyle = "#ff2222";
  ctx.font = "bold 120px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = "#ff0000";
  ctx.shadowBlur = 18;

  ctx.fillText(
    count,
    canvas.width / 2,
    canvas.height / 2
  );

  ctx.restore();

}


// ========================================
// ファンタジー風 HUD（コンパクト版）
// ========================================

function drawHud() {

  ctx.save();

  // 共通カラー
  const gold = "#d9bd7b";
  const paleGold = "#f5dfa9";
  const white = "#f0eee5";
  const blue = "#b9d8e8";

  // --------------------------------
  // 装飾パネルを描く関数
  // --------------------------------

  function drawPanel(x, y, w, h) {

    // 半透明の背景
    ctx.fillStyle = "rgba(12, 24, 43, 0.38)";
    ctx.fillRect(x, y, w, h);

    // 外枠
    ctx.strokeStyle = "rgba(217, 189, 123, 0.8)";
    ctx.lineWidth = 1.3;
    ctx.strokeRect(x, y, w, h);

    // 内側の細い枠
    ctx.strokeStyle = "rgba(217, 189, 123, 0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);

    // 四隅の装飾
    const size = 8;

    ctx.strokeStyle = paleGold;
    ctx.lineWidth = 1.5;

    // 左上
    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x, y);
    ctx.lineTo(x + size, y);
    ctx.stroke();

    // 右上
    ctx.beginPath();
    ctx.moveTo(x + w - size, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + size);
    ctx.stroke();

    // 左下
    ctx.beginPath();
    ctx.moveTo(x, y + h - size);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + size, y + h);
    ctx.stroke();

    // 右下
    ctx.beginPath();
    ctx.moveTo(x + w - size, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - size);
    ctx.stroke();

  }

  // --------------------------------
  // 左側：ステージ情報
  // --------------------------------

  const leftX = 10;
  const panelY = 10;
  const panelW = 150;
  const panelH = 130;

  drawPanel(leftX, panelY, panelW, panelH);

  ctx.textAlign = "left";

  // 見出し
  ctx.font = "bold 9px serif";
  ctx.fillStyle = gold;
  ctx.fillText("✧ ADVENTURE ✧", leftX + 10, 27);

  // ステージ
  ctx.font = "bold 13px serif";
  ctx.fillStyle = white;

  ctx.fillText(
    "STAGE " + String(stageNumber).padStart(2, "0"),
    leftX + 10,
    47
  );

  // ウェーブ
  ctx.font = "bold 15px serif";
  ctx.fillStyle = paleGold;

  ctx.fillText(
    "WAVE " + String(waveNumber).padStart(2, "0"),
    leftX + 10,
    67
  );

  // 区切り線
  ctx.strokeStyle = "rgba(217, 189, 123, 0.5)";
  ctx.beginPath();
  ctx.moveTo(leftX + 10, 76);
  ctx.lineTo(leftX + panelW - 10, 76);
  ctx.stroke();

  // 残り時間
  ctx.font = "9px serif";
  ctx.fillStyle = blue;
  ctx.fillText("TIME REMAINING", leftX + 10, 91);

  ctx.font = "bold 17px monospace";
  ctx.fillStyle = stageTime <= 5 ? "#ff7777" : paleGold;

  ctx.fillText(
    Math.max(0, stageTime).toFixed(1) + "s",
    leftX + 10,
    111
  );

  // スコア
  ctx.font = "10px monospace";
  ctx.fillStyle = white;

  ctx.fillText(
    "SCORE " + String(score).padStart(6, "0"),
    leftX + 10,
    125
  );

  // --------------------------------
  // 右側：プレイヤー・敵情報
  // --------------------------------

  const rightX = canvas.width - panelW - 10;

  drawPanel(rightX, panelY, panelW, panelH);

  // 見出し
  ctx.font = "bold 9px serif";
  ctx.fillStyle = gold;
  ctx.fillText("✧ STATUS ✧", rightX + 10, 27);

  // 残り敵数
  const remainingEnemies = enemies.filter(
    enemy => enemy.alive
  ).length;

  ctx.font = "9px serif";
  ctx.fillStyle = blue;
  ctx.fillText("ENEMIES LEFT", rightX + 10, 45);

  ctx.font = "bold 23px monospace";
  ctx.fillStyle = paleGold;

  ctx.fillText(
    String(remainingEnemies).padStart(2, "0"),
    rightX + 10,
    70
  );

  // 区切り線
  ctx.strokeStyle = "rgba(217, 189, 123, 0.5)";
  ctx.beginPath();
  ctx.moveTo(rightX + 10, 76);
  ctx.lineTo(rightX + panelW - 10, 76);
  ctx.stroke();

  // HP表示
  ctx.font = "9px serif";
  ctx.fillStyle = blue;
  ctx.fillText("VITALITY", rightX + 10, 91);

  // HPバーの背景
  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fillRect(rightX + 10, 100, panelW - 20, 7);

  // HPバー
  const hpRate = Math.max(
    0,
    Math.min(1, player.hp / MAX_HP)
  );

  ctx.fillStyle = "#c96d83";

  ctx.fillRect(
    rightX + 10,
    100,
    (panelW - 20) * hpRate,
    7
  );

  // HPバーの枠
  ctx.strokeStyle = gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(rightX + 10, 100, panelW - 20, 7);

  // HP数値
  ctx.font = "10px monospace";
  ctx.fillStyle = white;

  ctx.fillText(
    "HP " + player.hp + " / " + MAX_HP,
    rightX + 10,
    125
  );

  // --------------------------------
  // 下部：操作説明
  // --------------------------------

  const controlText =
    "A / D・← / → MOVE    W / ↑ JUMP    S / CLICK SHOOT";

  ctx.font = "10px sans-serif";

  const controlWidth = ctx.measureText(controlText).width + 20;
  const controlX = (canvas.width - controlWidth) / 2;
  const controlY = canvas.height - 25;

  ctx.fillStyle = "rgba(12, 24, 43, 0.3)";
  ctx.fillRect(controlX, controlY, controlWidth, 18);

  ctx.strokeStyle = "rgba(217, 189, 123, 0.5)";
  ctx.lineWidth = 1;
  ctx.strokeRect(controlX, controlY, controlWidth, 18);

  ctx.textAlign = "center";
  ctx.fillStyle = white;

  ctx.fillText(
    controlText,
    canvas.width / 2,
    controlY + 13
  );

  ctx.restore();

}


// ========================================
// 描画：ゲーム画面を描く
// ========================================

function draw() {

  // 画面をクリア
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // ========================================
  // ワールド座標で描画するもの
  // カメラのスクロールに合わせて動く
  // ========================================

  ctx.save();
  ctx.translate(-camera.x, 0);

  // ステージ
  drawStage();

  if (gameState !== "title") {

    // プレイヤー
    drawPlayer();

    // 回復アイテム
    drawHealItems();

    // 回復エフェクト
    drawHealEffects();

    // ファイアバー
    drawBars();

    // 追跡する敵
    drawChasers();

    // 敵
    drawEnemies();

    // 敵を倒したときのエフェクト
    drawDefeatEffects();

    // 大砲・照準
    drawCannon();

    // 弾
    drawBullets();

  }

  ctx.restore();


  // ========================================
  // 画面に固定して描画するもの
  // カメラが動いても位置は変わらない
  // ========================================

  // タイトル画面
  if (gameState === "title") {
    drawTitle();
  }

    // HUD（タイトル画面では表示しない）
  if (gameState !== "title") {
    drawHud();
  }

  // コンボ魔法陣
  drawCombo();

  // コンボ終了時の光の破片
  drawComboBreakEffects();


  // ========================================
  // ゲーム状態ごとのメッセージ
  // ========================================

  if (gameState === "waveclear") {
    drawWaveClear();
  }

  if (gameState === "stageclear") {
    drawStageClear();
  }

  if (gameState === "gameover") {
    drawGameOver();
  }

  if (gameState === "pause") {
    drawPause();
  }


  // ========================================
  // 照準
  // ========================================

  if (gameState === "play") {
    drawAim();
  }

}


// ========================================
// 時間管理
// ========================================

let last = performance.now();


// ========================================
// コンボを増やす
// ========================================

function addCombo() {

  combo++;

  // コンボ時間をリセット
  comboTimer = COMBO_TIME;

  // 数字が大きくなる演出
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

  // 数字の拡大演出を戻す
  comboPulse = Math.max(0, comboPulse - dt * 4);

  // 破片エフェクトを更新
  for (const effect of comboBreakEffects) {

    effect.life -= dt;

    for (const p of effect.particles) {

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.vx *= 0.96;
      p.vy *= 0.96;

    }

  }

  // 時間切れの破片を削除
  comboBreakEffects = comboBreakEffects.filter(
    effect => effect.life > 0
  );

  if (combo <= 0) {
    return;
  }

  comboTimer -= dt;

  // 時間切れでコンボ終了
  if (comboTimer <= 0) {

    createComboBreakEffect();

    combo = 0;
    comboTimer = 0;

  }

}


// ========================================
// ゲームループ
// ========================================

function loop(now) {

  const dt = Math.min(
    (now - last) / 1000,
    0.033
  );

  last = now;

  update(dt);

  draw();

  requestAnimationFrame(loop);

}


// ========================================
// ゲーム開始時にループを実行
// ========================================

requestAnimationFrame(loop);
