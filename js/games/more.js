/* ============================================================================ 
   FLATLEY HOLIDAY ARCADE -- GAME 5: M.O.R.A. NAUGHTY OR NICE DETECTOR (RED ONE) 
   CAPT Flores Theater | Converted for FlatleyArcade Host (100% ASCII-Safe) 
   ============================================================================ */ 
 
(function () { 
  if (!window.FlatleyArcade) return; 
 
  const W = 400; 
  const H = 600; 
 
  // ASCII-safe symbols matching your original M.O.R.A. detector 
  const SYM = { 
    gift: "\u{1F381}", 
    bear: "\u{1F9F8}", 
    santa: "\u{1F385}", 
    candy: "\u{1F36C}", 
    tree: "\u{1F384}", 
    star: "\u2B50", 
    rock: "\u{1FAA8}", 
    krampus: "\u{1F479}", 
    witch: "\u{1F9D9}\u200D\u2640\uFE0F", 
    snowman: "\u26C4", 
    heart: "\u{1F5A4}", 
    question: "\u2753", 
    shield: "\u{1F6E1}\uFE0F", 
    lock: "\u{1F512}", 
    hand: "\u270B", 
    snow: "\u2744\uFE0F", 
    siren: "\u{1F6A8}", 
    sleigh: "\u{1F6F7}", 
  }; 
 
  const NICE_SYMBOLS = [SYM.gift, SYM.bear, SYM.santa, SYM.candy, SYM.tree, SYM.star]; 
  const NAUGHTY_SYMBOLS = [SYM.rock, SYM.krampus, SYM.witch, SYM.snowman, SYM.heart]; 
  const ALL_SYMBOLS = [...NICE_SYMBOLS, ...NAUGHTY_SYMBOLS]; 
 
  const NICE_L1_TEXTS = [ 
    "ANALYSIS: Minor trace elements of soot detected. You passed the checkride, but watch your altitude.", 
    "ANALYSIS: Generally cooperative profile. A slight warning has been recorded on your ledger.", 
  ]; 
  const NICE_L2_TEXTS = [ 
    "ANALYSIS: Solid baseline moral standing. Approved for operations around standard holiday sectors.", 
    "ANALYSIS: Exceptional performance data. Highly favorable scanning profile.", 
  ]; 
  const NAUGHTY_L1_TEXTS = [ 
    "ANALYSIS: Moral trajectory has skewed downward. Two or more infractions logged.", 
    "ANALYSIS: Behavioral baseline requires retraining. Standard clearance withheld.", 
  ]; 
 
  // Outcomes with Ticket & Score payouts (Nice earns big; Naughty earns small hazard pay) 
  function getOutcomeDetails(key) { 
    switch (key) { 
      case "NAUGHTY_LEVEL_5": 
        return { 
          isNaughty: true, 
          header: "NAUGHTY LIST", 
          tag: "M.O.R.A. THREAT: LEVEL 5 (LOCKDOWN)", 
          title: "M.O.R.A. LOCKDOWN", 
          body: "WARNING: Maximum security risk profiles detected. Your office credentials are suspended.", 
          action: `${SYM.lock} Uh Oh, you are remanded to the Gla\u0161kafig for a short duration.`, 
          pts: 15, 
          tickets: 10, 
        }; 
      case "NAUGHTY_LEVEL_4": 
        return { 
          isNaughty: true, 
          header: "NAUGHTY LIST", 
          tag: "M.O.R.A. THREAT: LEVEL 4 (KRAMPUS)", 
          title: "KRAMPUSCHLAPPED", 
          body: "CRITICAL VIOLATION: Krampus and his henchmen intercepted you on your adventure!", 
          action: `${SYM.hand} They forced you to play a game of Krampuschlap, and you lost!`, 
          pts: 20, 
          tickets: 10, 
        }; 
      case "NAUGHTY_LEVEL_3": 
        return { 
          isNaughty: true, 
          header: "NAUGHTY LIST", 
          tag: "M.O.R.A. THREAT: LEVEL 3 (CRYOGENIC)", 
          title: "CRYOGENIC STASIS", 
          body: "FROSTBITE DETECTED: You have been ambushed by rogue angry Snowmen!", 
          action: `${SYM.snow} You are inflicted with a deep freeze status effect. Holiday ruined!`, 
          pts: 25, 
          tickets: 12, 
        }; 
      case "NAUGHTY_LEVEL_2": 
        return { 
          isNaughty: true, 
          header: "NAUGHTY LIST", 
          tag: "M.O.R.A. THREAT: LEVEL 2 (SCROOGE)", 
          title: "COLD HEART", 
          body: "INTEGRITY WARNING: System check reveals you have a cold heart and are being a total Scrooge!", 
          action: `${SYM.siren} The Coal Dispenser gives you coal!`, 
          pts: 30, 
          tickets: 15, 
        }; 
      case "NAUGHTY_LEVEL_1": 
        return { 
          isNaughty: true, 
          header: "NAUGHTY LIST", 
          tag: "M.O.R.A. THREAT: LEVEL 1 (MONITORED)", 
          title: "THREAT DETECTED", 
          body: NAUGHTY_L1_TEXTS[Math.floor(Math.random() * NAUGHTY_L1_TEXTS.length)], 
          action: "Hazard Pay awarded for completing M.O.R.A. screening.", 
          pts: 40, 
          tickets: 15, 
        }; 
      case "NICE_LEVEL_5": 
        return { 
          isNaughty: false, 
          header: "NICE LIST", 
          tag: "M.O.R.A. CLEARANCE: LEVEL 5 (OMEGA VIP)", 
          title: "ELITE TACTICAL ESCORT", 
          body: "MISSION UPGRADE: Maximum Christmas spirit confirmed.", 
          action: `${SYM.sleigh} You get to fly with Santa and help pass out presents to the kids!`, 
          pts: 250, 
          tickets: 75, 
        }; 
      case "NICE_LEVEL_4": 
        return { 
          isNaughty: false, 
          header: "NICE LIST", 
          tag: "M.O.R.A. CLEARANCE: LEVEL 4 (GLUCOSE)", 
          title: "TACTICAL SUGAR RATION", 
          body: "SUPPLY DROP INBOUND: High-grade holiday energy approved.", 
          action: `${SYM.candy} See the arcade operator immediately to collect your physical candy ration!`, 
          pts: 200, 
          tickets: 60, 
        }; 
      case "NICE_LEVEL_3": 
        return { 
          isNaughty: false, 
          header: "NICE LIST", 
          tag: "M.O.R.A. CLEARANCE: LEVEL 3 (DECOR)", 
          title: "NORTH POLE ARBORIST", 
          body: "CLEARANCE GRANTED: Your festive spirit is off the charts.", 
          action: `${SYM.tree} Authorized to help Garcia the Polar Bear decorate the North Pole!`, 
          pts: 150, 
          tickets: 45, 
        }; 
      case "NICE_LEVEL_2": 
        return { 
          isNaughty: false, 
          header: "NICE LIST", 
          tag: "M.O.R.A. CLEARANCE: LEVEL 2 (LUMINARY)", 
          title: "LUMINARY STATUS", 
          body: NICE_L2_TEXTS[Math.floor(Math.random() * NICE_L2_TEXTS.length)], 
          action: "Standard North Pole Holiday Bonus approved!", 
          pts: 100, 
          tickets: 30, 
        }; 
      default: 
        return { 
          isNaughty: false, 
          header: "NICE LIST", 
          tag: "M.O.R.A. CLEARANCE: LEVEL 1 (CONDITIONAL)", 
          title: "CLEARED WITH WARNING", 
          body: NICE_L1_TEXTS[Math.floor(Math.random() * NICE_L1_TEXTS.length)], 
          action: "Proceed to Concessions for holiday refreshments.", 
          pts: 65, 
          tickets: 20, 
        }; 
    } 
  } 
 
  function getOutcomeCategory(combo) { 
    let nC = 0, niceC = 0; 
    let coalC = 0, krC = 0, wiC = 0, snC = 0, heartC = 0; 
    let saC = 0, caC = 0, treeC = 0, starC = 0; 
 
    combo.forEach((sym) => { 
      if (NAUGHTY_SYMBOLS.includes(sym)) nC++; 
      if (NICE_SYMBOLS.includes(sym)) niceC++; 
 
      if (sym === SYM.witch) wiC++; 
      if (sym === SYM.krampus) krC++; 
      if (sym === SYM.snowman) snC++; 
      if (sym === SYM.rock) coalC++; 
      if (sym === SYM.heart) heartC++; 
 
      if (sym === SYM.santa) saC++; 
      if (sym === SYM.candy) caC++; 
      if (sym === SYM.tree) treeC++; 
      if (sym === SYM.star) starC++; 
    }); 
 
    if (wiC === 3) return "NAUGHTY_LEVEL_5"; 
    if (krC === 3) return "NAUGHTY_LEVEL_4"; 
    if (snC === 3) return "NAUGHTY_LEVEL_3"; 
    if (coalC === 3 || heartC === 3) return "NAUGHTY_LEVEL_2"; 
    if (nC === 2 && niceC === 1) return "NAUGHTY_LEVEL_1"; 
 
    if (saC === 3) return "NICE_LEVEL_5"; 
    if (caC === 3) return "NICE_LEVEL_4"; 
    if (treeC === 3) return "NICE_LEVEL_3"; 
    if (starC === 3 || (niceC === 3 && saC < 3 && caC < 3 && treeC < 3)) return "NICE_LEVEL_2"; 
    if (niceC === 2 && nC === 1) return "NICE_LEVEL_1"; 
    return "NICE_LEVEL_1"; 
  } 
 
  let canvas, ctx, api; 
  let rafId = null; 
  let tick = 0; 
  let state = "idle"; // idle | spinning | result 
  let reels = [SYM.question, SYM.question, SYM.question]; 
  let reelLocked = [false, false, false]; 
  let finalCombo = []; 
  let recentHistory = []; 
  let currentOutcome = null; 
  let timers = []; 
 
  function clearTimers() { 
    timers.forEach((id) => clearTimeout(id)); 
    timers = []; 
  } 
 
  function resetMachine() { 
    clearTimers(); 
    state = "idle"; 
    reels = [SYM.question, SYM.question, SYM.question]; 
    reelLocked = [false, false, false]; 
    currentOutcome = null; 
    renderControls(); 
  } 
 
  function startScan() { 
    if (state === "spinning") return; 
    clearTimers(); 
    state = "spinning"; 
    reelLocked = [false, false, false]; 
    currentOutcome = null; 
    api.sound.tone(440, 0.08, "square", 0.08); 
    api.sound.tone(660, 0.1, "square", 0.08, 0.08); 
 
    // Roll combination using your exact probabilities & anti-repeat history 
    let tempCombo = []; 
    let tempKey = ""; 
    let attempts = 0; 
    do { 
      const fateRoll = Math.random(); 
      let forced = "none"; 
      if (fateRoll < 0.08) forced = SYM.witch; 
      else if (fateRoll < 0.16) forced = SYM.krampus; 
      else if (fateRoll < 0.24) forced = SYM.snowman; 
      else if (fateRoll < 0.32) forced = SYM.rock; 
      else if (fateRoll < 0.40) forced = SYM.heart; 
      else if (fateRoll < 0.48) forced = SYM.santa; 
      else if (fateRoll < 0.56) forced = SYM.candy; 
      else if (fateRoll < 0.64) forced = SYM.tree; 
      else if (fateRoll < 0.72) forced = SYM.star; 
 
      tempCombo = []; 
      if (forced !== "none") { 
        tempCombo = [forced, forced, forced]; 
      } else { 
        for (let i = 0; i < 3; i++) { 
          const pool = Math.random() > 0.5 ? NICE_SYMBOLS : NAUGHTY_SYMBOLS; 
          tempCombo.push(pool[Math.floor(Math.random() * pool.length)]); 
        } 
      } 
      tempKey = getOutcomeCategory(tempCombo); 
      attempts++; 
    } while (recentHistory.includes(tempKey) && attempts < 20); 
 
    recentHistory.push(tempKey); 
    if (recentHistory.length > 3) recentHistory.shift(); 
    finalCombo = tempCombo; 
 
    renderControls(); 
 
    // Lock reels sequentially with tactical audio clicks 
    timers.push(setTimeout(() => lockReel(0), 950)); 
    timers.push(setTimeout(() => lockReel(1), 1550)); 
    timers.push(setTimeout(() => lockReel(2), 2150)); 
    timers.push(setTimeout(() => finishScan(tempKey), 2500)); 
  } 
 
  function lockReel(idx) { 
    reelLocked[idx] = true; 
    reels[idx] = finalCombo[idx]; 
    api.sound.tone(360 + idx * 140, 0.09, "triangle", 0.11); 
  } 
 
  function finishScan(outcomeKey) { 
    currentOutcome = getOutcomeDetails(outcomeKey); 
    state = "result"; 
    api.setScore(currentOutcome.pts); 
 
    if (currentOutcome.isNaughty) { 
      api.sound.tone(180, 0.16, "sawtooth", 0.09, 0); 
      api.sound.tone(130, 0.28, "sawtooth", 0.09, 0.16); 
    } else { 
      api.sound.bell(); 
    } 
 
    api.awardTickets(currentOutcome.tickets); 
    renderControls(); 
  } 
 
  function renderControls() { 
    if (state === "spinning") { 
      api.controlsEl.innerHTML = ` 
        <button class="btn-secondary" disabled style="width:100%;max-width:300px;opacity:0.75;"> 
          ${SYM.shield} SCANNING BIOMETRICS... 
        </button> 
      `; 
    } else if (state === "result") { 
      api.controlsEl.innerHTML = ` 
        <button id="mora-next-btn" class="btn-gold-lg" style="max-width:300px;"> 
          ${SYM.shield} SCAN NEXT PERSONNEL 
        </button> 
      `; 
      document.getElementById("mora-next-btn").addEventListener("click", () => { 
        api.sound.click(); 
        resetMachine(); 
      }); 
    } else { 
      api.controlsEl.innerHTML = ` 
        <button id="mora-scan-btn" class="btn-accent" style="width:100%;max-width:300px;padding:14px;font-size:1rem;"> 
          ${SYM.shield} INITIATE M.O.R.A. SCAN 
        </button> 
      `; 
      document.getElementById("mora-scan-btn").addEventListener("click", startScan); 
    } 
  } 
 
  // Helper to wrap multi-line tactical analysis cleanly on canvas 
  function drawWrappedText(text, cx, startY, maxWidth, lineHeight) { 
    const words = text.split(" "); 
    let line = ""; 
    let y = startY; 
    for (let i = 0; i < words.length; i++) { 
      const test = line ? line + " " + words[i] : words[i]; 
      if (ctx.measureText(test).width > maxWidth && line) { 
        ctx.fillText(line, cx, y); 
        line = words[i]; 
        y += lineHeight; 
      } else { 
        line = test; 
      } 
    } 
    if (line) ctx.fillText(line, cx, y); 
    return y + lineHeight; 
  } 
 
  function update() { 
    tick++; 
    if (state === "spinning" && tick % 3 === 0) { 
      for (let i = 0; i < 3; i++) { 
        if (!reelLocked[i]) { 
          reels[i] = ALL_SYMBOLS[Math.floor(Math.random() * ALL_SYMBOLS.length)]; 
        } 
      } 
    } 
  } 
 
  function draw() { 
    ctx.clearRect(0, 0, W, H); 
 
    // 1. Flatley Theater + M.O.R.A. Tactical Backdrop 
    const bg = ctx.createLinearGradient(0, 0, 0, H); 
    bg.addColorStop(0, "#0b132b"); 
    bg.addColorStop(0.6, "#141020"); 
    bg.addColorStop(1, "#1e0c12"); 
    ctx.fillStyle = bg; 
    ctx.fillRect(0, 0, W, H); 
 
    // Subtle tactical scanline grid 
    ctx.strokeStyle = "rgba(71, 184, 224, 0.06)"; 
    ctx.lineWidth = 1; 
    for (let y = 44; y < H; y += 22) { 
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); 
    } 
 
    // 2. Top Marquee Bar 
    ctx.fillStyle = "#1a0a0f"; 
    ctx.fillRect(0, 0, W, 44); 
    ctx.strokeStyle = "rgba(245, 197, 66, 0.5)"; 
    ctx.lineWidth = 1.5; 
    ctx.beginPath(); ctx.moveTo(0, 44); ctx.lineTo(W, 44); ctx.stroke(); 
    ctx.fillStyle = "#f5c542"; 
    ctx.font = "900 13px sans-serif"; 
    ctx.textAlign = "center"; 
    ctx.fillText(`${SYM.shield} CAPT FLORES THEATER \u2022 RED ONE`, W / 2, 27); 
 
    // 3. M.O.R.A. Detector Console Frame 
    ctx.fillStyle = "rgba(11, 19, 43, 0.9)"; 
    ctx.fillRect(20, 62, W - 40, 290); 
    ctx.strokeStyle = state === "spinning" ? "#47b8e0" : "#e62e36"; 
    ctx.lineWidth = 3; 
    ctx.strokeRect(20, 62, W - 40, 290); 
 
    ctx.fillStyle = "#47b8e0"; 
    ctx.font = "900 22px monospace"; 
    ctx.fillText("NAUGHTY OR NICE", W / 2, 102); 
    ctx.fillText("DETECTOR", W / 2, 128); 
 
    ctx.fillStyle = "#ff8a8e"; 
    ctx.font = "700 10px monospace"; 
    ctx.fillText("MYTHOLOGICAL OVERSIGHT & RESTORATION AUTHORITY", W / 2, 150); 
 
    // 4. 3-Reel Slot Window 
    ctx.fillStyle = "#050811"; 
    ctx.fillRect(36, 174, W - 72, 134); 
    ctx.strokeStyle = "#f5c542"; 
    ctx.lineWidth = 2; 
    ctx.strokeRect(36, 174, W - 72, 134); 
 
    const reelW = 94; 
    const reelH = 104; 
    const startX = 48; 
    const reelY = 189; 
 
    for (let i = 0; i < 3; i++) { 
      const rx = startX + i * (reelW + 11); 
      ctx.fillStyle = "#f8fafc"; 
      ctx.fillRect(rx, reelY, reelW, reelH); 
 
      ctx.strokeStyle = reelLocked[i] ? "#f5c542" : "#94a3b8"; 
      ctx.lineWidth = reelLocked[i] ? 3.5 : 2; 
      ctx.strokeRect(rx, reelY, reelW, reelH); 
 
      ctx.font = "48px sans-serif"; 
      ctx.textAlign = "center"; 
      ctx.textBaseline = "middle"; 
      ctx.fillText(reels[i], rx + reelW / 2, reelY + reelH / 2 + 2); 
    } 
 
    // Animated cyan laser sweep across reels while scanning 
    if (state === "spinning") { 
      const scanY = reelY + ((tick * 6) % reelH); 
      ctx.fillStyle = "rgba(71, 184, 224, 0.45)"; 
      ctx.fillRect(38, scanY, W - 76, 4); 
    } 
 
    // Status LED strip below console 
    ctx.textBaseline = "alphabetic"; 
    ctx.fillStyle = "#ffe58f"; 
    ctx.font = "800 12px monospace"; 
    ctx.textAlign = "center"; 
    const statusLine = 
      state === "spinning" 
        ? "ANALYZING HOLIDAY LEDGER..." 
        : "READY FOR PERSONNEL SCREENING"; 
    ctx.fillText(statusLine, W / 2, 336); 
 
    // 5. Lower Info Panel (Idle) or Full M.O.R.A. Dossier Overlay (Result) 
    if (state !== "result") { 
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)"; 
      ctx.fillRect(20, 372, W - 40, 198); 
      ctx.strokeStyle = "rgba(245, 197, 66, 0.35)"; 
      ctx.lineWidth = 1.5; 
      ctx.strokeRect(20, 372, W - 40, 198); 
 
      ctx.fillStyle = "#f5c542"; 
      ctx.font = "800 14px sans-serif"; 
      ctx.fillText("HOW M.O.R.A. PAYOUTS WORK", W / 2, 404); 
 
      ctx.fillStyle = "#6ee7b7"; 
      ctx.font = "700 13px sans-serif"; 
      ctx.fillText("NICE LIST (Levels 1\u20135): +20 to +75 Tickets!", W / 2, 440); 
 
      ctx.fillStyle = "#ff999e"; 
      ctx.font = "700 13px sans-serif"; 
      ctx.fillText("NAUGHTY LIST (Levels 1\u20135): +10 to +15 Hazard Pay", W / 2, 470); 
 
      ctx.fillStyle = "#cbd5e1"; 
      ctx.font = "600 12px sans-serif"; 
      ctx.fillText("Match 3 Santas, Candy, or Trees for VIP Clearance.", W / 2, 512); 
      ctx.fillText("Watch out for Krampus & the Gla\u0161kafig!", W / 2, 536); 
    } else if (currentOutcome) { 
      // Full-Cabinet Dossier Result Overlay 
      ctx.fillStyle = "rgba(5, 11, 20, 0.96)"; 
      ctx.fillRect(14, 56, W - 28, H - 72); 
 
      const accent = currentOutcome.isNaughty ? "#ef4444" : "#10b981"; 
      ctx.strokeStyle = accent; 
      ctx.lineWidth = 3; 
      ctx.strokeRect(14, 56, W - 28, H - 72); 
 
      // Show locked 3-symbol combo at top of dossier 
      ctx.font = "34px sans-serif"; 
      ctx.textAlign = "center"; 
      ctx.fillText(`${reels[0]}  ${reels[1]}  ${reels[2]}`, W / 2, 108); 
 
      // NICE LIST / NAUGHTY LIST Big Header 
      ctx.fillStyle = accent; 
      ctx.font = "900 32px monospace"; 
      ctx.fillText(currentOutcome.header, W / 2, 158); 
 
      // Threat / Clearance Level Tag Box 
      ctx.fillStyle = "rgba(0,0,0,0.6)"; 
      ctx.fillRect(28, 174, W - 56, 32); 
      ctx.strokeStyle = accent; 
      ctx.lineWidth = 1.5; 
      ctx.strokeRect(28, 174, W - 56, 32); 
      ctx.fillStyle = accent; 
      ctx.font = "800 11px monospace"; 
      ctx.fillText(currentOutcome.tag, W / 2, 194); 
 
      // Result Title 
      ctx.fillStyle = "#ffffff"; 
      ctx.font = "900 21px sans-serif"; 
      ctx.fillText(currentOutcome.title, W / 2, 242); 
 
      // Analysis Body + Action Line (cleanly wrapped) 
      ctx.fillStyle = "#e2e8f0"; 
      ctx.font = "600 14px sans-serif"; 
      const nextY = drawWrappedText(currentOutcome.body, W / 2, 280, W - 76, 21); 
 
      ctx.fillStyle = "#ffe58f"; 
      ctx.font = "700 14px sans-serif"; 
      drawWrappedText(currentOutcome.action, W / 2, nextY + 14, W - 76, 21); 
 
      // Ticket Payout Badge 
      ctx.fillStyle = "rgba(245, 197, 66, 0.16)"; 
      ctx.fillRect(60, 496, W - 120, 44); 
      ctx.strokeStyle = "#f5c542"; 
      ctx.lineWidth = 2; 
      ctx.strokeRect(60, 496, W - 120, 44); 
      ctx.fillStyle = "#ffe58f"; 
      ctx.font = "900 16px sans-serif"; 
      ctx.fillText(`+${currentOutcome.tickets} GOLDEN TICKETS!`, W / 2, 524); 
    } 
  } 
 
  function loop() { 
    update(); 
    draw(); 
    rafId = requestAnimationFrame(loop); 
  } 
 
  window.FlatleyArcade.register("mora", { 
    init(canvasEl, gameApi) { 
      canvas = canvasEl; 
      ctx = canvas.getContext("2d"); 
      api = gameApi; 
      resetMachine(); 
      rafId = requestAnimationFrame(loop); 
    }, 
    destroy() { 
      clearTimers(); 
      cancelAnimationFrame(rafId); 
    }, 
  }); 
})(); 
