/* ============================================================================ 
   FLATLEY HOLIDAY MOVIE THEATER -- INTERACTIVE PRIZE TOYBOX & THEME SHOP (V2) 
   100% ASCII-Safe Unicode Escapes | 5 Themes + 10 Visual Canvas Movie Toys 
   ============================================================================ */ 
 
(function () { 
  const EXTRA_KEY = "flatley_prizes_extra_v1"; 
 
  const IC = { 
    palette: "\u{1F3A8}", 
    ticket: "\u{1F39F}\uFE0F", 
    check: "\u2713", 
    sparkle: "\u2728", 
    trophy: "\u{1F3C6}", 
    bell: "\u{1F514}", 
    syrup: "\u{1F35D}", 
    tree: "\u{1F384}", 
    hat: "\u{1F3A9}", 
    bulb: "\u{1F4A1}", 
    globe: "\u{1F52E}", 
    rudolph: "\u{1F98C}", 
    bucket: "\u{1FAA3}", 
    radio: "\u{1F4FB}", 
    santa: "\u{1F385}", 
    bear: "\u{1F43B}\u200D\u2744\uFE0F", 
    sleigh: "\u{1F6F7}", 
    frosty: "\u26C4", 
    camera: "\u{1F4F8}", 
    snow: "\u2744\uFE0F", 
    star: "\u2B50", 
    candy: "\u{1F36C}", 
    angel: "\u{1F47C}", 
    download: "\u2B07\uFE0F", 
    shake: "\u{1F4F3}", 
    lock: "\u{1F512}", 
    elf: "\u{1F9DD}", 
    gift: "\u{1F381}", 
    chopper: "\u{1F681}", 
  }; 
 
  // 1. PURCHASABLE THEATER THEMES 
  const THEMES = [ 
    { id: "classic", name: "Crimson Velvet", cost: 0, swatches: ["#b81d24", "#f5c542", "#240c11"] }, 
    { id: "polar", name: "Polar Midnight", cost: 150, swatches: ["#1d4ed8", "#f5c542", "#060e20"] }, 
    { id: "frosty", name: "Frosty Ice Palace", cost: 150, swatches: ["#0284c7", "#7dd3fc", "#071929"] }, 
    { id: "elf", name: "Buddy's Workshop", cost: 200, swatches: ["#164e2e", "#e53e3e", "#f6c945"] }, 
    { id: "griswold", name: "25,000 Lights", cost: 250, swatches: ["#ff2e63", "#00f5d4", "#fee440"] }, 
  ]; 
 
  // 2. ALL 10 INTERACTIVE MOVIE PRIZES 
  const FULL_PRIZES = [ 
    { id: "bell", name: "Clarence's Silver Bell", movie: "It's a Wonderful Life", icon: IC.bell, cost: 100 }, 
    { id: "syrup", name: "Buddy's Syrup Kitchen", movie: "Elf", icon: IC.syrup, cost: 150 }, 
    { id: "tree", name: "Charlie Brown's Tree", movie: "A Charlie Brown Christmas", icon: IC.tree, cost: 150 }, 
    { id: "hat", name: "Magic Silk Hat", movie: "Frosty the Snowman", icon: IC.hat, cost: 150 }, 
    { id: "nose", name: "Rudolph's Fog Beam", movie: "Rudolph", icon: IC.rudolph, cost: 175 }, 
    { id: "jelly", name: "Griswold Circuit Box", movie: "Christmas Vacation", icon: IC.bulb, cost: 200 }, 
    { id: "goldticket", name: "Golden Ticket Puncher", movie: "The Polar Express", icon: IC.ticket, cost: 200 }, 
    { id: "soundboard", name: "McCallister Trap Sim", movie: "Home Alone", icon: IC.bucket, cost: 225 }, 
    { id: "walkie", name: "Nakatomi Roof Radar", movie: "Die Hard", icon: IC.radio, cost: 225 }, 
    { id: "globe", name: "Red One Snowglobe", movie: "Red One (Shake & Selfie!)", icon: IC.globe, cost: 300 }, 
  ]; 
 
  const GLOBE_SCENES = [ 
    { id: "santa", label: `${IC.santa} Tactical Santa`, cost: 0 }, 
    { id: "bear", label: `${IC.bear} Polar Agent`, cost: 50 }, 
    { id: "sleigh", label: `${IC.sleigh} North Pole Sleigh`, cost: 50 }, 
    { id: "frosty", label: `${IC.frosty} Frosty`, cost: 50 }, 
    { id: "selfie", label: `${IC.camera} Your Selfie`, cost: 100 }, 
  ]; 
 
  const GLOBE_PARTICLES = [ 
    { id: "snow", label: `${IC.snow} Snow`, cost: 0 }, 
    { id: "gold", label: `${IC.sparkle} Gold Glitter`, cost: 40 }, 
    { id: "candy", label: `${IC.candy} Peppermints`, cost: 40 }, 
    { id: "stars", label: `${IC.star} Stars`, cost: 40 }, 
  ]; 
	
  const BELL_SONGS = [
    {
      id: "jingle",
      label: `${IC.bell} Jingle Bells`,
      cost: 0,
      beatMs: 220,
      notes: [
        [659, 1], [659, 1], [659, 2],
        [659, 1], [659, 1], [659, 2],
        [659, 1], [784, 1], [523, 1.5], [587, 0.5], [659, 3.5],
        [698, 1], [698, 1], [698, 1.5], [698, 0.5],
        [698, 1], [659, 1], [659, 1], [659, 0.5], [659, 0.5],
        [659, 1], [587, 1], [587, 1], [659, 1], [587, 2], [784, 2.5],
      ],
    },
    {
      id: "tannenbaum",
      label: `${IC.tree} O Christmas Tree`,
      cost: 40,
      beatMs: 270,
      notes: [
        // "O Christmas tree, O Christmas tree, how lovely are thy branches"
        [523, 1], [698, 0.75], [698, 0.25], [698, 2],
        [784, 1], [880, 0.75], [880, 0.25], [880, 1.5],
        [880, 0.5], [784, 1], [880, 1], [932, 1],
        [659, 1], [784, 1], [698, 2],
        // "Not only green when summer's here, but also when 'tis cold and drear"
        [1046, 0.5], [1046, 0.5], [880, 1], [1175, 1.5], [1046, 0.5],
        [1046, 0.5], [932, 0.5], [932, 2],
        [932, 0.5], [932, 0.5], [784, 1], [1046, 1.5], [932, 0.5],
        [932, 0.5], [880, 0.5], [880, 2],
        // "O Christmas tree, O Christmas tree, how lovely are thy branches!"
        [523, 1], [698, 0.75], [698, 0.25], [698, 2],
        [784, 1], [880, 0.75], [880, 0.25], [880, 1.5],
        [880, 0.5], [784, 1], [880, 1], [932, 1],
        [659, 1], [784, 1], [698, 2.5],
      ],
    },
    {
      id: "wish",
      label: `${IC.sparkle} We Wish You`,
      cost: 40,
      beatMs: 245,
      notes: [
        [523, 1], [698, 1], [698, 0.5], [784, 0.5], [698, 0.5], [659, 0.5], [587, 1], [587, 1],
        [587, 1], [784, 1], [784, 0.5], [880, 0.5], [784, 0.5], [698, 0.5], [659, 1], [523, 1],
        [523, 1], [880, 1], [880, 0.5], [932, 0.5], [880, 0.5], [784, 0.5], [698, 1], [587, 1],
        [523, 0.5], [523, 0.5], [587, 1], [784, 1], [659, 1], [698, 2.5],
      ],
    },
    {
      id: "joy",
      label: `${IC.star} Joy to the World`,
      cost: 50,
      beatMs: 250,
      notes: [
        // "Joy to the world, the Lord is come!"
        [1046, 1], [988, 0.75], [880, 0.25], [784, 1.5],
        [698, 0.5], [659, 1], [587, 1], [523, 1.5],
        // "Let earth receive her King!"
        [784, 0.5], [880, 1.5], [880, 0.5], [988, 1.5], [988, 0.5], [1046, 2],
        // "Let every heart prepare Him room,"
        [1046, 0.5], [1046, 0.5], [988, 0.5], [880, 0.5], [784, 0.75], [698, 0.25], [659, 1],
        [1046, 0.5], [1046, 0.5], [988, 0.5], [880, 0.5], [784, 0.75], [698, 0.25], [659, 1],
        // "And heaven and nature sing, and heaven and nature sing,"
        [659, 0.5], [659, 0.5], [659, 0.5], [659, 0.5], [659, 0.5], [698, 0.5], [784, 1.5],
        [698, 0.25], [659, 0.25], [587, 0.5], [587, 0.5], [587, 0.5], [587, 0.5], [659, 0.5], [698, 1.5],
        // "And heaven, and heaven and nature sing!"
        [659, 0.5], [587, 0.5], [523, 1], [1046, 1], [880, 1],
        [784, 0.75], [698, 0.25], [659, 1], [587, 1], [523, 2.5],
      ],
    },
    {
      id: "deck",
      label: `${IC.snow} Deck the Halls`,
      cost: 50,
      beatMs: 225,
      notes: [
        // "Deck the halls with boughs of holly, fa la la la la, la la la la"
        [784, 1.5], [698, 0.5], [659, 1], [587, 1],
        [523, 1], [587, 1], [659, 1], [523, 1],
        [587, 0.5], [659, 0.5], [698, 0.5], [587, 0.5],
        [659, 1.5], [587, 0.5], [523, 1], [494, 1], [523, 2],
        // "'Tis the season to be jolly, fa la la la la, la la la la"
        [784, 1.5], [698, 0.5], [659, 1], [587, 1],
        [523, 1], [587, 1], [659, 1], [523, 1],
        [587, 0.5], [659, 0.5], [698, 0.5], [587, 0.5],
        [659, 1.5], [587, 0.5], [523, 1], [494, 1], [523, 2],
        // "Don we now our gay apparel, fa la la, la la la, la la la!"
        [587, 1.5], [659, 0.5], [698, 1], [587, 1],
        [659, 1.5], [698, 0.5], [784, 1], [587, 1],
        [659, 0.5], [740, 0.5], [784, 1], [880, 0.5], [988, 0.5], [1046, 1],
        [988, 1], [880, 1], [784, 2],
        // "Troll the ancient Yuletide carol, fa la la la la, la la la la!"
        [784, 1.5], [698, 0.5], [659, 1], [587, 1],
        [523, 1], [587, 1], [659, 1], [523, 1],
        [880, 0.5], [880, 0.5], [880, 0.5], [880, 0.5],
        [784, 1.5], [698, 0.5], [659, 1], [587, 1], [523, 2.5],
      ],
    },
  ];
 
  const PrizeStore = { 
    activeTheme: "classic", 
    ownedThemes: ["classic"], 
    globeScenes: ["santa"], 
    globeParticles: ["snow"], 
    activeScene: "santa", 
    activeParticle: "snow", 
    bellSongs: ["jingle"],
    activeBellSong: "jingle",	  
 
    load() { 
      try { 
        const s = JSON.parse(localStorage.getItem(EXTRA_KEY)); 
        if (s) Object.assign(this, s); 
      } catch (_) {} 
    }, 
    save() { 
      try { 
        localStorage.setItem(EXTRA_KEY, JSON.stringify(this)); 
      } catch (_) {} 
    }, 
    reset() { 
      this.activeTheme = "classic"; 
      this.ownedThemes = ["classic"]; 
      this.globeScenes = ["santa"]; 
      this.globeParticles = ["snow"]; 
      this.activeScene = "santa"; 
      this.activeParticle = "snow"; 
      this.save(); 
      applyTheme("classic"); 
    }, 
  }; 
 
  let activeCleanup = null; 
  let selfieImage = null; 
 
  function applyTheme(themeId) { 
    if (themeId === "classic") document.body.removeAttribute("data-theme"); 
    else document.body.setAttribute("data-theme", themeId); 
  } 
 
  function spend(cost) { 
    return typeof AppState !== "undefined" && AppState.spendTickets 
      ? AppState.spendTickets(cost) 
      : false; 
  } 
 
  function toast(msg) { 
    if (typeof showToast === "function") showToast(msg); 
  } 
 
  function sfx() { 
    return window.FlatleyArcade ? window.FlatleyArcade.sound : null; 
  } 
 
  function mountPrizeShop() { 
    const tab = document.getElementById("tab-concessions"); 
    const prizeGrid = document.getElementById("prize-grid"); 
    if (!tab || !prizeGrid) return; 
 
    if (!document.getElementById("theme-shop-grid")) { 
      const themeHeader = document.createElement("div"); 
      themeHeader.className = "section-header"; 
      themeHeader.innerHTML = ` 
        <h3>${IC.palette} Theater Color Themes</h3> 
        <span class="section-hint">Customize your theater look</span> 
      `; 
      const themeGrid = document.createElement("div"); 
      themeGrid.id = "theme-shop-grid"; 
      themeGrid.className = "theme-shop-grid"; 
 
      const banner = tab.querySelector(".concession-banner"); 
      if (banner && banner.nextSibling) { 
        tab.insertBefore(themeHeader, banner.nextSibling); 
        tab.insertBefore(themeGrid, themeHeader.nextSibling); 
      } else { 
        tab.prepend(themeGrid); 
        tab.prepend(themeHeader); 
      } 
    } 
 
    if (!document.getElementById("toy-modal")) { 
      const modal = document.createElement("div"); 
      modal.id = "toy-modal"; 
      modal.className = "modal hidden"; 
      modal.setAttribute("role", "dialog"); 
      modal.innerHTML = ` 
        <div class="modal-card toy-modal-card"> 
          <button id="close-toy-modal" class="modal-close" aria-label="Close">\u2715</button> 
          <p id="toy-modal-movie" class="modal-theater-tag"></p> 
          <h3 id="toy-modal-title"></h3> 
          <div id="toy-modal-body"></div> 
        </div> 
      `; 
      document.body.appendChild(modal); 
 
      document.getElementById("close-toy-modal").addEventListener("click", closeToyModal); 
      modal.addEventListener("click", (e) => { 
        if (e.target.id === "toy-modal") closeToyModal(); 
      }); 
    } 
 
    const resetBtn = document.getElementById("kiosk-reset-btn"); 
    if (resetBtn && !resetBtn.dataset.prizeHooked) { 
      resetBtn.dataset.prizeHooked = "1"; 
      resetBtn.addEventListener("click", () => { 
        setTimeout(() => { 
          if (AppState.ownedPrizes.length === 0) { 
            PrizeStore.reset(); 
            selfieImage = null; 
            renderThemeShop(); 
            renderExpandedPrizes(); 
          } 
        }, 50); 
      }); 
    } 
 
    renderThemeShop(); 
    renderExpandedPrizes(); 
  } 
 
  function renderThemeShop() { 
    const grid = document.getElementById("theme-shop-grid"); 
    if (!grid) return; 
 
    grid.innerHTML = THEMES.map((t) => { 
      const owned = PrizeStore.ownedThemes.includes(t.id); 
      const isActive = PrizeStore.activeTheme === t.id; 
      const dots = t.swatches 
        .map((c) => `<span class="theme-dot" style="background:${c};"></span>`) 
        .join(""); 
 
      return ` 
        <div class="theme-card ${isActive ? "active-theme" : ""}"> 
          <div class="theme-swatches">${dots}</div> 
          <div class="prize-name">${t.name}</div> 
          <button class="${isActive ? "btn-secondary" : owned ? "btn-gold-lg" : "btn-accent"}" 
                  style="padding:8px;min-height:38px;font-size:0.82rem;" 
                  data-theme-id="${t.id}"> 
            ${isActive ? `${IC.check} Active` : owned ? "Apply Theme" : `${IC.ticket} ${t.cost}`} 
          </button> 
        </div> 
      `; 
    }).join(""); 
 
    grid.querySelectorAll("button[data-theme-id]").forEach((btn) => { 
      btn.addEventListener("click", () => { 
        const theme = THEMES.find((t) => t.id === btn.dataset.themeId); 
        if (!theme) return; 
 
        if (PrizeStore.ownedThemes.includes(theme.id)) { 
          PrizeStore.activeTheme = theme.id; 
          PrizeStore.save(); 
          applyTheme(theme.id); 
          renderThemeShop(); 
          if (sfx()) sfx().click(); 
          toast(`${IC.palette} Theme switched to ${theme.name}!`); 
          return; 
        } 
 
        if (spend(theme.cost)) { 
          PrizeStore.ownedThemes.push(theme.id); 
          PrizeStore.activeTheme = theme.id; 
          PrizeStore.save(); 
          applyTheme(theme.id); 
          renderThemeShop(); 
          if (sfx()) sfx().fanfare(); 
          toast(`${IC.trophy} Unlocked ${theme.name} theme!`); 
        } else { 
          if (sfx()) sfx().click(); 
          toast(`Need ${theme.cost - AppState.tickets} more ${IC.ticket}!`); 
        } 
      }); 
    }); 
  } 
 
  function renderExpandedPrizes() { 
    const grid = document.getElementById("prize-grid"); 
    if (!grid || typeof AppState === "undefined") return; 
 
    grid.innerHTML = FULL_PRIZES.map((p) => { 
      const owned = AppState.ownedPrizes.includes(p.id); 
      return ` 
        <div class="prize-card ${owned ? "owned" : ""}"> 
          <div class="prize-icon">${p.icon}</div> 
          <div class="prize-name">${p.name}</div> 
          <div class="prize-movie">${p.movie}</div> 
          <button class="${owned ? "btn-gold-lg" : "btn-accent"}" 
                  style="padding:9px;min-height:40px;font-size:0.84rem;" 
                  data-prize-id="${p.id}"> 
            ${owned ? `${IC.sparkle} Open Toy` : `${IC.ticket} ${p.cost}`} 
          </button> 
        </div> 
      `; 
    }).join(""); 
 
    grid.querySelectorAll("button[data-prize-id]").forEach((btn) => { 
      btn.addEventListener("click", () => { 
        const prize = FULL_PRIZES.find((p) => p.id === btn.dataset.prizeId); 
        if (!prize) return; 
 
        if (AppState.ownedPrizes.includes(prize.id)) { 
          if (sfx()) sfx().click(); 
          openToyModal(prize); 
          return; 
        } 
 
        if (spend(prize.cost)) { 
          AppState.ownedPrizes.push(prize.id); 
          AppState.save(); 
          if (sfx()) sfx().fanfare(); 
          renderExpandedPrizes(); 
          toast(`${IC.trophy} Unlocked ${prize.name}!`); 
          openToyModal(prize); 
        } else { 
          if (sfx()) sfx().click(); 
          toast(`Need ${prize.cost - AppState.tickets} more ${IC.ticket}!`); 
        } 
      }); 
    }); 
  } 
 
  function closeToyModal() { 
    if (typeof activeCleanup === "function") { 
      activeCleanup(); 
      activeCleanup = null; 
    } 
    const modal = document.getElementById("toy-modal"); 
    if (modal) modal.classList.add("hidden"); 
  } 
 
  function openToyModal(prize) { 
    closeToyModal(); 
    document.getElementById("toy-modal-movie").textContent = prize.movie; 
    document.getElementById("toy-modal-title").textContent = `${prize.icon} ${prize.name}`; 
    const body = document.getElementById("toy-modal-body"); 
    body.innerHTML = ""; 
 
    if (prize.id === "globe") buildSnowglobeToy(body); 
    else if (prize.id === "bell") buildBellToy(body); 
    else if (prize.id === "tree") buildTreeToy(body); 
    else if (prize.id === "syrup") buildSyrupToy(body); 
    else if (prize.id === "hat") buildHatToy(body); 
    else if (prize.id === "jelly") buildGriswoldCircuitToy(body); 
    else if (prize.id === "goldticket") buildGoldenTicketToy(body); 
    else if (prize.id === "nose") buildRudolphFogToy(body); 
    else if (prize.id === "soundboard") buildMcCallisterTrapToy(body); 
    else if (prize.id === "walkie") buildNakatomiRadarToy(body); 
 
    document.getElementById("toy-modal").classList.remove("hidden"); 
  } 
 
  /* ========================================================================== 
     TOY 1: RED ONE SNOWGLOBE (Shake + Scenes + Particles + Selfie Upload) 
     ========================================================================== */ 
  function buildSnowglobeToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"> 
        <canvas id="toy-canvas" width="320" height="340"></canvas> 
      </div> 
      <div class="pb-actions" style="margin-bottom:8px;"> 
        <button id="sg-shake-btn" class="btn-gold-lg">${IC.shake} Shake Globe!</button> 
        <button id="sg-motion-btn" class="btn-secondary">${IC.sparkle} Phone Shake</button> 
      </div> 
      <div id="sg-selfie-row" class="hidden" style="margin-bottom:8px;display:flex;gap:6px;"> 
        <label class="btn-accent" style="flex:1;text-align:center;cursor:pointer;"> 
          ${IC.camera} Upload Selfie 
          <input id="sg-selfie-input" type="file" accept="image/*" hidden /> 
        </label> 
        <button id="sg-save-btn" class="btn-secondary">${IC.download} Save</button> 
      </div> 
      <div class="toy-sub-label">Centerpiece Scene</div> 
      <div id="sg-scenes" class="toy-chip-grid"></div> 
      <div class="toy-sub-label">Falling Particles</div> 
      <div id="sg-particles" class="toy-chip-grid"></div> 
    `; 
 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
    const W = canvas.width, H = canvas.height, CX = W / 2, CY = 148, R = 122; 
    let shakeEnergy = 1.6, rafId = null; 
 
    const flakes = Array.from({ length: 65 }, () => ({ 
      x: CX + (Math.random() - 0.5) * R * 1.6, 
      y: CY + (Math.random() - 0.5) * R * 1.4, 
      vx: (Math.random() - 0.5) * 1.2, 
      vy: 0.5 + Math.random() * 1.4, 
      size: 2.5 + Math.random() * 3.5, 
    })); 
 
    function triggerShake(power = 5.5) { 
      shakeEnergy = Math.min(8, shakeEnergy + power); 
      flakes.forEach((f) => { 
        f.vx += (Math.random() - 0.5) * power * 1.4; 
        f.vy -= Math.random() * power * 1.2; 
      }); 
      if (sfx()) sfx().bell(); 
    } 
 
    function onMotion(e) { 
      const a = e.accelerationIncludingGravity; 
      if (!a) return; 
      if (Math.abs(a.x || 0) + Math.abs(a.y || 0) + Math.abs(a.z || 0) > 26) triggerShake(4.2); 
    } 
 
    document.getElementById("sg-shake-btn").addEventListener("click", () => triggerShake(6)); 
    document.getElementById("sg-motion-btn").addEventListener("click", async () => { 
      if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") { 
        try { 
          if ((await DeviceMotionEvent.requestPermission()) === "granted") { 
            window.addEventListener("devicemotion", onMotion); 
            toast(`${IC.shake} Shake your phone to swirl the globe!`); 
          } 
        } catch (_) { toast("Use the Shake Globe button!"); } 
      } else { 
        window.addEventListener("devicemotion", onMotion); 
        toast(`${IC.shake} Phone shake sensor active!`); 
      } 
    }); 
 
    document.getElementById("sg-selfie-input").addEventListener("change", (e) => { 
      const file = e.target.files && e.target.files[0]; 
      if (!file) return; 
      const reader = new FileReader(); 
      reader.onload = (ev) => { 
        const img = new Image(); 
        img.onload = () => { selfieImage = img; triggerShake(5); toast(`${IC.camera} Selfie inside Snowglobe!`); }; 
        img.src = ev.target.result; 
      }; 
      reader.readAsDataURL(file); 
    }); 
 
    document.getElementById("sg-save-btn").addEventListener("click", () => { 
      const link = document.createElement("a"); 
      link.download = `Flatley-Snowglobe-${Date.now()}.png`; 
      link.href = canvas.toDataURL("image/png"); 
      link.click(); 
    }); 
 
    function renderChips() { 
      const sceneWrap = document.getElementById("sg-scenes"); 
      sceneWrap.innerHTML = GLOBE_SCENES.map((sc) => { 
        const owned = PrizeStore.globeScenes.includes(sc.id); 
        return `<button class="toy-chip ${PrizeStore.activeScene === sc.id ? "active" : ""}" data-scene="${sc.id}"> 
          ${owned ? sc.label : `${IC.lock} ${sc.label} (${sc.cost}${IC.ticket})`} 
        </button>`; 
      }).join(""); 
 
      sceneWrap.querySelectorAll("button").forEach((b) => { 
        b.addEventListener("click", () => { 
          const sc = GLOBE_SCENES.find((x) => x.id === b.dataset.scene); 
          if (PrizeStore.globeScenes.includes(sc.id)) { 
            PrizeStore.activeScene = sc.id; PrizeStore.save(); renderChips(); triggerShake(4); 
          } else if (spend(sc.cost)) { 
            PrizeStore.globeScenes.push(sc.id); PrizeStore.activeScene = sc.id; PrizeStore.save(); 
            if (sfx()) sfx().fanfare(); renderChips(); triggerShake(5); toast(`${IC.trophy} Unlocked ${sc.label}!`); 
          } else toast(`Need ${sc.cost - AppState.tickets} more ${IC.ticket}!`); 
        }); 
      }); 
 
      document.getElementById("sg-selfie-row").classList.toggle("hidden", PrizeStore.activeScene !== "selfie"); 
 
      const partWrap = document.getElementById("sg-particles"); 
      partWrap.innerHTML = GLOBE_PARTICLES.map((pt) => { 
        const owned = PrizeStore.globeParticles.includes(pt.id); 
        return `<button class="toy-chip ${PrizeStore.activeParticle === pt.id ? "active" : ""}" data-part="${pt.id}"> 
          ${owned ? pt.label : `${IC.lock} ${pt.label} (${pt.cost}${IC.ticket})`} 
        </button>`; 
      }).join(""); 
 
      partWrap.querySelectorAll("button").forEach((b) => { 
        b.addEventListener("click", () => { 
          const pt = GLOBE_PARTICLES.find((x) => x.id === b.dataset.part); 
          if (PrizeStore.globeParticles.includes(pt.id)) { 
            PrizeStore.activeParticle = pt.id; PrizeStore.save(); renderChips(); triggerShake(4); 
          } else if (spend(pt.cost)) { 
            PrizeStore.globeParticles.push(pt.id); PrizeStore.activeParticle = pt.id; PrizeStore.save(); 
            if (sfx()) sfx().fanfare(); renderChips(); triggerShake(5); toast(`${IC.trophy} Unlocked ${pt.label}!`); 
          } else toast(`Need ${pt.cost - AppState.tickets} more ${IC.ticket}!`); 
        }); 
      }); 
    } 
 
    function drawGlobe() { 
      ctx.clearRect(0, 0, W, H); 
      shakeEnergy *= 0.96; 
      ctx.save(); 
      ctx.translate((Math.random() - 0.5) * shakeEnergy * 1.4, (Math.random() - 0.5) * shakeEnergy * 1.1); 
 
      const baseGrad = ctx.createLinearGradient(CX - 90, 260, CX + 90, 325); 
      baseGrad.addColorStop(0, "#7a141b"); baseGrad.addColorStop(0.5, "#b81d24"); baseGrad.addColorStop(1, "#5c0e13"); 
      ctx.fillStyle = baseGrad; 
      ctx.beginPath(); 
      ctx.moveTo(CX - 76, 255); ctx.lineTo(CX + 76, 255); ctx.lineTo(CX + 96, 322); ctx.lineTo(CX - 96, 322); 
      ctx.closePath(); ctx.fill(); 
      ctx.strokeStyle = "#f5c542"; ctx.lineWidth = 2.5; ctx.stroke(); 
 
      ctx.fillStyle = "#180a0d"; ctx.fillRect(CX - 62, 278, 124, 28); 
      ctx.strokeStyle = "#f5c542"; ctx.lineWidth = 1.5; ctx.strokeRect(CX - 62, 278, 124, 28); 
      ctx.fillStyle = "#ffe58f"; ctx.font = "900 11px sans-serif"; ctx.textAlign = "center"; 
      ctx.fillText("FLATLEY N7 \u2022 RED ONE", CX, 296); 
 
      ctx.save(); 
      ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.clip(); 
 
      const sky = ctx.createRadialGradient(CX, CY - 30, 12, CX, CY, R); 
      sky.addColorStop(0, "#1c3b70"); sky.addColorStop(1, "#071024"); 
      ctx.fillStyle = sky; ctx.fillRect(CX - R, CY - R, R * 2, R * 2); 
 
      ctx.fillStyle = "#e6f4ff"; 
      ctx.beginPath(); ctx.ellipse(CX, CY + R - 10, R, 46, 0, 0, Math.PI * 2); ctx.fill(); 
 
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; 
      if (PrizeStore.activeScene === "selfie" && selfieImage) { 
        ctx.save(); ctx.beginPath(); ctx.arc(CX, CY + 12, 62, 0, Math.PI * 2); ctx.clip(); 
        const ir = selfieImage.width / selfieImage.height, size = 124; 
        const dw = ir > 1 ? size * ir : size, dh = ir > 1 ? size : size / ir; 
        ctx.drawImage(selfieImage, CX - dw / 2, CY + 12 - dh / 2, dw, dh); 
        ctx.restore(); 
        ctx.strokeStyle = "#f5c542"; ctx.lineWidth = 3; 
        ctx.beginPath(); ctx.arc(CX, CY + 12, 62, 0, Math.PI * 2); ctx.stroke(); 
      } else { 
        const map = { 
          santa: { main: IC.santa, side: IC.tree, tag: "CODE NAME: RED ONE" }, 
          bear: { main: IC.bear, side: IC.snow, tag: "NORTH POLE AGENT" }, 
          sleigh: { main: IC.sleigh, side: IC.rudolph, tag: "SANTA'S SLEIGH" }, 
          frosty: { main: IC.frosty, side: IC.hat, tag: "N7 LEADERSHIP 2ND FL" }, 
          selfie: { main: IC.camera, side: IC.sparkle, tag: "TAP UPLOAD SELFIE" }, 
        }; 
        const sc = map[PrizeStore.activeScene] || map.santa; 
        ctx.font = "36px sans-serif"; ctx.fillText(sc.side, CX - 56, CY + 36); ctx.fillText(sc.side, CX + 56, CY + 36); 
        ctx.font = "74px sans-serif"; ctx.fillText(sc.main, CX, CY + 16); 
        ctx.fillStyle = "#ffe58f"; ctx.font = "800 10px sans-serif"; ctx.fillText(sc.tag, CX, CY - 68); 
      } 
 
      flakes.forEach((f) => { 
        f.x += f.vx; f.y += f.vy; f.vy = Math.min(2.2, f.vy + 0.045); f.vx *= 0.985; 
        if (Math.hypot(f.x - CX, f.y - CY) > R - 6) { 
          const ang = Math.atan2(f.y - CY, f.x - CX); 
          f.x = CX + Math.cos(ang) * (R - 7); f.y = CY + Math.sin(ang) * (R - 7); 
          f.vx *= -0.5; f.vy *= -0.3; 
        } 
        if (f.y > CY + R - 26 && shakeEnergy < 0.4) { f.y = CY - R + 12; f.x = CX + (Math.random() - 0.5) * R * 1.4; } 
 
        if (PrizeStore.activeParticle === "gold") { ctx.fillStyle = "#f5c542"; ctx.fillRect(f.x, f.y, f.size, f.size); } 
        else if (PrizeStore.activeParticle === "candy") { ctx.font = "12px sans-serif"; ctx.fillText(IC.candy, f.x, f.y); } 
        else if (PrizeStore.activeParticle === "stars") { ctx.font = "11px sans-serif"; ctx.fillText(IC.star, f.x, f.y); } 
        else { ctx.beginPath(); ctx.arc(f.x, f.y, f.size * 0.65, 0, Math.PI * 2); ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.fill(); } 
      }); 
 
      ctx.fillStyle = "rgba(255,255,255,0.14)"; 
      ctx.beginPath(); ctx.ellipse(CX - 46, CY - 48, 34, 18, -0.65, 0, Math.PI * 2); ctx.fill(); 
      ctx.restore(); 
 
      ctx.strokeStyle = "rgba(220,240,255,0.7)"; ctx.lineWidth = 3.5; 
      ctx.beginPath(); ctx.arc(CX, CY, R, 0, Math.PI * 2); ctx.stroke(); 
      ctx.restore(); 
      rafId = requestAnimationFrame(drawGlobe); 
    } 
 
    renderChips(); 
    rafId = requestAnimationFrame(drawGlobe); 
    activeCleanup = () => { cancelAnimationFrame(rafId); window.removeEventListener("devicemotion", onMotion); }; 
  } 
 
  /* ========================================================================== 
     TOY 2: CLARENCE'S SILVER BELL (Physics Swinging Bell + Rising Angel Wings) 
     ========================================================================== */ 
  function buildBellToy(body) {
    body.innerHTML = `
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="300" height="225"></canvas></div>
      <div class="pb-actions" style="margin-bottom:8px;">
        <button id="ring-bell-btn" class="btn-gold-lg">${IC.bell} Ring Note</button>
        <button id="auto-bell-btn" class="btn-secondary">\u25B6 Auto-Play</button>
      </div>
      <div class="toy-sub-label">Unlockable Holiday Songs</div>
      <div id="bell-song-chips" class="toy-chip-grid"></div>
    `;
    const canvas = document.getElementById("toy-canvas");
    const ctx = canvas.getContext("2d");

    if (!Array.isArray(PrizeStore.bellSongs)) PrizeStore.bellSongs = ["jingle"];
    if (!PrizeStore.activeBellSong) PrizeStore.activeBellSong = "jingle";

    let step = 0, angle = 0, angVel = 0, wings = [], rafId = null, autoTimer = null;

    function getActiveSong() {
      return BELL_SONGS.find((s) => s.id === PrizeStore.activeBellSong) || BELL_SONGS[0];
    }

    function stopAuto() {
      if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
      const autoBtn = document.getElementById("auto-bell-btn");
      if (autoBtn) autoBtn.textContent = "\u25B6 Auto-Play";
    }

    function ring() {
      const song = getActiveSong();
      const [freq, beats] = song.notes[step % song.notes.length];
      const durSec = Math.max(0.18, (beats * song.beatMs) / 1000 * 0.95);
      step++;
      if (sfx()) sfx().tone(freq, durSec, "triangle", 0.24);
      angVel = (step % 2 === 0 ? 1 : -1) * 0.24;
      wings.push({ x: 150 + (Math.random() - 0.5) * 90, y: 145, vy: -1.4 - Math.random(), alpha: 1 });
      return beats * song.beatMs;
    }

    function renderSongChips() {
      const wrap = document.getElementById("bell-song-chips");
      wrap.innerHTML = BELL_SONGS.map((s) => {
        const owned = PrizeStore.bellSongs.includes(s.id);
        const active = PrizeStore.activeBellSong === s.id;
        return `
          <button class="toy-chip ${active ? "active" : ""}" data-song="${s.id}">
            ${owned ? s.label : `${IC.lock} ${s.label} (${s.cost}${IC.ticket})`}
          </button>
        `;
      }).join("");

      wrap.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          const song = BELL_SONGS.find((x) => x.id === b.dataset.song);
          if (!song) return;

          if (PrizeStore.bellSongs.includes(song.id)) {
            stopAuto();
            PrizeStore.activeBellSong = song.id;
            PrizeStore.save();
            step = 0;
            renderSongChips();
            ring();
          } else if (spend(song.cost)) {
            stopAuto();
            PrizeStore.bellSongs.push(song.id);
            PrizeStore.activeBellSong = song.id;
            PrizeStore.save();
            step = 0;
            if (sfx()) sfx().fanfare();
            renderSongChips();
            toast(`${IC.trophy} Unlocked ${song.label}!`);
          } else {
            toast(`Need ${song.cost - AppState.tickets} more ${IC.ticket}!`);
          }
        });
      });
    }

    document.getElementById("ring-bell-btn").addEventListener("click", () => {
      stopAuto();
      ring();
    });
    canvas.addEventListener("pointerdown", () => {
      stopAuto();
      ring();
    });

    document.getElementById("auto-bell-btn").addEventListener("click", () => {
      if (autoTimer) {
        stopAuto();
        return;
      }
      step = 0;
      const autoBtn = document.getElementById("auto-bell-btn");
      autoBtn.textContent = "\u23F9 Stop";

      function playNext() {
        const song = getActiveSong();
        if (step >= song.notes.length) {
          stopAuto();
          return;
        }
        const waitMs = ring();
        autoTimer = setTimeout(playNext, waitMs);
      }
      playNext();
    });

    function draw() {
      ctx.clearRect(0, 0, 300, 225);
      const bg = ctx.createLinearGradient(0, 0, 0, 225);
      bg.addColorStop(0, "#0b142c"); bg.addColorStop(1, "#1e2948");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 300, 225);

	  // Pendulum spring physics	
      angVel += -angle * 0.08;
      angVel *= 0.92;
      angle += angVel;

	  // Floating angel wings & sparkles 	
      wings.forEach((w) => {
        w.y += w.vy; w.alpha -= 0.012;
        ctx.save(); ctx.globalAlpha = Math.max(0, w.alpha);
        ctx.font = "24px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(`${IC.sparkle}${IC.angel}${IC.sparkle}`, w.x, w.y);
        ctx.restore();
      });
      wings = wings.filter((w) => w.alpha > 0);

	  // Ribbon & Swinging Silver Bell 	
      ctx.save();
      ctx.translate(150, 26);
      ctx.rotate(angle);
      ctx.strokeStyle = "#e62e36"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 40); ctx.stroke();

      const bellGrad = ctx.createLinearGradient(-42, 38, 42, 132);
      bellGrad.addColorStop(0, "#f8fafc"); bellGrad.addColorStop(0.5, "#cbd5e1"); bellGrad.addColorStop(1, "#94a3b8");
      ctx.fillStyle = bellGrad;
      ctx.beginPath();
      ctx.moveTo(-18, 42);
      ctx.quadraticCurveTo(-46, 68, -50, 122);
      ctx.lineTo(50, 122);
      ctx.quadraticCurveTo(46, 68, 18, 42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();

      // Clapper 		
      ctx.fillStyle = "#f5c542";
      ctx.beginPath(); ctx.arc(angle * 28, 128, 11, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const song = getActiveSong();
      ctx.fillStyle = "#ffe58f"; ctx.font = "800 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`${song.label}  \u2022  Angels: ${step}`, 150, 210);
      rafId = requestAnimationFrame(draw);
    }

    renderSongChips();
    rafId = requestAnimationFrame(draw);
    activeCleanup = () => {
      stopAuto();
      cancelAnimationFrame(rafId);
    };
  }
 
  /* ========================================================================== 
     TOY 3: CHARLIE BROWN'S TREE (Tap Tree Directly to Hang Ornaments & Transform!) 
     ========================================================================== */ 
  function buildTreeToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="300" height="260"></canvas></div> 
      <div class="pb-actions"> 
        <button id="cb-lights-btn" class="btn-gold-lg">${IC.sparkle} Toggle Lights</button> 
        <button id="cb-clear-btn" class="btn-secondary">Reset Tree</button> 
      </div> 
      <p style="font-size:0.8rem;color:var(--text-muted);margin-top:6px;"> 
        Tap directly on the tree to hang ornaments! Hang 5+ to transform the sapling! 
      </p> 
    `; 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
    const colors = ["#ff4d4f", "#f5c542", "#40a9ff", "#73d13d", "#eb2f96"]; 
    let ornaments = [], lightsOn = true, tick = 0, rafId = null; 
 
    canvas.addEventListener("pointerdown", (e) => { 
      const r = canvas.getBoundingClientRect(); 
      const x = ((e.clientX - r.left) / r.width) * 300; 
      const y = ((e.clientY - r.top) / r.height) * 260; 
      if (y > 40 && y < 220) { 
        ornaments.push({ x, y, color: colors[ornaments.length % colors.length] }); 
        if (sfx()) ornaments.length === 5 ? sfx().fanfare() : sfx().ticket(); 
      } 
    }); 
    document.getElementById("cb-lights-btn").addEventListener("click", () => { 
      lightsOn = !lightsOn; if (sfx()) sfx().click(); 
    }); 
    document.getElementById("cb-clear-btn").addEventListener("click", () => { 
      ornaments = []; if (sfx()) sfx().click(); 
    }); 
 
    function draw() { 
      tick += 0.08; 
      ctx.clearRect(0, 0, 300, 260); 
      ctx.fillStyle = "#0c1c2c"; ctx.fillRect(0, 0, 300, 260); 
 
      // Wooden stand 
      ctx.fillStyle = "#8b5a2b"; ctx.fillRect(122, 224, 56, 12); ctx.fillRect(144, 212, 12, 16); 
 
      const transformed = ornaments.length >= 5; 
      if (!transformed) { 
        // Droopy sapling branches 
        ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 6; ctx.lineCap = "round"; 
        ctx.beginPath(); ctx.moveTo(150, 216); ctx.quadraticCurveTo(148, 130, 178, 86); ctx.stroke(); 
        ctx.lineWidth = 3; 
        [[150, 175, 110, 188], [154, 145, 195, 160], [160, 118, 122, 130]].forEach(([x1, y1, x2, y2]) => { 
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); 
        }); 
      } else { 
        // Transformed lush pine tree! 
        ctx.fillStyle = "#196b38"; 
        [[150, 44, 72, 122], [150, 88, 92, 172], [150, 136, 112, 218]].forEach(([tx, ty, halfW, by]) => { 
          ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - halfW, by); ctx.lineTo(tx + halfW, by); ctx.closePath(); ctx.fill(); 
        }); 
        // Glowing Top Star 
        ctx.font = "28px sans-serif"; ctx.textAlign = "center"; ctx.fillText(IC.star, 150, 44); 
      } 
 
      // Draw placed ornaments + twinkling glow 
      ornaments.forEach((o, i) => { 
        if (lightsOn) { 
          const glow = 0.35 + 0.35 * Math.sin(tick + i); 
          ctx.beginPath(); ctx.arc(o.x, o.y, 12, 0, Math.PI * 2); 
          ctx.fillStyle = `rgba(255, 229, 143, ${glow.toFixed(2)})`; ctx.fill(); 
        } 
        ctx.beginPath(); ctx.arc(o.x, o.y, 7, 0, Math.PI * 2); 
        ctx.fillStyle = o.color; ctx.fill(); 
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke(); 
      }); 
 
      ctx.fillStyle = "#ffe58f"; ctx.font = "800 11px sans-serif"; ctx.textAlign = "center"; 
      ctx.fillText(transformed ? "MERRY CHRISTMAS, CHARLIE BROWN!" : `Ornaments: ${ornaments.length} / 5 to transform`, 150, 250); 
      rafId = requestAnimationFrame(draw); 
    } 
    rafId = requestAnimationFrame(draw); 
    activeCleanup = () => cancelAnimationFrame(rafId); 
  } 
 
  /* ========================================================================== 
     TOY 4: BUDDY'S SYRUP KITCHEN (Pour Animated Maple Syrup + Drop Candy) 
     ========================================================================== */ 
  function buildSyrupToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="300" height="240"></canvas></div> 
      <div class="pb-actions"> 
        <button id="elf-pour-btn" class="btn-gold-lg">Hold to Pour Syrup!</button> 
        <button id="elf-candy-btn" class="btn-accent">${IC.candy} Toss Candy!</button> 
      </div> 
    `; 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
    let pouring = false, cheer = 15, drops = [], toppings = [], rafId = null; 
 
    const pourBtn = document.getElementById("elf-pour-btn"); 
    pourBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); pouring = true; }); 
    const stopPour = () => { pouring = false; }; 
    pourBtn.addEventListener("pointerup", stopPour); 
    pourBtn.addEventListener("pointerleave", stopPour); 
    pourBtn.addEventListener("pointercancel", stopPour); 
 
    document.getElementById("elf-candy-btn").addEventListener("click", () => { 
      const icons = [IC.candy, "\u{1F36D}", "\u{1F36B}", "\u{1F36A}"]; 
      toppings.push({ x: 95 + Math.random() * 110, y: 20, vy: 2, targetY: 138 + Math.random() * 26, icon: icons[Math.floor(Math.random() * icons.length)] }); 
      cheer = Math.min(100, cheer + 8); 
      if (sfx()) sfx().ticket(); 
    }); 
 
    function draw() { 
      ctx.clearRect(0, 0, 300, 240); 
      ctx.fillStyle = "#14291e"; ctx.fillRect(0, 0, 300, 240); 
 
      // Plate & Spaghetti Pile 
      ctx.fillStyle = "#f1f5f9"; 
      ctx.beginPath(); ctx.ellipse(150, 182, 108, 32, 0, 0, Math.PI * 2); ctx.fill(); 
      ctx.fillStyle = "#f6c945"; 
      ctx.beginPath(); ctx.ellipse(150, 166, 78, 30, 0, 0, Math.PI * 2); ctx.fill(); 
 
      // Syrup glaze puddle grows with Cheer Meter 
      ctx.fillStyle = "rgba(168, 78, 12, 0.78)"; 
      ctx.beginPath(); ctx.ellipse(150, 166, 20 + cheer * 0.56, 8 + cheer * 0.18, 0, 0, Math.PI * 2); ctx.fill(); 
 
      // Maple Syrup Bottle & Animated Stream 
      ctx.save(); 
      ctx.translate(150, 34); 
      ctx.rotate(pouring ? 2.4 : 0.4); 
      ctx.fillStyle = "#b45309"; ctx.fillRect(-14, -20, 28, 38); 
      ctx.fillStyle = "#ffe58f"; ctx.fillRect(-10, -6, 20, 14); 
      ctx.restore(); 
 
      if (pouring) { 
        cheer = Math.min(100, cheer + 0.55); 
        drops.push({ x: 150 + (Math.random() - 0.5) * 10, y: 52, vy: 4.5 }); 
        if (Math.random() < 0.25 && sfx()) sfx().tone(260 + cheer * 4, 0.06, "sine", 0.05); 
      } 
 
      ctx.fillStyle = "#d97706"; 
      drops.forEach((d) => { d.y += d.vy; ctx.beginPath(); ctx.arc(d.x, d.y, 4.5, 0, Math.PI * 2); ctx.fill(); }); 
      drops = drops.filter((d) => d.y < 168); 
 
      // Bouncing Candy Toppings 
      ctx.font = "20px sans-serif"; ctx.textAlign = "center"; 
      toppings.forEach((t) => { 
        if (t.y < t.targetY) t.y += t.vy; 
        ctx.fillText(t.icon, t.x, t.y); 
      }); 
 
      // Christmas Cheer Meter Bar 
      ctx.fillStyle = "#0a140f"; ctx.fillRect(24, 212, 252, 16); 
      ctx.fillStyle = cheer >= 98 ? "#f5c542" : "#52c41a"; 
      ctx.fillRect(24, 212, (252 * cheer) / 100, 16); 
      ctx.strokeStyle = "#ffe58f"; ctx.strokeRect(24, 212, 252, 16); 
      ctx.fillStyle = "#ffffff"; ctx.font = "800 10px sans-serif"; 
      ctx.fillText(`CHRISTMAS CHEER: ${Math.round(cheer)}%`, 150, 224); 
 
      rafId = requestAnimationFrame(draw); 
    } 
    rafId = requestAnimationFrame(draw); 
    activeCleanup = () => cancelAnimationFrame(rafId); 
  } 
 
  /* ========================================================================== 
     TOY 5: FROSTY'S MAGIC SILK HAT (Drop Hat -> Animated Dancing Frosty!) 
     ========================================================================== */ 
  function buildHatToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="300" height="250"></canvas></div> 
      <div class="pb-actions"> 
        <button id="hat-drop-btn" class="btn-gold-lg">${IC.hat} Place Magic Hat</button> 
        <button id="hat-snow-btn" class="btn-secondary">${IC.snow} Lobby Snow</button> 
      </div> 
    `; 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
    let hatPlaced = false, hatY = 26, tick = 0, sparkles = [], rafId = null; 
 
    document.getElementById("hat-drop-btn").addEventListener("click", () => { 
      hatPlaced = !hatPlaced; 
      hatY = hatPlaced ? 26 : 26; 
      if (hatPlaced) { 
        if (sfx()) sfx().fanfare(); 
        for (let i = 0; i < 18; i++) sparkles.push({ x: 150, y: 90, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, alpha: 1 }); 
      } else if (sfx()) sfx().click(); 
    }); 
    document.getElementById("hat-snow-btn").addEventListener("click", () => { 
      if (sfx()) sfx().bell(); 
      if (typeof spawnSnowBurst === "function") spawnSnowBurst(); 
      toast(`${IC.snow} Lobby snow flurry triggered!`); 
    }); 
 
    function draw() { 
      tick += 0.1; 
      ctx.clearRect(0, 0, 300, 250); 
      const bg = ctx.createLinearGradient(0, 0, 0, 250); 
      bg.addColorStop(0, "#0f2847"); bg.addColorStop(1, "#1e4b7a"); 
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 300, 250); 
      ctx.fillStyle = "#e6f4ff"; ctx.fillRect(0, 212, 300, 38); 
 
      const alive = hatPlaced && hatY >= 78; 
      if (hatPlaced && hatY < 80) hatY += 4; 
      const bounce = alive ? Math.abs(Math.sin(tick)) * 12 : 0; 
 
      // Snowman Body 
      ctx.save(); 
      ctx.translate(150, 210 - bounce); 
      ctx.fillStyle = "#ffffff"; 
      ctx.beginPath(); ctx.arc(0, -24, 34, 0, Math.PI * 2); ctx.fill(); 
      ctx.beginPath(); ctx.arc(0, -68, 25, 0, Math.PI * 2); ctx.fill(); 
      ctx.beginPath(); ctx.arc(0, -104, 18, 0, Math.PI * 2); ctx.fill(); 
 
      // Waving Twig Arms 
      const armWave = alive ? Math.sin(tick * 2) * 16 : 0; 
      ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 3.5; 
      ctx.beginPath(); ctx.moveTo(-22, -72); ctx.lineTo(-54, -84 + armWave); ctx.stroke(); 
      ctx.beginPath(); ctx.moveTo(22, -72); ctx.lineTo(54, -84 - armWave); ctx.stroke(); 
 
      // Face & Red Scarf 
      ctx.fillStyle = "#e62e36"; ctx.fillRect(-16, -88, 32, 7); 
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(-6, -108, 2.5, 0, Math.PI * 2); ctx.arc(6, -108, 2.5, 0, Math.PI * 2); ctx.fill(); 
      ctx.fillStyle = "#f97316"; ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(14, -101); ctx.lineTo(0, -98); ctx.fill(); 
 
      // Silk Hat 
      const drawHatY = hatPlaced ? (hatY - 210) : -180; 
      ctx.fillStyle = "#111827"; 
      ctx.fillRect(-24, drawHatY, 48, 6); 
      ctx.fillRect(-15, drawHatY - 26, 30, 26); 
      ctx.fillStyle = "#e62e36"; ctx.fillRect(-15, drawHatY - 6, 30, 5); 
      ctx.restore(); 
 
      sparkles.forEach((s) => { 
        s.x += s.vx; s.y += s.vy; s.alpha -= 0.025; 
        ctx.save(); ctx.globalAlpha = Math.max(0, s.alpha); 
        ctx.fillStyle = "#f5c542"; ctx.beginPath(); ctx.arc(s.x, s.y, 3.5, 0, Math.PI * 2); ctx.fill(); 
        ctx.restore(); 
      }); 
      sparkles = sparkles.filter((s) => s.alpha > 0); 
 
      ctx.fillStyle = "#ffe58f"; ctx.font = "800 12px sans-serif"; ctx.textAlign = "center"; 
      ctx.fillText(alive ? "HAPPY BIRTHDAY! FROSTY IS ALIVE!" : "Tap Place Magic Hat to wake Frosty!", 150, 236); 
      rafId = requestAnimationFrame(draw); 
    } 
    rafId = requestAnimationFrame(draw); 
    activeCleanup = () => cancelAnimationFrame(rafId); 
  } 
 
  /* ========================================================================== 
     TOY 6: RUDOLPH'S FOG BEAM (Drag Red Nose to Reveal Hidden North Pole Objects!) 
     ========================================================================== */ 
  function buildRudolphFogToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="300" height="240" style="touch-action:none;"></canvas></div> 
      <p style="font-size:0.84rem;color:var(--gold-soft);font-weight:700;"> 
        Drag Rudolph's glowing red nose across the fog to spot all 5 hidden items! 
      </p> 
    `; 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
    const targets = [ 
      { x: 65, y: 65, icon: IC.santa, found: false }, 
      { x: 235, y: 72, icon: IC.sleigh, found: false }, 
      { x: 150, y: 120, icon: IC.elf, found: false }, 
      { x: 75, y: 182, icon: IC.gift, found: false }, 
      { x: 228, y: 178, icon: IC.tree, found: false }, 
    ]; 
    let beam = { x: 150, y: 120 }, rafId = null; 
 
    function moveBeam(e) { 
      const r = canvas.getBoundingClientRect(); 
      beam.x = ((e.clientX - r.left) / r.width) * 300; 
      beam.y = ((e.clientY - r.top) / r.height) * 240; 
      targets.forEach((t) => { 
        if (!t.found && Math.hypot(t.x - beam.x, t.y - beam.y) < 34) { 
          t.found = true; 
          if (sfx()) targets.every((x) => x.found) ? sfx().fanfare() : sfx().bell(); 
        } 
      }); 
    } 
    canvas.addEventListener("pointerdown", moveBeam); 
    canvas.addEventListener("pointermove", (e) => { if (e.buttons > 0 || e.pointerType === "touch") moveBeam(e); }); 
 
    function draw() { 
      ctx.clearRect(0, 0, 300, 240); 
      ctx.fillStyle = "#0a1120"; ctx.fillRect(0, 0, 300, 240); 
 
      // Reveal hidden icons inside the beam radius or once found 
      ctx.font = "32px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; 
      targets.forEach((t) => { 
        const dist = Math.hypot(t.x - beam.x, t.y - beam.y); 
        if (t.found || dist < 58) { 
          ctx.save(); ctx.globalAlpha = t.found ? 1 : Math.max(0, 1 - dist / 60); 
          ctx.fillText(t.icon, t.x, t.y); 
          ctx.restore(); 
        } 
      }); 
 
      // Glowing Red Nose Beam 
      const grad = ctx.createRadialGradient(beam.x, beam.y, 4, beam.x, beam.y, 62); 
      grad.addColorStop(0, "rgba(255, 50, 50, 0.85)"); 
      grad.addColorStop(0.35, "rgba(255, 80, 80, 0.35)"); 
      grad.addColorStop(1, "rgba(255, 50, 50, 0)"); 
      ctx.fillStyle = grad; 
      ctx.beginPath(); ctx.arc(beam.x, beam.y, 62, 0, Math.PI * 2); ctx.fill(); 
 
      const foundCount = targets.filter((t) => t.found).length; 
      ctx.fillStyle = "#ffe58f"; ctx.font = "800 12px sans-serif"; 
      ctx.fillText(foundCount === 5 ? "SLEIGH ROUTE CLEAR! ALL 5 FOUND!" : `Spotted in Fog: ${foundCount} / 5`, 150, 226); 
      rafId = requestAnimationFrame(draw); 
    } 
    rafId = requestAnimationFrame(draw); 
    activeCleanup = () => cancelAnimationFrame(rafId); 
  } 
 
  /* ========================================================================== 
     TOY 7: GRISWOLD CIRCUIT BOX (Flip 5 Breakers to Power Up 25,000 Lights!) 
     ========================================================================== */ 
  function buildGriswoldCircuitToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="300" height="210"></canvas></div> 
      <div id="gr-breakers" class="toy-chip-grid" style="grid-template-columns:repeat(3,1fr);"></div> 
    `; 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
    const circuits = [ 
      { id: "roof", label: "Roof", on: false }, 
      { id: "windows", label: "Windows", on: false }, 
      { id: "tree", label: "Yard Tree", on: false }, 
      { id: "fence", label: "Fence", on: false }, 
      { id: "star", label: "Mega Star", on: false }, 
    ]; 
    let meterAngle = 0, tick = 0, rafId = null; 
 
    function renderBreakers() { 
      const wrap = document.getElementById("gr-breakers"); 
      wrap.innerHTML = circuits.map((c, idx) => 
        `<button class="toy-chip ${c.on ? "active" : ""}" data-idx="${idx}">${c.on ? IC.bulb : "\u26A1"} ${c.label}</button>` 
      ).join("") + `<button class="btn-gold-lg" style="padding:8px;min-height:36px;font-size:0.8rem;" id="gr-all-btn">ALL ON!</button>`; 
 
      wrap.querySelectorAll("button[data-idx]").forEach((b) => { 
        b.addEventListener("click", () => { 
          const c = circuits[b.dataset.idx]; 
          c.on = !c.on; 
          if (sfx()) circuits.every((x) => x.on) ? sfx().griswold() : sfx().click(); 
          renderBreakers(); 
        }); 
      }); 
      document.getElementById("gr-all-btn").addEventListener("click", () => { 
        circuits.forEach((c) => (c.on = true)); 
        if (sfx()) sfx().griswold(); 
        renderBreakers(); 
      }); 
    } 
 
    function draw() { 
      tick += 0.12; 
      const litCount = circuits.filter((c) => c.on).length; 
      meterAngle += 0.04 + litCount * 0.14; 
 
      ctx.clearRect(0, 0, 300, 210); 
      ctx.fillStyle = litCount === 5 ? "#2e2408" : "#0a0e1a"; 
      ctx.fillRect(0, 0, 300, 210); 
 
      // House Silhouette 
      ctx.fillStyle = "#1f2937"; 
      ctx.fillRect(55, 90, 150, 95); 
      ctx.beginPath(); ctx.moveTo(42, 92); ctx.lineTo(130, 36); ctx.lineTo(218, 92); ctx.closePath(); ctx.fill(); 
 
      const palette = ["#ff4d4f", "#f5c542", "#52c41a", "#40a9ff"]; 
      // Roof lights 
      if (circuits[0].on) { 
        for (let i = 0; i <= 10; i++) { 
          ctx.fillStyle = palette[(i + Math.floor(tick)) % 4]; 
          ctx.beginPath(); ctx.arc(50 + i * 16, 90 - Math.abs(5 - i) * 10 + 48 - 48, 4, 0, Math.PI * 2); ctx.fill(); 
        } 
      } 
      // Windows 
      ctx.fillStyle = circuits[1].on ? "#ffe58f" : "#111827"; 
      [[75, 110], [116, 110], [158, 110]].forEach(([wx, wy]) => ctx.fillRect(wx, wy, 26, 30)); 
      // Yard Tree 
      ctx.fillStyle = circuits[2].on ? "#22c55e" : "#14532d"; 
      ctx.beginPath(); ctx.moveTo(250, 90); ctx.lineTo(222, 185); ctx.lineTo(278, 185); ctx.closePath(); ctx.fill(); 
      // Fence 
      if (circuits[3].on) { 
        for (let fx = 12; fx < 292; fx += 18) { 
          ctx.fillStyle = palette[(fx + Math.floor(tick)) % 4]; 
          ctx.beginPath(); ctx.arc(fx, 186, 3.5, 0, Math.PI * 2); ctx.fill(); 
        } 
      } 
      // Mega Star 
      if (circuits[4].on) { 
        ctx.font = "30px sans-serif"; ctx.textAlign = "center"; ctx.fillText(IC.star, 130, 34); 
      } 
 
      // Spinning Electric Meter in Top-Right 
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(266, 36, 22, 0, Math.PI * 2); ctx.fill(); 
      ctx.strokeStyle = "#f5c542"; ctx.lineWidth = 2; ctx.stroke(); 
      ctx.strokeStyle = "#ff4d4f"; ctx.beginPath(); ctx.moveTo(266, 36); 
      ctx.lineTo(266 + Math.cos(meterAngle) * 16, 36 + Math.sin(meterAngle) * 16); ctx.stroke(); 
 
      ctx.fillStyle = "#ffe58f"; ctx.font = "800 11px sans-serif"; ctx.textAlign = "center"; 
      ctx.fillText(litCount === 5 ? "25,000 LIGHTS AT FULL POWER!" : `Power: ${litCount * 5000} / 25,000 Lights`, 150, 203); 
      rafId = requestAnimationFrame(draw); 
    } 
 
    renderBreakers(); 
    rafId = requestAnimationFrame(draw); 
    activeCleanup = () => cancelAnimationFrame(rafId); 
  } 
 
  /* ========================================================================== 
     TOY 8: GOLDEN TICKET PUNCHER (Perforated Conductor Punch + Save PNG) 
     ========================================================================== */ 
  function buildGoldenTicketToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="320" height="170"></canvas></div> 
      <input id="gt-name-input" class="toy-input" maxlength="16" placeholder="Type name or BELIEVE" value="BELIEVE" /> 
      <div class="pb-actions"> 
        <button id="gt-punch-btn" class="btn-gold-lg">${IC.ticket} Punch Ticket</button> 
        <button id="gt-save-btn" class="btn-secondary">${IC.download} Save PNG</button> 
      </div> 
    `; 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
 
    function drawTicket(word, punched) { 
      const grad = ctx.createLinearGradient(0, 0, 320, 170); 
      grad.addColorStop(0, "#ffe58f"); grad.addColorStop(0.5, "#e0a526"); grad.addColorStop(1, "#b87914"); 
      ctx.fillStyle = grad; ctx.fillRect(0, 0, 320, 170); 
      ctx.strokeStyle = "#5c3906"; ctx.lineWidth = 4; ctx.strokeRect(10, 10, 300, 150); 
 
      // Conductor hole punches along borders 
      if (punched) { 
        ctx.fillStyle = "#180a0d"; 
        for (let px = 34; px <= 286; px += 36) { 
          ctx.beginPath(); ctx.arc(px, 22, 4, 0, Math.PI * 2); ctx.fill(); 
          ctx.beginPath(); ctx.arc(px, 148, 4, 0, Math.PI * 2); ctx.fill(); 
        } 
      } 
      ctx.fillStyle = "#3b2304"; ctx.textAlign = "center"; 
      ctx.font = "900 12px sans-serif"; ctx.fillText("FLATLEY HOLIDAY EXPRESS \u2022 CNATRA N7", 160, 44); 
      ctx.font = "900 30px monospace"; ctx.fillText((word || "BELIEVE").toUpperCase(), 160, 96); 
      ctx.font = "700 11px sans-serif"; ctx.fillText("ADMIT ONE \u2022 ROUND TRIP TO NORTH POLE", 160, 134); 
    } 
 
    drawTicket("BELIEVE", false); 
    document.getElementById("gt-punch-btn").addEventListener("click", () => { 
      if (sfx()) { sfx().tone(420, 0.06, "square", 0.1); sfx().bell(); } 
      drawTicket(document.getElementById("gt-name-input").value.trim(), true); 
    }); 
    document.getElementById("gt-save-btn").addEventListener("click", () => { 
      const link = document.createElement("a"); 
      link.download = "Flatley-Golden-Ticket.png"; 
      link.href = canvas.toDataURL("image/png"); 
      link.click(); 
    }); 
  } 
 
  /* ========================================================================== 
     TOY 9: MCCALLISTER TRAP SIMULATOR (Animated Paint Can, Ice & Marbles!) 
     ========================================================================== */ 
  function buildMcCallisterTrapToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="300" height="210"></canvas></div> 
      <div class="toy-chip-grid"> 
        <button class="btn-accent" data-trap="paint">${IC.bucket} Swing Paint Can</button> 
        <button class="btn-accent" data-trap="ice">${IC.snow} Freeze Stairs</button> 
        <button class="btn-accent" data-trap="marbles">\u{1F52E} Drop Marbles</button> 
        <button class="btn-gold-lg" data-trap="alarm">${IC.bell} House Alarm</button> 
      </div> 
    `; 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
    let mode = "idle", anim = 0, particles = [], rafId = null; 
 
    body.querySelectorAll("button[data-trap]").forEach((b) => { 
      b.addEventListener("click", () => { 
        mode = b.dataset.trap; 
        anim = 0; 
        particles = Array.from({ length: 16 }, () => ({ 
          x: 40 + Math.random() * 220, y: 30 + Math.random() * 30, 
          vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 3, 
        })); 
        if (sfx()) { 
          if (mode === "paint") { sfx().tone(420, 0.08, "sawtooth", 0.12); sfx().tone(130, 0.2, "square", 0.12, 0.1); } 
          else if (mode === "ice") { sfx().tone(880, 0.1, "sine", 0.1); sfx().tone(300, 0.2, "sine", 0.1, 0.1); } 
          else if (mode === "alarm") sfx().griswold(); 
          else sfx().ticket(); 
        } 
      }); 
    }); 
 
    function draw() { 
      anim += 0.08; 
      ctx.clearRect(0, 0, 300, 210); 
      ctx.fillStyle = mode === "alarm" && Math.floor(anim * 4) % 2 === 0 ? "#4a0e14" : "#1c1418"; 
      ctx.fillRect(0, 0, 300, 210); 
 
      // Staircase blueprint lines 
      ctx.strokeStyle = mode === "ice" ? "#7dd3fc" : "#a85d2a"; 
      ctx.lineWidth = 4; 
      for (let i = 0; i < 5; i++) { 
        ctx.beginPath(); ctx.moveTo(20 + i * 50, 180 - i * 24); ctx.lineTo(70 + i * 50, 180 - i * 24); ctx.stroke(); 
      } 
 
      // Animated Paint Can Pendulum 
      if (mode === "paint") { 
        const swing = Math.sin(anim * 2.2) * 1.1; 
        ctx.save(); ctx.translate(150, 0); ctx.rotate(swing); 
        ctx.strokeStyle = "#e2e8f0"; ctx.lineWidth = 3; 
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 120); ctx.stroke(); 
        ctx.font = "34px sans-serif"; ctx.textAlign = "center"; ctx.fillText(IC.bucket, 0, 134); 
        ctx.restore(); 
      } else if (mode === "marbles" || mode === "ice") { 
        ctx.fillStyle = mode === "ice" ? "#bae6fd" : "#f5c542"; 
        particles.forEach((p) => { 
          p.x += p.vx; p.y += p.vy; 
          if (p.y > 186) { p.y = 186; p.vy *= -0.55; } 
          ctx.beginPath(); ctx.arc(p.x, p.y, mode === "ice" ? 4 : 5, 0, Math.PI * 2); ctx.fill(); 
        }); 
      } 
 
      ctx.fillStyle = "#ffe58f"; ctx.font = "800 12px sans-serif"; ctx.textAlign = "center"; 
      const label = { idle: "SELECT A TRAP BELOW!", paint: "CLANG! PAINT CAN SWING!", ice: "WHOA! ICY STAIRCASE!", marbles: "BOUNCING MARBLES!", alarm: "PERIMETER ALARM ACTIVE!" }; 
      ctx.fillText(label[mode], 150, 202); 
      rafId = requestAnimationFrame(draw); 
    } 
    rafId = requestAnimationFrame(draw); 
    activeCleanup = () => cancelAnimationFrame(rafId); 
  } 
 
  /* ========================================================================== 
     TOY 10: NAKATOMI ROOFTOP RADAR (Sweeping Radar + Interactive Target Ping!) 
     ========================================================================== */ 
  function buildNakatomiRadarToy(body) { 
    body.innerHTML = ` 
      <div class="toy-canvas-wrap"><canvas id="toy-canvas" width="260" height="260"></canvas></div> 
      <button id="dh-ping-btn" class="btn-gold-lg">${IC.radio} Ping Rooftop Frequency</button> 
    `; 
    const canvas = document.getElementById("toy-canvas"); 
    const ctx = canvas.getContext("2d"); 
    let sweep = 0, blips = [], status = "SCANNING FLOOR 20...", rafId = null; 
 
    function ping() { 
      const icons = [IC.chopper, IC.santa, IC.gift, IC.star]; 
      const names = ["CHOPPER INBOUND", "SANTA SLEIGH ON RADAR", "PARTY FLOOR CLEAR", "ROOFTOP HELIPAD LOCK"]; 
      const idx = Math.floor(Math.random() * icons.length); 
      const ang = Math.random() * Math.PI * 2; 
      const dist = 35 + Math.random() * 65; 
      blips.push({ x: 130 + Math.cos(ang) * dist, y: 122 + Math.sin(ang) * dist, icon: icons[idx], alpha: 1 }); 
      status = names[idx]; 
      if (sfx()) { sfx().tone(920, 0.08, "sine", 0.12); sfx().tone(1320, 0.12, "sine", 0.1, 0.09); } 
    } 
    document.getElementById("dh-ping-btn").addEventListener("click", ping); 
    canvas.addEventListener("pointerdown", ping); 
 
    function draw() { 
      sweep += 0.045; 
      ctx.clearRect(0, 0, 260, 260); 
      ctx.fillStyle = "#04140d"; ctx.fillRect(0, 0, 260, 260); 
 
      // Radar rings 
      ctx.strokeStyle = "rgba(52, 211, 153, 0.35)"; ctx.lineWidth = 1.5; 
      [35, 70, 105].forEach((r) => { ctx.beginPath(); ctx.arc(130, 122, r, 0, Math.PI * 2); ctx.stroke(); }); 
 
      // Sweeping radar wedge 
      ctx.save(); 
      ctx.translate(130, 122); 
      ctx.rotate(sweep); 
      const grad = ctx.createLinearGradient(0, 0, 105, 0); 
      grad.addColorStop(0, "rgba(52, 211, 153, 0.55)"); 
      grad.addColorStop(1, "rgba(52, 211, 153, 0.05)"); 
      ctx.fillStyle = grad; 
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 105, -0.35, 0); ctx.closePath(); ctx.fill(); 
      ctx.restore(); 
 
      // Pinged Blips 
      ctx.font = "20px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; 
      blips.forEach((b) => { 
        b.alpha -= 0.006; 
        ctx.save(); ctx.globalAlpha = Math.max(0, b.alpha); 
        ctx.fillText(b.icon, b.x, b.y); 
        ctx.restore(); 
      }); 
      blips = blips.filter((b) => b.alpha > 0); 
 
      ctx.fillStyle = "#6ee7b7"; ctx.font = "800 11px monospace"; 
      ctx.fillText(status, 130, 246); 
      rafId = requestAnimationFrame(draw); 
    } 
    rafId = requestAnimationFrame(draw); 
    activeCleanup = () => cancelAnimationFrame(rafId); 
  } 
 
  document.addEventListener("DOMContentLoaded", () => { 
    PrizeStore.load(); 
    applyTheme(PrizeStore.activeTheme); 
    mountPrizeShop(); 
  }); 
})(); 
