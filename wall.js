// ========================================
// 壊れる壁：作る・配置する・描く・壊す
// ========================================

// 壁の基本サイズ
const WALL_WIDTH = 40;
const WALL_HEIGHT = 80;

// 壁の配列
let breakableWalls = [];


// ========================================
// ① 壁を作る
// ========================================

function createWall(x, y) {

  return {
    x: x,
    y: y,
    w: WALL_WIDTH,
    h: WALL_HEIGHT,
    alive: true
  };

}


// ========================================
// ② ウェーブごとに壁を配置
// ========================================

function resetWalls(wave) {

  breakableWalls = [];

  if (wave === 2) {

    breakableWalls.push(
      createWall(800, 240)
    );

  }

}


// ========================================
// ③ チャージャーが壁を壊す
// ========================================

function breakWallsForCharger(enemy, nextX) {

  for (const wall of breakableWalls) {

    if (!wall.alive) continue;

    // 縦方向の重なり
    const overlapY =
      enemy.y < wall.y + wall.h &&
      enemy.y + enemy.h > wall.y;

    if (!overlapY) continue;

    // 次の移動位置で横方向に重なるか
    const overlapX =
      nextX < wall.x + wall.w &&
      nextX + enemy.w > wall.x;

    if (overlapX) {

      // 壁を破壊
      wall.alive = false;

    }

  }

}


// ========================================
// ④ 壁を描く
// ========================================

function drawWalls() {

  for (const wall of breakableWalls) {

    if (!wall.alive) continue;

    // 壁本体
    ctx.fillStyle = "#a16207";

    ctx.fillRect(
      wall.x,
      wall.y,
      wall.w,
      wall.h
    );

    // ひび割れ
    ctx.strokeStyle = "#422006";
    ctx.lineWidth = 3;

    ctx.beginPath();

    ctx.moveTo(wall.x + 10, wall.y + 5);
    ctx.lineTo(wall.x + 25, wall.y + 30);
    ctx.lineTo(wall.x + 15, wall.y + 45);
    ctx.lineTo(wall.x + 30, wall.y + 70);

    ctx.stroke();

  }

}