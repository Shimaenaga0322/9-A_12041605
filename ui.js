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

  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = "#ff6b8a";
  ctx.shadowBlur = 20;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "GAME OVER",
    canvas.width / 2,
    canvas.height / 2 - 40
  );

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffe7a3";
  ctx.font = "20px sans-serif";

  ctx.fillText(
    "SCORE : " + score,
    canvas.width / 2,
    canvas.height / 2 + 15
  );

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

  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = "#8ceee9";
  ctx.shadowBlur = 25;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "PAUSED",
    canvas.width / 2,
    canvas.height / 2 - 35
  );

  ctx.shadowBlur = 8;
  ctx.fillStyle = "#b9d8e8";
  ctx.font = "16px serif";

  ctx.fillText(
    "GAME PAUSED",
    canvas.width / 2,
    canvas.height / 2 + 15
  );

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

  ctx.fillStyle = "rgba(5, 10, 25, 0.55)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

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

  ctx.fillStyle = "rgba(5, 10, 25, 0.65)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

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

  ctx.fillStyle = "rgba(5, 10, 25, 0.75)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.shadowColor = "#8ceee9";
  ctx.shadowBlur = 25;

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 42px serif";

  ctx.fillText(
    "MAGIC ADVENTURE",
    canvas.width / 2,
    canvas.height / 2 - 45
  );

  ctx.shadowBlur = 8;
  ctx.fillStyle = "#b9d8e8";
  ctx.font = "16px serif";

  ctx.fillText(
    "A MYSTIC WORLD",
    canvas.width / 2,
    canvas.height / 2 + 5
  );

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
// ファンタジー風 HUD
// ========================================

function drawHud() {

  ctx.save();

  const gold = "#d9bd7b";
  const paleGold = "#f5dfa9";
  const white = "#f0eee5";
  const blue = "#b9d8e8";

  function drawPanel(x, y, w, h) {

    ctx.fillStyle = "rgba(12, 24, 43, 0.38)";
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = "rgba(217, 189, 123, 0.8)";
    ctx.lineWidth = 1.3;
    ctx.strokeRect(x, y, w, h);

    ctx.strokeStyle = "rgba(217, 189, 123, 0.3)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);

    const size = 8;

    ctx.strokeStyle = paleGold;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(x, y + size);
    ctx.lineTo(x, y);
    ctx.lineTo(x + size, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + w - size, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, y + h - size);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + size, y + h);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + w - size, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - size);
    ctx.stroke();

  }

  // 左側：ステージ情報

  const leftX = 10;
  const panelY = 10;
  const panelW = 150;
  const panelH = 130;

  drawPanel(leftX, panelY, panelW, panelH);

  ctx.textAlign = "left";

  ctx.font = "bold 9px serif";
  ctx.fillStyle = gold;
  ctx.fillText("✧ ADVENTURE ✧", leftX + 10, 27);

  ctx.font = "bold 13px serif";
  ctx.fillStyle = white;

  ctx.fillText(
    "STAGE " + String(stageNumber).padStart(2, "0"),
    leftX + 10,
    47
  );

  ctx.font = "bold 15px serif";
  ctx.fillStyle = paleGold;

  ctx.fillText(
    "WAVE " + String(waveNumber).padStart(2, "0"),
    leftX + 10,
    67
  );

  ctx.strokeStyle = "rgba(217, 189, 123, 0.5)";
  ctx.beginPath();
  ctx.moveTo(leftX + 10, 76);
  ctx.lineTo(leftX + panelW - 10, 76);
  ctx.stroke();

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

  ctx.font = "10px monospace";
  ctx.fillStyle = white;

  ctx.fillText(
    "SCORE " + String(score).padStart(6, "0"),
    leftX + 10,
    125
  );

  // 右側：プレイヤー・敵情報

  const rightX = canvas.width - panelW - 10;

  drawPanel(rightX, panelY, panelW, panelH);

  ctx.font = "bold 9px serif";
  ctx.fillStyle = gold;
  ctx.fillText("✧ STATUS ✧", rightX + 10, 27);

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

  ctx.strokeStyle = "rgba(217, 189, 123, 0.5)";
  ctx.beginPath();
  ctx.moveTo(rightX + 10, 76);
  ctx.lineTo(rightX + panelW - 10, 76);
  ctx.stroke();

  ctx.font = "9px serif";
  ctx.fillStyle = blue;
  ctx.fillText("VITALITY", rightX + 10, 91);

  ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
  ctx.fillRect(rightX + 10, 100, panelW - 20, 7);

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

  ctx.strokeStyle = gold;
  ctx.lineWidth = 1;
  ctx.strokeRect(rightX + 10, 100, panelW - 20, 7);

  ctx.font = "10px monospace";
  ctx.fillStyle = white;

  ctx.fillText(
    "HP " + player.hp + " / " + MAX_HP,
    rightX + 10,
    125
  );

  // 下部：操作説明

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

  if (devMode && devToastTimer > 0) {

    ctx.save();

    ctx.globalAlpha = Math.min(1, devToastTimer);

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.fillRect(canvas.width / 2 - 150, 56, 300, 26);

    ctx.strokeStyle = "#75eaff";
    ctx.lineWidth = 1;
    ctx.strokeRect(canvas.width / 2 - 150, 56, 300, 26);

    ctx.fillStyle = "#e8eeff";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillText(
      devToastText,
      canvas.width / 2,
      69
    );

    ctx.restore();

  }

}
