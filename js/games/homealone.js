/* ============================================================================
   FLATLEY HOLIDAY ARCADE — GAME 3: MCCALLISTER HOUSE DEFENSE (HOME ALONE)
   Tap Harry & Marv popping up in the windows — don't accidentally tap Kevin!
   ============================================================================ */

(function () {
  if (!window.FlatleyArcade) return;

  const W = 400;
  const H = 600;
  const ROUND_SECONDS = 35;

  // 9 house openings (3 attic/top windows, 3 second-floor windows, 2 ground windows + front door)
  const SLOTS = [
    { x: 90,  y: 190, w: 68, h: 78, type: "window" },
    { x: 200, y: 190, w: 68, h: 78, type: "window" },
    { x: 310, y: 190, w: 68, h: 78, type: "window" },
    { x: 90,  y: 312, w: 68, h: 78, type: "window" },
    { x: 200, y: 312, w: 68, h: 78, type: "window" },
    { x: 310, y: 312, w: 68, h: 78, type: "window" },
    { x: 90,  y: 446, w: 68, h: 82, type: "window" },
    { x: 200, y: 454, w: 74, h: 98, type: "door"   },
    { x: 310, y: 446, w: 68, h: 82, type: "window" },
  ];

  const CHARACTERS = {
    harry: { icon: "🕵️", label: "Harry", pts: 30, bg: "#742a2a", isBandit: true },
    marv:  { icon: "🦹", label: "Marv",  pts: 25, bg: "#2c5282", isBandit: true },
    trap:  { icon: "🪣", label: "Paint Can!", pts: 60, bg: "#b7791f", isBonus: true },
    kevin: { icon: "😱", label: "Kevin!", pts: -35, bg: "#276749", isDecoy: true },
  };

  let canvas, ctx, api;
  let rafId = null;
  let lastTime = 0;
  let gameState = "ready"; // ready | playing | gameover
  let score = 0;
  let combo = 0;
  let timeLeft = ROUND_SECONDS;
  let spawnCooldown = 0.6;
  let activeSlots = []; // Parallel array of occupant objects or null
  let popups = [];
  let handlers = {};

  function enterReady() {
    gameState = "ready";
    score = 0;
    combo = 0;
    timeLeft = ROUND_SECONDS;
    activeSlots = SLOTS.map(() => null);
    popups = [];
    api.setScore(score);
    renderControls();
  }

  function startRound() {
    gameState = "playing";
    score = 0;
    combo = 0;
    timeLeft = ROUND_SECONDS;
    spawnCooldown = 0.35;
    activeSlots = SLOTS.map(() => null);
    popups = [];
    api.setScore(score);
    api.sound.bell();
    lastTime = performance.now();
    renderControls();
  }

  function renderControls() {
    if (gameState === "ready") {
      api.controlsEl.innerHTML = `
        <button id="ha-start-btn" class="btn-gold-lg" style="max-width:280px;">
          🏠 Start House Defense (${ROUND_SECONDS}s)
        </button>
      `;
      document.getElementById("ha-start-btn").addEventListener("click", startRound);
    } else if (gameState === "gameover") {
      api.controlsEl.innerHTML = `
        <button id="ha-replay-btn" class="btn-gold-lg" style="max-width:260px;">
          🏠 Defend Again
        </button>
      `;
      document.getElementById("ha-replay-btn").addEventListener("click", startRound);
    } else {
      api.controlsEl.innerHTML = `
        <span style="font-size:0.82rem;color:#ffe58f;font-weight:700;">
          🕵️ Tap Harry & Marv! &nbsp;•&nbsp; 🪣 Bonus! &nbsp;•&nbsp; Don't tap 😱 Kevin!
        </span>
      `;
    }
  }

  function spawnCharacter() {
    const freeIndices = [];
    activeSlots.forEach((occ, idx) => {
      if (!occ) freeIndices.push(idx);
    });
    if (!freeIndices.length) return;

    const slotIdx = freeIndices[Math.floor(Math.random() * freeIndices.length)];
    const roll = Math.random();
    let kind = "marv";
    if (roll < 0.38) kind = "harry";
    else if (roll < 0.74) kind = "marv";
    else if (roll < 0.90) kind = "kevin";
    else kind = "trap";

    // Gets faster as the countdown nears 0
    const urgency = 1 - timeLeft / ROUND_SECONDS;
    const baseLife = kind === "trap" ? 0.95 : 1.35 - urgency * 0.48;

    activeSlots[slotIdx] = {
      kind,
      ...CHARACTERS[kind],
      ttl: Math.max(0.65, baseLife),
      maxTtl: Math.max(0.65, baseLife),
      hit: false,
    };
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * W,
      y: ((e.clientY - rect.top) / rect.height) * H,
    };
  }

  function onPointerDown(e) {
    if (gameState !== "playing") return;
    const pos = getCanvasPos(e);

    for (let i = 0; i < SLOTS.length; i++) {
      const s = SLOTS[i];
      const occ = activeSlots[i];
      if (!occ || occ.hit) continue;

      const inside =
        pos.x >= s.x - s.w / 2 - 6 &&
        pos.x <= s.x + s.w / 2 + 6 &&
        pos.y >= s.y - s.h / 2 - 6 &&
        pos.y <= s.y + s.h / 2 + 6;

      if (inside) {
        occ.hit = true;
        if (occ.isDecoy) {
          // Oops — tapped Kevin!
          combo = 0;
          score = Math.max(0, score + occ.pts);
          api.sound.tone(140, 0.22, "sawtooth", 0.1);
          popups.push({ x: s.x, y: s.y - 20, text: "😱 OOPS! -35", color: "#ff7875", alpha: 1 });
        } else if (occ.isBonus) {
          // Paint Can Trap clears all bandits on screen for mega points!
          combo++;
          let bonus = occ.pts;
          activeSlots.forEach((other, j) => {
            if (j !== i && other && !other.hit && other.isBandit) {
              other.hit = true;
              bonus += other.pts;
              activeSlots[j] = null;
            }
          });
          score += bonus;
          api.sound.bell();
          popups.push({ x: s.x, y: s.y - 20, text: `🪣 SWING! +${bonus}`, color: "#f5c542", alpha: 1 });
        } else {
          // Hit Harry or Marv!
          combo++;
          const streakBonus = combo >= 3 ? 10 : 0;
          const pts = occ.pts + streakBonus;
          score += pts;
          api.sound.ticket();
          const txt = streakBonus ? `+${pts} (${combo}x!)` : `+${pts}`;
          popups.push({ x: s.x, y: s.y - 20, text: txt, color: "#6ee7b7", alpha: 1 });
        }

        api.setScore(score);
        activeSlots[i] = null;
        return;
      }
    }
  }

  function update(dt) {
    popups.forEach((p) => {
      p.y -= 48 * dt;
      p.alpha -= 1.35 * dt;
    });
    popups = popups.filter((p) => p.alpha > 0);

    if (gameState !== "playing") return;

    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      gameState = "gameover";
      activeSlots = SLOTS.map(() => null);
      const ticketsEarned = Math.max(20, Math.floor(score / 6));
      api.awardTickets(ticketsEarned);
      renderControls();
      return;
    }

    // Update active window occupants
    for (let i = 0; i < activeSlots.length; i++) {
      const occ = activeSlots[i];
      if (!occ) continue;
      occ.ttl -= dt;
      if (occ.ttl <= 0) {
        if (occ.isBandit) combo = 0; // Missed a bandit resets streak
        activeSlots[i] = null;
      }
    }

    // Spawn new characters at escalating pace
    spawnCooldown -= dt;
    if (spawnCooldown <= 0) {
      spawnCharacter();
      const urgency = 1 - timeLeft / ROUND_SECONDS;
      spawnCooldown = Math.max(0.32, 0.85 - urgency * 0.45);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // 1. Snowy Night Sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#0b1630");
    sky.addColorStop(1, "#1b2e4f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // 2. Snowy Roof Triangle
    ctx.fillStyle = "#2b161b";
    ctx.beginPath();
    ctx.moveTo(14, 132);
    ctx.lineTo(W / 2, 54);
    ctx.lineTo(W - 14, 132);
    ctx.closePath();
    ctx.fill();

    // Snow trim on roof eaves
    ctx.strokeStyle = "#e6f4ff";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(16, 132);
    ctx.lineTo(W / 2, 56);
    ctx.lineTo(W - 16, 132);
    ctx.stroke();

    // 3. Classic Red Brick McCallister House Facade
    ctx.fillStyle = "#7a2323";
    ctx.fillRect(28, 132, W - 56, 404);
    ctx.strokeStyle = "#4d1414";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 132, W - 56, 404);

    // Festive Christmas string lights across eaves
    const bulbColors = ["#ff4d4f", "#f5c542", "#52c41a", "#40a9ff"];
    for (let bx = 40, idx = 0; bx <= W - 40; bx += 22, idx++) {
      ctx.beginPath();
      ctx.arc(bx, 138 + (idx % 2) * 4, 4, 0, Math.PI * 2);
      ctx.fillStyle = bulbColors[idx % bulbColors.length];
      ctx.fill();
    }

    // Snowy Front Lawn
    ctx.fillStyle = "#dceeff";
    ctx.fillRect(0, 534, W, H - 534);

    // 4. Header Marquee + Timer & Combo
    ctx.fillStyle = "#1c0a0e";
    ctx.fillRect(0, 0, W, 44);
    ctx.fillStyle = "#f5c542";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🏠 MCCALLISTER HOUSE DEFENSE", 12, 26);

    ctx.fillStyle = timeLeft <= 7 ? "#ff4d4f" : "#ffe58f";
    ctx.font = "900 14px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`⏱ ${Math.ceil(timeLeft)}s`, W - 12, 26);

    // 5. Draw All 9 Windows / Front Door + Active Occupants
    SLOTS.forEach((s, i) => {
      const x = s.x - s.w / 2;
      const y = s.y - s.h / 2;

      // Dark interior frame
      ctx.fillStyle = s.type === "door" ? "#3b1f14" : "#151a2b";
      ctx.fillRect(x, y, s.w, s.h);

      const occ = activeSlots[i];
      if (occ) {
        // Warm glow when someone pops up
        ctx.fillStyle = occ.bg;
        ctx.fillRect(x + 3, y + 3, s.w - 6, s.h - 6);

        ctx.font = "34px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(occ.icon, s.x, s.y - 6);

        ctx.fillStyle = "#ffffff";
        ctx.font = "800 10px sans-serif";
        ctx.fillText(occ.label, s.x, s.y + s.h / 2 - 12);

        // Mini shrink bar showing time before they duck away
        const pct = Math.max(0, occ.ttl / occ.maxTtl);
        ctx.fillStyle = occ.isDecoy ? "#6ee7b7" : "#f5c542";
        ctx.fillRect(x + 4, y + 4, (s.w - 8) * pct, 4);
      } else if (s.type === "door") {
        // Festive wreath on closed front door
        ctx.font = "26px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🎄", s.x, s.y);
      }

      // White window sill / frame border
      ctx.strokeStyle = "#f7fafc";
      ctx.lineWidth = 4;
      ctx.strokeRect(x, y, s.w, s.h);
    });

    // 6. Combo Badge
    if (gameState === "playing" && combo >= 2) {
      ctx.fillStyle = "rgba(18, 8, 12, 0.85)";
      ctx.fillRect(W / 2 - 58, 548, 116, 26);
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(W / 2 - 58, 548, 116, 26);
      ctx.fillStyle = "#f5c542";
      ctx.font = "900 12px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`🔥 ${combo}x STREAK!`, W / 2, 561);
    }

    // 7. Floating Popups
    popups.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.font = "900 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    // 8. Start / Game Over Overlays
    if (gameState === "ready") {
      drawCard(
        "🏠 HOME ALONE DEFENSE",
        "Tap 🕵️ Harry & 🦹 Marv in the windows!",
        "Tap 🪣 Paint Cans for screen-clear bonuses — avoid 😱 Kevin!"
      );
    } else if (gameState === "gameover") {
      const tix = Math.max(20, Math.floor(score / 6));
      drawCard(
        "🎄 HOUSE DEFENDED!",
        `Final Score: ${score}`,
        `Earned +${tix} Golden Tickets!`
      );
    }
  }

  function drawCard(title, line1, line2) {
    ctx.fillStyle = "rgba(12, 8, 16, 0.9)";
    ctx.fillRect(28, 200, W - 56, 165);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 200, W - 56, 165);

    ctx.fillStyle = "#f5c542";
    ctx.font = "900 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, W / 2, 242);

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 15px sans-serif";
    ctx.fillText(line1, W / 2, 282);

    ctx.fillStyle = "#6ee7b7";
    ctx.font = "700 12px sans-serif";
    ctx.fillText(line2, W / 2, 318);
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
    lastTime = now;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.FlatleyArcade.register("homealone", {
    init(canvasEl, gameApi) {
      canvas = canvasEl;
      ctx = canvas.getContext("2d");
      api = gameApi;
      handlers.down = onPointerDown;
      canvas.addEventListener("pointerdown", handlers.down);
      lastTime = performance.now();
      enterReady();
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      if (canvas) canvas.removeEventListener("pointerdown", handlers.down);
    },
  });
})();
