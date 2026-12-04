
// ========================================
// ゲーム全体の流れ
// ========================================

let gameState = "title";
let score = 0;
// HP回復管理
let killCountForHeal = 0;
let healCharges = 0;
// 回復エフェクト
let healEffects = [];

// ステージ管理
let stageNumber = 1;
let stageTime = 10;
let stageClearTimer = 0;


// ========================================
// ゲームを最初の値に戻す
// ========================================

function resetGame() {

  resetPlayer();

  stageNumber = 1;
  stageTime = 10;
  stageClearTimer = 0;

  score = 0;

  // 回復カウントをリセット
  killCountForHeal = 0;
  healCharges = 0;

  resetEnemies(stageNumber);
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
// 敵を倒したときのHP回復管理
// ========================================

function registerEnemyDefeat() {

  killCountForHeal++;

  // 5体倒すごとに回復権を獲得
  if (killCountForHeal >= 5) {

    killCountForHeal -= 5;

    healCharges++;
  }

  applyHealingCharges();
}


// ========================================
// 回復権を使ってHPを回復
// ========================================


function applyHealingCharges() {

  while (healCharges > 0 && player.hp < MAX_HP) {

    player.hp++;
    healCharges--;

    // 回復エフェクトを発生させる
    healEffects.push({

      x: player.x + player.w / 2,
      y: player.y,

      life: 1,
      maxLife: 1,

      particles: Array.from({ length: 12 }, () => {

        const angle = Math.random() * Math.PI * 2;
        const speed = 40 + Math.random() * 100;

        return {
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 3 + Math.random() * 4
        };

      })

    });

  }

}

// ========================================
// 次のステージへ
// ========================================


function nextStage() {

  stageNumber++;

  stageTime = 10;

  // 現在のHPを保存
  const savedHP = player.hp;

  // プレイヤーの位置などをリセット
  resetPlayer();

  // HPを元に戻す
  player.hp = savedHP;

  // 敵とファイアバーを初期化
  resetEnemies(stageNumber);
  resetBars();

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
  // ステージクリア中
  // ----------------------------------------

  if (gameState === "stageclear") {

    stageClearTimer -= dt;

    if (stageClearTimer <= 0) {
      nextStage();
    }

    return;
  }


  // プレイ中でなければ動かさない
  if (gameState !== "play") {
    return;
  }


  // プレイヤーの前回の足元を記録
  const prevBottom = player.y + player.h;


  // ----------------------------------------
  // プレイヤーと敵を動かす
  // ----------------------------------------

  updatePlayer(dt);

updateEnemies(dt);

updateHealEffects(dt);


  // ----------------------------------------
  // 当たり判定
  // ----------------------------------------

  collideWithEnemies(prevBottom);

  updateBars(dt);

  collideWithBars();


  // ----------------------------------------
  // HPがなくなったらゲームオーバー
  // ----------------------------------------

  if (player.hp <= 0) {
    gameState = "gameover";
    return;
  }


  // ----------------------------------------
  // 敵を全滅させたらステージクリア
  // ----------------------------------------

  if (enemies.length === 0) {

    gameState = "stageclear";

    // クリア演出を1.5秒表示
    stageClearTimer = 1.5;

    return;
  }


  // ----------------------------------------
  // 制限時間を減らす
  // ----------------------------------------

  stageTime -= dt;

  // 時間切れ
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



function updateHealEffects(dt) {

  for (const effect of healEffects) {

    effect.life -= dt;

    for (const p of effect.particles) {

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      p.vx *= 0.97;
      p.vy *= 0.97;

    }

  }

  // 終了したエフェクトを削除
  healEffects = healEffects.filter(
    effect => effect.life > 0
  );

}


function drawHealEffects() {

  for (const effect of healEffects) {

    const progress = 1 - effect.life / effect.maxLife;

    ctx.save();

    // 徐々に透明にする
    ctx.globalAlpha = effect.life / effect.maxLife;

    // HP +1 の文字
    ctx.fillStyle = "#7ef5e1";
    ctx.font = "bold 22px sans-serif";
    ctx.textAlign = "center";

    ctx.fillText(
      "HP +1!",
      effect.x,
      effect.y - 25 - progress * 35
    );

    // 周囲の光の粒
    ctx.fillStyle = "#7ef5e1";

    for (const p of effect.particles) {

      ctx.beginPath();

      ctx.arc(
        effect.x + p.x,
        effect.y + p.y,
        p.size * (1 - progress * 0.5),
        0,
        Math.PI * 2
      );

      ctx.fill();

    }

    ctx.restore();

  }

}


// ========================================
// 点数・HP・ステージ表示
// ========================================

function drawHud() {

  ctx.font = "14px monospace";
  ctx.fillStyle = "#e8eeff";

  // ステージ
  ctx.fillText("STAGE " + stageNumber, 250, 20);

  // 残り時間
  ctx.fillStyle = stageTime <= 3 ? "#ff6b6b" : "#e8eeff";

  ctx.fillText(
    "TIME " + stageTime.toFixed(1),
    250,
    40
  );

  // スコア
  ctx.fillStyle = "#e8eeff";
  ctx.fillText("SCORE " + score, 500, 20);

  // HPバーの枠
  ctx.strokeStyle = "#e8eeff";
  ctx.strokeRect(500, 30, 120, 12);

  // HPバーの中身
  ctx.fillStyle = "#7ef5e1";

  ctx.fillRect(
    500,
    30,
    120 * player.hp / MAX_HP,
    12
  );

}


// ========================================
// ゲーム全体の描画
// ========================================

function draw() {

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawStage();


  // ----------------------------------------
  // タイトル画面
  // ----------------------------------------

  if (gameState === "title") {

    drawMessage("my game", "Enter で始める");

    drawAim();

    return;
  }


  // ----------------------------------------
  // プレイヤー・敵・障害物
  // ----------------------------------------

 drawPlayer();

drawHealEffects();

drawBars();
  

  drawEnemies();

  drawCannon();

  drawHud();


  // ----------------------------------------
  // ステージクリア
  // ----------------------------------------

  if (gameState === "stageclear") {

    drawMessage(
      "STAGE CLEAR!",
      "次のステージへ..."
    );

  }


  // ----------------------------------------
  // ポーズ
  // ----------------------------------------

  if (gameState === "pause") {

    drawMessage("PAUSE", "P でつづける");

  }


  // ----------------------------------------
  // ゲームオーバー
  // ----------------------------------------

  if (gameState === "gameover") {

    drawMessage(
      "GAME OVER",
      "Enter でもう一度"
    );

  }


  // 照準
  drawAim();

}


// ========================================
// 時間管理
// ========================================

let last = performance.now();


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
