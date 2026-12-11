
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

const STAGE_MAPS = [

  // ------------------------------------
  // WAVE 1：平原
  // 小さな足場が点在する
  // ------------------------------------
  createMap([
    [7, 8, 11],
    [7, 20, 23],
    [7, 32, 35]
  ]),

  // ------------------------------------
  // WAVE 2：段差の大地
  // 階段のような足場
  // ------------------------------------
  createMap([
    [7, 6, 10],
    [6, 14, 18],
    [5, 22, 26],
    [4, 30, 34]
  ]),

  // ------------------------------------
  // WAVE 3：柱の遺跡
  // 高い柱が複数ある
  // ------------------------------------
  createMap([
    [7, 6, 8],
    [6, 6, 8],
    [5, 6, 8],

    [7, 16, 19],
    [6, 16, 19],
    [5, 16, 19],
    [4, 16, 19],

    [7, 28, 31],
    [6, 28, 31],
    [5, 28, 31]
  ]),

  // ------------------------------------
  // WAVE 4：閉ざされた洞窟
  // 天井と足場が入り組んでいる
  // ------------------------------------
  createMap([
    [2, 5, 12],
    [2, 26, 34],

    [3, 14, 19],
    [3, 21, 25],

    [7, 7, 11],
    [6, 18, 22],
    [7, 29, 33]
  ]),

  // ------------------------------------
  // WAVE 5：螺旋の遺跡
  // 上下に続く段差
  // ------------------------------------
  createMap([
    [7, 4, 8],
    [6, 9, 13],
    [5, 14, 18],
    [4, 19, 23],
    [5, 25, 29],
    [6, 31, 35]
  ]),

  // ------------------------------------
  // WAVE 6：浮遊島
  // 離れた足場が点在する
  // ------------------------------------
  createMap([
    [5, 4, 9],
    [4, 15, 20],
    [6, 25, 30],
    [4, 34, 38]
  ]),

  // ------------------------------------
  // WAVE 7：崩壊した城塞
  // 高低差と柱が多い
  // ------------------------------------
  createMap([
    [7, 5, 9],
    [6, 5, 9],
    [5, 5, 9],

    [7, 15, 19],
    [6, 15, 19],
    [5, 15, 19],
    [4, 15, 19],

    [7, 26, 30],
    [6, 26, 30],

    [3, 33, 38]
  ]),

  // ------------------------------------
  // WAVE 8：最終領域
  // 広い決戦用ステージ
  // ------------------------------------
  createMap([
    [6, 3, 7],
    [6, 33, 37],
    [7, 18, 22]
  ])

];


// ========================================
// 現在のマップ
// ========================================

let map = STAGE_MAPS[0];


// ========================================
// ウェーブに合わせて地形を変更
// ========================================

function setStageMap(wave) {

  const index = wave - 1;

  if (index < 0 || index >= STAGE_MAPS.length) {
    return;
  }

  map = STAGE_MAPS[index];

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

function findEnemySpawnY(x, enemyHeight = 32) {

  const blocks = blocksOf();

  // 敵が立てる床を探す
  const groundBlocks = blocks.filter(block => {

    const overlapX =
      x + 32 > block.x &&
      x < block.x + block.w;

    // 画面下端の床も含めて判定
    return overlapX;
  });

  // 上から順番に床を調べる
  const candidates = groundBlocks
    .filter(block => block.y >= 0)
    .sort((a, b) => a.y - b.y);

  for (const block of candidates) {

    const spawnY = block.y - enemyHeight;

    // 敵の体が別のブロックと重ならないか確認
    const blocked = blocks.some(other => {

      if (other === block) return false;

      return (
        x < other.x + other.w &&
        x + 32 > other.x &&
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
