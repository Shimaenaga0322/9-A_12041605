// ========================================
// プレイヤーと通常敵の衝突判定
// ========================================

function collideWithEnemies(prevBottom) {

  for (const enemy of enemies) {

    if (!enemy.alive) {
      continue;
    }

    if (!aabb(player, enemy)) {
      continue;
    }

    const stompRange = 12;

    const isStomping =
      player.vy > 0 &&
      prevBottom <= enemy.y + stompRange &&
      player.y + player.h >= enemy.y;

    if (isStomping) {

      const effectX = enemy.x + enemy.w / 2;
      const effectY = enemy.y + enemy.h / 2;

      createDefeatEffect(effectX, effectY);
      triggerHitStop(0.05);

      enemy.alive = false;

      player.vy = -JUMP_SPEED / 2;
      player.jumpsLeft = MAX_JUMPS;

      addCombo();
      score += combo;

      const isComboMilestone = combo % 5 === 0;

      tryDropHealItem(
        effectX,
        effectY,
        isComboMilestone
      );

    } else if (player.hitTimer <= 0) {

      player.hp -= 1;
      player.hitTimer = HIT_TIME;
    }
  }

  enemies = enemies.filter(
    enemy => enemy.alive
  );
}