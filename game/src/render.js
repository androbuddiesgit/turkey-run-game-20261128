// Every pixel the game draws: a sunset farm in parallax layers, the turkey (fanned tail,
// bobbing head, running legs, flapping wing), the farmer closing in from the left, the
// obstacles and pickups, dust and leaves, the HUD and the four screens.

import { DANGER, FIELD, FONT, PALETTE, PLAYER } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const width = canvas.clientWidth || FIELD.width;
    const height = canvas.clientHeight || FIELD.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  function drawBackground(state) {
    const distance = state.distance * 28;
    // Sunset sky.
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(0.55, PALETTE.skyMid);
    sky.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY + 2);
    // Sun with glow.
    const sunX = 1020;
    const sunY = 150;
    const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 190);
    glow.addColorStop(0, PALETTE.sunGlow);
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(sunX - 190, sunY - 190, 380, 380);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
    ctx.fill();
    // Far hills.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= FIELD.width; x += 80) {
      ctx.lineTo(x, 500 - Math.sin((x + distance * 0.12) * 0.004) * 42);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.lineTo(0, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    // Barn and windmill silhouettes on the far hill.
    const barnX = 880 - ((distance * 0.12) % 1600);
    drawBarn(barnX < -200 ? barnX + 1600 : barnX, 452);
    const millX = 240 - ((distance * 0.12) % 1600);
    drawWindmill(millX < -200 ? millX + 1600 : millX, 470, state.time);
    // Near hill.
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 580);
    for (let x = 0; x <= FIELD.width; x += 80) {
      ctx.lineTo(x, 566 - Math.sin((x + distance * 0.3) * 0.006 + 2) * 26);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.lineTo(0, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    // Autumn trees drifting past on the near hill.
    for (let index = 0; index < 7; index += 1) {
      const treeX = ((index * 260 - distance * 0.55) % 1820 + 1820) % 1820 - 260;
      drawTree(treeX, 560 + (index % 3) * 14, 1 + (index % 3) * 0.22);
    }
    // Ground: dirt path with grass edges.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.dirt;
    ctx.fillRect(0, FIELD.groundY + 26, FIELD.width, FIELD.height - FIELD.groundY - 26);
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    // Fence posts scrolling past.
    ctx.fillStyle = PALETTE.fence;
    const spacing = 150;
    const startPost = -((distance * 1) % spacing);
    for (let x = startPost; x < FIELD.width + spacing; x += spacing) {
      ctx.fillRect(x, FIELD.groundY - 46, 8, 46);
    }
    ctx.fillRect(0, FIELD.groundY - 40, FIELD.width, 6);
    ctx.fillRect(0, FIELD.groundY - 22, FIELD.width, 6);
    // Grass tufts.
    ctx.strokeStyle = PALETTE.grassDry;
    ctx.lineWidth = 2;
    for (let index = 0; index < 26; index += 1) {
      const tuftX = ((index * 173 - distance) % 1400 + 1400) % 1400 - 60;
      const tuftY = FIELD.groundY + 34 + (index % 4) * 16;
      ctx.beginPath();
      ctx.moveTo(tuftX, tuftY);
      ctx.lineTo(tuftX - 4, tuftY - 9);
      ctx.moveTo(tuftX + 4, tuftY);
      ctx.lineTo(tuftX + 4, tuftY - 11);
      ctx.moveTo(tuftX + 9, tuftY);
      ctx.lineTo(tuftX + 12, tuftY - 8);
      ctx.stroke();
    }
  }

  function drawBarn(x, y) {
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(x, y, 130, 84);
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x + 65, y - 44);
    ctx.lineTo(x + 138, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x + 50, y + 44, 30, 40);
  }

  function drawWindmill(x, y, time) {
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(x - 8, y - 90, 16, 90);
    ctx.save();
    ctx.translate(x, y - 92);
    ctx.rotate(time * 0.5);
    for (let index = 0; index < 4; index += 1) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(10, -14);
      ctx.lineTo(52, -8);
      ctx.lineTo(52, 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawTree(x, y, size) {
    ctx.fillStyle = PALETTE.tree;
    ctx.fillRect(x - 4 * size, y - 52 * size, 8 * size, 52 * size);
    ctx.fillStyle = PALETTE.leaf;
    ctx.beginPath();
    ctx.arc(x, y - 66 * size, 30 * size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.leaf2;
    ctx.beginPath();
    ctx.arc(x - 18 * size, y - 52 * size, 18 * size, 0, Math.PI * 2);
    ctx.arc(x + 18 * size, y - 54 * size, 18 * size, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawTurkey(player, time) {
    const x = player.x;
    const y = player.y;
    const bob = player.grounded ? Math.sin(player.runPhase * 2) * 2 : 0;
    const tilt = player.grounded ? 0 : player.vy < 0 ? -0.14 : 0.16;
    const blink = player.pose === 3 ? 0.45 : 1;
    ctx.save();
    ctx.translate(x + PLAYER.width / 2, y + PLAYER.height - 4 + bob);
    ctx.rotate(tilt);
    ctx.globalAlpha = blink;
    if (player.sliding) {
      // Low slide: body flattened, tail tucked.
      ctx.fillStyle = PALETTE.turkeyBody;
      ctx.beginPath();
      ctx.ellipse(6, -12, 36, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyHead;
      ctx.beginPath();
      ctx.arc(34, -20, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.beak;
      ctx.beginPath();
      ctx.moveTo(44, -22);
      ctx.lineTo(56, -18);
      ctx.lineTo(44, -15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.wattle;
      ctx.beginPath();
      ctx.arc(40, -12, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Fanned tail.
      for (let index = 0; index < 5; index += 1) {
        const angle = -Math.PI * 0.78 + (index * Math.PI * 0.56) / 4;
        ctx.save();
        ctx.translate(-14, -16);
        ctx.rotate(angle);
        ctx.fillStyle = PALETTE.turkeyTail[index];
        ctx.beginPath();
        ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      // Body.
      ctx.fillStyle = PALETTE.turkeyBody;
      ctx.beginPath();
      ctx.ellipse(4, -20, 30, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyDark;
      ctx.beginPath();
      ctx.ellipse(0, -8, 26, 14, 0, 0, Math.PI);
      ctx.fill();
      // Wing: flaps hard while jumping.
      const flap = player.grounded ? Math.sin(player.runPhase * 2) * 0.15 : -0.7 + Math.sin(time * 18) * 0.25;
      ctx.save();
      ctx.translate(0, -22);
      ctx.rotate(flap);
      ctx.fillStyle = PALETTE.turkeyDark;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 20, 10, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      // Head and neck.
      ctx.fillStyle = PALETTE.turkeyHead;
      ctx.beginPath();
      ctx.arc(28, -46, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyBody;
      ctx.fillRect(20, -44, 12, 22);
      // Beak, eye, wattle.
      ctx.fillStyle = PALETTE.beak;
      ctx.beginPath();
      ctx.moveTo(38, -48);
      ctx.lineTo(52, -44);
      ctx.lineTo(38, -40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath();
      ctx.arc(30, -48, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.wattle;
      ctx.beginPath();
      ctx.ellipse(34, -36, 4, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
      // Legs: alternate while running, tucked while airborne.
      ctx.strokeStyle = PALETTE.beak;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      if (player.grounded) {
        const swing = Math.sin(player.runPhase * 2) * 10;
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.lineTo(-4 + swing, 0);
        ctx.moveTo(10, -4);
        ctx.lineTo(10 - swing, 0);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-4, -4);
        ctx.lineTo(-8, 2);
        ctx.moveTo(10, -4);
        ctx.lineTo(14, 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawFarmer(state) {
    // The farmer runs behind the turkey; the closer the gap, the closer he is drawn.
    const closeness = 1 - state.gap / DANGER.start;
    const x = state.player.x - 190 + closeness * 150;
    if (x < -90) return;
    const y = FIELD.groundY;
    const bob = Math.abs(Math.sin(state.time * 9)) * 4;
    ctx.save();
    ctx.translate(x, y - bob);
    // Legs.
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const swing = Math.sin(state.time * 9) * 12;
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.lineTo(-4 + swing, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - swing, 0);
    ctx.stroke();
    // Body: blue shirt, overalls.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-14, -72, 30, 40);
    ctx.fillStyle = '#2c4a6b';
    ctx.fillRect(-12, -46, 26, 16);
    // Pitchfork, raised and waving.
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(16, -66);
    ctx.lineTo(34, -108 + Math.sin(state.time * 6) * 5);
    ctx.stroke();
    ctx.strokeStyle = '#c9ced6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(34, -108 + Math.sin(state.time * 6) * 5);
    ctx.lineTo(28, -122);
    ctx.moveTo(34, -108 + Math.sin(state.time * 6) * 5);
    ctx.lineTo(34, -124);
    ctx.moveTo(34, -108 + Math.sin(state.time * 6) * 5);
    ctx.lineTo(40, -122);
    ctx.stroke();
    // Head with straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(2, -82, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(2, -90, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-8, -102, 20, 12);
    ctx.restore();
    // Danger vignette when he is close.
    if (closeness > 0.55) {
      ctx.fillStyle = `rgba(229, 83, 75, ${(closeness - 0.55) * 0.5})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
  }

  function drawObstacle(item, time) {
    const x = item.x;
    const y = item.y;
    if (item.name === 'fence') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(x, y, 8, item.height);
      ctx.fillRect(x + item.width - 8, y, 8, item.height);
      ctx.fillRect(x, y + 12, item.width, 7);
      ctx.fillRect(x, y + 34, item.width, 7);
      ctx.fillStyle = '#6b4423';
      ctx.fillRect(x, y + 12, item.width, 3);
    } else if (item.name === 'hay') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.arc(x + item.width / 2, y + item.height / 2, item.height / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a67c2e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x + item.width / 2, y + item.height / 2, item.height / 2 - 6, 0, Math.PI * 2);
      ctx.arc(x + item.width / 2, y + item.height / 2, item.height / 2 - 14, 0, Math.PI * 2);
      ctx.stroke();
    } else if (item.name === 'trap') {
      ctx.fillStyle = PALETTE.trap;
      ctx.beginPath();
      ctx.moveTo(x, y + item.height);
      ctx.lineTo(x + 8, y);
      ctx.lineTo(x + item.width - 8, y);
      ctx.lineTo(x + item.width, y + item.height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9ced6';
      ctx.lineWidth = 2;
      for (let tooth = 0; tooth < 5; tooth += 1) {
        const toothX = x + 6 + tooth * 11;
        ctx.beginPath();
        ctx.moveTo(toothX, y + 2);
        ctx.lineTo(toothX + 5, y - 8);
        ctx.lineTo(toothX + 10, y + 2);
        ctx.stroke();
      }
    } else if (item.name === 'branch') {
      ctx.fillStyle = PALETTE.tree;
      ctx.fillRect(x, y, item.width, 14);
      ctx.fillStyle = PALETTE.leaf;
      ctx.beginPath();
      ctx.arc(x + 20, y + 22, 16, 0, Math.PI * 2);
      ctx.arc(x + 60, y + 30, 20, 0, Math.PI * 2);
      ctx.arc(x + 96, y + 20, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.leaf2;
      ctx.beginPath();
      ctx.arc(x + 40, y + 14, 10, 0, Math.PI * 2);
      ctx.arc(x + 80, y + 12, 9, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.name === 'knife') {
      if (item.stuck) {
        // Planted blade: tip in the dirt, handle up, leaning a little.
        ctx.save();
        ctx.translate(x + item.width / 2, FIELD.groundY);
        ctx.rotate(-0.18);
        ctx.fillStyle = PALETTE.knife;
        ctx.beginPath();
        ctx.moveTo(0, -item.height);
        ctx.lineTo(9, -8);
        ctx.lineTo(5, 0);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-9, -8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = PALETTE.knifeHandle;
        ctx.fillRect(-6, -item.height - 12, 12, 13);
        ctx.restore();
        ctx.fillStyle = PALETTE.dirt;
        ctx.beginPath();
        ctx.ellipse(x + item.width / 2, FIELD.groundY + 3, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      // Landing shadow telegraphs where it will hit.
      const groundY = FIELD.groundY;
      const progress = Math.min(1, (y + item.height) / (groundY - 40));
      ctx.fillStyle = `rgba(229, 83, 75, ${0.25 + progress * 0.45})`;
      ctx.beginPath();
      ctx.ellipse(x + item.width / 2, groundY + 8, 26, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.translate(x + item.width / 2, y + item.height / 2);
      ctx.rotate(0.12 + Math.sin(time * 3 + item.seed * 9) * 0.06);
      ctx.fillStyle = PALETTE.knife;
      ctx.beginPath();
      ctx.moveTo(0, -item.height / 2);
      ctx.lineTo(10, -6);
      ctx.lineTo(6, item.height / 2 - 14);
      ctx.lineTo(-6, item.height / 2 - 14);
      ctx.lineTo(-10, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-6, item.height / 2 - 16, 12, 16);
      ctx.restore();
    }
  }

  function drawPickup(item, time) {
    const x = item.x;
    const y = item.y;
    const bob = Math.sin(time * 4 + item.seed * 12) * 4;
    ctx.save();
    ctx.translate(x + item.width / 2, y + item.height / 2 + bob);
    if (item.kind === 'corn') {
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(-8, 8);
      ctx.lineTo(-14, 16);
      ctx.lineTo(-4, 12);
      ctx.closePath();
      ctx.moveTo(8, 8);
      ctx.lineTo(14, 16);
      ctx.lineTo(4, 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 1.5;
      for (let row = -8; row <= 8; row += 4) {
        ctx.beginPath();
        ctx.moveTo(-8, row);
        ctx.lineTo(8, row);
        ctx.stroke();
      }
    } else if (item.kind === 'pumpkin') {
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b34d0e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 2, 9, 13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.grass;
      ctx.fillRect(-2, -14, 4, 8);
    } else {
      ctx.fillStyle = PALETTE.feather;
      ctx.beginPath();
      ctx.ellipse(0, 0, 6, 13, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, 10);
      ctx.lineTo(6, -12);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles(state) {
    for (let index = 0; index < state.particles.length; index += 1) {
      const particle = state.particles[index];
      ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = PALETTE.leaf;
    for (let index = 0; index < state.leaves.length; index += 1) {
      const leaf = state.leaves[index];
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(Math.sin(state.time + leaf.sway) * 0.8);
      ctx.fillStyle = leaf.hue === 0 ? PALETTE.leaf : PALETTE.leaf2;
      ctx.beginPath();
      ctx.ellipse(0, 0, leaf.size, leaf.size / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawHud(state, best) {
    ctx.textBaseline = 'alphabetic';
    // Top-left: score and distance.
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, 18, 16, 300, 64, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 30px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${state.score}`, 32, 44);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 18px ${FONT}`;
    ctx.fillText(`${Math.floor(state.distance)} m  ·  LEVEL ${state.level}  ·  BEST ${Math.max(best, state.score)}`, 32, 68);
    // Top-right: the escape gap — how far the farmer is behind.
    const barX = FIELD.width - 318;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, barX, 16, 300, 64, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `700 14px ${FONT}`;
    ctx.fillText('ESCAPE', barX + 14, 40);
    const gapWidth = 200;
    const gapRatio = state.gap / DANGER.start;
    ctx.fillStyle = '#3a2a3a';
    roundRect(ctx, barX + 86, 26, gapWidth, 16, 8);
    ctx.fill();
    ctx.fillStyle = gapRatio > 0.5 ? PALETTE.safe : gapRatio > 0.25 ? PALETTE.sun : PALETTE.danger;
    if (gapWidth * gapRatio > 0) {
      roundRect(ctx, barX + 86, 26, Math.max(16, gapWidth * gapRatio), 16, 8);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 15px ${FONT}`;
    ctx.fillText(state.gap <= 30 ? 'RUN!' : 'FARMER BEHIND', barX + 14, 66);
  }

  function panel(width, height) {
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    ctx.fillStyle = PALETTE.panel;
    roundRect(ctx, x, y, width, height, 18);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 243, 214, 0.25)';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, width, height, 18);
    ctx.stroke();
    return { x, y };
  }

  function drawTitle(state, best) {
    const box = panel(640, 340);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.sun;
    ctx.font = `800 64px ${FONT}`;
    ctx.fillText('TURKEY RUN', FIELD.width / 2, box.y + 92);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 26px ${FONT}`;
    ctx.fillText('Thanksgiving Escape', FIELD.width / 2, box.y + 132);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 19px ${FONT}`;
    ctx.fillText('The farmer is coming for dinner. Run for the forest —', FIELD.width / 2, box.y + 178);
    ctx.fillText('jump the fences, slide under branches, grab the corn.', FIELD.width / 2, box.y + 204);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 21px ${FONT}`;
    const blink = Math.floor(state.time * 2) % 2 === 0;
    if (blink) ctx.fillText('Press SPACE or CLICK to start', FIELD.width / 2, box.y + 250);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 17px ${FONT}`;
    ctx.fillText('SPACE / ↑ / CLICK — jump      ↓ / S — slide      ← → — pace      P — pause', FIELD.width / 2, box.y + 286);
    if (best > 0) {
      ctx.fillStyle = PALETTE.sun;
      ctx.font = `700 18px ${FONT}`;
      ctx.fillText(`BEST SCORE ${best}`, FIELD.width / 2, box.y + 316);
    }
  }

  function drawPaused() {
    const box = panel(420, 170);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = `800 40px ${FONT}`;
    ctx.fillText('PAUSED', FIELD.width / 2, box.y + 78);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `400 19px ${FONT}`;
    ctx.fillText('Press P or SPACE to keep running', FIELD.width / 2, box.y + 118);
  }

  function drawOver(state, best) {
    const box = panel(640, 330);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = `800 58px ${FONT}`;
    ctx.fillText('CAUGHT!', FIELD.width / 2, box.y + 88);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `400 21px ${FONT}`;
    ctx.fillText('The farmer got his Thanksgiving turkey.', FIELD.width / 2, box.y + 130);
    ctx.font = `700 30px ${FONT}`;
    ctx.fillText(`SCORE ${state.score}   ·   ${Math.floor(state.distance)} m`, FIELD.width / 2, box.y + 182);
    ctx.fillStyle = state.score >= best && state.score > 0 ? PALETTE.sun : PALETTE.muted;
    ctx.font = `700 20px ${FONT}`;
    ctx.fillText(state.score >= best && state.score > 0 ? 'NEW BEST!' : `BEST ${best}`, FIELD.width / 2, box.y + 220);
    const blink = Math.floor(state.time * 2) % 2 === 0;
    if (blink) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = `700 21px ${FONT}`;
      ctx.fillText('Press SPACE or CLICK to run again', FIELD.width / 2, box.y + 268);
    }
  }

  function draw(state, screen, best) {
    resize();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#11141b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
    if (state.shake > 0) {
      const magnitude = state.shake * 22;
      ctx.translate((Math.random() - 0.5) * magnitude, (Math.random() - 0.5) * magnitude);
    }
    drawBackground(state);
    drawParticles(state);
    for (let index = 0; index < state.items.length; index += 1) {
      const item = state.items[index];
      if (!item.active) continue;
      if (item.kind === 'obstacle') drawObstacle(item, state.time);
      else drawPickup(item, state.time);
    }
    drawFarmer(state);
    // While invulnerable after a hit the turkey is drawn faded, never hidden outright,
    // so a staged frame always shows it.
    drawTurkey(state.player, state.time);
    if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) drawHud(state, best);
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
