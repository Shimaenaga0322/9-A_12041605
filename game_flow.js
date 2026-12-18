// ========================================
// ゲーム全体の流れ
// ========================================

let gameState = "title";
let score = 0;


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

const waveData = STAGE1_DATA.waves;

// ========================================
// Waveごとの制限時間
// ========================================

const WAVE_TIME = STAGE1_DATA.waveTime;

// ========================================
// ウェーブに敵を出現させる
// ========================================

function spawnWave() {

  enemies.length = 0;

  if (typeof resetBossExtras === "function") {
    resetBossExtras();
  }

  // Waveに合わせて地形を変更
  setStageMap(waveNumber);

  // Waveに合わせて壊れる壁を配置
  resetWalls(waveNumber);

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
  const spacing = usableWidth / Math.max(spawnList.length, 1);

  for (let i = 0; i < spawnList.length; i++) {

    const type = spawnList[i];
    const vx = i % 2 === 0 ? 120 : -120;

    if (type === "boss" && typeof spawnBoss === "function") {
      spawnBoss();
      continue;
    }

    const rawX = margin + spacing * (i + 0.5);
    const enemyW = 32;
    const enemyH = 32;

    const x = typeof findNonOverlappingSpawnX === "function"
      ? findNonOverlappingSpawnX(rawX, enemyW, enemies)
      : rawX;

    let startY = null;

    if (type === "flyer") {
      startY = 100;
    } else {
      startY = findEnemySpawnY(x, enemyH, enemyW);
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

  if (typeof resetBossExtras === "function") {
    resetBossExtras();
  }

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
// 次のウェーブへ
// ========================================

function nextWave() {

  waveNumber++;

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

  camera.x = 0;

  resetBars();

  spawnWave();

  gameState = "play";

}

