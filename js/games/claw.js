/* ============================================================================
   FLATLEY HOLIDAY ARCADE — GAME 2: 3D MISFIT TOYS CLAW MACHINE (RUDOLPH)
   Dr. Sheppard Theater • Shuffled Rounds + Low-Value Center + Buried Outer Prizes
   ============================================================================ */

(function () {
  if (!window.FlatleyArcade) return;

  const W = 400;
  const H = 600;
  const MAX_DROPS = 6;
  const DROP_TIME_LIMIT = 15;

  // Lower-value toys clustered in the center (where the claw starts)
  const CENTER_LOW_TOYS = [
    { icon: "🧸", name: "Misfit Bear", pts: 30,        color: "#9b2c2c", weight: 0.14 },
    { icon: "🍬", name: "Peppermint Drop", pts: 25,    color: "#c53030", weight: 0.12 },
    { icon: "🚂", name: "Square-Wheel Train", pts: 35, color: "#3182ce", weight: 0.18 },
    { icon: "🥁", name: "Little Drum", pts: 40,        color: "#b7791f", weight: 0.16 },
  ];

  // Mid-value toys used to cover the buried high-value prizes around the edges
  const COVER_TOYS = [
    { icon: "🐘", name: "Spotted Elephant", pts: 60,  color: "#d69e2e", weight: 0.20 },
    { icon: "🤡", name: "Charlie-in-the-Box", pts: 65, color: "#2f855a", weight: 0.20 },
    { icon: "⛄", name: "Mini Frosty", pts: 55,        color: "#2b6cb0", weight: 0.20 },
    { icon: "🧦", name: "Holiday Stocking", pts: 50,   color: "#9b2c2c", weight: 0.18 },
    { icon: "🔔", name: "Sleigh Bell", pts: 70,        color: "#b7791f", weight: 0.22 },
  ];

  let canvas, ctx, api;
  let rafId = null;
  let tick = 0;
  let score = 0;
  let dropsLeft = MAX_DROPS;
  let dropTimer = DROP_TIME_LIMIT;
  let lastFrameTime = 0;
  let doubleNext = false;
  let shakeTimer = 0;
  let toys = [];
  let popups = [];
  let crane = null;
  let input = { x: 0, z: 0 };
  let statusMsg = "Move off-center & dig for buried prizes!";
  let gameOver = false;
  let keyHandlers = {};

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  // 2.5D Perspective Projection for the Toy Bed (nx: 0..1, nz: 0=back .. 1=front)
  function projectFloor(nx, nz) {
    const leftEdge = 128 - nz * 18;
    const rightEdge = 358 + nz * 24;
    const x = leftEdge + nx * (rightEdge - leftEdge);
    const y = 392 + nz * 148;
    const scale = 0.76 + nz * 0.30;
    return { x, y, scale };
  }

  function getRailY(nz) {
    return 64 + nz * 42;
  }

  // Check if a bottom-layer prize is still covered by any top-layer toy
  function isToyBlocked(toy) {
    if (toy.layer === 1 || toy.rescued || toy.grabbed) return false;
    return toys.some((other) => {
      if (other === toy || other.rescued || other.grabbed || other.layer !== 1) return false;
      const d = Math.hypot((other.nx - toy.nx) * 1.1, (other.nz - toy.nz) * 0.95);
      return d < 0.165;
    });
  }

  function spawnToys() {
    toys = [];

    // 1. Shuffled outer-edge slots (forces players to move away from center)
    const outerZones = shuffle([
      { nx: 0.18, nz: 0.24 }, // Back-left
      { nx: 0.82, nz: 0.24 }, // Back-right
      { nx: 0.18, nz: 0.80 }, // Front-left
      { nx: 0.82, nz: 0.80 }, // Front-right
    ]);

    // 2. High-value buried prizes (layer: 0) shuffled into the 4 outer zones
    const highValuePrizes = shuffle([
      {
        icon: "🦌",
        name: "Glowing Rudolph",
        pts: 250,
        color: "#b81d24",
        weight: 0.34,
        rare: true,
        covers: 2, // Hardest jackpot: buried under 2 toys
      },
      {
        icon: "⭐",
        name: "North Pole Star",
        pts: 160,
        color: "#d69e2e",
        weight: 0.28,
        rare: true,
        covers: 1,
      },
      {
        icon: "🎁",
        name: "Mystery Gift",
        pts: 0,
        color: "#6b46c1",
        weight: 0.24,
        mystery: true,
        covers: 1,
      },
      {
        icon: "🎁",
        name: "Mystery Gift",
        pts: 0,
        color: "#6b46c1",
        weight: 0.24,
        mystery: true,
        covers: 1,
      },
    ]);

    const shuffledCovers = shuffle(COVER_TOYS);
    let coverIdx = 0;

    highValuePrizes.forEach((prize, i) => {
      const zone = outerZones[i];
      const px = clamp(zone.nx + (Math.random() * 0.08 - 0.04), 0.12, 0.88);
      const pz = clamp(zone.nz + (Math.random() * 0.08 - 0.04), 0.16, 0.86);

      // Place buried prize on bottom layer
      toys.push({
        ...prize,
        nx: px,
        nz: pz,
        layer: 0,
        r: 22,
        grabbed: false,
        fallingBack: false,
        fallY: 0,
        rescued: false,
        wobble: 0,
      });

      // Place 1 or 2 covering toys slightly offset so the buried prize visibly peeks out
      const offsets =
        prize.covers === 2
          ? [
              { dx: -0.06, dz: 0.05 },
              { dx: 0.06, dz: 0.06 },
            ]
          : [{ dx: px < 0.5 ? 0.05 : -0.05, dz: 0.06 }];

      offsets.forEach((off) => {
        const coverProto = shuffledCovers[coverIdx % shuffledCovers.length];
        coverIdx++;
        toys.push({
          ...coverProto,
          nx: clamp(px + off.dx, 0.10, 0.90),
          nz: clamp(pz + off.dz, 0.14, 0.92),
          layer: 1,
          r: 20,
          grabbed: false,
          fallingBack: false,
          fallY: 0,
          rescued: false,
          wobble: 0,
        });
      });
    });

    // 3. Low-value toys shuffled right into the CENTER zone
    const centerSpots = shuffle([
      { nx: 0.44, nz: 0.45 },
      { nx: 0.56, nz: 0.46 },
      { nx: 0.50, nz: 0.60 },
      { nx: 0.48, nz: 0.30 },
    ]);

    const shuffledLow = shuffle(CENTER_LOW_TOYS);
    centerSpots.forEach((spot, i) => {
      const lowProto = shuffledLow[i % shuffledLow.length];
      toys.push({
        ...lowProto,
        nx: clamp(spot.nx + (Math.random() * 0.05 - 0.025), 0.36, 0.64),
        nz: clamp(spot.nz + (Math.random() * 0.05 - 0.025), 0.24, 0.70),
        layer: 1,
        r: 19,
        grabbed: false,
        fallingBack: false,
        fallY: 0,
        rescued: false,
        wobble: 0,
      });
    });
  }

  function resetRound() {
    score = 0;
    dropsLeft = MAX_DROPS;
    dropTimer = DROP_TIME_LIMIT;
    doubleNext = false;
    shakeTimer = 0;
    popups = [];
    gameOver = false;
    input = { x: 0, z: 0 };
    statusMsg = "Move off-center & dig for buried prizes!";

    const startPos = projectFloor(0.5, 0.52);
    crane = {
      nx: 0.5,
      nz: 0.52,
      screenX: startPos.x,
      y: getRailY(0.52) + 34,
      state: "idle",
      clawOpen: 1,
      heldToy: null,
      slipAtY: null,
    };

    spawnToys();
    api.setScore(score);
    lastFrameTime = performance.now();
    renderControls();
  }

  function renderControls() {
    if (gameOver) {
      api.controlsEl.innerHTML = `
        <button id="claw-replay-btn" class="btn-gold-lg" style="max-width:260px;">
          🦌 Play Again (Shuffled Pile)
        </button>
      `;
      document.getElementById("claw-replay-btn").addEventListener("click", () => {
        api.sound.click();
        resetRound();
      });
      return;
    }

    api.controlsEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;width:100%;max-width:370px;gap:10px;">
        <div style="display:grid;grid-template-columns:repeat(3,44px);grid-template-rows:repeat(2,38px);gap:4px;">
          <div></div>
          <button id="claw-back" class="btn-secondary" style="padding:0;font-size:0.78rem;">▲</button>
          <div></div>
          <button id="claw-left" class="btn-secondary" style="padding:0;font-size:0.9rem;">◀</button>
          <button id="claw-fwd" class="btn-secondary" style="padding:0;font-size:0.78rem;">▼</button>
          <button id="claw-right" class="btn-secondary" style="padding:0;font-size:0.9rem;">▶</button>
        </div>
        <button id="claw-drop" class="btn-gold-lg" style="flex:1;padding:16px 10px;font-size:0.95rem;">
          ⬇ DROP (${dropsLeft})
        </button>
      </div>
    `;

    const bindHold = (id, axis, dir) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        input[axis] = dir;
      });
      const stop = () => {
        if (input[axis] === dir) input[axis] = 0;
      };
      btn.addEventListener("pointerup", stop);
      btn.addEventListener("pointerleave", stop);
      btn.addEventListener("pointercancel", stop);
    };

    bindHold("claw-left", "x", -1);
    bindHold("claw-right", "x", 1);
    bindHold("claw-back", "z", -1);
    bindHold("claw-fwd", "z", 1);
    document.getElementById("claw-drop").addEventListener("click", triggerDrop);
  }

  function triggerDrop() {
    if (gameOver || crane.state !== "idle" || dropsLeft <= 0) return;
    input = { x: 0, z: 0 };
    crane.state = "dropping";
    statusMsg = "Lowering claw...";
    api.sound.tone(280, 0.16, "sawtooth", 0.06);
  }

  function triggerBumbleRumble() {
    shakeTimer = 24;
    statusMsg = "❄️ BUMBLE RUMBLE! Top pile shifted!";
    api.sound.tone(95, 0.25, "sawtooth", 0.09);
    toys.forEach((t) => {
      if (!t.rescued && !t.grabbed && t.layer === 1) {
        t.nx = clamp(t.nx + (Math.random() * 0.08 - 0.04), 0.08, 0.92);
        t.nz = clamp(t.nz + (Math.random() * 0.06 - 0.03), 0.10, 0.94);
      }
    });
  }

  function resolveMysteryGift() {
    const roll = Math.random();
    if (roll < 0.34) {
      dropsLeft++;
      statusMsg = "🎁 SURPRISE: +1 FREE DROP!";
      popups.push({ x: 85, y: 400, text: "+1 FREE DROP!", alpha: 1, gold: true });
      api.sound.bell();
      return 50;
    } else if (roll < 0.68) {
      statusMsg = "🎁 JACKPOT GIFT: +175 PTS!";
      popups.push({ x: 85, y: 400, text: "+175 JACKPOT!", alpha: 1, gold: true });
      api.sound.bell();
      return 175;
    } else if (roll < 0.88) {
      doubleNext = true;
      statusMsg = "🎁 SURPRISE: 2x NEXT TOY!";
      popups.push({ x: 85, y: 400, text: "2x NEXT TOY!", alpha: 1, gold: true });
      api.sound.ticket();
      return 60;
    } else {
      statusMsg = "🎁 Surprise... Lump of Coal (+20)!";
      popups.push({ x: 85, y: 400, text: "Coal +20!", alpha: 1, gold: false });
      api.sound.tone(150, 0.18, "triangle", 0.08);
      return 20;
    }
  }

  function finishDrop() {
    dropsLeft--;
    dropTimer = DROP_TIME_LIMIT;

    if (dropsLeft <= 0) {
      gameOver = true;
      statusMsg = "Round Complete!";
      const ticketsEarned = Math.max(20, Math.floor(score / 3));
      api.awardTickets(ticketsEarned);
    } else {
      crane.state = "idle";
      crane.clawOpen = 1;
      crane.nx = 0.5;
      crane.nz = 0.52;
      const p = projectFloor(crane.nx, crane.nz);
      crane.screenX = p.x;
      crane.y = getRailY(crane.nz) + 34;

      if (Math.random() < 0.22) {
        triggerBumbleRumble();
      } else {
        statusMsg = doubleNext
          ? "✨ 2x BONUS ACTIVE! Go for an edge prize!"
          : `${dropsLeft} drop${dropsLeft > 1 ? "s" : ""} left — check the corners!`;
      }
    }
    renderControls();
  }

  function findGrabCandidate() {
    // 1. Always check TOP LAYER (layer: 1) first
    let bestTop = null;
    let bestTopDist = Infinity;
    toys.forEach((t) => {
      if (t.rescued || t.fallingBack || t.layer !== 1) return;
      const d = Math.hypot((t.nx - crane.nx) * 1.1, (t.nz - crane.nz) * 0.95);
      if (d < 0.135 && d < bestTopDist) {
        bestTopDist = d;
        bestTop = t;
      }
    });
    if (bestTop) return { toy: bestTop, dist: bestTopDist, blocked: false };

    // 2. Otherwise check BOTTOM LAYER (layer: 0) buried prizes
    let bestBottom = null;
    let bestBottomDist = Infinity;
    toys.forEach((t) => {
      if (t.rescued || t.fallingBack || t.layer !== 0) return;
      const d = Math.hypot((t.nx - crane.nx) * 1.1, (t.nz - crane.nz) * 0.95);
      if (d < 0.13 && d < bestBottomDist) {
        bestBottomDist = d;
        bestBottom = t;
      }
    });
    if (bestBottom) {
      return { toy: bestBottom, dist: bestBottomDist, blocked: isToyBlocked(bestBottom) };
    }

    return null;
  }

  function update(dt) {
    tick += 0.06;
    if (shakeTimer > 0) shakeTimer--;

    toys.forEach((t) => {
      if (t.fallingBack) {
        const target = projectFloor(t.nx, t.nz);
        const restingY = target.y - (t.layer === 1 ? 22 : 8) * target.scale;
        t.fallY += 7.5;
        if (t.fallY >= restingY) {
          t.fallingBack = false;
          api.sound.click();
        }
      }
    });

    popups.forEach((p) => {
      p.y -= 1.1;
      p.alpha -= 0.018;
    });
    popups = popups.filter((p) => p.alpha > 0);

    if (!crane || gameOver) return;

    const targetFloor = projectFloor(crane.nx, crane.nz);

    if (crane.state === "idle") {
      crane.nx = clamp(crane.nx + input.x * 0.016, 0.05, 0.95);
      crane.nz = clamp(crane.nz + input.z * 0.018, 0.06, 0.95);

      const p = projectFloor(crane.nx, crane.nz);
      crane.screenX = p.x;
      crane.y = getRailY(crane.nz) + 34;

      dropTimer -= dt;
      if (dropTimer <= 0) {
        dropTimer = 0;
        statusMsg = "⏰ Time's up — Auto-Dropping!";
        triggerDrop();
      }
    } else if (crane.state === "dropping") {
      crane.y += 4.8;
      const floorLimitY = targetFloor.y - 26;

      if (crane.y >= floorLimitY) {
        crane.y = floorLimitY;
        crane.state = "closing";
        crane.slipAtY = null;

        const match = findGrabCandidate();
        if (match && match.blocked) {
          statusMsg = `🔒 ${match.toy.name} is buried! Clear top toys first!`;
          popups.push({ x: crane.screenX, y: crane.y, text: "🔒 Buried!", alpha: 1, gold: false });
          api.sound.tone(140, 0.16, "square", 0.07);
        } else if (match) {
          const { toy, dist } = match;
          const alignPenalty = dist * 2.2;
          const grabChance = Math.max(0.28, 0.94 - alignPenalty - toy.weight * 0.45);
          if (Math.random() < grabChance) {
            crane.heldToy = toy;
            toy.grabbed = true;
            statusMsg = `Hooked ${toy.name}...`;
            api.sound.ticket();

            const slipChance = Math.min(0.42, alignPenalty * 0.85 + toy.weight * 0.55);
            if (Math.random() < slipChance) {
              crane.slipAtY = getRailY(crane.nz) + 85 + Math.random() * 110;
            }
          } else {
            statusMsg = "Claw glanced off — align tighter!";
            api.sound.tone(175, 0.14, "triangle", 0.08);
          }
        } else {
          statusMsg = "Missed! Line up the red target shadow.";
          api.sound.tone(150, 0.12, "triangle", 0.06);
        }
      }
    } else if (crane.state === "closing") {
      crane.clawOpen = Math.max(0, crane.clawOpen - 0.11);
      if (crane.clawOpen <= 0) {
        crane.state = "rising";
      }
    } else if (crane.state === "rising") {
      crane.y -= 3.5;

      if (crane.heldToy) {
        crane.heldToy.wobble = Math.sin(tick * 3.5) * (crane.slipAtY ? 5.5 : 1.5);

        if (crane.slipAtY && crane.y <= crane.slipAtY) {
          const slipped = crane.heldToy;
          slipped.grabbed = false;
          slipped.fallingBack = true;
          slipped.fallY = crane.y + 24;
          slipped.wobble = 0;
          crane.heldToy = null;
          crane.slipAtY = null;
          statusMsg = `😱 Oh no! ${slipped.name} slipped!`;
          popups.push({ x: crane.screenX, y: crane.y, text: "Slipped!", alpha: 1, gold: false });
          api.sound.tone(210, 0.12, "sawtooth", 0.08);
          api.sound.tone(130, 0.18, "sawtooth", 0.08, 0.1);
        }
      }

      const topY = getRailY(crane.nz) + 34;
      if (crane.y <= topY) {
        crane.y = topY;
        if (crane.heldToy) {
          crane.state = "returning";
          statusMsg = "Delivering to Prize Chute!";
        } else {
          finishDrop();
        }
      }
    } else if (crane.state === "returning") {
      const chuteX = 62;
      const dx = chuteX - crane.screenX;
      const dz = 0.78 - crane.nz;
      crane.screenX += Math.sign(dx) * Math.min(Math.abs(dx), 3.8);
      crane.nz += Math.sign(dz) * Math.min(Math.abs(dz), 0.02);
      crane.y = getRailY(crane.nz) + 34;

      if (Math.abs(crane.screenX - chuteX) < 3) {
        crane.screenX = chuteX;
        crane.state = "releasing";
        if (crane.heldToy) crane.heldToy.fallY = crane.y + 24;
        api.sound.bell();
      }
    } else if (crane.state === "releasing") {
      crane.clawOpen = Math.min(1, crane.clawOpen + 0.14);
      if (crane.heldToy) {
        crane.heldToy.fallY += 9;
        if (crane.heldToy.fallY > 520) {
          const won = crane.heldToy;
          won.rescued = true;
          won.grabbed = false;
          crane.heldToy = null;

          let pts = won.mystery ? resolveMysteryGift() : won.pts;
          if (!won.mystery && doubleNext) {
            pts *= 2;
            doubleNext = false;
            statusMsg = `🎉 2x BONUS! ${won.name} (+${pts})!`;
          } else if (!won.mystery) {
            statusMsg = `🎉 Rescued ${won.name} (+${pts})!`;
          }

          score += pts;
          api.setScore(score);
          if (!won.mystery) {
            popups.push({ x: 75, y: 410, text: `+${pts}!`, alpha: 1, gold: pts >= 100 });
          }
          finishDrop();
        }
      }
    }
  }

  function draw() {
    ctx.save();
    if (shakeTimer > 0) {
      ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
    }

    ctx.clearRect(0, 0, W, H);

    // 1. Cabinet Backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1c0a12");
    bg.addColorStop(1, "#0e1526");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 2. 3D Glass Cabinet Interior
    ctx.fillStyle = "#162038";
    ctx.fillRect(114, 52, 254, 340);

    ctx.fillStyle = "#11192e";
    ctx.beginPath();
    ctx.moveTo(114, 52);
    ctx.lineTo(100, 545);
    ctx.lineTo(100, 52);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(368, 52);
    ctx.lineTo(392, 545);
    ctx.lineTo(392, 52);
    ctx.closePath();
    ctx.fill();

    // 3. 3D Perspective Toy Bed Floor
    const floorGrad = ctx.createLinearGradient(0, 390, 0, 550);
    floorGrad.addColorStop(0, "#1a2a47");
    floorGrad.addColorStop(1, "#263f66");
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(124, 392);
    ctx.lineTo(362, 392);
    ctx.lineTo(386, 545);
    ctx.lineTo(104, 545);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(168, 220, 255, 0.16)";
    ctx.lineWidth = 1.2;
    [0.25, 0.5, 0.75].forEach((z) => {
      const l = projectFloor(0, z);
      const r = projectFloor(1, z);
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
    });

    // 4. Prize Chute Box
    ctx.fillStyle = "rgba(245, 197, 66, 0.12)";
    ctx.fillRect(14, 395, 86, 155);
    ctx.strokeStyle = "#f5c542";
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 395, 86, 155);
    ctx.fillStyle = "#f5c542";
    ctx.font = "800 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PRIZE", 57, 462);
    ctx.fillText("CHUTE", 57, 478);

    // 5. Header Marquee + Timer
    ctx.fillStyle = "#8f141a";
    ctx.fillRect(0, 0, W, 52);
    ctx.fillStyle = "#f5c542";
    ctx.font = "900 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("🦌 DR. SHEPPARD • 3D CLAW", 14, 21);

    const tSec = Math.ceil(dropTimer);
    ctx.fillStyle = tSec <= 4 ? "#ff4d4f" : "#ffe58f";
    ctx.font = "900 13px monospace";
    ctx.textAlign = "right";
    ctx.fillText(`⏱ ${tSec}s`, W - 14, 21);

    ctx.fillStyle = "#fff1cc";
    ctx.font = "700 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(statusMsg, W / 2, 41);

    // 6. 3D Targeting Shadow on Floor
    if (crane && (crane.state === "idle" || crane.state === "dropping")) {
      const spot = projectFloor(crane.nx, crane.nz);
      const pulse = 0.65 + 0.35 * Math.sin(tick * 2);
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, 20 * spot.scale, 9 * spot.scale, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(230, 46, 54, ${(0.34 * pulse).toFixed(2)})`;
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 229, 143, ${(0.88 * pulse).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 229, 143, 0.22)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(crane.screenX, crane.y + 24);
      ctx.lineTo(spot.x, spot.y);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Draw Bottom Layer (layer: 0) FIRST, then Top Layer (layer: 1) OVER IT
    [0, 1].forEach((layerNum) => {
      const layerToys = toys
        .filter((t) => !t.rescued && !t.grabbed && t.layer === layerNum)
        .sort((a, b) => a.nz - b.nz);

      layerToys.forEach((t) => {
        const p = projectFloor(t.nx, t.nz);
        const layerLift = layerNum === 1 ? 22 * p.scale : 8 * p.scale;
        const drawY = t.fallingBack ? t.fallY : p.y - layerLift;
        const blocked = layerNum === 0 && isToyBlocked(t);
        drawToy(t, p.x, drawY, p.scale, !t.fallingBack, blocked);
      });
    });

    // 8. Draw 3D Overhead Gantry Rail & Claw
    if (crane) {
      const railY = getRailY(crane.nz);
      const clawScale = 0.80 + crane.nz * 0.26;

      ctx.strokeStyle = "rgba(200, 215, 235, 0.35)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(116, 64);
      ctx.lineTo(100, 108);
      ctx.moveTo(366, 64);
      ctx.lineTo(390, 108);
      ctx.stroke();

      ctx.fillStyle = "#5a667d";
      ctx.fillRect(18, railY - 4, W - 36, 8);

      ctx.fillStyle = "#f5c542";
      ctx.fillRect(crane.screenX - 16 * clawScale, railY - 8, 32 * clawScale, 16);

      ctx.strokeStyle = "#e2e8f0";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(crane.screenX, railY + 8);
      ctx.lineTo(crane.screenX, crane.y);
      ctx.stroke();

      if (crane.heldToy) {
        const ty = crane.state === "releasing" ? crane.heldToy.fallY : crane.y + 24 * clawScale;
        drawToy(crane.heldToy, crane.screenX + crane.heldToy.wobble, ty, clawScale, false, false);
      }

      ctx.fillStyle = "#e62e36";
      ctx.beginPath();
      ctx.arc(crane.screenX, crane.y, 9 * clawScale, 0, Math.PI * 2);
      ctx.fill();

      const spread = (11 + crane.clawOpen * 15) * clawScale;
      ctx.strokeStyle = "#f1f5f9";
      ctx.lineWidth = 3.8 * clawScale;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(crane.screenX - 5 * clawScale, crane.y + 4);
      ctx.lineTo(crane.screenX - spread, crane.y + 20 * clawScale);
      ctx.lineTo(crane.screenX - spread * 0.55, crane.y + 34 * clawScale);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(crane.screenX + 5 * clawScale, crane.y + 4);
      ctx.lineTo(crane.screenX + spread, crane.y + 20 * clawScale);
      ctx.lineTo(crane.screenX + spread * 0.55, crane.y + 34 * clawScale);
      ctx.stroke();
    }

    // 9. Hint Footer
    ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
    ctx.font = "700 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("BIG PRIZES HIDE UNDER THE CORNERS — MOVE OFF CENTER!", W / 2, H - 10);

    // 10. Floating Popups
    popups.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.gold ? "#f5c542" : "#ffffff";
      ctx.font = p.gold ? "900 18px sans-serif" : "800 15px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    });

    // 11. Game Over Banner
    if (gameOver) {
      ctx.fillStyle = "rgba(12, 8, 16, 0.88)";
      ctx.fillRect(34, 195, W - 68, 165);
      ctx.strokeStyle = "#f5c542";
      ctx.lineWidth = 3;
      ctx.strokeRect(34, 195, W - 68, 165);

      ctx.fillStyle = "#f5c542";
      ctx.font = "900 22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🦌 MISFIT TOYS RESCUED!", W / 2, 240);

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 18px sans-serif";
      ctx.fillText(`Final Score: ${score}`, W / 2, 280);

      ctx.fillStyle = "#6ee7b7";
      ctx.font = "700 15px sans-serif";
      ctx.fillText(`Earned +${Math.max(20, Math.floor(score / 3))} Golden Tickets!`, W / 2, 318);
    }

    ctx.restore();
  }

  function drawToy(t, x, y, scale, withShadow, blocked) {
    const r = t.r * scale;

    if (withShadow) {
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.82, r * 0.92, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = t.layer === 1 ? "rgba(0,0,0,0.52)" : "rgba(0,0,0,0.35)";
      ctx.fill();
    }

    if (t.rare || t.mystery) {
      const pulse = 0.5 + 0.5 * Math.sin(tick * 2.5);
      const glowAlpha = blocked ? 0.15 + 0.1 * pulse : 0.35 + 0.35 * pulse;
      ctx.beginPath();
      ctx.arc(x, y, r + (blocked ? 4 : 7), 0, Math.PI * 2);
      ctx.fillStyle = t.rare
        ? `rgba(255, 65, 65, ${glowAlpha.toFixed(2)})`
        : `rgba(245, 197, 66, ${glowAlpha.toFixed(2)})`;
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = t.color;
    ctx.fill();
    ctx.lineWidth = t.mystery || t.rare ? 2.5 : 1.8;
    ctx.strokeStyle = blocked ? "rgba(255,229,143,0.45)" : t.mystery ? "#f5c542" : "#ffe58f";
    ctx.stroke();

    ctx.font = `${Math.round(22 * scale)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(t.icon, x, y + 1);

    if (blocked) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(8, 12, 24, 0.34)";
      ctx.fill();
    }
  }

  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrameTime) / 1000 || 0.016);
    lastFrameTime = now;
    update(dt);
    draw();
    rafId = requestAnimationFrame(loop);
  }

  window.FlatleyArcade.register("claw", {
    init(canvasEl, gameApi) {
      canvas = canvasEl;
      ctx = canvas.getContext("2d");
      api = gameApi;

      keyHandlers.down = (e) => {
        if (e.key === "ArrowLeft" || e.key === "a") input.x = -1;
        if (e.key === "ArrowRight" || e.key === "d") input.x = 1;
        if (e.key === "ArrowUp" || e.key === "w") input.z = -1;
        if (e.key === "ArrowDown" || e.key === "s") input.z = 1;
        if (e.key === " ") {
          e.preventDefault();
          triggerDrop();
        }
      };
      keyHandlers.up = (e) => {
        if ((e.key === "ArrowLeft" || e.key === "a") && input.x === -1) input.x = 0;
        if ((e.key === "ArrowRight" || e.key === "d") && input.x === 1) input.x = 0;
        if ((e.key === "ArrowUp" || e.key === "w") && input.z === -1) input.z = 0;
        if ((e.key === "ArrowDown" || e.key === "s") && input.z === 1) input.z = 0;
      };

      window.addEventListener("keydown", keyHandlers.down);
      window.addEventListener("keyup", keyHandlers.up);

      resetRound();
      rafId = requestAnimationFrame(loop);
    },
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", keyHandlers.down);
      window.removeEventListener("keyup", keyHandlers.up);
    },
  });
})();
