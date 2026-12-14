/* ============================================================================
   FLATLEY HOLIDAY ARCADE -- GAME 6: ELF SLEIGH RUN (3 DIFFICULTY MODES)
   Easy -> Medium (15+ Gifts) -> Hard (18+ Gifts) | Candy-Cane Clausometer
   100% ASCII-Safe Unicode Escapes (Immune to Windows Encoding Issues)
   ============================================================================ */

(function () {
  if (!window.FlatleyArcade) return;

  const W = 400;
  const H = 600;
  const GROUND_Y = 532;
  const FLIGHT_DURATION = 35;
  const MODE_STORAGE_KEY = "flatley_elf_modes_v1";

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
    lock: "\u{1F512}",
    trophy: "\u{1F3C6}",
  };

  // Difficulty definitions (tuned so 15+ / 18+ / 22+ deliveries are challenging & fair)
  const MODES = {
    easy: {
      id: "easy",
      label: "Easy",
      scroll: 145,
      jetScroll: 225,
      targetRate: 1.22,
      houseChance: 0.36,
      obstacleRate: 2.0,
      pickupRate: 2.1,
      spiritDrain: 4.0,
      goal: 15,
      nextMode: "medium",
      ticketMult: 1.0,
    },
    medium: {
      id: "medium",
      label: "Medium",
      scroll: 185,
      jetScroll: 265,
      targetRate: 1.02,
      houseChance: 0.50,
      obstacleRate: 1.38,
      pickupRate: 3.2,
      spiritDrain: 4.8,
      goal: 18,
      nextMode: "hard",
      ticketMult: 1.35,
    },
    hard: {
      id: "hard",
      label: "Hard",
      scroll: 225,
      jetScroll: 305,
      targetRate: 0.88,
      houseChance: 0.60,
      obstacleRate: 1.02,
      pickupRate: 4.5,
      spiritDrain: 5.6,
      goal: 22,
      nextMode: null,
      ticketMult: 1.75,
    },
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
  let gameState = "ready";   // ready | playing | gameover
  let endReason = "saved";   // saved | short | crash | spirit
  let justUnlocked = null;   // "medium" | "hard" | null
  let selectedMode = "easy";
  let unlockedModes = ["easy"];

  let score = 0;
  let deliveries = 0;
  let health = 100;
  let timeLeft = FLIGHT_DURATION;
  let spirit = 60;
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
  let timers = { target: 0.3, obstacle: 1.5, pickup: 2.0 };
  let handlers = {};

  function loadUnlocks() {
    try {
      const saved = JSON.parse(localStorage.getItem(MODE_STORAGE_KEY));
      if (Array.isArray(saved) && saved.includes("easy")) {
        unlockedModes = saved;
      }
    } catch (_) {}
  }

  function saveUnlocks() {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, JSON.stringify(unlockedModes));
    } catch (_) {}
  }

  function getMode() {
    return MODES[selectedMode] || MODES.easy;
  }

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
    justUnlocked = null;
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
    const m = getMode();
    gameState = "playing";
    endReason = "saved";
    justUnlocked = null;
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
    timers = { target: 0.25, obstacle: m.obstacleRate * 0.85, pickup: m.pickupRate * 0.8 };
    api.setScore(0);
    api.sound.bell();
    lastTime = performance.now();
    renderControls();
  }

  function endRun(reason) {
    const m = getMode();
    gameState = "gameover";
    justUnlocked = null;
    clearThrust();

    // Surviving 35s requires hitting the gift quota to count as a full mode clear!
    if (reason === "saved" && deliveries < m.goal) {
      endReason = "short";
    } else {
      endReason = reason;
    }

    if (endReason === "saved") {
      api.sound.bell();
      if (m.nextMode && !unlockedModes.includes(m.nextMode)) {
        unlockedModes.push(m.nextMode);
        saveUnlocks();
        justUnlocked = m.nextMode;
        if (api.sound.fanfare) api.sound.fanfare();
      }
    } else {
      api.sound.tone(150, 0.2, "sawtooth", 0.11, 0);
      api.sound.tone(95, 0.34, "sawtooth", 0.11, 0.16);
    }

    const baseTickets = endReason === "saved" ? 20 : 10;
    const rawTickets = Math.max(baseTickets, Math.floor(score / 5));
    const ticketsEarned = Math.round(rawTickets * m.ticketMult);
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
    dropCooldown = 0.24;
    const giftColors = ["#e62e36", "#22c55e", "#f5c542", "#3b82f6"];
    presents.push({
      x: sleigh.x + 8,
      y: sleigh.y + 18,
      vx: jetTimer > 0 ? 2.5 : 1.6,
      vy: 2.0,
      color: giftColors[Math.floor(Math.random() * giftColors.length)],
      rot: 0,
    });
    api.sound.tone(520, 0.08, "triangle", 0.09);
  }

  function renderControls() {
    if (gameState === "ready") {
      const m = getMode();
      const modeBtns = ["easy", "medium", "hard"]
        .map((id) => {
          const cfg = MODES[id];
          const isUnlocked = unlockedModes.includes(id);
          const isActive = selectedMode === id;
          const cls = isActive ? "btn-accent" : "btn-secondary";
          return `
            <button type="button" class="${cls}" data-elf-mode="${id}"
                    style="padding:8px 4px;font-size:0.8rem;min-height:38px;opacity:${isUnlocked ? "1" : "0.55"};">
              ${isUnlocked ? cfg.label : `${IC.lock} ${cfg.label}`}
            </button>
          `;
        })
        .join("");

      api.controlsEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:360px;">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">
            ${modeBtns}
          </div>
          <button id="elf-start-btn" class="btn-gold-lg" style="padding:12px;">
            ${IC.elf} Fly ${m.label} Mode (Goal: ${m.goal} ${IC.gift})
          </button>
        </div>
      `;

      api.controlsEl.querySelectorAll("button[data-elf-mode]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.elfMode;
          if (!unlockedModes.includes(id)) {
            api.sound.tone(160, 0.12, "square", 0.07);
            const prev = id === "medium" ? "Easy (15+ gifts)" : "Medium (18+ gifts)";
            popups.push({ x: W / 2, y: 100, text: `Clear ${prev} first!`, color: "#ff999e", alpha: 1 });
            return;
          }
          selectedMode = id;
          api.sound.click();
          renderControls();
        });
      });

      document.getElementById("elf-start-btn").addEventListener("click", startRun);
      return;
    }

    if (gameState === "gameover") {
      const nextBtn = justUnlocked
        ? `<button id="elf-next-mode-btn" class="btn-gold-lg" style="flex:1;">${IC.trophy} Play ${MODES[justUnlocked].label}!</button>`
        : "";
      api.controlsEl.innerHTML = `
        <div style="display:flex;gap:8px;width:100%;max-width:360px;">
          <button id="elf-replay-btn" class="${justUnlocked ? "btn-secondary" : "btn-gold-lg"}" style="flex:1;">
            ${IC.elf} ${endReason === "saved" ? "Fly Again" : "Try Again!"}
          </button>
          ${nextBtn}
          <button id="elf-modes-btn" class="btn-secondary" style="padding:10px 12px;">Modes</button>
        </div>
      `;
      document.getElementById("elf-replay-btn").addEventListener("click", startRun);
      document.getElementById("elf-modes-btn").addEventListener("click", () => {
        api.sound.click();
        enterReady();
      });
      if (justUnlocked) {
        document.getElementById("elf-next-mode-btn").addEventListener("click", () => {
          selectedMode = justUnlocked;
          startRun();
        });
      }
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
    const m = getMode();
    const roll = Math.random();
    if (roll < m.houseChance) {
      // Houses/Rooftops (more frequent on Medium & Hard!)
      const extraH = selectedMode === "hard" ? 18 : selectedMode === "medium" ? 10 : 0;
      const h = 66 + Math.random() * (14 + extraH);
      targets.push({ kind: "chimney", x: W + 30, y: GROUND_Y - h, w: 58, h, hit: false, bumped: false });
    } else if (roll < m.houseChance + 0.22) {
      targets.push({ kind: "buddy", x: W + 30, y: GROUND_Y - 34, w: 46, h: 36, hit: false });
    } else {
      targets.push({ kind: "cheer", x: W + 30, y: GROUND_Y - 26, w: 68, h: 28, hit: false });
    }
  }

  function spawnObstacle() {
    if (Math.random() < 0.58) {
      const bonusH = selectedMode === "hard" ? 28 : selectedMode === "medium" ? 14 : 0;
      const h = 76 + Math.random() * (56 + bonusH);
      obstacles.push({ kind: "pine", x: W + 30, y: GROUND_Y - h, w: 36, h, bumped: false });
    } else {
      obstacles.push({ kind: "cloud", x: W + 40, y: 78 + Math.random() * 210, w: 68, h: 32, bumped: false });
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

    const m = getMode();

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
      spirit = Math.max(0, spirit - m.spiritDrain * dt);
      if (spirit <= 0) {
        spirit = 0;
        endRun("spirit");
        return;
      }
    }

    const scrollSpeed = (jetActive ? m.jetScroll : m.scroll) * dt;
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
      timers.target = jetActive ? m.targetRate * 0.78 : m.targetRate;
    }

    timers.obstacle -= dt;
    if (timers.obstacle <= 0) {
      spawnObstacle();
      timers.obstacle = m.obstacleRate + Math.random() * 0.75;
    }

    timers.pickup -= dt;
    if (timers.pickup <= 0) {
      spawnPickup();
      timers.pickup = m.pickupRate + Math.random() * 1.1;
    }

    for (const t of targets) {
      t.x -= scrollSpeed * (t.kind === "buddy" ? 1.18 : 1);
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

    for (let i = presents.length - 1; i >= 0; i--) {
      const g = presents[i];
      g.x += g.vx;
      g.y += g.vy;
      g.vy += 12.2 * dt;
      g.rot += 3.5 * dt;

      let landed = false;
      for (const t of targets) {
        if (t.hit) continue;
        if (g.x > t.x - 12 && g.x < t.x + t.w + 12 && g.y + 10 >= t.y && g.y <= t.y + t.h) {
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
    sky.addColorStop(0, selectedMode === "hard" ? "#0b071c" : "#071026");
    sky.addColorStop(0.7, selectedMode === "hard" ? "#1e1640" : "#11254a");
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

    // 5. Ground Targets (High-Contrast Houses, Cheer Zones & Buddy)
    targets.forEach((t) => {
      if (t.kind === "chimney") {
        ctx.fillStyle = t.hit ? "#276749" : "#5c2424";
        ctx.fillRect(t.x, t.y + 14, t.w, t.h - 14);
        ctx.fillStyle = t.hit ? "#6ee7b7" : "#9b2c2c";
        ctx.fillRect(t.x + 16, t.y, 26, 18);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(t.x + 14, t.y, 30, 4);
      } else if (t.kind === "cheer") {
        ctx.fillStyle = t.hit ? "rgba(110, 231, 183, 0.45)" : "rgba(245, 197, 66, 0.38)";
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.strokeStyle = t.hit ? "#6ee7b7" : "#f5c542";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(t.x, t.y, t.w, t.h);
        ctx.font = "16px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(t.hit ? `${IC.note}${IC.sparkle}${IC.note}` : `${IC.note} SING ${IC.note}`, t.x + t.w / 2, t.y + 19);
      } else if (t.kind === "buddy") {
        const hop = Math.abs(Math.sin(tick * 1.4)) * 6;
        const bx = t.x + 22;
        const by = t.y + 12 - hop;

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

    // 6. High-Contrast Airborne Pickups
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    pickups.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 6, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 197, 66, 0.35)";
      ctx.fill();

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
        ctx.strokeStyle = "rgba(245, 197, 66, 0.78)";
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

    // 9. CLAUSOMETER Side Gauge (Candy-Cane Sparkle at 100%!)
    const gX = 14, gY = 78, gW = 18, gH = 148;
    const lowSpirit = spirit < 25 && jetTimer <= 0 && gameState === "playing";
    const flashRed = lowSpirit && Math.floor(tick * 2) % 2 === 0;
    const fillH = jetTimer > 0 ? gH : (gH * spirit) / 100;

    ctx.fillStyle = "rgba(6, 12, 26, 0.85)";
    ctx.fillRect(gX, gY, gW, gH);

    if (jetTimer > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(gX, gY, gW, gH);
      ctx.clip();

      ctx.fillStyle = "#fff8f0";
      ctx.fillRect(gX, gY, gW, gH);

      const stripeOffset = (tick * 14) % 28;
      ctx.lineWidth = 7;
      for (let sy = gY - 28; sy < gY + gH + 28; sy += 14) {
        ctx.strokeStyle = Math.floor((sy - gY) / 14) % 2 === 0 ? "#e62e36" : "#22c55e";
        ctx.beginPath();
        ctx.moveTo(gX - 6, sy + stripeOffset);
        ctx.lineTo(gX + gW + 6, sy - 14 + stripeOffset);
        ctx.stroke();
      }

      for (let i = 0; i < 6; i++) {
        const sx = gX + 3 + ((i * 7 + Math.floor(tick * 3)) % (gW - 6));
        const sy = gY + 10 + ((i * 23 + Math.floor(tick * 12)) % (gH - 20));
        const r = 1.5 + (Math.sin(tick * 3 + i) + 1) * 1.3;
        ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#ffe58f";
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      ctx.strokeStyle = Math.floor(tick * 3) % 2 === 0 ? "#ffffff" : "#f5c542";
      ctx.lineWidth = 3;
      ctx.strokeRect(gX - 1, gY - 1, gW + 2, gH + 2);
    } else {
      ctx.fillStyle = spirit > 55 ? "#22c55e" : spirit > 25 ? "#f59e0b" : "#ef4444";
      ctx.fillRect(gX, gY + gH - fillH, gW, fillH);
      ctx.strokeStyle = flashRed ? "#ff4d4f" : "#ffe58f";
      ctx.lineWidth = flashRed ? 2.5 : 1.8;
      ctx.strokeRect(gX, gY, gW, gH);
    }

    ctx.fillStyle = jetTimer > 0 ? "#6ee7b7" : flashRed ? "#ff7875" : "#ffe58f";
    ctx.font = "900 9px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("CLAUSOMETER", 8, gY - 7);
    ctx.fillText(jetTimer > 0 ? `${IC.sparkle}2x JET` : `${Math.round(spirit)}%`, gX - 3, gY + gH + 14);

    if (lowSpirit) {
      ctx.fillStyle = "#ff7875";
      ctx.font = "900 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${IC.warn} LOW SPIRIT! DROP GIFTS!`, W / 2, 74);
    }

    // 10. Top HUD: Sleigh Integrity + Live Delivery Quota + Timer
    const m = getMode();
    ctx.fillStyle = "#12261a";
    ctx.fillRect(0, 0, W, 50);
    ctx.strokeStyle = "rgba(245, 197, 66, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 50); ctx.lineTo(W, 50); ctx.stroke();

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`${IC.elf} ${m.label.toUpperCase()} HULL`, 12, 18);

    const hbX = 12, hbY = 25, hbW = 124, hbH = 14;
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    ctx.fillRect(hbX, hbY, hbW, hbH);
    ctx.fillStyle = health > 50 ? "#22c55e" : health > 25 ? "#f59e0b" : "#ef4444";
    ctx.fillRect(hbX, hbY, (hbW * health) / 100, hbH);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.4;
    ctx.strokeRect(hbX, hbY, hbW, hbH);

    // Live Delivery Quota Tracker
    ctx.fillStyle = deliveries >= m.goal ? "#6ee7b7" : "#ffe58f";
    ctx.font = "900 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${IC.gift} ${deliveries}/${m.goal}`, 232, 33);

    ctx.fillStyle = timeLeft <= 7 ? "#ff4d4f" : "#ffe58f";
    ctx.font = "900 15px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`${Math.ceil(timeLeft)}s`, W - 12, 33);

    // 11. Popups
    popups.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.font = p.big ? "900 18px sans-serif" : "800 14px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    // 12. Briefing / End Cards
    if (gameState === "ready") {
      drawBriefingCard();
    } else if (gameState === "gameover") {
      const baseTix = endReason === "saved" ? 20 : 10;
      const tix = Math.round(Math.max(baseTix, Math.floor(score / 5)) * m.ticketMult);

      if (endReason === "saved") {
        const msg = justUnlocked
          ? `${IC.trophy} UNLOCKED ${MODES[justUnlocked].label.toUpperCase()} MODE!`
          : selectedMode === "hard"
          ? `${IC.trophy} NORTH POLE ACE! You mastered Hard Mode!`
          : `Quota met (${deliveries}/${m.goal})! Great flying!`;
        drawEndCard(`${IC.sparkle} CHRISTMAS SAVED!`, `Score: ${score}  (${deliveries}/${m.goal} Gifts)`, msg, `Earned +${tix} Golden Tickets!`, false);
      } else if (endReason === "short") {
        drawEndCard(
          `${IC.warn} NEED MORE GIFTS!`,
          `Delivered ${deliveries} / ${m.goal} Gifts`,
          `You survived, but need ${m.goal}+ gifts to clear ${m.label} Mode!`,
          `Earned +${tix} Golden Tickets — Try Again!`,
          true
        );
      } else if (endReason === "spirit") {
        drawEndCard(
          `${IC.warn} CLAUSOMETER EMPTY!`,
          `Score: ${score}  (${deliveries}/${m.goal} Gifts)`,
          "Santa's sleigh ran out of Christmas Spirit! Drop more gifts!",
          `Earned +${tix} Golden Tickets — Try Again!`,
          true
        );
      } else {
        drawEndCard(
          `${IC.crash} SLEIGH CRASHED!`,
          `Score: ${score}  (${deliveries}/${m.goal} Gifts)`,
          "Watch out for trees, rooftops & the ground — try again!",
          `Earned +${tix} Golden Tickets!`,
          true
        );
      }
    }
  }

  function drawBriefingCard() {
    const m = getMode();
    ctx.fillStyle = "rgba(8, 22, 14, 0.96)";
    ctx.fillRect(14, 108, W - 28, 356);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 3.5;
    ctx.strokeRect(14, 108, W - 28, 356);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 24px sans-serif";
    ctx.fillText(`${IC.elf} ELF SLEIGH RUN`, W / 2, 146);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 15px sans-serif";
    ctx.fillText("Hold THRUST to fly  |  Tap DROP GIFT", W / 2, 180);

    // Clausometer Summary Box
    ctx.fillStyle = "rgba(245, 197, 66, 0.16)";
    ctx.fillRect(26, 200, W - 52, 152);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 200, W - 52, 152);

    ctx.fillStyle = "#ffe58f";
    ctx.font = "900 16px sans-serif";
    ctx.fillText("CLAUSOMETER (SPIRIT)", W / 2, 226);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 14px sans-serif";
    ctx.fillText(`Drop ${IC.gift} on Crowds, Roofs & Buddy`, W / 2, 256);
    ctx.fillText(`Grab ${IC.candy} Candy & ${IC.syrup} Syrup to refill`, W / 2, 282);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "900 15px sans-serif";
    ctx.fillText(`100% = ${IC.fire} 2x CANDY-CANE JET!`, W / 2, 314);

    ctx.fillStyle = "#ff8a8e";
    ctx.font = "900 14px sans-serif";
    ctx.fillText("0% = Sleigh Stalls!", W / 2, 340);

    // Mode Goal Banner
    ctx.fillStyle = "#ffe58f";
    ctx.font = "900 15px sans-serif";
    const goalText = m.nextMode
      ? `${m.label.toUpperCase()} GOAL: ${m.goal}+ ${IC.gift} unlocks ${MODES[m.nextMode].label}!`
      : `HARD GOAL: Deliver ${m.goal}+ ${IC.gift} (1.75x Tix!)`;
    ctx.fillText(goalText, W / 2, 392);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 14px sans-serif";
    ctx.fillText("Avoid trees, roofs & scraping the ground!", W / 2, 424);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "800 13px sans-serif";
    ctx.fillText("Pick your unlocked mode below to launch!", W / 2, 450);
  }

  function drawEndCard(title, stats, encouragement, ticketsLine, isAlert) {
    ctx.fillStyle = "rgba(8, 22, 14, 0.95)";
    ctx.fillRect(16, 170, W - 32, 215);
    ctx.strokeStyle = isAlert ? "#ef4444" : "#f5c542";
    ctx.lineWidth = 3.5;
    ctx.strokeRect(16, 170, W - 32, 215);

    ctx.textAlign = "center";
    ctx.fillStyle = isAlert ? "#ff7875" : "#f5c542";
    ctx.font = "900 21px sans-serif";
    ctx.fillText(title, W / 2, 210);

    ctx.fillStyle = "#ffffff";
    ctx.font = "800 15px sans-serif";
    ctx.fillText(stats, W / 2, 244);

    ctx.fillStyle = "#dbeafe";
    ctx.font = "700 14px sans-serif";
    const words = encouragement.split(" ");
    let line = "";
    let y = 280;
    for (const w of words) {
      const test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > W - 68 && line) {
        ctx.fillText(line, W / 2, y);
        line = w;
        y += 20;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, W / 2, y);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "900 15px sans-serif";
    ctx.fillText(ticketsLine, W / 2, 360);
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
      loadUnlocks();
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
