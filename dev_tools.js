// ========================================
// 開発者用：ステージ・ウェーブ移動機能
// ========================================

let devMode = true;
let devToastTimer = 0;
let devToastText = "";

function showDevToast(message) {
  devToastText = message;
  devToastTimer = 1.6;
}

function jumpToStageWave(targetStage, targetWave) {

  const maxWave = waveData.length;

  stageNumber = Math.max(1, targetStage);

  if (targetWave < 1) {

    if (stageNumber > 1) {
      stageNumber -= 1;
      waveNumber = maxWave;
    } else {
      waveNumber = 1;
    }

  } else if (targetWave > maxWave) {

    stageNumber += Math.floor((targetWave - 1) / maxWave);
    waveNumber = ((targetWave - 1) % maxWave) + 1;

  } else {

    waveNumber = targetWave;

  }

  waveClearTimer = 0;
  stageClearTimer = 0;
  camera.x = 0;

  if (typeof resetBullets === "function") {
    resetBullets();
  }

  if (typeof resetChasers === "function") {
    resetChasers();
  }

  if (typeof resetBars === "function") {
    resetBars();
  }

  if (typeof resetBossExtras === "function") {
    resetBossExtras();
  }

  if (gameState === "title" || gameState === "gameover") {
    resetPlayer();
  }

  spawnWave();

  gameState = "play";

  showDevToast(
    `DEV JUMP -> STAGE ${stageNumber} / WAVE ${waveNumber}`
  );

}

function prevWave() {
  jumpToStageWave(stageNumber, waveNumber - 1);
}

function nextWaveDev() {
  jumpToStageWave(stageNumber, waveNumber + 1);
}

function prevStageDev() {
  jumpToStageWave(Math.max(1, stageNumber - 1), 1);
}

function nextStageDev() {
  jumpToStageWave(stageNumber + 1, 1);
}