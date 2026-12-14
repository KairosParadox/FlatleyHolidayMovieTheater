/* ============================================================================
   FLATLEY HOLIDAY ARCADE -- GAME 6: ELF SLEIGH RUN (CENTRAL PARK CLIMAX)
   Full Clausometer Briefing + 0% Spirit Stall + Sleigh Integrity + Mobile Hold
   100% ASCII-Safe Unicode Escapes (Immune to Windows Encoding Issues)
   ============================================================================ */

(function () {
  if (!window.FlatleyArcade) return;

  const W = 400;
  const H = 600;
  const GROUND_Y = 532;
  const FLIGHT_DURATION = 35;

  const IC = {
    elf: "\u{1F9DD}",
    santa: "\u{1F385}",
    gift: "\u{1F381}",
    candy: "\u{1F36C}",
    syrup: "\u{1F95E}",
    note: "\u{1F3B5}",
    fire: "\u{1F525}",
    up: "\u2B06\uFE0F",
    bullet: "\u2022",
    sparkle: "\u2728",
    crash: "\u{1F4A5}",
    warn: "\u26A0\uFE0F",
  };

  const SKYLINE = [
    { x: 0,   w: 44, h: 115, spire: false },
    { x: 48,  w: 36, h: 175, spire: true  },
    { x: 92,  w: 50, h: 95,  spire: false },
    { x: 148, w: 38, h: 145, spire: false },
    { x: 194, w: 42, h: 190, spire: true  },
    { x: 244, w: 54, h: 105, spire: false },
    { x: 306, w: 40, h: 155, spire: false },
    { x: 352, w: 48, h: 120, spire: false },
  ];

  let canvas, ctx, api;
  let rafId = null;
  let lastTime = 0;
  let tick = 0;
  let gameState = "ready"; // ready | playing | gameover
  let endReason = "saved"; // saved | crash | spirit
  let score = 0;
  let deliveries = 0;
  let health = 100;        // Sleigh Integrity 0..100
  let timeLeft = FLIGHT_DURATION;
  let spirit = 60;         // Clausometer 0..100
  let jetTimer = 0;
  let dropCooldown = 0;
  let groundSfxCooldown = 0;
  let skylineOffset = 0;

  let thrustSources = { btn: false, canvas: false, key: false };
  let activeBtnPointerId = null;
  let activeCanvasPointerId = null;

  let sleigh = null;
  let presents = [];
  let targets = [];
  let obstacles = [];
  let pickups = [];
  let popups = [];
  let snow = [];
  let timers = { target: 0.4, obstacle: 1.5, pickup: 2.2 };
  let handlers = {};

  function isThrusting() {
    return thrustSources.btn || thrustSources.canvas || thrustSources.key;
  }

  function clearThrust() {
    thrustSources.btn = false;
    thrustSources.canvas = false;
    thrustSources.key = false;
    activeBtnPointerId = null;
    activeCanvasPointerId = null;
  }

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
    endReason = "saved";
    score = 0;
    deliveries = 0;
    health = 100;
    timeLeft = FLIGHT_DURATION;
    spirit = 60;
    jetTimer = 0;
    clearThrust();
    sleigh = { x: 86, y: 210, vy: 0, wobble: 0, scraping: false };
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
    endReason = "saved";
    score = 0;
    deliveries = 0;
    health = 100;
    timeLeft = FLIGHT_DURATION;
    spirit = 60;
    jetTimer = 0;
    dropCooldown = 0;
    groundSfxCooldown = 0;
    clearThrust();
    sleigh = { x: 86, y: 210, vy: 0, wobble: 0, scraping: false };
    presents = [];
    targets = [];
    obstacles = [];
    pickups = [];
    popups = [];
    timers = { target: 0.25, obstacle: 1.8, pickup: 1.8 };
    api.setScore(0);
    api.sound.bell();
    lastTime = performance.now();
    renderControls();
  }

  function endRun(reason) {
    gameState = "gameover";
    endReason = reason; // "saved" | "crash" | "spirit"
    clearThrust();

    if (reason === "saved") {
      api.sound.bell();
    } else {
      api.sound.tone(150, 0.2, "sawtooth", 0.11, 0);
      api.sound.tone(95, 0.34, "sawtooth", 0.11, 0.16);
    }

    const baseTickets = reason === "saved" ? 20 : 10;
    const ticketsEarned = Math.max(baseTickets, Math.floor(score / 5));
    api.awardTickets(ticketsEarned);
    renderControls();
  }

  function damageSleigh(amount, label) {
    if (gameState !== "playing" || jetTimer > 0) return;
    health = Math.max(0, health - amount);
    if (label) {
      sleigh.wobble = 1;
      spirit = Math.max(0, spirit - 8);
      api.sound.tone(145, 0.15, "sawtooth", 0.09);
      popups.push({
        x: sleigh.x + 14,
        y: sleigh.y - 22,
        text: `${label} -${Math.round(amount)}%`,
        color: "#ff7875",
        alpha: 1,
      });
    }
    if (health <= 0) {
      health = 0;
      endRun("crash");
    }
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
      const btnText =
        endReason === "saved"
          ? `${IC.elf} Fly Again`
          : `${IC.elf} Try Again & Save Christmas!`;
      api.controlsEl.innerHTML = `
        <button id="elf-replay-btn" class="btn-gold-lg" style="max-width:290px;">
          ${btnText}
        </button>
      `;
      document.getElementById("elf-replay-btn").addEventListener("click", startRun);
      return;
    }

    api.controlsEl.innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:370px;">
        <button id="elf-thrust-btn" type="button" class="btn-gold-lg"
                style="padding:14px 8px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none;">
          ${IC.up} HOLD THRUST
        </button>
        <button id="elf-drop-btn" type="button" class="btn-accent"
                style="padding:14px 8px;font-size:1rem;user-select:none;-webkit-user-select:none;touch-action:manipulation;">
          ${IC.gift} DROP GIFT
        </button>
      </div>
    `;

    const thrustBtn = document.getElementById("elf-thrust-btn");
    thrustBtn.addEventListener("contextmenu", (e) => e.preventDefault());

    thrustBtn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      activeBtnPointerId = e.pointerId;
      thrustSources.btn = true;
      try {
        thrustBtn.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    const releaseBtn = (e) => {
      if (activeBtnPointerId === null || e.pointerId === activeBtnPointerId) {
        thrustSources.btn = false;
        activeBtnPointerId = null;
      }
    };
    thrustBtn.addEventListener("pointerup", releaseBtn);
    thrustBtn.addEventListener("pointercancel", releaseBtn);
    thrustBtn.addEventListener("lostpointercapture", releaseBtn);

    document.getElementById("elf-drop-btn").addEventListener("pointerdown", (e) => {
      e.preventDefault();
      dropGift();
    });
  }

  function spawnTarget() {
    const roll = Math.random();
    if (roll < 0.24) {
      targets.push({ kind: "buddy", x: W + 30, y: GROUND_Y - 34, w: 44, h: 36, hit: false });
    } else if (roll < 0.60) {
      targets.push({ kind: "cheer", x: W + 30, y: GROUND_Y - 26, w: 68, h: 28, hit: false });
    } else {
      targets.push({ kind: "chimney", x: W + 30, y: GROUND_Y - 68, w: 58, h: 68, hit: false, bumped: false });
    }
  }

  function spawnObstacle() {
    if (Math.random() < 0.58) {
      const h = 76 + Math.random() * 58;
      obstacles.push({ kind: "pine", x: W + 30, y: GROUND_Y - h, w: 36, h, bumped: false });
    } else {
      obstacles.push({ kind: "cloud", x: W + 40, y: 80 + Math.random() * 200, w: 68, h: 32, bumped: false });
    }
  }

  function spawnPickup() {
    const isSyrup = Math.random() < 0.45;
    pickups.push({
      x: W + 24,
      y: 90 + Math.random() * 250,
      r: 17,
      icon: isSyrup ? IC.syrup : IC.candy,
      boost: isSyrup ? 24 : 16,
      pts: isSyrup ? 35 : 25,
    });
  }

  function addSpirit(amount) {
    spirit = Math.max(0, Math.min(100, spirit + amount));
    if (spirit >= 100 && jetTimer <= 0) {
      jetTimer = 4.5;
      api.sound.tone(180, 0.2, "sawtooth", 0.1, 0);
      api.sound.bell();
      popups.push({
        x: W / 2,
        y: 130,
        text: `${IC.fire} JET ENGINE 2x + SHIELD! ${IC.fire}`,
        color: "#f5c542",
        alpha: 1,
        big: true,
      });
    }
  }

  function update(dt) {
    tick += dt * 8;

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

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      endRun("saved");
      return;
    }

    if (dropCooldown > 0) dropCooldown -= dt;
    if (groundSfxCooldown > 0) groundSfxCooldown -= dt;

    const jetActive = jetTimer > 0;
    if (jetActive) {
      jetTimer -= dt;
      if (jetTimer <= 0) {
        jetTimer = 0;
        spirit = 50;
      }
    } else {
      // Clausometer drains steadily; hitting 0% stalls Santa's sleigh!
      spirit = Math.max(0, spirit - 4.2 * dt);
      if (spirit <= 0) {
        spirit = 0;
        endRun("spirit");
        return;
      }
    }

    const scrollSpeed = (jetActive ? 225 : 145) * dt;
    skylineOffset = (skylineOffset + scrollSpeed * 0.25) % W;

    if (isThrusting()) {
      sleigh.vy -= 16.5 * dt;
    }
    sleigh.vy += 6.8 * dt;
    sleigh.vy = Math.max(-5.0, Math.min(5.0, sleigh.vy));
    sleigh.y += sleigh.vy;

    if (sleigh.y < 64) {
      sleigh.y = 64;
      sleigh.vy = 0.2;
    }

    // Ground scraping damages sleigh continuously
    const groundContactY = GROUND_Y - 18;
    if (sleigh.y >= groundContactY) {
      sleigh.y = groundContactY;
      sleigh.vy = 0;
      sleigh.scraping = true;
      sleigh.wobble = 0.6;
      damageSleigh(28 * dt, null);
      if (groundSfxCooldown <= 0 && !jetActive) {
        groundSfxCooldown = 0.32;
        api.sound.tone(110, 0.1, "sawtooth", 0.08);
        popups.push({ x: sleigh.x + 10, y: sleigh.y - 20, text: "PULL UP!", color: "#ff7875", alpha: 1 });
      }
      if (gameState !== "playing") return;
    } else {
      sleigh.scraping = false;
    }

    if (sleigh.wobble > 0 && !sleigh.scraping) {
      sleigh.wobble = Math.max(0, sleigh.wobble - dt * 3);
    }

    timers.target -= dt;
    if (timers.target <= 0) {
      spawnTarget();
      timers.target = jetActive ? 1.15 : 1.55;
    }

    timers.obstacle -= dt;
    if (timers.obstacle <= 0) {
      spawnObstacle();
      timers.obstacle = 2.0 + Math.random() * 1.1;
    }

    timers.pickup -= dt;
    if (timers.pickup <= 0) {
      spawnPickup();
      timers.pickup = 2.1 + Math.random() * 1.2;
    }

    // Targets & House Collisions
    for (const t of targets) {
      t.x -= scrollSpeed * (t.kind === "buddy" ? 1.2 : 1);
      if (t.kind === "chimney" && !t.bumped && !jetActive) {
        const hitHouse =
          sleigh.x + 22 > t.x &&
          sleigh.x - 22 < t.x + t.w &&
          sleigh.y + 14 > t.y + 8 &&
          sleigh.y - 12 < t.y + t.h;
        if (hitHouse) {
          t.bumped = true;
          sleigh.vy = -2.4;
          damageSleigh(22, "House Hit!");
          if (gameState !== "playing") return;
        }
      }
    }
    targets = targets.filter((t) => t.x + t.w > -20);

    // Obstacles (Trees & Clouds)
    for (const o of obstacles) {
      o.x -= scrollSpeed * (o.kind === "cloud" ? 0.85 : 1);
      if (!o.bumped && !jetActive) {
        const hit =
          sleigh.x + 24 > o.x &&
          sleigh.x - 22 < o.x + o.w &&
          sleigh.y + 14 > o.y &&
          sleigh.y - 12 < o.y + o.h;
        if (hit) {
          o.bumped = true;
          sleigh.vy = o.kind === "pine" ? -2.4 : (Math.random() - 0.5) * 3;
          damageSleigh(o.kind === "pine" ? 22 : 12, o.kind === "pine" ? "Tree Hit!" : "Storm!");
          if (gameState !== "playing") return;
        }
      }
    }
    obstacles = obstacles.filter((o) => o.x + o.w > -30);

    // Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.x -= scrollSpeed * 0.95;
      if (Math.hypot(p.x - sleigh.x, p.y - sleigh.y) < 34) {
        const pts = jetActive ? p.pts * 2 : p.pts;
        score += pts;
        api.setScore(score);
        health = Math.min(100, health + 5);
        addSpirit(p.boost);
        api.sound.ticket();
        popups.push({ x: p.x, y: p.y - 10, text: `+${pts} ${IC.sparkle}`, color: "#ffe58f", alpha: 1 });
        pickups.splice(i, 1);
      } else if (p.x < -30) {
        pickups.splice(i, 1);
      }
    }

    // Presents
    for (let i = presents.length - 1; i >= 0; i--) {
      const g = presents[i];
      g.x += g.vx;
      g.y += g.vy;
      g.vy += 11.5 * dt;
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
            addSpirit(30);
            api.sound.bell();
            popups.push({
              x: Math.min(W - 95, Math.max(95, t.x + 20)),
              y: t.y - 18,
              text: `SANTA! I KNOW HIM! +${basePts}`,
              color: "#f5c542",
              alpha: 1,
            });
          } else if (t.kind === "chimney") {
            addSpirit(18);
            api.sound.ticket();
            popups.push({ x: t.x + t.w / 2, y: t.y - 12, text: `Chimney! +${basePts}`, color: "#6ee7b7", alpha: 1 });
          } else {
            addSpirit(24);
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

    // 1. Night Sky
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, "#071026");
    sky.addColorStop(0.7, "#11254a");
    sky.addColorStop(1, "#1e3a5f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "rgba(255, 245, 200, 0.88)";
    ctx.beginPath();
    ctx.arc(W - 64, 96, 24, 0, Math.PI * 2);
    ctx.fill();

    // 2. Parallax NYC Skyline
    ctx.fillStyle = "#0a1730";
    for (let copy = 0; copy < 2; copy++) {
      SKYLINE.forEach((b) => {
        const bx = b.x - skylineOffset + copy * W;
        const by = GROUND_Y - b.h;
        ctx.fillRect(bx, by, b.w, b.h);
        if (b.spire) ctx.fillRect(bx + b.w / 2 - 2, by - 26, 4, 26);
      });
    }

    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    snow.forEach((f) => {
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 3. Central Park Ground
    ctx.fillStyle = "#e6f4ff";
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = "#b8d9f5";
    ctx.fillRect(0, GROUND_Y, W, 5);

    // 4. Obstacles
    obstacles.forEach((o) => {
      if (o.kind === "pine") {
        ctx.fillStyle = "#165c34";
        ctx.beginPath();
        ctx.moveTo(o.x + o.w / 2, o.y);
        ctx.lineTo(o.x, o.y + o.h);
        ctx.lineTo(o.x + o.w, o.y + o.h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.moveTo(o.x + o.w / 2, o.y);
        ctx.lineTo(o.x + o.w * 0.25, o.y + 22);
        ctx.lineTo(o.x + o.w * 0.75, o.y + 22);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(200, 218, 236, 0.78)";
        ctx.beginPath();
        ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 5. Ground Targets
    targets.forEach((t) => {
      if (t.kind === "chimney") {
        ctx.fillStyle = t.hit ? "#276749" : "#5c2424";
        ctx.fillRect(t.x, t.y + 14, t.w, t.h - 14);
        ctx.fillStyle = t.hit ? "#6ee7b7" : "#9b2c2c";
        ctx.fillRect(t.x + 16, t.y, 26, 18);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(t.x + 14, t.y, 30, 4);
      } else if (t.kind === "cheer") {
        ctx.fillStyle = t.hit ? "rgba(110, 231, 183, 0.35)" : "rgba(245, 197, 66, 0.28)";
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.strokeStyle = t.hit ? "#6ee7b7" : "#f5c542";
        ctx.lineWidth = 2;
        ctx.strokeRect(t.x, t.y, t.w, t.h);
        ctx.font = "16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(t.hit ? `${IC.note}${IC.sparkle}${IC.note}` : `${IC.note} SING ${IC.note}`, t.x + t.w / 2, t.y + 19);
      } else if (t.kind === "buddy") {
        const hop = Math.abs(Math.sin(tick * 1.4)) * 6;
        const bx = t.x + 22;
        const by = t.y + 12 - hop;

        // Solid high-contrast green & gold spotlight badge
        ctx.fillStyle = "#14532d";
        ctx.beginPath();
        ctx.arc(bx, by, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f5c542";
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.font = "30px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(IC.elf, bx, by + 1);

        // Crisp dark pill label underneath
        ctx.fillStyle = "#081c11";
        ctx.fillRect(bx - 30, GROUND_Y + 3, 60, 17);
        ctx.strokeStyle = "#f5c542";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(bx - 30, GROUND_Y + 3, 60, 17);
        ctx.fillStyle = "#ffe58f";
        ctx.font = "900 11px sans-serif";
        ctx.fillText("2x BUDDY", bx, GROUND_Y + 12);
      }
    });

    // 6. High-Contrast Airborne Pickups (Candy & Syrup)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    pickups.forEach((p) => {
      // Soft outer halo
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 197, 66, 0.35)";
      ctx.fill();

      // Solid bright cream badge so icon is 100% clear
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 2, 0, Math.PI * 2);
      ctx.fillStyle = "#fff9e6";
      ctx.fill();
      ctx.strokeStyle = "#e62e36";
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.font = "24px sans-serif";
      ctx.fillText(p.icon, p.x, p.y + 1);
    });

    // 7. Presents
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

    // 8. Santa's Sleigh
    if (sleigh) {
      ctx.save();
      const tilt = sleigh.vy * 0.06 + (sleigh.wobble > 0 ? Math.sin(tick * 6) * 0.32 : 0);
      ctx.translate(sleigh.x, sleigh.y);
      ctx.rotate(tilt);

      if (jetTimer > 0) {
        ctx.strokeStyle = "rgba(245, 197, 66, 0.75)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(2, 2, 36, 22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (jetTimer > 0 || (isThrusting() && gameState === "playing")) {
        const flameLen = jetTimer > 0 ? 34 + Math.random() * 14 : 18 + Math.random() * 8;
        ctx.fillStyle = jetTimer > 0 ? "#f5c542" : "#f97316";
        ctx.beginPath();
        ctx.moveTo(-22, 2);
        ctx.lineTo(-22 - flameLen, 7);
        ctx.lineTo(-22, 12);
        ctx.closePath();
        ctx.fill();
      }

      if (sleigh.scraping && gameState === "playing") {
        ctx.fillStyle = "#ff4d4f";
        ctx.beginPath();
        ctx.arc(-18 + Math.random() * 10, 15, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-24, 15);
      ctx.lineTo(24, 15);
      ctx.quadraticCurveTo(32, 15, 32, 6);
      ctx.stroke();

      ctx.fillStyle = sleigh.wobble > 0.3 ? "#ff4d4f" : "#c53030";
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(-24, -4, 48, 17, 6);
      else ctx.rect(-24, -4, 48, 17);
      ctx.fill();
      ctx.strokeStyle = "#ffe58f";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(IC.santa, 2, -10);
      ctx.restore();
    }

    // 9. CLAUSOMETER Side Gauge (Left Edge)
    const gX = 14, gY = 78, gW = 18, gH = 148;
    const lowSpirit = spirit < 25 && jetTimer <= 0 && gameState === "playing";
    const flashRed = lowSpirit && Math.floor(tick * 2) % 2 === 0;

    ctx.fillStyle = "rgba(6, 12, 26, 0.85)";
    ctx.fillRect(gX, gY, gW, gH);
    const fillH = (gH * spirit) / 100;
    ctx.fillStyle = jetTimer > 0 ? "#f5c542" : spirit > 55 ? "#22c55e" : spirit > 25 ? "#f5c542" : "#ef4444";
    ctx.fillRect(gX, gY + gH - fillH, gW, fillH);
    ctx.strokeStyle = flashRed ? "#ff4d4f" : "#ffe58f";
    ctx.lineWidth = flashRed ? 2.5 : 1.8;
    ctx.strokeRect(gX, gY, gW, gH);

    ctx.fillStyle = flashRed ? "#ff7875" : "#ffe58f";
    ctx.font = "900 9px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("CLAUSOMETER", 8, gY - 7);
    ctx.fillText(`${Math.round(spirit)}%`, gX - 1, gY + gH + 13);

    if (lowSpirit) {
      ctx.fillStyle = "#ff7875";
      ctx.font = "900 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${IC.warn} LOW SPIRIT! DROP GIFTS!`, W / 2, 74);
    }

    // 10. Top HUD Marquee + Sleigh Integrity Bar
    ctx.fillStyle = "#12261a";
    ctx.fillRect(0, 0, W, 50);
    ctx.strokeStyle = "rgba(245, 197, 66, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(W, 50); ctx.stroke();

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 12px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${IC.elf} SLEIGH INTEGRITY`, 12, 18);

    const hbX = 12, hbY = 25, hbW = 155, hbH = 14;
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(hbX, hbY, hbW, hbH);
    ctx.fillStyle = health > 50 ? "#22c55e" : health > 25 ? "#f5c542" : "#ef4444";
    ctx.fillRect(hbX, hbY, (hbW * health) / 100, hbH);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(hbX, hbY, hbW, hbH);

    ctx.fillStyle = timeLeft <= 7 ? "#ff4d4f" : "#ffe58f";
    ctx.font = "900 15px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${Math.ceil(timeLeft)}s`, W - 12, 32);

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

    // 12. Detailed Landing Briefing / End-of-Run Cards
    if (gameState === "ready") {
      drawBriefingCard();
    } else if (gameState === "gameover") {
      const baseTix = endReason === "saved" ? 20 : 10;
      const tix = Math.max(baseTix, Math.floor(score / 5));

      if (endReason === "saved") {
        drawEndCard(
          `${IC.sparkle} CHRISTMAS SAVED!`,
          `Score: ${score}  (${deliveries} Gifts Delivered)`,
          "The Clausometer stayed high! Great flying!",
          `Earned +${tix} Golden Tickets!`,
          false
        );
      } else if (endReason === "spirit") {
        drawEndCard(
          `${IC.warn} CLAUSOMETER EMPTY!`,
          `Score: ${score}  (${deliveries} Gifts Delivered)`,
          "Santa's sleigh ran out of Christmas Spirit! Drop more gifts to save Christmas!",
          `Earned +${tix} Golden Tickets — Try Again!`,
          true
        );
      } else {
        drawEndCard(
          `${IC.crash} SLEIGH CRASHED!`,
          `Score: ${score}  (${deliveries} Gifts Delivered)`,
          "Watch out for trees, rooftops, and the ground — try again to save Christmas!",
          `Earned +${tix} Golden Tickets!`,
          true
        );
      }
    }
  }

  function drawBriefingCard() {
    ctx.fillStyle = "rgba(8, 22, 14, 0.96)";
    ctx.fillRect(14, 112, W - 28, 344);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 3.5;
    ctx.strokeRect(14, 112, W - 28, 344);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 24px sans-serif";
    ctx.fillText(`${IC.elf} ELF SLEIGH RUN`, W / 2, 152);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 15px sans-serif";
    ctx.fillText("Hold THRUST to fly  |  Tap DROP GIFT", W / 2, 190);

    // Large-print Clausometer Summary Box
    ctx.fillStyle = "rgba(245, 197, 66, 0.16)";
    ctx.fillRect(26, 212, W - 52, 166);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 212, W - 52, 166);

    ctx.fillStyle = "#ffe58f";
    ctx.font = "900 16px sans-serif";
    ctx.fillText("CLAUSOMETER (SPIRIT)", W / 2, 240);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 14px sans-serif";
    ctx.fillText(`Drop ${IC.gift} on Crowds, Roofs & Buddy`, W / 2, 274);
    ctx.fillText(`Grab ${IC.candy} Candy & ${IC.syrup} Syrup to refill`, W / 2, 300);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "900 15px sans-serif";
    ctx.fillText(`100% = ${IC.fire} 2x JET SHIELD!`, W / 2, 334);

    ctx.fillStyle = "#ff8a8e";
    ctx.font = "900 15px sans-serif";
    ctx.fillText("0% = Sleigh Stalls!", W / 2, 362);

	// Sleigh Integrity note  
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "800 14px sans-serif";
    ctx.fillText("Avoid trees, roofs & the ground!", W / 2, 412);
    ctx.fillStyle = "#f5c542";
    ctx.font = "900 15px sans-serif";
    ctx.fillText("Fly 35s to Save Christmas!", W / 2, 440);
  }

  function drawEndCard(title, stats, encouragement, ticketsLine, isAlert) {
    ctx.fillStyle = "rgba(8, 22, 14, 0.94)";
    ctx.fillRect(18, 175, W - 36, 205);
    ctx.strokeStyle = isAlert ? "#ef4444" : "#f5c542";
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 175, W - 36, 205);

    ctx.textAlign = "center";
    ctx.fillStyle = isAlert ? "#ff7875" : "#f5c542";
    ctx.font = "900 20px sans-serif";
    ctx.fillText(title, W / 2, 214);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 15px sans-serif";
    ctx.fillText(stats, W / 2, 248);

    // Cleanly wrap encouragement message
    ctx.fillStyle = "#dbeafe";
    ctx.font = "600 13px sans-serif";
    const words = encouragement.split(" ");
    let line = "";
    let y = 282;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > W - 76 && line) {
        ctx.fillText(line, W / 2, y);
        line = w;
        y += 18;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, W / 2, y);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "800 14px sans-serif";
    ctx.fillText(ticketsLine, W / 2, 354);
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

      handlers.cDown = (e) => {
        if (gameState !== "playing") return;
        e.preventDefault();
        activeCanvasPointerId = e.pointerId;
        thrustSources.canvas = true;
      };
      handlers.cUp = (e) => {
        if (activeCanvasPointerId === null || e.pointerId === activeCanvasPointerId) {
          thrustSources.canvas = false;
          activeCanvasPointerId = null;
        }
      };
      handlers.keyDown = (e) => {
        if (e.code === "ArrowUp" || e.code === "KeyW") {
          e.preventDefault();
          thrustSources.key = true;
        }
        if (e.code === "Space" || e.code === "ArrowDown") {
          e.preventDefault();
          dropGift();
        }
      };
      handlers.keyUp = (e) => {
        if (e.code === "ArrowUp" || e.code === "KeyW") thrustSources.key = false;
      };

      canvas.addEventListener("pointerdown", handlers.cDown);
      window.addEventListener("pointerup", handlers.cUp);
      window.addEventListener("pointercancel", handlers.cUp);
      window.addEventListener("keydown", handlers.keyDown);
      window.addEventListener("keyup", handlers.keyUp);

      lastTime = performance.now();
      enterReady();
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      if (canvas) canvas.removeEventListener("pointerdown", handlers.cDown);
      window.removeEventListener("pointerup", handlers.cUp);
      window.removeEventListener("pointercancel", handlers.cUp);
      window.removeEventListener("keydown", handlers.keyDown);
      window.removeEventListener("keyup", handlers.keyUp);
      clearThrust();
    },
  });
})();
