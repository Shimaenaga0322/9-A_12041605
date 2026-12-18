// ========================================
// ひるみ演出
// ========================================

function drawStunEffect(enemy) {

  // 頭上の星
  const centerX = enemy.x + enemy.w / 2;
  const topY = enemy.y - 8;

  const rotation = enemy.stunTimer * 8;

  ctx.save();

  ctx.translate(centerX, topY);
  ctx.rotate(rotation);

  ctx.fillStyle = "#e0fbff";

  // 左の星
  ctx.fillRect(-15, -3, 5, 5);

  // 中央の星
  ctx.fillRect(-2, -8, 6, 6);

  // 右の星
  ctx.fillRect(11, -2, 5, 5);

  ctx.restore();

  // ひるみ中の輪郭
  ctx.strokeStyle = "#9bf6ff";
  ctx.lineWidth = 2;

  ctx.strokeRect(
    enemy.x - 2,
    enemy.y - 2,
    enemy.w + 4,
    enemy.h + 4
  );
}


// ========================================
// 通常敵の描画処理
// ========================================

function drawEnemies() {

  for (const enemy of enemies) {

    if (!enemy.alive) continue;

    // --------------------------------
    // ひるみ中は水色にする
    // --------------------------------

    if (enemy.stunTimer > 0) {

      ctx.fillStyle = "#48cae4";

    } else if (enemy.type === "charger") {

      if (enemy.chargeState === "prepare") {
        ctx.fillStyle = "#ffd166";
      }
      else if (enemy.chargeState === "charge") {
        ctx.fillStyle = "#ef476f";
      }
      else if (enemy.chargeState === "recover") {
        ctx.fillStyle = "#f4a261";
      }
      else {
        ctx.fillStyle = "#f3722c";
      }

    } else if (enemy.type === "jumper") {

      ctx.fillStyle = "#06d6a0";

    } else if (enemy.type === "flyer") {

      if (enemy.state === "prepare") {
        ctx.fillStyle = "#ffd166";
      }
      else if (enemy.state === "dive") {
        ctx.fillStyle = "#ef476f";
      }
      else {
        ctx.fillStyle = "#9b5de5";
      }

    } else if (enemy.type === "spiral") {

      if (enemy.state === "walk") {
        ctx.fillStyle = "#00b4d8";
      }
      else if (enemy.state === "rise") {
        ctx.fillStyle = "#ffd166";
      }
      else {
        ctx.fillStyle = "#f9c74f";
      }

    } else {

      ctx.fillStyle = "#ff6b6b";

    }

    ctx.fillRect(
      enemy.x,
      enemy.y,
      enemy.w,
      enemy.h
    );


    // --------------------------------
    // チャージャーの予備動作
    // --------------------------------

    if (
      enemy.type === "charger" &&
      enemy.chargeState === "prepare" &&
      enemy.stunTimer <= 0
    ) {

      ctx.fillStyle = "#fff3b0";
      ctx.font = "bold 20px sans-serif";

      ctx.fillText(
        "!",
        enemy.x + enemy.w / 2 - 3,
        enemy.y - 8
      );
    }


    // --------------------------------
    // 空中敵の攻撃予告
    // --------------------------------

    if (
      enemy.type === "flyer" &&
      enemy.state === "prepare" &&
      enemy.stunTimer <= 0
    ) {

      ctx.fillStyle = "white";
      ctx.font = "bold 20px sans-serif";

      ctx.fillText(
        "!",
        enemy.x + enemy.w / 2 - 3,
        enemy.y - 8
      );
    }


    // --------------------------------
    // 螺旋敵の攻撃予告
    // --------------------------------

    if (
      enemy.type === "spiral" &&
      enemy.state !== "walk" &&
      enemy.stunTimer <= 0
    ) {

      ctx.fillStyle = "white";
      ctx.font = "bold 20px sans-serif";

      ctx.fillText(
        "!",
        enemy.x + enemy.w / 2 - 3,
        enemy.y - 8
      );
    }


    // --------------------------------
    // ひるみ演出を描画
    // --------------------------------

    if (enemy.stunTimer > 0) {
      drawStunEffect(enemy);
    }
  }
}