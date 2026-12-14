/* ============================================================================
   FLATLEY HOLIDAY ARCADE -- GAME 6: ELF SLEIGH RUN (CENTRAL PARK CLIMAX)
   Adapted T-6B Flight Thrust + Present Drops + Clausometer Jet Engine
   100% ASCII-Safe Unicode Escapes (Immune to Windows Encoding Issues)
   ============================================================================ */

(function () {
  if (!window.FlatleyArcade) return;

  const W = 400;
  const H = 600;
  const GROUND_Y = 532;
  const FLIGHT_DURATION = 35; // 35-second open-house run

  const IC = {
    elf: "\u{1F9DD}",
    santa: "\u{1F385}",
    gift: "\u{1F381}",
    candy: "\u{1F36C}",
    syrup: "\u{1F95E}",
    note: "\u{1F3B5}",
    star: "\u2B50",
    fire: "\u{1F525}",
    tree: "\u{1F384}",
    up: "\u2B06\uFE0F",
    bullet: "\u2022",
    sparkle: "\u2728",
  };

  // NYC Parallax Skyline Silhouettes (Empire State & Chrysler accents)
  const SKYLINE = [
    { x: 0,   w: 44, h: 115, spire: false },
    { x: 48,  w: 36, h: 175, spire: true  }, // Empire State style
    { x: 92,  w: 50, h: 95,  spire: false },
    { x: 148, w: 38, h: 145, spire: false },
    { x: 194, w: 42, h: 190, spire: true  }, // Chrysler style
    { x: 244, w: 54, h: 105, spire: false },
    { x: 306, w: 40, h: 155, spire: false },
    { x: 352, w: 48, h: 120, spire: false },
  ];

  let canvas, ctx, api;
  let rafId = null;
  let lastTime = 0;
  let tick = 0;
  let gameState = "ready"; // ready | playing | gameover
  let score = 0;
  let deliveries = 0;
  let timeLeft = FLIGHT_DURATION;
  let spirit = 55;         // Clausometer 0..100
  let jetTimer = 0;        // >0 when hidden jet engine is firing!
  let dropCooldown = 0;
  let skylineOffset = 0;

  let isThrusting = false;
  let sleigh = null;
  let presents = [];
  let targets = [];     // Cheer zones, rooftops/chimneys, Buddy
  let obstacles = [];   // Central Park tall pines & snow clouds
  let pickups = [];     // Floating Candy Canes & Maple Syrup
  let popups = [];
  let snow = [];
  let timers = { target: 0.4, obstacle: 1.5, pickup: 2.2 };
  let keyHandlers = {};

  function initSnow() {
    snow = Array.from({ length: 34 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.2 + Math.random() * 2,
      s: 0.7 + Math.random() * 1.4,
    }));
  }

  function enterReady() {
    gameState = "ready";
    score = 0;
    deliveries = 0;
    timeLeft = FLIGHT_DURATION;
    spirit = 55;
    jetTimer = 0;
    isThrusting = false;
    sleigh = { x: 86, y: 220, vy: 0, wobble: 0 };
    presents = [];
    targets = [];
    obstacles = [];
    pickups = [];
    popups = [];
    api.setScore(0);
    renderControls();
  }

  function startRun() {
    gameState = "playing";
    score = 0;
    deliveries = 0;
    timeLeft = FLIGHT_DURATION;
    spirit = 55;
    jetTimer = 0;
    dropCooldown = 0;
    isThrusting = false;
    sleigh = { x: 86, y: 220, vy: 0, wobble: 0 };
    presents = [];
    targets = [];
    obstacles = [];
    pickups = [];
    popups = [];
    timers = { target: 0.25, obstacle: 1.8, pickup: 2.0 };
    api.setScore(0);
    api.sound.bell();
    lastTime = performance.now();
    renderControls();
  }

  function dropGift() {
    if (gameState !== "playing" || dropCooldown > 0) return;
    dropCooldown = 0.28;
    const giftColors = ["#e62e36", "#22c55e", "#f5c542", "#3b82f6"];
    presents.push({
      x: sleigh.x + 8,
      y: sleigh.y + 18,
      vx: jetTimer > 0 ? 2.4 : 1.5,
      vy: 1.8,
      color: giftColors[Math.floor(Math.random() * giftColors.length)],
      rot: 0,
    });
    api.sound.tone(520, 0.08, "triangle", 0.09);
  }

  function renderControls() {
    if (gameState === "ready") {
      api.controlsEl.innerHTML = `
        <button id="elf-start-btn" class="btn-gold-lg" style="max-width:290px;">
          ${IC.elf} Launch Sleigh Run (${FLIGHT_DURATION}s)
        </button>
      `;
      document.getElementById("elf-start-btn").addEventListener("click", startRun);
      return;
    }

    if (gameState === "gameover") {
      api.controlsEl.innerHTML = `
        <button id="elf-replay-btn" class="btn-gold-lg" style="max-width:260px;">
          ${IC.elf} Fly Again
        </button>
      `;
      document.getElementById("elf-replay-btn").addEventListener("click", startRun);
      return;
    }

    // Dual-thumb mobile controls (keeps thumbs off the canvas!)
    api.controlsEl.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:370px;">
        <button id="elf-thrust-btn" class="btn-gold-lg" style="padding:14px 8px;user-select:none;">
          ${IC.up} HOLD THRUST
        </button>
        <button id="elf-drop-btn" class="btn-accent" style="padding:14px 8px;font-size:1rem;">
          ${IC.gift} DROP GIFT
        </button>
      </div>
    `;

    const thrustBtn = document.getElementById("elf-thrust-btn");
    thrustBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      isThrusting = true;
    });
    const stopThrust = () => {
      isThrusting = false;
    };
    thrustBtn.addEventListener("pointerup", stopThrust);
    thrustBtn.addEventListener("pointerleave", stopThrust);
    thrustBtn.addEventListener("pointercancel", stopThrust);

    document.getElementById("elf-drop-btn").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      dropGift();
    });
  }

  function spawnTarget() {
    const roll = Math.random();
    if (roll < 0.24) {
      // Bonus Moving Buddy Target!
      targets.push({
        kind: "buddy",
        x: W + 30,
        y: GROUND_Y - 34,
        w: 44,
        h: 36,
        hit: false,
      });
    } else if (roll < 0.62) {
      // Park Singing Cheer Zone
      targets.push({
        kind: "cheer",
        x: W + 30,
        y: GROUND_Y - 26,
        w: 68,
        h: 28,
        hit: false,
      });
    } else {
      // NYC Rooftop & Chimney
      targets.push({
        kind: "chimney",
        x: W + 30,
        y: GROUND_Y - 64,
        w: 58,
        h: 64,
        hit: false,
      });
    }
  }

  function spawnObstacle() {
    if (Math.random() < 0.55) {
      // Tall Central Park Snowy Pine
      const h = 75 + Math.random() * 55;
      obstacles.push({
        kind: "pine",
        x: W + 30,
        y: GROUND_Y - h,
        w: 36,
        h,
        bumped: false,
      });
    } else {
      // Low-flying snow cloud / turbulence
      obstacles.push({
        kind: "cloud",
        x: W + 40,
        y: 80 + Math.random() * 210,
        w: 68,
        h: 32,
        bumped: false,
      });
    }
  }

  function spawnPickup() {
    const isSyrup = Math.random() < 0.45;
    pickups.push({
      x: W + 24,
      y: 90 + Math.random() * 260,
      r: 17,
      icon: isSyrup ? IC.syrup : IC.candy,
      boost: isSyrup ? 24 : 16,
      pts: isSyrup ? 35 : 25,
    });
  }

  function addSpirit(amount) {
    spirit = Math.max(0, Math.min(100, spirit + amount));
    if (spirit >= 100 && jetTimer <= 0) {
      jetTimer = 4.5; // Ignite Santa's hidden jet engine!
      api.sound.tone(180, 0.2, "sawtooth", 0.1, 0);
      api.sound.bell();
      popups.push({
        x: W / 2,
        y: 130,
        text: `${IC.fire} JET ENGINE 2x BOOST! ${IC.fire}`,
        color: "#f5c542",
        alpha: 1,
        big: true,
      });
    }
  }

  function update(dt) {
    tick += dt * 8;

    // Snowfall always animates
    snow.forEach((f) => {
      f.y += f.s;
      f.x -= 0.45;
      if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
      if (f.x < -4) f.x = W + 4;
    });

    popups.forEach((p) => {
      p.y -= 36 * dt;
      p.alpha -= 0.9 * dt;
    });
    popups = popups.filter((p) => p.alpha > 0);

    if (gameState !== "playing") return;

    // Flight countdown
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      gameState = "gameover";
      isThrusting = false;

      const ticketsEarned = Math.max(20, Math.floor(score / 5));
      api.awardTickets(ticketsEarned);
      renderControls();
      return;
    }

    if (dropCooldown > 0) dropCooldown -= dt;

    // Jet Engine vs Normal Cruise Speed
    const jetActive = jetTimer > 0;
    if (jetActive) {
      jetTimer -= dt;
      if (jetTimer <= 0) {
        jetTimer = 0;
        spirit = 45; // Reset gauge after boost
      }
    } else {
      // Clausometer gently drains while flying
      spirit = Math.max(8, spirit - 2.6 * dt);
    }

    const scrollSpeed = (jetActive ? 225 : 145) * dt;
    skylineOffset = (skylineOffset + scrollSpeed * 0.25) % W;

    // Adapted T-6B Flight Physics (gentle & forgiving for casual mobile players)
    if (isThrusting) {
      sleigh.vy -= 14.5 * dt;
    }
    sleigh.vy += 6.2 * dt; // Soft gravity
    sleigh.vy = Math.max(-4.6, Math.min(4.6, sleigh.vy));
    sleigh.y += sleigh.vy;

    // Ceiling & treetop floor clamps
    if (sleigh.y < 64) {
      sleigh.y = 64;
      sleigh.vy = 0.2;
    }
    if (sleigh.y > GROUND_Y - 54) {
      sleigh.y = GROUND_Y - 54;
      sleigh.vy = -0.8;
    }
    if (sleigh.wobble > 0) sleigh.wobble = Math.max(0, sleigh.wobble - dt * 3);

    // Spawn world objects
    timers.target -= dt;
    if (timers.target <= 0) {
      spawnTarget();
      timers.target = jetActive ? 1.15 : 1.65;
    }

    timers.obstacle -= dt;
    if (timers.obstacle <= 0) {
      spawnObstacle();
      timers.obstacle = 2.0 + Math.random() * 1.1;
    }

    timers.pickup -= dt;
    if (timers.pickup <= 0) {
      spawnPickup();
      timers.pickup = 2.3 + Math.random() * 1.3;
    }

    // Move Targets
    targets.forEach((t) => {
      t.x -= scrollSpeed * (t.kind === "buddy" ? 1.2 : 1);
    });
    targets = targets.filter((t) => t.x + t.w > -20);

    // Move Obstacles (Gentle wobble bump instead of instant game-over!)
    obstacles.forEach((o) => {
      o.x -= scrollSpeed * (o.kind === "cloud" ? 0.85 : 1);
      if (!o.bumped && !jetActive) {
        const hit =
          sleigh.x + 26 > o.x &&
          sleigh.x - 24 < o.x + o.w &&
          sleigh.y + 14 > o.y &&
          sleigh.y - 14 < o.y + o.h;
        if (hit) {
          o.bumped = true;
          sleigh.wobble = 1;
          sleigh.vy = -2.0;
          spirit = Math.max(5, spirit - 12);
          api.sound.tone(150, 0.14, "sawtooth", 0.08);
          popups.push({ x: sleigh.x + 12, y: sleigh.y - 20, text: "Bump! -Spirit", color: "#ff999e", alpha: 1 });
        }
      }
    });
    obstacles = obstacles.filter((o) => o.x + o.w > -30);

    // Move Airborne Pickups (Candy Canes & Maple Syrup)
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.x -= scrollSpeed * 0.95;
      if (Math.hypot(p.x - sleigh.x, p.y - sleigh.y) < 34) {
        const pts = jetActive ? p.pts * 2 : p.pts;
        score += pts;
        api.setScore(score);
        addSpirit(p.boost);
        api.sound.ticket();
        popups.push({ x: p.x, y: p.y - 10, text: `+${pts} ${IC.sparkle}`, color: "#ffe58f", alpha: 1 });
        pickups.splice(i, 1);
      } else if (p.x < -30) {
        pickups.splice(i, 1);
      }
    }

    // Move Dropped Presents & Check Deliveries
    for (let i = presents.length - 1; i >= 0; i--) {
      const g = presents[i];
      g.x += g.vx;
      g.y += g.vy;
      g.vy += 11.5 * dt; // Gravity downward
      g.rot += 3.5 * dt;

      let landed = false;
      for (const t of targets) {
        if (t.hit) continue;
        if (g.x > t.x - 10 && g.x < t.x + t.w + 10 && g.y + 10 >= t.y && g.y <= t.y + t.h) {
          t.hit = true;
          landed = true;
          deliveries++;

          let basePts = t.kind === "buddy" ? 80 : t.kind === "chimney" ? 50 : 35;
          if (jetActive) basePts *= 2;
          score += basePts;
          api.setScore(score);

          if (t.kind === "buddy") {
            addSpirit(28);
            api.sound.bell();
            popups.push({
              x: Math.min(W - 95, Math.max(95, t.x + 20)),
              y: t.y - 18,
              text: `SANTA! I KNOW HIM! +${basePts}`,
              color: "#f5c542",
              alpha: 1,
            });
          } else if (t.kind === "chimney") {
            addSpirit(16);
            api.sound.ticket();
            popups.push({ x: t.x + t.w / 2, y: t.y - 12, text: `Chimney! +${basePts}`, color: "#6ee7b7", alpha: 1 });
          } else {
            addSpirit(22);
            api.sound.ticket();
            popups.push({ x: t.x + t.w / 2, y: t.y - 14, text: `${IC.note} Cheer! +${basePts}`, color: "#a8dcff", alpha: 1 });
          }
          break;
        }
      }

      if (landed || g.y >= GROUND_Y) {
        presents.splice(i, 1);
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // 1. Snowy NYC Night Sky
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, "#071026");
    sky.addColorStop(0.7, "#11254a");
    sky.addColorStop(1, "#1e3a5f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Full Holiday Moon
    ctx.fillStyle = "rgba(255, 245, 200, 0.88)";
    ctx.beginPath();
    ctx.arc(W - 64, 96, 24, 0, Math.PI * 2);
    ctx.fill();

    // 2. Parallax NYC Skyline Silhouette
    ctx.fillStyle = "#0a1730";
    for (let copy = 0; copy < 2; copy++) {
      SKYLINE.forEach((b) => {
        const bx = b.x - skylineOffset + copy * W;
        const by = GROUND_Y - b.h;
        ctx.fillRect(bx, by, b.w, b.h);
        if (b.spire) {
          ctx.fillRect(bx + b.w / 2 - 2, by - 26, 4, 26);
        }
      });
    }

    // Falling snow particles
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    snow.forEach((f) => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Central Park Snowy Ground
    ctx.fillStyle = "#e6f4ff";
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = "#b8d9f5";
    ctx.fillRect(0, GROUND_Y, W, 5);

    // 4. Draw Obstacles (Central Park Pines & Snow Clouds)
    obstacles.forEach((o) => {
      if (o.kind === "pine") {
        ctx.fillStyle = "#165c34";
        ctx.beginPath();
        ctx.moveTo(o.x + o.w / 2, o.y);
        ctx.lineTo(o.x, o.y + o.h);
        ctx.lineTo(o.x + o.w, o.y + o.h);
        ctx.closePath();
        ctx.fill();
        // Snow cap
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(o.x + o.w / 2, o.y);
        ctx.lineTo(o.x + o.w * 0.25, o.y + 22);
        ctx.lineTo(o.x + o.w * 0.75, o.y + 22);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(215, 232, 248, 0.75)";
        ctx.beginPath();
        ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 5. Draw Ground Targets (Cheer Zones, Chimneys, Buddy!)
    targets.forEach((t) => {
      if (t.kind === "chimney") {
        ctx.fillStyle = t.hit ? "#276749" : "#5c2424";
        ctx.fillRect(t.x, t.y + 14, t.w, t.h - 14);
        // Chimney stack on roof
        ctx.fillStyle = t.hit ? "#6ee7b7" : "#9b2c2c";
        ctx.fillRect(t.x + 16, t.y, 26, 18);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(t.x + 14, t.y, 30, 4);
      } else if (t.kind === "cheer") {
        // Glowing Park Singing Crowd
        ctx.fillStyle = t.hit ? "rgba(110, 231, 183, 0.35)" : "rgba(245, 197, 66, 0.28)";
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.strokeStyle = t.hit ? "#6ee7b7" : "#f5c542";
        ctx.lineWidth = 2;
        ctx.strokeRect(t.x, t.y, t.w, t.h);
        ctx.font = "16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(t.hit ? `${IC.note}${IC.sparkle}${IC.note}` : `${IC.note} SING ${IC.note}`, t.x + t.w / 2, t.y + 19);
      } else if (t.kind === "buddy") {
        // Buddy running & waving!
        const hop = Math.abs(Math.sin(tick * 1.4)) * 6;
        ctx.fillStyle = "rgba(245, 197, 66, 0.3)";
        ctx.beginPath();
        ctx.arc(t.x + 22, t.y + 16 - hop, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "28px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(IC.elf, t.x + 22, t.y + 24 - hop);
        ctx.fillStyle = "#165c34";
        ctx.font = "900 9px sans-serif";
        ctx.fillText("2x BUDDY", t.x + 22, GROUND_Y + 12);
      }
    });

    // 6. Airborne Pickups (Candy Canes & Syrup)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    pickups.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 197, 66, 0.22)";
      ctx.fill();
      ctx.strokeStyle = "#ffe58f";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = "20px sans-serif";
      ctx.fillText(p.icon, p.x, p.y + 1);
    });

    // 7. Dropped Presents
    presents.forEach((g) => {
      ctx.save();
      ctx.translate(g.x, g.y);
      ctx.rotate(g.rot);
      ctx.fillStyle = g.color;
      ctx.fillRect(-9, -9, 18, 18);
      ctx.fillStyle = "#ffe58f";
      ctx.fillRect(-2, -9, 4, 18);
      ctx.fillRect(-9, -2, 18, 4);
      ctx.restore();
    });

    // 8. Santa's Sleigh (with Jet Engine Flames & Wobble!)
    if (sleigh) {
      ctx.save();
      const tilt = sleigh.vy * 0.06 + (sleigh.wobble > 0 ? Math.sin(tick * 6) * 0.35 : 0);
      ctx.translate(sleigh.x, sleigh.y);
      ctx.rotate(tilt);

      // Jet Engine / Thrust Flame
      if (jetTimer > 0 || (isThrusting && gameState === "playing")) {
        const flameLen = jetTimer > 0 ? 34 + Math.random() * 14 : 16 + Math.random() * 8;
        ctx.fillStyle = jetTimer > 0 ? "#f5c542" : "#f97316";
        ctx.beginPath();
        ctx.moveTo(-22, 2);
        ctx.lineTo(-22 - flameLen, 7);
        ctx.lineTo(-22, 12);
        ctx.closePath();
        ctx.fill();
      }

      // Gold Sleigh Runner
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-24, 15);
      ctx.lineTo(24, 15);
      ctx.quadraticCurveTo(32, 15, 32, 6);
      ctx.stroke();

      // Crimson Sleigh Body
      ctx.fillStyle = "#c53030";
      ctx.beginPath();
      ctx.roundRect(-24, -4, 48, 17, 6);
      ctx.fill();
      ctx.strokeStyle = "#ffe58f";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Santa sitting in sleigh
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(IC.santa, 2, -10);
      ctx.restore();
    }

    // 9. Clausometer Side Gauge (Left Edge)
    const gX = 12, gY = 74, gW = 16, gH = 155;
    ctx.fillStyle = "rgba(6, 12, 26, 0.82)";
    ctx.fillRect(gX, gY, gW, gH);
    const fillH = (gH * spirit) / 100;
    ctx.fillStyle = jetTimer > 0 ? "#f5c542" : spirit > 60 ? "#22c55e" : spirit > 30 ? "#f5c542" : "#ef4444";
    ctx.fillRect(gX, gY + gH - fillH, gW, fillH);
    ctx.strokeStyle = "#ffe58f";
    ctx.lineWidth = 1.8;
    ctx.strokeRect(gX, gY, gW, gH);
    ctx.fillStyle = "#ffe58f";
    ctx.font = "900 9px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("CLAUS", gX - 3, gY - 6);

    // 10. Top HUD Marquee
    ctx.fillStyle = "#12261a";
    ctx.fillRect(0, 0, W, 44);
    ctx.strokeStyle = "rgba(245, 197, 66, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(W, 44); ctx.stroke();

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${IC.elf} ELF SLEIGH RUN ${IC.bullet} CENTRAL PARK`, 12, 27);

    ctx.fillStyle = timeLeft <= 7 ? "#ff4d4f" : "#ffe58f";
    ctx.font = "900 14px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${Math.ceil(timeLeft)}s`, W - 12, 27);

    // 11. Floating Popups
    popups.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.font = p.big ? "900 18px sans-serif" : "800 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    // 12. Ready / Game Over Cards
    if (gameState === "ready") {
      drawCard(
        `${IC.elf} ELF SLEIGH RUN`,
        "Hold THRUST to fly & tap DROP GIFT!",
        "Hit Cheer Zones, Chimneys & Buddy to fire the Jet Engine!"
      );
    } else if (gameState === "gameover") {
      const tix = Math.max(20, Math.floor(score / 5));
      drawCard(
        `${IC.sparkle} CHRISTMAS SAVED!`,
        `Score: ${score}  (${deliveries} Gifts Delivered)`,
        `Earned +${tix} Golden Tickets!`
      );
    }
  }

  function drawCard(title, line1, line2) {
    ctx.fillStyle = "rgba(8, 22, 14, 0.92)";
    ctx.fillRect(24, 195, W - 48, 165);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 195, W - 48, 165);

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 21px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, W / 2, 238);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 15px sans-serif";
    ctx.fillText(line1, W / 2, 278);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "700 12px sans-serif";
    ctx.fillText(line2, W / 2, 314);
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.FlatleyArcade.register("elfsleigh", {
    init(canvasEl, gameApi) {
      canvas = canvasEl;
      ctx = canvas.getContext("2d");
      api = gameApi;
      initSnow();

      keyHandlers.down = (e) => {
        if (e.code === "ArrowUp" || e.code === "KeyW") {
          e.preventDefault();
          isThrusting = true;
        }
        if (e.code === "Space" || e.code === "ArrowDown") {
          e.preventDefault();
          dropGift();
        }
      };
      keyHandlers.up = (e) => {
        if (e.code === "ArrowUp" || e.code === "KeyW") isThrusting = false;
      };

      window.addEventListener("keydown", keyHandlers.down);
      window.addEventListener("keyup", keyHandlers.up);

      lastTime = performance.now();
      enterReady();
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", keyHandlers.down);
      window.removeEventListener("keyup", keyHandlers.up);
      isThrusting = false;
    },
  });
})();
