
const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");

// ========================================
// ステージの基本設定
// ========================================

const TILE = 40;
const MAP_COLS = 40;
const MAP_ROWS = 9;

// ステージの横幅
const STAGE_W = MAP_COLS * TILE;

// 地面の高さ
const floor = { y: 320 };

// カメラ
const camera = { x: 0 };


// ========================================
// マップを作る補助関数
// ========================================

// "#" はブロック、"." は空間
// platforms は [行, 開始列, 終了列] で指定する
function createMap(platforms = []) {

  const rows = Array.from(
    { length: MAP_ROWS },
    () => Array(MAP_COLS).fill(".")
  );

  // 一番下の行を地面にする
  rows[MAP_ROWS - 1].fill("#");

  // 足場や柱を配置する
  for (const [row, start, end] of platforms) {

    for (let col = start; col < end; col++) {

      if (
        row >= 0 &&
        row < MAP_ROWS - 1 &&
        col >= 0 &&
        col < MAP_COLS
      ) {
        rows[row][col] = "#";
      }

    }

  }

  return rows.map(row => row.join(""));
}


// ========================================
// 8ウェーブの地形
// ========================================




// ========================================
// 現在のマップ
// ========================================

let map = null;


// ========================================
// 最初のマップを設定
// ========================================

function initializeStage() {
  setStageMap(1);
}

// ========================================
// ウェーブに合わせて地形を変更
// ========================================


function setStageMap(wave) {

  const index = wave - 1;

  if (
    index < 0 ||
    index >= STAGE1_DATA.maps.length
  ) {
    return;
  }

  map = STAGE1_DATA.maps[index];

}



// ========================================
// ブロックの場所を配列にする
// ========================================

function blocksOf() {

  const blocks = [];

  for (let row = 0; row < map.length; row++) {

    for (let col = 0; col < map[row].length; col++) {

      if (map[row][col] === "#") {

        blocks.push({

          x: col * TILE,
          y: row * TILE,
          w: TILE,
          h: TILE

        });

      }

    }

  }

  return blocks;

}

// ========================================
// 敵の安全な出現位置を探す
// ========================================

function findEnemySpawnY(x, enemyHeight = 32, enemyWidth = 32) {

  const blocks = blocksOf();

  // 敵が立てる床を探す
  const groundBlocks = blocks.filter(block => {

    const overlapX =
      x + enemyWidth > block.x &&
      x < block.x + block.w;

    return overlapX;
  });

  // 上から順番に床を調べる
  const candidates = groundBlocks
    .filter(block => block.y >= 0)
    .sort((a, b) => a.y - b.y);

  for (const block of candidates) {

    const spawnY = block.y - enemyHeight;

    // 敵の体（enemyWidth × enemyHeight）が別のブロックと重ならないか確認
    const blocked = blocks.some(other => {

      if (other === block) return false;

      return (
        x < other.x + other.w &&
        x + enemyWidth > other.x &&
        spawnY < other.y + other.h &&
        spawnY + enemyHeight > other.y
      );
    });

    if (!blocked) {
      return spawnY;
    }
  }

  // 安全な足場がなければ地面に配置
  return floor.y - enemyHeight;
}


// ========================================
// カメラをプレイヤーに追従させる
// ========================================

function updateCamera() {

  camera.x =
    player.x + player.w / 2 - canvas.width / 2;

  if (camera.x < 0) {
    camera.x = 0;
  }

  if (camera.x > STAGE_W - canvas.width) {
    camera.x = STAGE_W - canvas.width;
  }

}


// ========================================
// ステージを描く
// ========================================

function drawStage() {

  ctx.fillStyle = "#203060";

  for (const b of blocksOf()) {

    ctx.fillRect(
      b.x,
      b.y,
      b.w,
      b.h
    );

  }

}
