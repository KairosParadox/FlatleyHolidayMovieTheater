/* ============================================================================
   FLATLEY HOLIDAY ARCADE — GAME 4: NAKATOMI TOWER STACKER (DIE HARD)
   RADM McCoy Theater • Stack 20 floors to reach the Rooftop Helipad Bonus!
   ============================================================================ */

(function () {
  if (!window.FlatleyArcade) return;

  const W = 400;
  const H = 600;
  const FLOOR_H = 26;
  const TARGET_FLOORS = 20; // Reach Floor 20 for the Rooftop Mega Bonus!
  const BASE_Y = 530;

  let canvas, ctx, api;
  let rafId = null;
  let tick = 0;
  let gameState = "ready"; // ready | playing | won | gameover
  let score = 0;
  let perfectStreak = 0;
  let stack = [];
  let activeFloor = null;
  let fallingDebris = [];
  let popups = [];
  let cameraY = 0;
  let targetCameraY = 0;
  let handlers = {};

  function enterReady() {
    gameState = "ready";
    score = 0;
    perfectStreak = 0;
    fallingDebris = [];
    popups = [];
    cameraY = 0;
    targetCameraY = 0;
    stack = [{ x: W / 2 - 90, y: BASE_Y, w: 180, floorNum: 0 }];
    activeFloor = null;
    api.setScore(score);
    renderControls();
  }

  function startRound() {
    gameState = "playing";
    score = 0;
    perfectStreak = 0;
    fallingDebris = [];
    popups = [];
    cameraY = 0;
    targetCameraY = 0;
    stack = [{ x: W / 2 - 90, y: BASE_Y, w: 180, floorNum: 0 }];
    api.setScore(score);
    api.sound.bell();
    spawnNextFloor();
    renderControls();
  }

  function spawnNextFloor() {
    const top = stack[stack.length - 1];
    const nextNum = top.floorNum + 1;
    const speed = Math.min(7.2, 2.7 + nextNum * 0.22);
    const startLeft = nextNum % 2 === 1;

    activeFloor = {
      x: startLeft ? 16 : W - top.w - 16,
      y: top.y - FLOOR_H,
      w: top.w,
      vx: startLeft ? speed : -speed,
      floorNum: nextNum,
    };

    // Smoothly scroll camera upward once tower climbs above mid-screen
    if (activeFloor.y < 280) {
      targetCameraY = 280 - activeFloor.y;
    }
  }

  function renderControls() {
    if (gameState === "ready") {
      api.controlsEl.innerHTML = `
        <button id="dh-start-btn" class="btn-gold-lg" style="max-width:280px;">
          🏢 Start Nakatomi Stacker
        </button>
      `;
      document.getElementById("dh-start-btn").addEventListener("click", startRound);
    } else if (gameState === "gameover" || gameState === "won") {
      api.controlsEl.innerHTML = `
        <button id="dh-replay-btn" class="btn-gold-lg" style="max-width:260px;">
          🚁 Climb Again
        </button>
      `;
      document.getElementById("dh-replay-btn").addEventListener("click", startRound);
    } else {
      api.controlsEl.innerHTML = `
        <button id="dh-drop-btn" class="btn-gold-lg" style="max-width:300px;padding:14px;">
          ⬇ LOCK FLOOR ${activeFloor ? activeFloor.floorNum : 1} / ${TARGET_FLOORS}
        </button>
      `;
      document.getElementById("dh-drop-btn").addEventListener("click", dropFloor);
    }
  }

  function dropFloor() {
    if (gameState !== "playing" || !activeFloor) return;

    const prev = stack[stack.length - 1];
    const curr = activeFloor;
    const diff = curr.x - prev.x;

    // 1. Perfect Alignment Snap (within 6px)
    if (Math.abs(diff) <= 6) {
      curr.x = prev.x;
      perfectStreak++;
      // Reward 3 perfect drops in a row with a tiny width rescue bonus!
      if (perfectStreak >= 3 && curr.w < 180) {
        curr.w = Math.min(180, curr.w + 14);
        curr.x = Math.max(18, Math.min(W - curr.w - 18, curr.x - 7));
      }
      const pts = 40 + perfectStreak * 15;
      score += pts;
      api.sound.bell();
      popups.push({
        x: curr.x + curr.w / 2,
        y: curr.y - 8,
        text: `✨ PERFECT! +${pts}`,
        color: "#f5c542",
        alpha: 1,
      });
    } else {
      // 2. Partial Overlap -> Slice off overhang!
      perfectStreak = 0;
      const overlapLeft = Math.max(curr.x, prev.x);
      const overlapRight = Math.min(curr.x + curr.w, prev.x + prev.w);
      const overlapW = overlapRight - overlapLeft;

      if (overlapW <= 6) {
        // Missed completely -> Game Over
        fallingDebris.push({ x: curr.x, y: curr.y, w: curr.w, vy: 1, alpha: 1 });
        activeFloor = null;
        gameState = "gameover";
        api.sound.tone(120, 0.28, "sawtooth", 0.1);
        const ticketsEarned = Math.max(15, Math.floor(score / 6));
        api.awardTickets(ticketsEarned);
        renderControls();
        return;
      }

      // Create falling overhang chunk
      const cutX = diff < 0 ? curr.x : overlapRight;
      const cutW = curr.w - overlapW;
      fallingDebris.push({ x: cutX, y: curr.y, w: cutW, vy: 1, alpha: 1 });

      curr.x = overlapLeft;
      curr.w = overlapW;
      score += 25;
      api.sound.ticket();
      popups.push({
        x: curr.x + curr.w / 2,
        y: curr.y - 8,
        text: "+25",
        color: "#a8dcff",
        alpha: 1,
      });
    }

    stack.push({ x: curr.x, y: curr.y, w: curr.w, floorNum: curr.floorNum });
    api.setScore(score);

    // Check if player reached the Rooftop Helipad!
    if (curr.floorNum >= TARGET_FLOORS) {
      score += 250;
      api.setScore(score);
      activeFloor = null;
      gameState = "won";
      api.sound.bell();
      const ticketsEarned = Math.max(40, Math.floor(score / 6));
      api.awardTickets(ticketsEarned);
      renderControls();
      return;
    }

    spawnNextFloor();
    renderControls();
  }

  function update() {
    tick += 0.05;
    cameraY += (targetCameraY - cameraY) * 0.12;

    if (gameState === "playing" && activeFloor) {
      activeFloor.x += activeFloor.vx;
      if (activeFloor.x <= 14) {
        activeFloor.x = 14;
        activeFloor.vx = Math.abs(activeFloor.vx);
      } else if (activeFloor.x + activeFloor.w >= W - 14) {
        activeFloor.x = W - 14 - activeFloor.w;
        activeFloor.vx = -Math.abs(activeFloor.vx);
      }
    }

    // Gravity for sliced floor overhangs
    fallingDebris.forEach((d) => {
      d.y += d.vy;
      d.vy += 0.45;
      d.alpha -= 0.02;
    });
    fallingDebris = fallingDebris.filter((d) => d.alpha > 0);

    popups.forEach((p) => {
      p.y -= 1.2;
      p.alpha -= 0.022;
    });
    popups = popups.filter((p) => p.alpha > 0);
  }

  function drawFloorBlock(x, y, w, floorNum, isMoving) {
    // Glass skyscraper steel frame
    ctx.fillStyle = isMoving ? "#3b82f6" : floorNum % 2 === 0 ? "#1e3a5f" : "#244775";
    ctx.fillRect(x, y, w, FLOOR_H - 2);
    ctx.strokeStyle = isMoving ? "#ffe58f" : "#90cdf4";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, FLOOR_H - 2);

    // Lit holiday office windows along the floor
    const winW = 10;
    const gap = 8;
    for (let wx = x + 6; wx + winW < x + w - 4; wx += winW + gap) {
      const lit = ((floorNum * 7 + Math.floor(wx)) % 3) !== 0;
      ctx.fillStyle = lit ? "#ffe58f" : "rgba(168, 220, 255, 0.25)";
      ctx.fillRect(wx, y + 6, winW, FLOOR_H - 14);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // 1. LA Christmas Eve Night Skyline
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#050914");
    bg.addColorStop(1, "#162038");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Sweeping helicopter searchlight beam across sky
    const beamX = W / 2 + Math.sin(tick * 0.7) * 140;
    ctx.save();
    ctx.fillStyle = "rgba(255, 245, 200, 0.06)";
    ctx.beginPath();
    ctx.moveTo(beamX, 46);
    ctx.lineTo(beamX - 75, H);
    ctx.lineTo(beamX + 75, H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. World-space tower drawing (affected by vertical camera scroll)
    ctx.save();
    ctx.translate(0, cameraY);

    // Rooftop Goal Line at Floor 20
    const roofY = BASE_Y - TARGET_FLOORS * FLOOR_H;
    ctx.strokeStyle = "rgba(245, 197, 66, 0.65)";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, roofY);
    ctx.lineTo(W - 20, roofY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#f5c542";
    ctx.font = "800 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🚁 ROOFTOP HELIPAD — FLOOR 20 (+250 BONUS!)", W / 2, roofY - 8);

    // Base Plaza Foundation
    ctx.fillStyle = "#0e1524";
    ctx.fillRect(0, BASE_Y + FLOOR_H - 2, W, 90);
    ctx.fillStyle = "#c9b5b8";
    ctx.font = "800 11px sans-serif";
    ctx.fillText("NAKATOMI PLAZA LOBBY", W / 2, BASE_Y + FLOOR_H + 22);

    // Stacked Floors
    stack.forEach((f) => drawFloorBlock(f.x, f.y, f.w, f.floorNum, false));

    // Moving Floor
    if (activeFloor) {
      drawFloorBlock(activeFloor.x, activeFloor.y, activeFloor.w, activeFloor.floorNum, true);
    }

    // Falling sliced overhangs
    fallingDebris.forEach((d) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, d.alpha);
      ctx.fillStyle = "#e62e36";
      ctx.fillRect(d.x, d.y, d.w, FLOOR_H - 2);
      ctx.restore();
    });

    // Floating score popups
    popups.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.font = "900 17px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    ctx.restore();

    // 3. Header Marquee (Fixed HUD)
    ctx.fillStyle = "#180a0d";
    ctx.fillRect(0, 0, W, 44);
    ctx.fillStyle = "#f5c542";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🏢 RADM MCCOY • NAKATOMI STACKER", 12, 26);

    const floorCount = stack.length - 1;
    ctx.fillStyle = "#a8dcff";
    ctx.font = "900 13px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`FL ${floorCount}/${TARGET_FLOORS}`, W - 12, 26);

    // 4. Overlays
    if (gameState === "ready") {
      drawCard(
        "🏢 NAKATOMI TOWER STACKER",
        "Tap anywhere to lock each sliding floor!",
        "Reach Floor 20 for the 🚁 +250 Rooftop Mega Bonus!"
      );
    } else if (gameState === "won") {
      const tix = Math.max(40, Math.floor(score / 6));
      drawCard(
        "🚁 YIPPEE-KI-YAY! ROOFTOP!",
        `Final Score: ${score} (+250 Bonus!)`,
        `Earned +${tix} Golden Tickets!`
      );
    } else if (gameState === "gameover") {
      const tix = Math.max(15, Math.floor(score / 6));
      drawCard(
        `🏢 REACHED FLOOR ${floorCount}!`,
        `Final Score: ${score}`,
        `Earned +${tix} Golden Tickets!`
      );
    }
  }

  function drawCard(title, line1, line2) {
    ctx.fillStyle = "rgba(10, 12, 22, 0.9)";
    ctx.fillRect(28, 195, W - 56, 165);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 195, W - 56, 165);

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, W / 2, 238);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 15px sans-serif";
    ctx.fillText(line1, W / 2, 278);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "700 12px sans-serif";
    ctx.fillText(line2, W / 2, 314);
  }

  function loop() {
    update();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.FlatleyArcade.register("diehard", {
    init(canvasEl, gameApi) {
      canvas = canvasEl;
      ctx = canvas.getContext("2d");
      api = gameApi;

      handlers.down = () => {
        if (gameState === "playing") dropFloor();
      };
      handlers.key = (e) => {
        if (e.key === " " && gameState === "playing") {
          e.preventDefault();
          dropFloor();
        }
      };

      canvas.addEventListener("pointerdown", handlers.down);
      window.addEventListener("keydown", handlers.key);

      enterReady();
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      if (canvas) canvas.removeEventListener("pointerdown", handlers.down);
      window.removeEventListener("keydown", handlers.key);
    },
  });
})();
