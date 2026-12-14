/* ============================================================================
   FLATLEY HOLIDAY ARCADE -- GAME 6: ELF SLEIGH RUN (REBALANCED 3-TIER MODES)
   Easy (Casual) -> Medium (Choppers + Breeze) -> Hard (NYC Blizzard + Wind!)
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
    chopper: "\u{1F681}",
  };

  // Distinct, sharply separated difficulty configs
  const MODES = {
    easy: {
      id: "easy",
      label: "Easy",
      scroll: 145,
      jetScroll: 225,
      targetRate: 1.24,
      houseChance: 0.34,
      obstacleRate: 2.15,
      chopperChance: 0.0,
      pickupRate: 2.1,
      spiritDrain: 3.8,
      spiritGainScale: 1.0,
      jetDuration: 4.5,
      dropCooldown: 0.26,
      hitPadding: 10,
      targetScale: 1.0,
      wind: 0,
      damageHit: 20,
      damageCloud: 10,
      damageGround: 24,
      goal: 15,
      nextMode: "medium",
      ticketMult: 1.0,
    },
    medium: {
      id: "medium",
      label: "Medium",
      scroll: 205,
      jetScroll: 285,
      targetRate: 0.98,
      houseChance: 0.50,
      obstacleRate: 1.22,
      chopperChance: 0.30,
      pickupRate: 3.5,
      spiritDrain: 5.4,
      spiritGainScale: 0.82,
      jetDuration: 3.5,
      dropCooldown: 0.34,
      hitPadding: 4,
      targetScale: 0.88,
      wind: -1.1,
      damageHit: 28,
      damageCloud: 15,
      damageGround: 34,
      goal: 18,
      nextMode: "hard",
      ticketMult: 1.25,
    },
    hard: {
      id: "hard",
      label: "Hard",
      scroll: 270,
      jetScroll: 350,
      targetRate: 0.78,
      houseChance: 0.62,
      obstacleRate: 0.76,
      chopperChance: 0.44,
      pickupRate: 5.4,
      spiritDrain: 7.2,
      spiritGainScale: 0.68,
      jetDuration: 2.8,
      dropCooldown: 0.42,
      hitPadding: 0,
      targetScale: 0.76,
      wind: -2.4,
      damageHit: 35,
      damageCloud: 20,
      damageGround: 46,
      goal: 20,
      nextMode: null,
      ticketMult: 1.5,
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
  let gameState = "ready";
  let endReason = "saved";
  let justUnlocked = null;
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
	
  function calcTickets(reason) {
    const m = getMode();
    const base = reason === "saved" ? 20 : 10;
    const raw = Math.max(base, Math.floor(score / 18));
    return Math.min(180, Math.round(raw * m.ticketMult)); // Capped at 180 max per run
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
    snow = Array.from({ length: 58 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 1.2 + Math.random() * 2.2,
      s: 0.9 + Math.random() * 1.6,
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
    timers = { target: 0.25, obstacle: m.obstacleRate * 0.75, pickup: m.pickupRate * 0.85 };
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

    const ticketsEarned = calcTickets(endReason);
    api.awardTickets(ticketsEarned);
    renderControls();
  }

  function damageSleigh(amount, label) {
    if (gameState !== "playing" || jetTimer > 0) return;
    health = Math.max(0, health - amount);
    if (label) {
      sleigh.wobble = 1;
      spirit = Math.max(0, spirit - 10);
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
    const m = getMode();
    if (gameState !== "playing" || dropCooldown > 0) return;
    dropCooldown = m.dropCooldown;
    const giftColors = ["#e62e36", "#22c55e", "#f5c542", "#3b82f6"];
    presents.push({
      x: sleigh.x + 8,
      y: sleigh.y + 18,
      vx: (jetTimer > 0 ? 2.4 : 1.5) + m.wind * 0.4,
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
      const extraH = selectedMode === "hard" ? 36 : selectedMode === "medium" ? 18 : 0;
      const h = 68 + Math.random() * (14 + extraH);
      const w = Math.round(58 * m.targetScale);
      targets.push({ kind: "chimney", x: W + 30, y: GROUND_Y - h, w, h, hit: false, bumped: false });
    } else if (roll < m.houseChance + 0.20) {
      targets.push({ kind: "buddy", x: W + 30, y: GROUND_Y - 34, w: Math.round(46 * m.targetScale), h: 36, hit: false });
    } else {
      targets.push({ kind: "cheer", x: W + 30, y: GROUND_Y - 26, w: Math.round(68 * m.targetScale), h: 28, hit: false });
    }
  }

  function spawnObstacle() {
    const m = getMode();
    const r = Math.random();
    if (r < m.chopperChance) {
      // Medium & Hard: Fast patrolling mid-air helicopter / drone!
      obstacles.push({
        kind: "chopper",
        x: W + 35,
        y: 85 + Math.random() * 240,
        baseY: 0,
        w: 42,
        h: 28,
        phase: Math.random() * Math.PI * 2,
        bumped: false,
      });
      obstacles[obstacles.length - 1].baseY = obstacles[obstacles.length - 1].y;
    } else if (r < m.chopperChance + 0.45) {
      // Tall Central Park Pine
      const bonusH = selectedMode === "hard" ? 54 : selectedMode === "medium" ? 26 : 0;
      const h = 82 + Math.random() * (56 + bonusH);
      obstacles.push({ kind: "pine", x: W + 30, y: GROUND_Y - h, w: 38, h, bumped: false });
    } else {
      // Storm Cloud
      obstacles.push({ kind: "cloud", x: W + 40, y: 78 + Math.random() * 220, w: 72, h: 34, bumped: false });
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
    const m = getMode();
    spirit = Math.max(0, Math.min(100, spirit + amount * m.spiritGainScale));
    if (spirit >= 100 && jetTimer <= 0) {
      jetTimer = m.jetDuration;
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
    const m = getMode();
    tick += dt * 8;

    // Snowfall intensifies visually on Medium & Hard!
    const activeSnowCount = selectedMode === "hard" ? 58 : selectedMode === "medium" ? 42 : 26;
    const snowWindX = selectedMode === "hard" ? -4.2 : selectedMode === "medium" ? -1.8 : -0.45;
    const snowSpeedMult = selectedMode === "hard" ? 1.85 : selectedMode === "medium" ? 1.3 : 1.0;

    for (let i = 0; i < activeSnowCount; i++) {
      const f = snow[i];
      f.y += f.s * snowSpeedMult;
      f.x += snowWindX;
      if (f.y > H) { f.y = -4; f.x = Math.random() * W; }
      if (f.x < -6) f.x = W + 6;
    }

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
        spirit = 48;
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

    // Flight Physics + Blizzard Gust Turbulence on Hard
    if (isThrusting()) {
      sleigh.vy -= 17.5 * dt;
    }
    sleigh.vy += 7.2 * dt;
    if (selectedMode === "hard" && !jetActive) {
      sleigh.vy += Math.sin(tick * 0.9) * 2.1 * dt; // Subtle storm updrafts/downdrafts
    }
    sleigh.vy = Math.max(-5.2, Math.min(5.2, sleigh.vy));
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
      damageSleigh(m.damageGround * dt, null);
      if (groundSfxCooldown <= 0 && !jetActive) {
        groundSfxCooldown = 0.3;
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
      timers.target = jetActive ? m.targetRate * 0.8 : m.targetRate;
    }

    timers.obstacle -= dt;
    if (timers.obstacle <= 0) {
      spawnObstacle();
      timers.obstacle = m.obstacleRate + Math.random() * 0.45;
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
          sleigh.vy = -2.6;
          damageSleigh(m.damageHit, "House Hit!");
          if (gameState !== "playing") return;
        }
      }
    }
    targets = targets.filter((t) => t.x + t.w > -20);

    for (const o of obstacles) {
      if (o.kind === "chopper") {
        o.x -= scrollSpeed * 1.28;
        o.y = o.baseY + Math.sin(tick * 0.8 + o.phase) * (selectedMode === "hard" ? 36 : 20);
      } else {
        o.x -= scrollSpeed * (o.kind === "cloud" ? 0.85 : 1);
      }

      if (!o.bumped && !jetActive) {
        const hit =
          sleigh.x + 24 > o.x &&
          sleigh.x - 22 < o.x + o.w &&
          sleigh.y + 14 > o.y &&
          sleigh.y - 12 < o.y + o.h;
        if (hit) {
          o.bumped = true;
          sleigh.vy = o.kind === "cloud" ? (Math.random() - 0.5) * 4 : -2.6;
          const dmg = o.kind === "cloud" ? m.damageCloud : m.damageHit;
          const lbl = o.kind === "chopper" ? "Chopper!" : o.kind === "pine" ? "Tree Hit!" : "Storm!";
          damageSleigh(dmg, lbl);
          if (gameState !== "playing") return;
        }
      }
    }
    obstacles = obstacles.filter((o) => o.x + o.w > -40);

    for (let i = pickups.length - 1; i >= 0; i--) {
      const p = pickups[i];
      p.x -= scrollSpeed * 0.95;
      if (Math.hypot(p.x - sleigh.x, p.y - sleigh.y) < 34) {
        const pts = jetActive ? p.pts * 2 : p.pts;
        score += pts;
        api.setScore(score);
        health = Math.min(100, health + (selectedMode === "hard" ? 4 : 6));
        addSpirit(p.boost);
        api.sound.ticket();
        popups.push({ x: p.x, y: p.y - 10, text: `+${pts} ${IC.sparkle}`, color: "#ffe58f", alpha: 1 });
        pickups.splice(i, 1);
      } else if (p.x < -30) {
        pickups.splice(i, 1);
      }
    }

    // Presents (affected by crosswind on Medium & Hard!)
    for (let i = presents.length - 1; i >= 0; i--) {
      const g = presents[i];
      g.vx += m.wind * 0.65 * dt;
      g.x += g.vx;
      g.y += g.vy;
      g.vy += 12.6 * dt;
      g.rot += 3.8 * dt;

      let landed = false;
      for (const t of targets) {
        if (t.hit) continue;
        if (
          g.x > t.x - m.hitPadding &&
          g.x < t.x + t.w + m.hitPadding &&
          g.y + 10 >= t.y &&
          g.y <= t.y + t.h
        ) {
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

    // 1. Mode-Specific Sky Atmosphere
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    if (selectedMode === "hard") {
      sky.addColorStop(0, "#120724");
      sky.addColorStop(0.65, "#281442");
      sky.addColorStop(1, "#33224f");
    } else if (selectedMode === "medium") {
      sky.addColorStop(0, "#09142e");
      sky.addColorStop(0.7, "#182c59");
      sky.addColorStop(1, "#264373");
    } else {
      sky.addColorStop(0, "#071026");
      sky.addColorStop(0.7, "#11254a");
      sky.addColorStop(1, "#1e3a5f");
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = selectedMode === "hard" ? "rgba(255, 210, 220, 0.72)" : "rgba(255, 245, 200, 0.88)";
    ctx.beginPath();
    ctx.arc(W - 64, 96, 24, 0, Math.PI * 2);
    ctx.fill();

    // 2. Parallax NYC Skyline
    ctx.fillStyle = selectedMode === "hard" ? "#110924" : "#0a1730";
    for (let copy = 0; copy < 2; copy++) {
      SKYLINE.forEach((b) => {
        const bx = b.x - skylineOffset + copy * W;
        const by = GROUND_Y - b.h;
        ctx.fillRect(bx, by, b.w, b.h);
        if (b.spire) ctx.fillRect(bx + b.w / 2 - 2, by - 26, 4, 26);
      });
    }

    // Snowfall (diagonal blizzard streaks on Hard!)
    const activeSnowCount = selectedMode === "hard" ? 58 : selectedMode === "medium" ? 42 : 26;
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    ctx.strokeStyle = "rgba(220, 240, 255, 0.45)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < activeSnowCount; i++) {
      const f = snow[i];
      if (selectedMode === "hard") {
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(f.x + 8, f.y - 4);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Central Park Ground
    ctx.fillStyle = "#e6f4ff";
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = "#b8d9f5";
    ctx.fillRect(0, GROUND_Y, W, 5);

    // 4. Obstacles (Pines, Storm Clouds & Mid-Air Choppers!)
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
      } else if (o.kind === "chopper") {
        // High-visibility warning badge behind patrolling helicopter
        const cx = o.x + o.w / 2;
        const cy = o.y + o.h / 2;
        ctx.fillStyle = "rgba(239, 68, 68, 0.32)";
        ctx.beginPath();
        ctx.arc(cx, cy, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ff7875";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = "26px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(IC.chopper, cx, cy);
      } else {
        ctx.fillStyle = selectedMode === "hard" ? "rgba(148, 163, 184, 0.85)" : "rgba(200, 218, 236, 0.78)";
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
        const chimW = Math.max(18, t.w * 0.44);
        const chimX = t.x + (t.w - chimW) / 2;
        ctx.fillStyle = t.hit ? "#6ee7b7" : "#9b2c2c";
        ctx.fillRect(chimX, t.y, chimW, 18);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(chimX - 2, t.y, chimW + 4, 4);
      } else if (t.kind === "cheer") {
        ctx.fillStyle = t.hit ? "rgba(110, 231, 183, 0.45)" : "rgba(245, 197, 66, 0.38)";
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.strokeStyle = t.hit ? "#6ee7b7" : "#f5c542";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(t.x, t.y, t.w, t.h);
        ctx.font = "15px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(t.hit ? `${IC.note}${IC.sparkle}` : `${IC.note} SING`, t.x + t.w / 2, t.y + 19);
      } else if (t.kind === "buddy") {
        const hop = Math.abs(Math.sin(tick * 1.4)) * 6;
        const bx = t.x + t.w / 2;
        const by = t.y + 12 - hop;

        ctx.fillStyle = "#14532d";
        ctx.beginPath();
        ctx.arc(bx, by, 23, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f5c542";
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ctx.font = "28px sans-serif";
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

    // 9. CLAUSOMETER Side Gauge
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
    } else if (selectedMode === "hard" && gameState === "playing") {
      ctx.fillStyle = "rgba(216, 180, 254, 0.9)";
      ctx.font = "800 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BLIZZARD WIND ACTIVE \u2014 LEAD YOUR DROPS!", W / 2, 70);
    }

    // 10. Top HUD
    const m = getMode();
    ctx.fillStyle = selectedMode === "hard" ? "#261238" : "#12261a";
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
      const tix = calcTickets(endReason);

      if (endReason === "saved") {
        const msg = justUnlocked
          ? `${IC.trophy} UNLOCKED ${MODES[justUnlocked].label.toUpperCase()} MODE!`
          : selectedMode === "hard"
          ? `${IC.trophy} NORTH POLE ACE! You conquered the Blizzard!`
          : `Quota met (${deliveries}/${m.goal})! Great flying!`;
        drawEndCard(`${IC.sparkle} CHRISTMAS SAVED!`, `Score: ${score}  (${deliveries}/${m.goal} Gifts)`, msg, `Earned +${tix} Golden Tickets!`, false);
      } else if (endReason === "short") {
        drawEndCard(
          `${IC.warn} NEED MORE GIFTS!`,
          `Delivered ${deliveries} / ${m.goal} Gifts`,
          `You survived, but need ${m.goal}+ gifts to clear ${m.label} Mode!`,
          `Earned +${tix} Golden Tickets \u2014 Try Again!`,
          true
        );
      } else if (endReason === "spirit") {
        drawEndCard(
          `${IC.warn} CLAUSOMETER EMPTY!`,
          `Score: ${score}  (${deliveries}/${m.goal} Gifts)`,
          "Santa's sleigh ran out of Christmas Spirit! Drop more gifts!",
          `Earned +${tix} Golden Tickets \u2014 Try Again!`,
          true
        );
      } else {
        drawEndCard(
          `${IC.crash} SLEIGH CRASHED!`,
          `Score: ${score}  (${deliveries}/${m.goal} Gifts)`,
          "Watch out for choppers, trees, roofs & ground!",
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

    ctx.fillStyle = "#ffe58f";
    ctx.font = "900 15px sans-serif";
    const goalText = m.nextMode
      ? `${m.label.toUpperCase()} GOAL: ${m.goal}+ ${IC.gift} unlocks ${MODES[m.nextMode].label}!`
      : `HARD BLIZZARD: ${m.goal}+ ${IC.gift} (1.5x Tix!)`;
    ctx.fillText(goalText, W / 2, 392);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 14px sans-serif";
    const modeNote =
      selectedMode === "hard"
        ? `${IC.chopper} Fast Choppers + Blizzard Crosswind!`
        : selectedMode === "medium"
        ? `${IC.chopper} Mid-Air Choppers + Brisk Wind!`
        : "Avoid trees, roofs & scraping the ground!";
    ctx.fillText(modeNote, W / 2, 424);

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
        if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
          e.preventDefault();
          thrustSources.key = true;
        }
        if (e.code === "ArrowDown" || e.code === "KeyS" || e.code === "Enter") {
          e.preventDefault();
          dropGift();
        }
      };
      handlers.keyUp = (e) => {
        if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
          thrustSources.key = false;
        }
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
