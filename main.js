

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

  if (devToastTimer > 0) {
    devToastTimer = Math.max(0, devToastTimer - dt);
  }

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

  updateCamera();

  updateCombo(dt);

  updateEnemies(dt);

  if (typeof updateBoss === "function") {
    updateBoss(dt);
  }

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

  collideWithEnemies(prevBottom);

  if (typeof collideWithBoss === "function") {
    collideWithBoss(prevBottom);
  }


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

  const bossAlive = typeof boss === "object" && boss !== null && boss.alive;

  if (enemies.length === 0 && !bossAlive) {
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
// 描画：ゲーム画面を描く
// ========================================

function draw() {

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // ワールド座標で描画するもの

  ctx.save();

  let shakeX = 0;
  let shakeY = 0;

  if (typeof bossShakeTimer === "number" && bossShakeTimer > 0) {
    shakeX = (Math.random() - 0.5) * 8;
    shakeY = (Math.random() - 0.5) * 8;
  }

  ctx.translate(-camera.x + shakeX, shakeY);

  drawStage();

  if (gameState !== "title") {

    drawPlayer();

    drawHealItems();
    drawHealEffects();

    drawBars();

    drawChasers();

    drawWalls();

    drawEnemies();

    if (typeof drawBoss === "function") {
      drawBoss();
    }

    if (typeof drawBossExtras === "function") {
      drawBossExtras();
    }

    drawDefeatEffects();

    //drawCannon();

    drawBullets();

  }

  ctx.restore();


  // 画面固定の描画

  if (gameState === "title") {
    drawTitle();
  }

  if (gameState !== "title") {

    drawHud();

    if (typeof drawBossHud === "function") {
      drawBossHud();
    }

  }

  drawCombo();
  drawComboBreakEffects();


  // ゲーム状態ごとのメッセージ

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


  // 照準

  if (gameState === "play") {
    drawAim();
  }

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
// キーボードイベント
// ========================================

document.addEventListener("keydown", (e) => {

  if (e.code === "Enter") {

    if (gameState === "title" || gameState === "gameover") {
      startGame();
    }

    return;
  }

  if (e.code === "KeyP") {

    if (gameState === "play") {
      gameState = "pause";
    } else if (gameState === "pause") {
      gameState = "play";
    }

    return;
  }

  if (e.code === "F8") {

    devMode = !devMode;

    showDevToast(
      devMode ? "DEV MODE: ON" : "DEV MODE: OFF"
    );

    return;
  }

  if (!devMode) return;

  if (e.code === "BracketLeft") {

    if (e.shiftKey) {
      prevStageDev();
    } else {
      prevWave();
    }

    return;
  }

  if (e.code === "BracketRight") {

    if (e.shiftKey) {
      nextStageDev();
    } else {
      nextWaveDev();
    }

    return;
  }

  // 数字キー 1〜8 で Wave 1〜8 に直接移動

  let targetWave = null;

  if (e.code && e.code.startsWith("Digit")) {
    targetWave = Number(e.code.replace("Digit", ""));
  } else if (e.code && e.code.startsWith("Numpad")) {
    targetWave = Number(e.code.replace("Numpad", ""));
  }

  if (targetWave >= 1 && targetWave <= waveData.length) {
    jumpToStageWave(stageNumber, targetWave);
  }

});


// ========================================
// ゲーム開始時にループを実行
// ========================================
initializeStage();
requestAnimationFrame(loop);
