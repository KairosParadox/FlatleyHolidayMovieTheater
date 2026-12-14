/* ============================================================================
   FLATLEY HOLIDAY ARCADE -- GAME 1: GOLDEN TICKET SKEE-BALL (THE POLAR EXPRESS)
   Polar Express Midnight Train Theme + Left/Right Handed Angled Throws
   100% ASCII-Safe Unicode Escapes (Immune to Windows Encoding Issues)
   ============================================================================ */

(function () {
  if (!window.FlatleyArcade) return;

  const W = 400;
  const H = 600;
  const TOTAL_BALLS = 9;

  // ASCII-safe icon & symbol map
  const SB = {
    leftHand: "\u{1F91A}",
    rightHand: "\u270B",
    train: "\u{1F682}",
    ticket: "\u{1F39F}\uFE0F",
    snow: "\u2744\uFE0F",
    upTri: "\u25B2",
    bullet: "\u2022",
    emDash: "\u2014",
    arrowNW: "\u2196",
    arrowNE: "\u2197",
  };

  // Board geometry
  const RAIL_LEFT = 52;
  const RAIL_RIGHT = W - 52;
  const BACKBOARD_Y = 48;
  const GUTTER_Y = 342;
  const BUMP_Y = 370;
  const WALL_HEIGHT = 13;

  // Large concentric 10-point ring (encloses the 20, 30, 40 cups)
  const RING_10 = {
    x: 200,
    y: 206,
    r: 86,
    wallThick: 7,
  };

  // Outer U-shaped wall cradling the 10-ring (gutter sits right underneath)
  const U_WALL = {
    x: 200,
    y: 206,
    r: 118,
    topY: 72,
    wallThick: 8,
  };

  // Individual raised circular cups
  const CUPS = [
    { x: 102, y: 88,  r: 20, pts: 100, label: "100", gold: true },
    { x: 298, y: 88,  r: 20, pts: 100, label: "100", gold: true },
    { x: 200, y: 100, r: 21, pts: 50,  label: "50",  gold: false },
    { x: 200, y: 148, r: 22, pts: 40,  label: "40",  gold: false },
    { x: 200, y: 198, r: 23, pts: 30,  label: "30",  gold: false },
    { x: 200, y: 250, r: 24, pts: 20,  label: "20",  gold: false },
  ];

  // Decorative twinkling North Pole stars on upper deck
  const STARS = Array.from({ length: 28 }, (_, i) => ({
    x: RAIL_LEFT + 12 + ((i * 53) % (RAIL_RIGHT - RAIL_LEFT - 24)),
    y: 46 + ((i * 37) % (GUTTER_Y - 70)),
    r: (i % 3) * 0.6 + 0.8,
    phase: i * 0.7,
  }));

  let canvas, ctx, api;
  let rafId = null;
  let tick = 0;
  let score = 0;
  let ballsLeft = TOTAL_BALLS;
  let ball = null;
  let dragStart = null;
  let dragCurrent = null;
  let popups = [];
  let gameState = "setup";   // setup | playing | gameover
  let handedness = "right";  // right | left
  let handlers = {};

  function getHandSpawnX() {
    return handedness === "right" ? W / 2 + 58 : W / 2 - 58;
  }

  function getAngleBias(power) {
    const dir = handedness === "right" ? -1 : 1;
    return dir * power * 0.115;
  }

  function enterSetup() {
    gameState = "setup";
    score = 0;
    ballsLeft = TOTAL_BALLS;
    popups = [];
    dragStart = null;
    dragCurrent = null;
    spawnBall();
    api.setScore(score);
    renderControls();
  }

  function startRound() {
    gameState = "playing";
    score = 0;
    ballsLeft = TOTAL_BALLS;
    popups = [];
    dragStart = null;
    dragCurrent = null;
    spawnBall();
    api.setScore(score);
    api.sound.bell();
    renderControls();
  }

  function spawnBall() {
    ball = {
      x: getHandSpawnX(),
      y: 530,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      r: 13,
      state: "ready",
      gutterTimer: 0,
      settleTimer: 0,
    };
  }

  function setHandedness(hand) {
    handedness = hand;
    api.sound.click();
    if (ball && ball.state === "ready") {
      ball.x = getHandSpawnX();
    }
    renderControls();
  }

  function renderControls() {
    if (gameState === "setup") {
      const leftActive = handedness === "left" ? "btn-accent" : "btn-secondary";
      const rightActive = handedness === "right" ? "btn-accent" : "btn-secondary";
      api.controlsEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:340px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button id="sb-left-btn" class="${leftActive}" style="padding:10px;">${SB.leftHand} Left-Handed</button>
            <button id="sb-right-btn" class="${rightActive}" style="padding:10px;">Right-Handed ${SB.rightHand}</button>
          </div>
          <button id="sb-start-btn" class="btn-gold-lg" style="padding:12px;">
            ${SB.train} All Aboard ${SB.emDash} Start (9 Balls)
          </button>
        </div>
      `;
      document.getElementById("sb-left-btn").addEventListener("click", () => setHandedness("left"));
      document.getElementById("sb-right-btn").addEventListener("click", () => setHandedness("right"));
      document.getElementById("sb-start-btn").addEventListener("click", startRound);
      return;
    }

    if (gameState === "gameover") {
      api.controlsEl.innerHTML = `
        <button id="sb-replay-btn" class="btn-gold-lg" style="max-width:260px;">
          ${SB.ticket} Ride Again
        </button>
      `;
      document.getElementById("sb-replay-btn").addEventListener("click", () => {
        api.sound.click();
        enterSetup();
      });
      return;
    }

    const handLabel = handedness === "right" ? `${SB.rightHand} Right` : `${SB.leftHand} Left`;
    api.controlsEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;width:100%;max-width:360px;gap:10px;">
        <span style="font-size:0.82rem;color:#ffe58f;font-weight:700;">
          ${SB.snow} Balls left: ${ballsLeft}
        </span>
        <button id="sb-swap-hand" class="btn-secondary" style="padding:7px 12px;font-size:0.78rem;">
          ${handLabel} (Switch)
        </button>
      </div>
    `;
    document.getElementById("sb-swap-hand").addEventListener("click", () => {
      if (ball && ball.state === "ready") {
        setHandedness(handedness === "right" ? "left" : "right");
      }
    });
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  }

  function onPointerDown(e) {
    if (gameState !== "playing" || !ball || ball.state !== "ready") return;
    const pos = getCanvasPos(e);
    if (pos.y > 390) {
      dragStart = pos;
      dragCurrent = pos;
      const minX = handedness === "right" ? W / 2 + 12 : RAIL_LEFT + 20;
      const maxX = handedness === "right" ? RAIL_RIGHT - 20 : W / 2 - 12;
      ball.x = Math.max(minX, Math.min(maxX, pos.x));
    }
  }

  function onPointerMove(e) {
    if (!dragStart || !ball || ball.state !== "ready") return;
    dragCurrent = getCanvasPos(e);
  }

  function onPointerUp() {
    if (!dragStart || !dragCurrent || !ball || ball.state !== "ready") return;
    const dx = dragCurrent.x - dragStart.x;
    const dy = dragCurrent.y - dragStart.y;

    if (dy < -24) {
      const power = Math.min(19.5, Math.max(7.2, Math.abs(dy) * 0.118));
      const angleBias = getAngleBias(power);
      ball.vx = Math.max(-6.2, Math.min(6.2, dx * 0.045 + angleBias));
      ball.vy = -power;
      ball.state = "rolling";
      api.sound.tone(220, 0.12, "triangle", 0.09);
    }

    dragStart = null;
    dragCurrent = null;
  }

  function finishBall(pts, label) {
    if (pts > 0) {
      score += pts;
      api.setScore(score);
      if (pts >= 100) {
        api.sound.bell();
      } else {
        api.sound.ticket();
      }
      popups.push({
        x: ball.x,
        y: ball.y - 10,
        text: pts >= 100 ? `${SB.ticket} +${label}!` : `+${label}!`,
        alpha: 1,
        gold: pts >= 50,
      });
    } else {
      api.sound.tone(130, 0.16, "sawtooth", 0.06);
      popups.push({
        x: ball.x,
        y: GUTTER_Y - 12,
        text: "Gutter!",
        alpha: 1,
        gold: false,
      });
    }

    ballsLeft--;
    if (ballsLeft <= 0) {
      gameState = "gameover";
      ball = null;
      const ticketsEarned = Math.max(15, Math.floor(score / 4));
      api.awardTickets(ticketsEarned);
    } else {
      spawnBall();
    }
    renderControls();
  }

  function bounceRails() {
    if (ball.x - ball.r < RAIL_LEFT) {
      ball.x = RAIL_LEFT + ball.r;
      ball.vx = Math.abs(ball.vx) * 0.72;
      api.sound.click();
    } else if (ball.x + ball.r > RAIL_RIGHT) {
      ball.x = RAIL_RIGHT - ball.r;
      ball.vx = -Math.abs(ball.vx) * 0.72;
      api.sound.click();
    }
  }

  function collideCircleWall(cx, cy, wallR, thick, bounceInner = true) {
    const dx = ball.x - cx;
    const dy = ball.y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist < 0.001) return false;

    const halfT = thick / 2;
    const outerLimit = wallR + halfT + ball.r;
    const innerLimit = wallR - halfT - ball.r;
    const nx = dx / dist;
    const ny = dy / dist;
    const dot = ball.vx * nx + ball.vy * ny;

    if (dist >= wallR && dist < outerLimit) {
      ball.x = cx + nx * outerLimit;
      ball.y = cy + ny * outerLimit;
      if (dot < 0) {
        ball.vx -= 1.68 * dot * nx;
        ball.vy -= 1.68 * dot * ny;
        api.sound.tone(310, 0.05, "square", 0.05);
      }
      return true;
    }

    if (bounceInner && dist < wallR && dist > innerLimit) {
      ball.x = cx + nx * innerLimit;
      ball.y = cy + ny * innerLimit;
      if (dot > 0) {
        ball.vx -= 1.62 * dot * nx;
        ball.vy -= 1.62 * dot * ny;
        api.sound.tone(290, 0.05, "square", 0.05);
      }
      return true;
    }

    return false;
  }

  function collideUWall() {
    const halfT = U_WALL.wallThick / 2;

    if (ball.y >= U_WALL.y) {
      collideCircleWall(U_WALL.x, U_WALL.y, U_WALL.r, U_WALL.wallThick, true);
    } else if (ball.y >= U_WALL.topY) {
      const leftWallX = U_WALL.x - U_WALL.r;
      const rightWallX = U_WALL.x + U_WALL.r;

      if (Math.abs(ball.x - leftWallX) < ball.r + halfT) {
        if (ball.x >= leftWallX) {
          ball.x = leftWallX + ball.r + halfT;
          ball.vx = Math.abs(ball.vx) * 0.68;
        } else {
          ball.x = leftWallX - ball.r - halfT;
          ball.vx = -Math.abs(ball.vx) * 0.68;
        }
        api.sound.tone(280, 0.05, "square", 0.05);
      }

      if (Math.abs(ball.x - rightWallX) < ball.r + halfT) {
        if (ball.x <= rightWallX) {
          ball.x = rightWallX - ball.r - halfT;
          ball.vx = -Math.abs(ball.vx) * 0.68;
        } else {
          ball.x = rightWallX + ball.r + halfT;
          ball.vx = Math.abs(ball.vx) * 0.68;
        }
        api.sound.tone(280, 0.05, "square", 0.05);
      }
    }
  }

  function checkCupCapture() {
    for (const c of CUPS) {
      const dist = Math.hypot(ball.x - c.x, ball.y - c.y);
      if (dist < c.r - 3) {
        finishBall(c.pts, c.label);
        return true;
      }
    }
    return false;
  }

  function handleBoardWallCollisions() {
    if (ball.z >= WALL_HEIGHT) return;

    for (const c of CUPS) {
      const dist = Math.hypot(ball.x - c.x, ball.y - c.y);
      if (dist >= c.r - 2) {
        collideCircleWall(c.x, c.y, c.r, 5, false);
      }
    }

    collideCircleWall(RING_10.x, RING_10.y, RING_10.r, RING_10.wallThick, true);
    collideUWall();
  }

  function update() {
    tick += 0.04;

    if (ball && gameState === "playing") {
      if (ball.state === "rolling") {
        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.vy *= 0.992;
        ball.vx *= 0.992;
        bounceRails();

        if (ball.y <= BUMP_Y) {
          const speed = Math.abs(ball.vy);
          ball.state = "airborne";
          ball.z = 2;
          ball.vz = speed * 0.50;
          ball.vy = -speed * 0.54;
          ball.vx *= 0.85;
          api.sound.tone(360, 0.1, "sine", 0.09);
        } else if (Math.abs(ball.vy) < 0.45) {
          finishBall(0, "0");
          return;
        }
      } else if (ball.state === "airborne") {
        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.z += ball.vz;
        ball.vz -= 0.34;
        bounceRails();

        if (ball.y < BACKBOARD_Y) {
          ball.y = BACKBOARD_Y;
          ball.vy = Math.abs(ball.vy) * 0.38;
          ball.vz *= 0.6;
          api.sound.tone(180, 0.09, "square", 0.07);
        }

        handleBoardWallCollisions();

        if (ball.z <= 0) {
          ball.z = 0;

          if (ball.y < GUTTER_Y && checkCupCapture()) return;

          if (Math.abs(ball.vz) > 3.2 && ball.y < GUTTER_Y - 12) {
            ball.vz = Math.abs(ball.vz) * 0.28;
            ball.vy = Math.max(0.6, ball.vy * 0.35);
            api.sound.click();
          } else {
            ball.state = "falling";
            ball.vy = Math.max(0.4, ball.vy * 0.25);
          }
        }
      } else if (ball.state === "falling") {
        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.vy += 0.28;
        ball.vx *= 0.96;
        bounceRails();

        if (ball.y < GUTTER_Y - 6 && checkCupCapture()) return;

        handleBoardWallCollisions();

        const dist10 = Math.hypot(ball.x - RING_10.x, ball.y - RING_10.y);
        if (dist10 < RING_10.r - 4 && ball.y > RING_10.y + 42) {
          ball.settleTimer++;
          if (ball.settleTimer > 18) {
            finishBall(10, "10");
            return;
          }
        } else {
          ball.settleTimer = 0;
        }

        const distU = Math.hypot(ball.x - U_WALL.x, ball.y - U_WALL.y);
        if (distU >= RING_10.r && distU <= U_WALL.r + 2 && ball.y > U_WALL.y + U_WALL.r - 22) {
          ball.gutterTimer++;
          if (ball.gutterTimer > 20) {
            ball.state = "gutter";
            ball.y = GUTTER_Y;
            ball.vx = ball.x < W / 2 ? -3.2 : 3.2;
            ball.vy = 0;
            ball.gutterTimer = 22;
            api.sound.tone(110, 0.14, "triangle", 0.09);
            return;
          }
        }

        if (ball.y >= GUTTER_Y) {
          ball.y = GUTTER_Y;
          ball.state = "gutter";
          ball.vx = ball.x < W / 2 ? -3.2 : 3.2;
          ball.vy = 0;
          ball.gutterTimer = 22;
          api.sound.tone(110, 0.14, "triangle", 0.09);
        }
      } else if (ball.state === "gutter") {
        ball.x += ball.vx;
        ball.gutterTimer--;
        if (ball.gutterTimer <= 0 || ball.x < RAIL_LEFT + 8 || ball.x > RAIL_RIGHT - 8) {
          finishBall(0, "0");
          return;
        }
      }
    }

    popups.forEach((p) => {
      p.y -= 1.2;
      p.alpha -= 0.022;
    });
    popups = popups.filter((p) => p.alpha > 0);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // 1. Midnight Locomotive Outer Frame
    ctx.fillStyle = "#060c1a";
    ctx.fillRect(0, 0, W, H);

    // 2. North Pole Starry Night Target Deck
    const deckGrad = ctx.createLinearGradient(0, 36, 0, GUTTER_Y);
    deckGrad.addColorStop(0, "#081229");
    deckGrad.addColorStop(0.55, "#11244a");
    deckGrad.addColorStop(1, "#193563");
    ctx.fillStyle = deckGrad;
    ctx.fillRect(RAIL_LEFT - 4, 36, RAIL_RIGHT - RAIL_LEFT + 8, GUTTER_Y - 36);

    STARS.forEach((s) => {
      const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(tick + s.phase));
      ctx.fillStyle = `rgba(255, 244, 200, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Snowy Polar Express Railroad Alley
    const laneGrad = ctx.createLinearGradient(0, BUMP_Y, 0, H - 16);
    laneGrad.addColorStop(0, "#152b4f");
    laneGrad.addColorStop(1, "#0b1830");
    ctx.fillStyle = laneGrad;
    ctx.fillRect(RAIL_LEFT - 4, BUMP_Y, RAIL_RIGHT - RAIL_LEFT + 8, H - BUMP_Y - 16);

    ctx.fillStyle = "rgba(120, 82, 48, 0.36)";
    for (let ty = BUMP_Y + 22; ty < H - 24; ty += 26) {
      ctx.fillRect(RAIL_LEFT + 28, ty, RAIL_RIGHT - RAIL_LEFT - 56, 7);
    }

    ctx.strokeStyle = "rgba(180, 224, 255, 0.32)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(RAIL_LEFT + 44, H - 18);
    ctx.lineTo(RAIL_LEFT + 62, BUMP_Y + 6);
    ctx.moveTo(RAIL_RIGHT - 44, H - 18);
    ctx.lineTo(RAIL_RIGHT - 62, BUMP_Y + 6);
    ctx.stroke();

    const guideX = getHandSpawnX();
    const lean = handedness === "right" ? -14 : 14;
    ctx.strokeStyle = "rgba(245, 197, 66, 0.32)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const y = 485 - i * 34;
      const cx = guideX + lean * (i * 0.45);
      ctx.beginPath();
      ctx.moveTo(cx - 18, y + 10);
      ctx.lineTo(cx + lean * 0.25, y);
      ctx.lineTo(cx + 18, y + 10);
      ctx.stroke();
    }

    // 4. Recessed Midnight Gutter Trench
    ctx.fillStyle = "#040812";
    ctx.fillRect(RAIL_LEFT - 4, GUTTER_Y - 8, RAIL_RIGHT - RAIL_LEFT + 8, 26);
    ctx.fillStyle = "rgba(168, 220, 255, 0.35)";
    ctx.font = "700 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${SB.snow} SNOWY GUTTER / BALL RETURN ${SB.snow}`, W / 2, GUTTER_Y + 8);

    // 5. Brushed Brass "All Aboard" Launch Bump
    const bumpGrad = ctx.createLinearGradient(0, GUTTER_Y + 18, 0, BUMP_Y + 10);
    bumpGrad.addColorStop(0, "#ffe58f");
    bumpGrad.addColorStop(0.45, "#e0a526");
    bumpGrad.addColorStop(1, "#7c520d");
    ctx.fillStyle = bumpGrad;
    ctx.fillRect(RAIL_LEFT - 4, GUTTER_Y + 18, RAIL_RIGHT - RAIL_LEFT + 8, BUMP_Y - GUTTER_Y - 4);
    ctx.fillStyle = "#160d04";
    ctx.font = "900 9px sans-serif";
    ctx.fillText(`${SB.upTri} ALL ABOARD LAUNCH BUMP ${SB.upTri}`, W / 2, GUTTER_Y + 32);

    // 6. Polar Express Locomotive Side Rails
    ctx.fillStyle = "#122447";
    ctx.fillRect(RAIL_LEFT - 18, 36, 14, H - 52);
    ctx.fillRect(RAIL_RIGHT + 4, 36, 14, H - 52);

    ctx.fillStyle = "#f5c542";
    ctx.fillRect(RAIL_LEFT - 6, 36, 3, H - 52);
    ctx.fillRect(RAIL_RIGHT + 3, 36, 3, H - 52);

    ctx.fillStyle = "rgba(255, 229, 143, 0.65)";
    for (let ry = 54; ry < H - 24; ry += 32) {
      ctx.beginPath();
      ctx.arc(RAIL_LEFT - 12, ry, 2, 0, Math.PI * 2);
      ctx.arc(RAIL_RIGHT + 12, ry, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Header Marquee
    ctx.fillStyle = "#081226";
    ctx.fillRect(0, 0, W, 36);
    ctx.strokeStyle = "rgba(245, 197, 66, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 36);
    ctx.lineTo(W, 36);
    ctx.stroke();

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${SB.train} THE POLAR EXPRESS ${SB.bullet} GOLDEN TICKET SKEE-BALL`, W / 2, 23);

    // 8. Outer U-Shaped Frosted Silver Wall
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = U_WALL.wallThick + 4;
    ctx.beginPath();
    ctx.moveTo(U_WALL.x - U_WALL.r, U_WALL.topY + 4);
    ctx.lineTo(U_WALL.x - U_WALL.r, U_WALL.y + 4);
    ctx.arc(U_WALL.x, U_WALL.y + 4, U_WALL.r, Math.PI, 0, true);
    ctx.lineTo(U_WALL.x + U_WALL.r, U_WALL.topY + 4);
    ctx.stroke();

    ctx.strokeStyle = "#d9eeff";
    ctx.lineWidth = U_WALL.wallThick;
    ctx.beginPath();
    ctx.moveTo(U_WALL.x - U_WALL.r, U_WALL.topY);
    ctx.lineTo(U_WALL.x - U_WALL.r, U_WALL.y);
    ctx.arc(U_WALL.x, U_WALL.y, U_WALL.r, Math.PI, 0, true);
    ctx.lineTo(U_WALL.x + U_WALL.r, U_WALL.topY);
    ctx.stroke();
    ctx.restore();

    // 9. Large Concentric 10-Point Ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(RING_10.x, RING_10.y, RING_10.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(168, 220, 255, 0.08)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(RING_10.x, RING_10.y + 4, RING_10.r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(0, 0, 0, 0.5)";
    ctx.lineWidth = RING_10.wallThick + 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(RING_10.x, RING_10.y, RING_10.r, 0, Math.PI * 2);
    ctx.strokeStyle = "#eef7ff";
    ctx.lineWidth = RING_10.wallThick;
    ctx.stroke();

    ctx.fillStyle = "#0b1830";
    ctx.fillRect(RING_10.x - 15, RING_10.y + RING_10.r - 12, 30, 16);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(RING_10.x - 15, RING_10.y + RING_10.r - 12, 30, 16);
    ctx.fillStyle = "#ffe58f";
    ctx.font = "900 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("10", RING_10.x, RING_10.y + RING_10.r - 4);
    ctx.restore();

    // 10. Individual Raised Circular Cups
    CUPS.forEach((c) => {
      ctx.beginPath();
      ctx.arc(c.x, c.y + 4, c.r + 2, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.52)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fillStyle = c.gold ? "#1c1506" : "#070f21";
      ctx.fill();

      ctx.lineWidth = c.gold ? 5 : 4.5;
      ctx.strokeStyle = c.gold ? "#f5c542" : "#b8e0ff";
      ctx.stroke();

      ctx.fillStyle = c.gold ? "#ffe58f" : "#ffffff";
      ctx.font = "900 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(c.label, c.x, c.y);
    });

    // Active handedness launch zone highlight
    const zoneX = handedness === "right" ? W / 2 + 4 : RAIL_LEFT;
    const zoneW = (RAIL_RIGHT - RAIL_LEFT) / 2 - 4;
    ctx.fillStyle = "rgba(245, 197, 66, 0.11)";
    ctx.fillRect(zoneX, 486, zoneW, 84);
    ctx.strokeStyle = "rgba(245, 197, 66, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(zoneX, 486, zoneW, 84);

    ctx.fillStyle = "rgba(220, 240, 255, 0.85)";
    ctx.font = "700 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      handedness === "right" ? `RIGHT-HAND LAUNCH ${SB.arrowNW}` : `${SB.arrowNE} LEFT-HAND LAUNCH`,
      zoneX + zoneW / 2,
      560
    );

    // Aiming line + Power Bar while dragging
    if (gameState === "playing" && dragStart && dragCurrent && ball && ball.state === "ready") {
      const dx = dragCurrent.x - dragStart.x;
      const dy = dragCurrent.y - dragStart.y;
      if (dy < -10) {
        const pct = Math.min(1, Math.max(0.08, Math.abs(dy) / 160));
        const previewPower = Math.min(19.5, Math.max(7.2, Math.abs(dy) * 0.118));
        const previewBias = getAngleBias(previewPower);
        const aimVx = Math.max(-6.2, Math.min(6.2, dx * 0.045 + previewBias));

        ctx.strokeStyle = "#f5c542";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(ball.x, ball.y);
        ctx.lineTo(ball.x + aimVx * 18, ball.y + dy * 1.05);
        ctx.stroke();
        ctx.setLineDash([]);

        const barX = W - 24;
        const barY = 395;
        const barH = 155;
        ctx.fillStyle = "rgba(6, 12, 26, 0.85)";
        ctx.fillRect(barX, barY, 12, barH);
        ctx.fillStyle = pct > 0.82 ? "#e62e36" : pct > 0.45 ? "#f5c542" : "#7cc8ff";
        ctx.fillRect(barX, barY + barH * (1 - pct), 12, barH * pct);
        ctx.strokeStyle = "#ffe58f";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(barX, barY, 12, barH);
      }
    }

    // Draw Snowball
    if (ball) {
      const depthScale = 0.82 + (ball.y / H) * 0.24;
      const airScale = 1 + ball.z * 0.009;
      const drawR = ball.r * depthScale * airScale;
      const drawY = ball.y - ball.z * 1.15;

      if (ball.z > 1) {
        ctx.beginPath();
        ctx.ellipse(
          ball.x,
          ball.y + 4,
          ball.r * depthScale * 0.9,
          ball.r * depthScale * 0.5,
          0,
          0,
          Math.PI * 2
        );
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fill();
      }

      const grad = ctx.createRadialGradient(
        ball.x - drawR * 0.3,
        drawY - drawR * 0.3,
        2,
        ball.x,
        drawY,
        drawR
      );
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(1, ball.state === "gutter" ? "#5c6f8a" : "#9bd4ff");

      ctx.beginPath();
      ctx.arc(ball.x, drawY, drawR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = ball.state === "gutter" ? "#3b495e" : "#e3f3ff";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Floating score popups
    popups.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.gold ? "#f5c542" : "#e3f3ff";
      ctx.font = p.gold ? "900 24px sans-serif" : "800 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    // Start Setup Overlay Card
    if (gameState === "setup") {
      ctx.fillStyle = "rgba(8, 16, 36, 0.9)";
      ctx.fillRect(32, 178, W - 64, 174);
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 3;
      ctx.strokeRect(32, 178, W - 64, 174);

      ctx.fillStyle = "#f5c542";
      ctx.font = "900 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${SB.train} THE POLAR EXPRESS`, W / 2, 214);

      ctx.fillStyle = "#a8dcff";
      ctx.font = "700 13px sans-serif";
      const stanceText =
        handedness === "right"
          ? `Stance: Right-Handed (Angled Left ${SB.arrowNW})`
          : `Stance: Left-Handed (Angled Right ${SB.arrowNE})`;
      ctx.fillText(stanceText, W / 2, 252);

      ctx.fillStyle = "#dbeafe";
      ctx.font = "600 12px sans-serif";
      ctx.fillText("Pick your hand below, then tap ALL ABOARD!", W / 2, 290);
      ctx.fillText("Swipe up the tracks to punch Golden Tickets.", W / 2, 314);
    }

    // Game Over Overlay Card
    if (gameState === "gameover") {
      ctx.fillStyle = "rgba(8, 16, 36, 0.92)";
      ctx.fillRect(36, 195, W - 72, 165);
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 3;
      ctx.strokeRect(36, 195, W - 72, 165);

      ctx.fillStyle = "#f5c542";
      ctx.font = "900 24px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${SB.ticket} BELIEVE! ALL ABOARD!`, W / 2, 240);

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 18px sans-serif";
      ctx.fillText(`Final Score: ${score}`, W / 2, 280);

      ctx.fillStyle = "#6ee7b7";
      ctx.font = "700 15px sans-serif";
      ctx.fillText(`Earned +${Math.max(15, Math.floor(score / 4))} Golden Tickets!`, W / 2, 318);
    }
  }

  function loop() {
    update();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.FlatleyArcade.register("skeeball", {
    init(canvasEl, gameApi) {
      canvas = canvasEl;
      ctx = canvas.getContext("2d");
      api = gameApi;

      handlers.down = onPointerDown;
      handlers.move = onPointerMove;
      handlers.up = onPointerUp;

      canvas.addEventListener("pointerdown", handlers.down);
      window.addEventListener("pointermove", handlers.move);
      window.addEventListener("pointerup", handlers.up);

      enterSetup();
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      if (canvas) canvas.removeEventListener("pointerdown", handlers.down);
      window.removeEventListener("pointermove", handlers.move);
      window.removeEventListener("pointerup", handlers.up);
    },
  });
})();
