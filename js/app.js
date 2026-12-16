/* ============================================================================
   FLATLEY HOLIDAY MOVIE THEATER -- CORE ENGINE (PHASE 5 POLISH)
   CNATRA HQ - N7 Training Department
   100% ASCII-safe Unicode escapes so emojis never corrupt on Windows editors.
   ============================================================================ */

const STORAGE_KEY = "flatley_holiday_theater_v1";

// ASCII-safe Emoji Map (immune to ANSI / UTF-8 encoding issues)
const ICONS = {
  candle: "\u{1F56F}\uFE0F",
  dove: "\u{1F54A}\uFE0F",
  frosty: "\u26C4",
  diehard: "\u{1F3E2}",
  rudolph: "\u{1F98C}",
  tree: "\u{1F384}",
  bulb: "\u{1F4A1}",
  shield: "\u{1F6E1}\uFE0F",
  train: "\u{1F682}",
  house: "\u{1F3E0}",
  elf: "\u{1F9DD}",
  bell: "\u{1F514}",
  syrup: "\u{1F35D}",
  hat: "\u{1F3A9}",
  jelly: "\u{1F353}",
  globe: "\u{1F52E}",
  heart: "\u2764\uFE0F",
  ghost: "\u{1F47B}",
  rocket: "\u{1F680}",	
  trophy: "\u{1F3C6}",
  ticket: "\u{1F39F}\uFE0F",
  joystick: "\u{1F579}\uFE0F",
  play: "\u25B6",
  sparkle: "\u2728",
  check: "\u2713",
  reset: "\u{1F504}",
  snow: "\u2744",
  bullet: "\u2022",
  soundOn: "\u{1F50A}",
  soundOff: "\u{1F507}",
};

// 1. STATE MANAGEMENT (Saved in localStorage)
const AppState = {
  tickets: 100,
  claimedPosters: [],
  ownedPrizes: [],
  highScores: { skeeball: 0, claw: 0, homealone: 0, diehard: 0 },
  griswoldClaimed: false,
  soundEnabled: true,

  load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved) {
        Object.assign(this, saved);
        this.highScores = Object.assign(
          { skeeball: 0, claw: 0, homealone: 0, diehard: 0 },
          saved.highScores || {}
        );
      }
    } catch (_) {}
  },
  save() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          tickets: this.tickets,
          claimedPosters: this.claimedPosters,
          ownedPrizes: this.ownedPrizes,
          highScores: this.highScores,
          griswoldClaimed: this.griswoldClaimed,
          soundEnabled: this.soundEnabled,
        })
      );
    } catch (_) {}
  },
  addTickets(amount) {
    this.tickets += amount;
    this.save();
    updateTicketHUD();
  },
  spendTickets(amount) {
    if (this.tickets < amount) return false;
    this.tickets -= amount;
    this.save();
    updateTicketHUD();
    return true;
  },
  recordScore(gameId, score) {
    if (score > (this.highScores[gameId] || 0)) {
      this.highScores[gameId] = score;
      this.save();
      renderArcade();
      return true;
    }
    return false;
  },
  resetAll() {
    this.tickets = 100;
    this.claimedPosters = [];
    this.ownedPrizes = [];
    this.highScores = { skeeball: 0, claw: 0, homealone: 0, diehard: 0 };
    this.griswoldClaimed = false;
    this.save();
    updateTicketHUD();
    renderPosters();
    renderArcade();
    renderPrizes();
  },
};

// 2. WEB AUDIO SYNTHESIZER (Zero External MP3s)
const SoundFX = {
  ctx: null,
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  },
  tone(freq, duration = 0.14, type = "sine", vol = 0.12, delay = 0) {
    if (!AppState.soundEnabled) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  },
  click() {
    this.tone(520, 0.06, "triangle", 0.08);
  },
  ticket() {
    this.tone(660, 0.1, "triangle", 0.12, 0);
    this.tone(880, 0.16, "triangle", 0.12, 0.08);
  },
  bell() {
    this.tone(1318, 0.45, "sine", 0.14, 0);
    this.tone(1975, 0.5, "sine", 0.08, 0.04);
  },
  fanfare() {
    this.tone(523, 0.12, "triangle", 0.12, 0);
    this.tone(659, 0.12, "triangle", 0.12, 0.1);
    this.tone(784, 0.12, "triangle", 0.12, 0.2);
    this.tone(1046, 0.3, "triangle", 0.14, 0.3);
  },
  griswold() {
    this.tone(110, 0.35, "sawtooth", 0.1, 0);
    this.tone(440, 0.2, "triangle", 0.1, 0.15);
    this.tone(880, 0.3, "sine", 0.12, 0.25);
  },
  _songNodes: [],
  _songEndTimer: null,
  stopSong() {
    this._songNodes.forEach((osc) => {
      try { osc.stop(); } catch (_) {}
    });
    this._songNodes = [];
    clearTimeout(this._songEndTimer);
    this._songEndTimer = null;
  },
  silentNight() {
    if (!AppState.soundEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    // If already playing, tapping again stops it cleanly
    if (this._songNodes.length > 0) {
      this.stopSong();
      return false;
    }

    // Full Verse 1 of "Silent Night" (Key of C Major, 6/8 time)
    // Format: [frequencyHz, eighthNoteBeats]
    const beat = 0.25; // ~18 seconds total for the complete verse
    const score = [
      // "Silent night, holy night"
      [392.0, 3], [440.0, 1], [392.0, 2], [329.63, 6],
      [392.0, 3], [440.0, 1], [392.0, 2], [329.63, 6],
      // "All is calm, all is bright"
      [587.33, 4], [587.33, 2], [493.88, 6],
      [523.25, 4], [523.25, 2], [392.0, 6],
      // "Round yon Virgin, Mother and Child"
      [440.0, 4], [440.0, 2], [523.25, 3], [493.88, 1], [440.0, 2],
      [392.0, 3], [440.0, 1], [392.0, 2], [329.63, 6],
      // "Holy Infant, so tender and mild"
      [440.0, 4], [440.0, 2], [523.25, 3], [493.88, 1], [440.0, 2],
      [392.0, 3], [440.0, 1], [392.0, 2], [329.63, 6],
      // "Sleep in heavenly peace"
      [587.33, 4], [587.33, 2], [698.46, 3], [587.33, 1], [493.88, 2],
      [523.25, 6], [659.25, 6],
      // "Sleep in heavenly peace."
      [523.25, 3], [392.0, 1], [329.63, 2],
      [392.0, 3], [349.23, 1], [293.66, 2], [261.63, 6],
    ];

    let offset = 0;
    const startBase = this.ctx.currentTime + 0.04;

    score.forEach(([freq, beats]) => {
      const dur = beats * beat;
      const t0 = startBase + offset;

      // Main warm bell tone (boosted loudness)
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq * 1.5, t0); // Brighter register so phone speakers project clearly

      gain.gain.setValueAtTime(0.001, t0);
      gain.gain.linearRampToValueAtTime(0.26, t0 + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur * 0.96);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur);
      this._songNodes.push(osc);

      // Gentle upper bell shimmer
      const shimmer = this.ctx.createOscillator();
      const sGain = this.ctx.createGain();
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(freq * 3, t0);
      sGain.gain.setValueAtTime(0.001, t0);
      sGain.gain.linearRampToValueAtTime(0.07, t0 + 0.02);
      sGain.gain.exponentialRampToValueAtTime(0.001, t0 + Math.min(0.28, dur * 0.6));
      shimmer.connect(sGain);
      sGain.connect(this.ctx.destination);
      shimmer.start(t0);
      shimmer.stop(t0 + dur);
      this._songNodes.push(shimmer);

      offset += dur;
    });

    this._songEndTimer = setTimeout(() => {
      this._songNodes = [];
    }, offset * 1000 + 200);
    return true;
  },
};
	 
// 3. ALL 10 MOVIES & NAMED THEATERS
const MOVIES = [
  {
    id: "joyeuxnoel",
    title: "Joyeux No\u00EBl",
    theater: "CDR Angeles Theater (2nd Floor)",
    featured: true,
    namedTheater: true,
    icon: ICONS.candle,
    gradient: "linear-gradient(145deg, #2b3545, #141923)",
    quote: "\"On Christmas Eve 1914, soldiers across No Man's Land laid down their arms and sang Silent Night together.\"",
  },
  {
    id: "frosty",
    title: "Frosty the Snowman",
    theater: "Flatley Holiday Feature",
    icon: ICONS.frosty,
    gradient: "linear-gradient(145deg, #1b4b72, #0d2238)",
    quote: "\"Happy Birthday! There must have been some magic in that old silk hat they found.\"",
  },
  {
    id: "diehard",
    title: "Die Hard",
    theater: "RADM McCoy Theater",
    namedTheater: true,
    gameId: "diehard",
    icon: ICONS.diehard,
    gradient: "linear-gradient(145deg, #4b1a1a, #1a0b0e)",
    quote: "\"Now I have a holiday spirit. Ho-Ho-Ho.\"",
  },
  {
    id: "rudolph",
    title: "Rudolph the Red-Nosed Reindeer",
    theater: "Dr. Sheppard Theater",
    namedTheater: true,
    gameId: "claw",
    icon: ICONS.rudolph,
    gradient: "linear-gradient(145deg, #7d1924, #2a0a10)",
    quote: "\"Rudolph, with your nose so bright, won't you guide my sleigh tonight?\"",
  },
  {
    id: "charliebrown",
    title: "A Charlie Brown Christmas",
    theater: "CDR Atherton Theater",
    namedTheater: true,
    icon: ICONS.tree,
    gradient: "linear-gradient(145deg, #1b5234, #0c2618)",
    quote: "\"It's not what's under the Christmas tree that matters, it's who's around it.\"",
  },
  {
    id: "vacation",
    title: "National Lampoon's Christmas Vacation",
    theater: "Carambas Theater",
    namedTheater: true,
    icon: ICONS.bulb,
    gradient: "linear-gradient(145deg, #7a4b12, #2b1806)",
    quote: "\"The little lights aren't twinkling, Clark.\"",
  },
  {
    id: "redone",
    title: "Red One",
    theater: "CAPT Flores Theater",
    namedTheater: true,
	gameId: "mora",
    icon: ICONS.shield,
    gradient: "linear-gradient(145deg, #69141d, #192236)",
    quote: "\"Code Name: Red One. North Pole mission is officially a go!\"",
  },
  {
    id: "polarexpress",
    title: "The Polar Express",
    theater: "Flatley Holiday Feature",
    gameId: "skeeball",
    icon: ICONS.train,
    gradient: "linear-gradient(145deg, #1a2d5a, #0a1024)",
    quote: "\"Seeing is believing, but sometimes the most real things in the world are the things we can't see.\"",
  },
  {
    id: "homealone",
    title: "Home Alone",
    theater: "Flatley Holiday Feature",
    gameId: "homealone",
    icon: ICONS.house,
    gradient: "linear-gradient(145deg, #6e2318, #240c0a)",
    quote: "\"Merry Christmas, ya filthy animal!\"",
  },
  {
    id: "elf",
    title: "Elf",
    theater: "Flatley Holiday Feature",
    gameId: "elfsleigh",
    icon: ICONS.elf,
    gradient: "linear-gradient(145deg, #1e6b3a, #7a5c14)",
    quote: "\"The best way to spread Christmas cheer is singing loud for all to hear!\"",
  },
  {
    id: "wonderfullife",
    title: "It's a Wonderful Life",
    theater: "Flatley Holiday Feature",
    icon: ICONS.bell,
    gradient: "linear-gradient(145deg, #3c3a4d, #181721)",
    quote: "\"Every time a bell rings, an angel gets his wings.\"",
  },
  {
    id: "loveactually",
    title: "Love Actually",
    theater: "Flatley Holiday Feature",
    icon: ICONS.heart,
    gradient: "linear-gradient(145deg, #8f1422, #2b090e)",
    quote: "\"If you look for it, I've got a sneaky feeling you'll find that love actually is all around.\"",
  },
  {
    id: "scrooge",
    title: "Scrooge: A Christmas Carol",
    theater: "Flatley Holiday Feature",
    icon: ICONS.ghost,
    gradient: "linear-gradient(145deg, #1b365d, #0a1426)",
    quote: "\"I will honor Christmas in my heart, and try to keep it all the year.\"",
  },
  {
    id: "legostarwars",
    title: "LEGO Star Wars Holiday Special",
    theater: "Flatley Holiday Feature",
    icon: ICONS.rocket,
    gradient: "linear-gradient(145deg, #1a2442, #4d1919)",
    quote: "\"Happy Life Day from a galaxy far, far away!\"",
  },
];

// Verified official YouTube trailer / preview IDs for in-app iframe playback
const TRAILER_IDS = {
  joyeuxnoel: "KRrr-CDXijs",    // Joyeux Noel (2005) Official Trailer
  frosty: "qWBpN9Kb5O4",        // Frosty the Snowman (1969) Official Preview - Universal Pictures
  diehard: "2TQ-pOvI6Xo",       // Die Hard (1988) Official Trailer
  rudolph: "lZfM8-w2p3w",       // Rudolph the Red-Nosed Reindeer (1964) Official Trailer
  charliebrown: "LCz4FNe_S1U",  // A Charlie Brown Christmas (Apple TV Official Clip)
  vacation: "NBTTipJX-h4",      // National Lampoon's Christmas Vacation (1989) Trailer
  redone: "8pIxnwkRvWs",        // Red One (2024) Official Trailer
  polarexpress: "TQhRqtt-Fpo",  // The Polar Express (2004) Official Trailer
  homealone: "jEDaVHmw7r4",     // Home Alone (1990) Official Trailer
  elf: "gW9wRNqQ_P8",           // Elf (2003) Official Trailer
  wonderfullife: "iLR3gZrU2Xo", // It's a Wonderful Life (1946) Official Trailer
  loveactually: "PP3g0WzGdQY",    // Love Actually Official Anniversary Trailer (Universal Pictures)
  legostarwars: "-bZxO5Dn9x0",    // LEGO Star Wars Holiday Special Official Trailer (Star Wars)
  scrooge: "tZylTiyaWV8",         // Scrooge: A Christmas Carol (2022) Official Trailer - Netflix
};

function openTrailerModal(movie) {
  let tModal = document.getElementById("trailer-modal");
  if (!tModal) {
    tModal = document.createElement("div");
    tModal.id = "trailer-modal";
    tModal.className = "modal hidden";
    tModal.setAttribute("role", "dialog");
    tModal.innerHTML = `
      <div class="modal-card trailer-modal-card">
        <button id="close-trailer-modal" class="modal-close" aria-label="Close">\u2715</button>
        <p id="trailer-modal-theater" class="modal-theater-tag"></p>
        <h3 id="trailer-modal-title"></h3>
        <div class="trailer-frame-wrap">
          <iframe
            id="trailer-iframe"
            title="Movie Trailer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen
          ></iframe>
        </div>
        <div class="trailer-fallback-row">
          <a id="trailer-ext-link" class="btn-secondary" target="_blank" rel="noopener noreferrer"
             style="flex:1;text-decoration:none;text-align:center;">
            Open on YouTube
          </a>
          <button id="trailer-done-btn" class="btn-gold-lg" style="flex:1;">
            Back to Lobby
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(tModal);

    const closePlayer = () => {
      const frame = document.getElementById("trailer-iframe");
      if (frame) frame.src = ""; // Stops audio immediately when closed
      tModal.classList.add("hidden");
    };

    document.getElementById("close-trailer-modal").addEventListener("click", closePlayer);
    document.getElementById("trailer-done-btn").addEventListener("click", closePlayer);
    tModal.addEventListener("click", (e) => {
      if (e.target.id === "trailer-modal") closePlayer();
    });
  }

  const videoId = TRAILER_IDS[movie.id];
  const query = encodeURIComponent(`${movie.title} official movie trailer`);

  document.getElementById("trailer-modal-theater").textContent = movie.theater;
  document.getElementById("trailer-modal-title").textContent = `\u{1F3AC} ${movie.title}`;

  const iframe = document.getElementById("trailer-iframe");
  iframe.src = videoId
    ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1`
    : "";

  document.getElementById("trailer-ext-link").href = videoId
    ? `https://www.youtube.com/watch?v=${videoId}`
    : `https://www.youtube.com/results?search_query=${query}`;

  document.getElementById("poster-modal").classList.add("hidden");
  tModal.classList.remove("hidden");
}

// Auto-detect real poster images in ./assets/ across common extensions
const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "JPG", "PNG"];
const verifiedPhotos = new Map();

function probeMovieImage(movie, extIndex = 0) {
  if (extIndex >= IMAGE_EXTENSIONS.length) return;
  const candidateUrl = `./assets/${movie.id}.${IMAGE_EXTENSIONS[extIndex]}`;
  const img = new Image();
  img.onload = () => {
    verifiedPhotos.set(movie.id, candidateUrl);
    renderPosters();
  };
  img.onerror = () => {
    probeMovieImage(movie, extIndex + 1);
  };
  img.src = candidateUrl;
}

function preloadRealPhotos() {
  MOVIES.forEach((m) => probeMovieImage(m, 0));
}

// 4. ARCADE CABINETS
const ARCADE_GAMES = [
  {
    id: "skeeball",
    movie: "The Polar Express",
    title: `${ICONS.train} Golden Ticket Skee-Ball`,
    desc: "Choose Left/Right stance and swipe up the tracks over the bump to punch Golden Tickets.",
  },
  {
    id: "claw",
    movie: `Dr. Sheppard Theater ${ICONS.bullet} Rudolph`,
    title: `${ICONS.rudolph} 3D Misfit Toys Claw`,
    desc: "Steer in 3D depth, clear top toys, and uncover buried rare prizes & Mystery Gifts.",
  },
  {
    id: "homealone",
    movie: "Home Alone",
    title: `${ICONS.house} McCallister House Defense`,
    desc: "Tap Harry & Marv popping up in windows and swing paint cans -- don't tap Kevin!",
  },
  {
    id: "diehard",
    movie: `RADM McCoy Theater ${ICONS.bullet} Die Hard`,
    title: `${ICONS.diehard} Nakatomi Tower Stacker`,
    desc: "Time your taps to stack 20 floors to the Rooftop Helipad for the Mega Bonus.",
  },
  {
    id: "mora",
    movie: `CAPT Flores Theater ${ICONS.bullet} Red One`,
    title: `${ICONS.shield} M.O.R.A. Naughty or Nice`,
    desc: "Run a 3-reel M.O.R.A. threat scan to discover your holiday clearance and win tickets.",
  },
  {
    id: "elfsleigh",
    movie: "Elf",
    title: `${ICONS.elf} Elf Sleigh Run`,
    desc: "Fly Santa's sleigh over Central Park, drop gifts on chimneys & Buddy, and ignite the Clausometer jet!",
  },
  {
    id: "trivia",
    movie: `All 11 Flatley Movies ${ICONS.bullet} 244 Questions`,
    title: `${ICONS.trophy} Holiday Movie Trivia Blitz`,
    desc: "Fast-paced 10-question quiz across all 11 movies! Read free for 3s, then beat the clock for speed bonuses.",
  },
];

// 5. CONCESSION PRIZE COUNTER ITEMS
const PRIZES = [
  { id: "bell", name: "Clarence's Silver Bell", movie: "It's a Wonderful Life", icon: ICONS.bell, cost: 100, action: "bell" },
  { id: "syrup", name: "Buddy's 4 Food Groups", movie: "Elf", icon: ICONS.syrup, cost: 150 },
  { id: "tree", name: "Little Sapling Tree", movie: "A Charlie Brown Christmas", icon: ICONS.tree, cost: 150 },
  { id: "hat", name: "Magic Silk Hat", movie: "Frosty the Snowman", icon: ICONS.hat, cost: 200, action: "snow" },
  { id: "jelly", name: "Jelly of the Month Club", movie: "Christmas Vacation", icon: ICONS.jelly, cost: 250 },
  { id: "globe", name: "Tactical Snowglobe", movie: "Red One", icon: ICONS.globe, cost: 300 },
];

// 6. SHARED GAME MANAGER (With Live High-Score Tracking)
window.FlatleyArcade = {
  registry: {},
  activeGame: null,
  activeGameId: null,
  currentScore: 0,
  register(id, gameObj) {
    this.registry[id] = gameObj;
  },
  addTickets(amount) {
    AppState.addTickets(amount);
  },
  sound: SoundFX,
  launch(id) {
    const meta = ARCADE_GAMES.find((g) => g.id === id);
    const overlay = document.getElementById("game-overlay");
    const placeholder = document.getElementById("game-placeholder-msg");
    const titleEl = document.getElementById("active-game-title");
    const scoreEl = document.getElementById("active-game-score");
    const controlsEl = document.getElementById("game-controls-bar");

    titleEl.textContent = meta ? meta.title : "Arcade Game";
    scoreEl.textContent = "Score: 0";
    controlsEl.innerHTML = "";
    overlay.classList.remove("hidden");
	document.body.classList.add("in-game");  

    this.activeGameId = id;
    this.currentScore = 0;

    const game = this.registry[id];
    if (game) {
      placeholder.classList.add("hidden");
      this.activeGame = game;
      const canvas = document.getElementById("arcade-canvas");
      game.init(canvas, {
        controlsEl,
        setScore: (s) => {
          this.currentScore = s;
          scoreEl.textContent = `Score: ${s}`;
        },
        awardTickets: (t) => {
          const isNewBest = AppState.recordScore(id, this.currentScore);
          AppState.addTickets(t);
          if (isNewBest) {
            SoundFX.fanfare();
            showToast(`${ICONS.trophy} NEW BEST (${this.currentScore})! +${t} ${ICONS.ticket}`);
          } else {
            showToast(`${ICONS.ticket} Won +${t} Golden Tickets!`);
          }
        },
        sound: SoundFX,
      });
    } else {
      placeholder.classList.remove("hidden");
      placeholder.innerHTML = `
        <div style="font-size:2.4rem">${ICONS.joystick}</div>
        <h3>${meta ? meta.title : "Cabinet"}</h3>
        <p style="color:#c9b5b8;max-width:280px;font-size:0.9rem;">
          Cabinet script not loaded yet -- verify the file exists in <code>js/games/</code>.
        </p>
      `;
    }
  },
  stop() {
    if (this.activeGame && typeof this.activeGame.destroy === "function") {
      this.activeGame.destroy();
    }
    this.activeGame = null;
    this.activeGameId = null;
    document.getElementById("game-overlay").classList.add("hidden");
	document.body.classList.remove("in-game");  
  },
};

// 7. UI RENDERERS
function updateTicketHUD() {
  document.getElementById("ticket-count").textContent = AppState.tickets;
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add("hidden"), 2600);
}

function updatePassportProgress() {
  const total = MOVIES.length;
  const done = AppState.claimedPosters.length;
  const textEl = document.getElementById("passport-progress-text");
  const fillEl = document.getElementById("passport-bar-fill");
  if (textEl) {
    textEl.textContent = done >= total
      ? `${ICONS.trophy} All ${total} Checked In!`
      : `${done} / ${total} Checked In`;
  }
  if (fillEl) {
    fillEl.style.width = `${Math.min(100, Math.round((done / total) * 100))}%`;
  }
}

function renderDirectory() {
  const container = document.getElementById("theater-directory");
  const named = MOVIES.filter((m) => m.namedTheater);
  container.innerHTML = named
    .map((m) => {
      const done = AppState.claimedPosters.includes(m.id);
      return `
        <div class="theater-row" data-movie-id="${m.id}">
          <div>
            <div class="theater-name">${m.theater}</div>
            <div class="theater-movie">${m.icon} ${m.title}</div>
          </div>
          <span class="now-pill checkin-pill ${done ? "done" : ""}">
            ${done ? `${ICONS.check} Checked In` : "Tap to Open \u203A"}
          </span>
        </div>
      `;
    })
    .join("");

  container.querySelectorAll(".theater-row").forEach((el) => {
    el.addEventListener("click", () => openPosterModal(el.dataset.movieId));
  });
}

function renderPosters() {
  const container = document.getElementById("poster-gallery");
  container.innerHTML = MOVIES.map((m) => {
    const claimed = AppState.claimedPosters.includes(m.id);
    const photoUrl = verifiedPhotos.get(m.id);

    const artMarkup = photoUrl
      ? `
        <div class="poster-art">
          <img class="poster-photo" src="${photoUrl}" alt="${m.title}" />
          <div class="poster-title">${m.title}</div>
        </div>
      `
      : `
        <div class="poster-art" style="background: ${m.gradient};">
          <div class="poster-icon">${m.icon}</div>
          <div class="poster-title">${m.title}</div>
        </div>
      `;

    return `
      <div class="poster-card ${photoUrl ? "has-photo" : ""} ${claimed ? "checked-in" : ""}" data-movie-id="${m.id}">
        ${artMarkup}
        <div class="poster-footer">
          <span>${claimed ? `${ICONS.check} Checked In` : "Tap to Open"}</span>
          <span class="${claimed ? "poster-badge-claimed" : ""}">
            ${claimed ? "+50" : `+50 ${ICONS.ticket}`}
          </span>
        </div>
      </div>
    `;
  }).join("");

  container.querySelectorAll(".poster-card").forEach((el) => {
    el.addEventListener("click", () => openPosterModal(el.dataset.movieId));
  });

  updatePassportProgress();
}

function openPosterModal(movieId) {
  const movie = MOVIES.find((m) => m.id === movieId);
  if (!movie) return;
  SoundFX.click();

  const modal = document.getElementById("poster-modal");
  const art = document.getElementById("modal-poster-art");
  const photoUrl = verifiedPhotos.get(movie.id);

  if (photoUrl) {
    art.classList.add("has-photo");
    art.style.background = "";
    art.innerHTML = `<img src="${photoUrl}" alt="${movie.title}" />`;
  } else {
    art.classList.remove("has-photo");
    art.style.background = movie.gradient;
    art.textContent = movie.icon;
  }

  document.getElementById("modal-theater-name").textContent = movie.theater;
  document.getElementById("modal-movie-title").textContent = movie.title;
  document.getElementById("modal-movie-quote").textContent = movie.quote;

  const claimBtn = document.getElementById("claim-poster-bonus");
  const alreadyClaimed = AppState.claimedPosters.includes(movie.id);
  claimBtn.textContent = alreadyClaimed
    ? `${ICONS.check} Hallway Poster Checked In (+50)`
    : `${ICONS.ticket} Check In at This Door (+50 ${ICONS.ticket})`;
  claimBtn.disabled = alreadyClaimed;
  claimBtn.style.opacity = alreadyClaimed ? "0.6" : "1";

  claimBtn.onclick = () => {
    if (!AppState.claimedPosters.includes(movie.id)) {
      AppState.claimedPosters.push(movie.id);
      AppState.addTickets(50);
      SoundFX.ticket();
      renderPosters();
      renderDirectory();
      claimBtn.textContent = `${ICONS.check} Hallway Poster Checked In!`;
      claimBtn.disabled = true;
      claimBtn.style.opacity = "0.6";
      if (AppState.claimedPosters.length === MOVIES.length) {
        SoundFX.fanfare();
        showToast(`${ICONS.trophy} Hallway Passport Complete! All ${MOVIES.length} doors visited!`);
      } else {
        showToast(`${ICONS.ticket} Checked in at ${movie.title}! +50 ${ICONS.ticket}`);
      }
    }
  };

  let playShortcut = document.getElementById("modal-play-game-btn");
    if (!playShortcut) {
      playShortcut = document.createElement("button");
      playShortcut.id = "modal-play-game-btn";
      playShortcut.className = "btn-accent";
      playShortcut.style.marginTop = "8px";
      playShortcut.style.width = "100%";
      playShortcut.style.padding = "12px";
      claimBtn.parentNode.appendChild(playShortcut);
    }

  if (movie.gameId) {
    playShortcut.classList.remove("hidden");
    playShortcut.textContent = `${ICONS.joystick} Play ${movie.title} Game`;
    playShortcut.onclick = () => {
      modal.classList.add("hidden");
      switchTab("arcade");
      window.FlatleyArcade.launch(movie.gameId);
    };
  } else {
    playShortcut.classList.add("hidden");
  }

  // Watch Official Trailer (In-App YouTube Iframe Player)
  let trailerBtn = document.getElementById("modal-trailer-link");
  if (!trailerBtn || trailerBtn.tagName !== "BUTTON") {
    if (trailerBtn) trailerBtn.remove();
    trailerBtn = document.createElement("button");
    trailerBtn.id = "modal-trailer-link";
    trailerBtn.type = "button";
    trailerBtn.className = "btn-secondary";
    trailerBtn.style.width = "100%";
    trailerBtn.style.marginTop = "8px";
    trailerBtn.style.padding = "12px";
    claimBtn.parentNode.appendChild(trailerBtn);
  }

  trailerBtn.textContent = "\u{1F3AC} Watch Official Trailer";
  trailerBtn.onclick = () => {
    SoundFX.click();
    openTrailerModal(movie);
  }; 	
	
  modal.classList.remove("hidden");
}

let _isSpinningRandom = false;
let _lastRandomGameId = null;
let _wheelAngle = 0;
let _wheelRafId = null;

const WHEEL_SLICE_COLORS = [
  "#b81d24", // Crimson
  "#195e3a", // Pine Green
  "#1d4ed8", // Polar Navy
  "#b7791f", // Brass Gold
  "#7c2d12", // Gingerbread
  "#6b21a8", // Holiday Plum
  "#0e7490", // Frosty Teal
];

const WHEEL_GAME_ICONS = {
  skeeball: ICONS.train,
  claw: ICONS.rudolph,
  homealone: ICONS.house,
  diehard: ICONS.diehard,
  mora: ICONS.shield,
  elfsleigh: ICONS.elf,
  trivia: ICONS.trophy,
};

function drawArcadeWheel(angle, flapperKick = 0) {
  const canvas = document.getElementById("arcade-wheel-canvas");
  if (!canvas || !ARCADE_GAMES.length) return;
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const cx = W / 2;
  const cy = H / 2 + 4;
  const R = W / 2 - 14;
  const n = ARCADE_GAMES.length;
  const slice = (Math.PI * 2) / n;

  ctx.clearRect(0, 0, W, H);

  // Outer brass bezel
  ctx.beginPath();
  ctx.arc(cx, cy, R + 5, 0, Math.PI * 2);
  ctx.fillStyle = "#f5c542";
  ctx.fill();

  // Draw pie slices + game icons
  for (let i = 0; i < n; i++) {
    const startA = angle + i * slice;
    const endA = startA + slice;
    const midA = startA + slice / 2;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R, startA, endA);
    ctx.closePath();
    ctx.fillStyle = WHEEL_SLICE_COLORS[i % WHEEL_SLICE_COLORS.length];
    ctx.fill();
    ctx.strokeStyle = "#ffe58f";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Game icon on slice
    const icon = WHEEL_GAME_ICONS[ARCADE_GAMES[i].id] || ICONS.joystick;
    const ix = cx + Math.cos(midA) * (R * 0.64);
    const iy = cy + Math.sin(midA) * (R * 0.64);
    ctx.save();
    ctx.translate(ix, iy);
    ctx.rotate(midA + Math.PI / 2);
    ctx.font = "20px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(icon, 0, 0);
    ctx.restore();

    // Brass arcade peg on rim boundary
    const px = cx + Math.cos(startA) * (R - 2);
    const py = cy + Math.sin(startA) * (R - 2);
    ctx.beginPath();
    ctx.arc(px, py, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }

  // Center gold hub button
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fillStyle = "#1a0a0f";
  ctx.fill();
  ctx.strokeStyle = "#f5c542";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#ffe58f";
  ctx.font = "900 10px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GO", cx, cy + 1);

  // Top arcade pointer flapper (ticks as pegs pass!)
  ctx.save();
  ctx.translate(cx, 6);
  ctx.rotate(flapperKick);
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.lineTo(9, 0);
  ctx.lineTo(0, 20);
  ctx.closePath();
  ctx.fillStyle = "#ff4d4f";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function spinRandomGame() {
  if (_isSpinningRandom || !ARCADE_GAMES.length) return;
  _isSpinningRandom = true;

  const labelEl = document.getElementById("wheel-result-label");
  const btnEl = document.getElementById("spin-random-btn");
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = "\u{1F3A1} Spinning...";
  }
  if (labelEl) {
    labelEl.classList.remove("winner");
    labelEl.textContent = "Round and round it goes...";
  }

  // Pick a random game (avoid repeating the exact previous spin)
  const pool = ARCADE_GAMES.length > 1
    ? ARCADE_GAMES.filter((g) => g.id !== _lastRandomGameId)
    : ARCADE_GAMES;
  const winner = pool[Math.floor(Math.random() * pool.length)];
  const winIdx = ARCADE_GAMES.findIndex((g) => g.id === winner.id);
  _lastRandomGameId = winner.id;

  const n = ARCADE_GAMES.length;
  const slice = (Math.PI * 2) / n;
  const TWO_PI = Math.PI * 2;

  // Compute exact angle that places winning slice under the 12 o'clock pointer
  const targetBase = -Math.PI / 2 - (winIdx + 0.5) * slice;
  const delta = (((targetBase - _wheelAngle) % TWO_PI) + TWO_PI) % TWO_PI;

  // Randomly spin forward (clockwise) or backward (counter-clockwise) like an arcade wheel!
  const dir = Math.random() < 0.5 ? 1 : -1;
  const fullTurns = 4 + Math.floor(Math.random() * 2);
  const totalSpin = dir === 1 ? delta + fullTurns * TWO_PI : (delta - TWO_PI) - fullTurns * TWO_PI;

  const startAngle = _wheelAngle;
  const startTime = performance.now();
  const duration = 2400;
  let lastPegIndex = Math.floor((startAngle + Math.PI / 2) / slice);
  let flapperKick = 0;

  function animate(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const ease = 1 - Math.pow(1 - t, 3.2);
    _wheelAngle = startAngle + totalSpin * ease;

    // Trigger peg click sound & flapper kick on every slice boundary crossing
    const pegIndex = Math.floor((_wheelAngle + Math.PI / 2) / slice);
    if (pegIndex !== lastPegIndex) {
      lastPegIndex = pegIndex;
      flapperKick = dir * -0.32;
      SoundFX.tone(480 + t * 240, 0.035, "triangle", 0.08);
    }
    flapperKick *= 0.82;

    drawArcadeWheel(_wheelAngle, flapperKick);

    if (t < 1) {
      _wheelRafId = requestAnimationFrame(animate);
      return;
    }

    // Landed on winner!
    _wheelAngle = ((_wheelAngle % TWO_PI) + TWO_PI) % TWO_PI;
    drawArcadeWheel(_wheelAngle, 0);
    SoundFX.bell();

    if (labelEl) {
      labelEl.classList.add("winner");
      labelEl.textContent = `${ICONS.sparkle} ${winner.title}`;
    }

    setTimeout(() => {
      _isSpinningRandom = false;
      if (btnEl) {
        btnEl.disabled = false;
        btnEl.textContent = "\u{1F3A1} Spin Random Game";
      }
      window.FlatleyArcade.launch(winner.id);
    }, 850);
  }

  _wheelRafId = requestAnimationFrame(animate);
}

function renderArcade() {
  if (_wheelRafId) cancelAnimationFrame(_wheelRafId);
  _isSpinningRandom = false;

  const container = document.getElementById("arcade-grid");

  const spinnerCard = `
    <div class="random-spin-card">
      <div class="cabinet-header-row" style="width:100%;">
        <span class="cabinet-movie-tag">\u{1F3A1} Mystery Picker</span>
        <span class="best-score-badge">${ARCADE_GAMES.length} Games</span>
      </div>
      <div id="wheel-stage" class="wheel-stage" title="Tap to Spin">
        <canvas id="arcade-wheel-canvas" width="160" height="160"></canvas>
      </div>
      <div id="wheel-result-label" class="wheel-result-label">Tap wheel or button!</div>
      <button id="spin-random-btn" type="button" class="btn-gold-lg" style="margin-top:auto;">
        \u{1F3A1} Spin Random Game
      </button>
    </div>
  `;

  const gameCards = ARCADE_GAMES.map((g) => {
    const best = AppState.highScores[g.id] || 0;
    return `
      <div class="cabinet-card">
        <div class="cabinet-header-row">
          <span class="cabinet-movie-tag">${g.movie}</span>
          <span class="best-score-badge">${ICONS.trophy} Best: ${best}</span>
        </div>
        <h4>${g.title}</h4>
        <p>${g.desc}</p>
        <button class="btn-gold-lg" data-game-id="${g.id}">${ICONS.play} Play Game</button>
      </div>
    `;
  }).join("");

  container.innerHTML = spinnerCard + gameCards;
  drawArcadeWheel(_wheelAngle, 0);

  const spinBtn = document.getElementById("spin-random-btn");
  const wheelStage = document.getElementById("wheel-stage");
  if (spinBtn) spinBtn.addEventListener("click", spinRandomGame);
  if (wheelStage) wheelStage.addEventListener("click", spinRandomGame);

  container.querySelectorAll("button[data-game-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      SoundFX.click();
      window.FlatleyArcade.launch(btn.dataset.gameId);
    });
  });
}

function renderPrizes() {
  const container = document.getElementById("prize-grid");
  container.innerHTML = PRIZES.map((p) => {
    const owned = AppState.ownedPrizes.includes(p.id);
    return `
      <div class="prize-card ${owned ? "owned" : ""}">
        <div class="prize-icon">${p.icon}</div>
        <div class="prize-name">${p.name}</div>
        <div class="prize-movie">${p.movie}</div>
        <button class="${owned ? "btn-secondary" : "btn-accent"}" data-prize-id="${p.id}">
          ${owned ? `${ICONS.sparkle} Owned (Tap!)` : `${ICONS.ticket} ${p.cost} Tickets`}
        </button>
      </div>
    `;
  }).join("");

  container.querySelectorAll("button[data-prize-id]").forEach((btn) => {
    btn.addEventListener("click", () => handlePrizeClick(btn.dataset.prizeId));
  });

  const tabConcessions = document.getElementById("tab-concessions");
  if (tabConcessions && !document.getElementById("kiosk-reset-wrap")) {
    const wrap = document.createElement("div");
    wrap.id = "kiosk-reset-wrap";
    wrap.className = "kiosk-reset-wrap";
    wrap.innerHTML = `
      <button id="kiosk-reset-btn" class="btn-ghost-sm">
        ${ICONS.reset} Reset Tickets & High Scores (Next Guest)
      </button>
    `;
    tabConcessions.appendChild(wrap);
    document.getElementById("kiosk-reset-btn").addEventListener("click", () => {
      if (confirm("Reset tickets, claimed posters, prizes, and high scores on this device?")) {
        AppState.resetAll();
        SoundFX.click();
        showToast(`${ICONS.reset} Ready for the next guest!`);
      }
    });
  }
}

function handlePrizeClick(prizeId) {
  const prize = PRIZES.find((p) => p.id === prizeId);
  if (!prize) return;

  if (AppState.ownedPrizes.includes(prize.id)) {
    if (prize.action === "bell") {
      SoundFX.bell();
      showToast(`${ICONS.bell} An angel just got its wings!`);
    } else if (prize.action === "snow") {
      SoundFX.ticket();
      spawnSnowBurst();
      showToast(`${ICONS.hat} Frosty's Magic Hat summoned snow!`);
    } else {
      SoundFX.click();
      showToast(`${ICONS.sparkle} Enjoying your ${prize.name}!`);
    }
    return;
  }

  if (AppState.spendTickets(prize.cost)) {
    AppState.ownedPrizes.push(prize.id);
    AppState.save();
    SoundFX.fanfare();
    renderPrizes();
    showToast(`${ICONS.trophy} Unlocked ${prize.name}!`);
  } else {
    SoundFX.click();
    showToast(`Need ${prize.cost - AppState.tickets} more ${ICONS.ticket}!`);
  }
}

// 8. SNOWFALL & GRISWOLD EASTER EGG 
function createFlake(isBurst = false) { 
  const flake = document.createElement("div"); 
  flake.className = isBurst ? "snowflake burst-flake" : "snowflake"; 
  flake.textContent = Math.random() < 0.4 ? ICONS.snow : ICONS.bullet; 
  flake.style.left = Math.random() * 100 + "vw"; 
  flake.style.fontSize = (isBurst ? 12 : 10) + Math.random() * 12 + "px"; 
 
  const duration = isBurst ? 3.5 + Math.random() * 3.5 : 6 + Math.random() * 8; 
  flake.style.animationDuration = duration + "s"; 
  flake.style.animationDelay = (isBurst ? Math.random() * 1.4 : Math.random() * 6) + "s"; 
 
  if (isBurst) { 
    flake.style.animationIterationCount = "1"; 
    flake.addEventListener("animationend", () => flake.remove(), { once: true }); 
  } 
  return flake; 
} 
 
function initSnow(count = 24) { 
  const layer = document.getElementById("snow-layer"); 
  layer.innerHTML = ""; 
  for (let i = 0; i < count; i++) { 
    layer.appendChild(createFlake(false)); 
  } 
} 
 
function spawnSnowBurst() { 
  const layer = document.getElementById("snow-layer"); 
  if (!layer) return; 
 
  // Cap active burst flakes so rapid taps stay smooth on phones 
  const activeBurst = layer.querySelectorAll(".burst-flake").length; 
  const toAdd = Math.max(0, Math.min(35, 90 - activeBurst)); 
 
  for (let i = 0; i < toAdd; i++) { 
    layer.appendChild(createFlake(true)); 
  } 
} 

function triggerGriswoldLights() {
  SoundFX.griswold();
  const flash = document.getElementById("griswold-flash");
  flash.classList.add("active");
  setTimeout(() => flash.classList.remove("active"), 450);

  if (!AppState.griswoldClaimed) {
    AppState.griswoldClaimed = true;
    AppState.addTickets(75);
    showToast(`${ICONS.bulb} 25,000 Lights ON! +75 Griswold Bonus ${ICONS.ticket}`);
  } else {
    showToast(`${ICONS.bulb} Drumroll please... Lights are twinkling!`);
  }
}

// 9. NAVIGATION & INITIALIZATION
function switchTab(tabName) {
  SoundFX.click();
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  const target = document.getElementById(`tab-${tabName}`);
  const btn = document.querySelector(`.nav-btn[data-tab="${tabName}"]`);
  if (target) target.classList.add("active");
  if (btn) btn.classList.add("active");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", () => {
  AppState.load();
  updateTicketHUD();
  initSnow();
  renderDirectory();
  renderPosters();
  renderArcade();
  renderPrizes();
  preloadRealPhotos();

  const soundBtn = document.getElementById("sound-toggle");
  soundBtn.textContent = AppState.soundEnabled ? ICONS.soundOn : ICONS.soundOff;
  soundBtn.addEventListener("click", () => {
    AppState.soundEnabled = !AppState.soundEnabled;
    AppState.save();
    soundBtn.textContent = AppState.soundEnabled ? ICONS.soundOn : ICONS.soundOff;
    if (AppState.soundEnabled) SoundFX.click();
  });

  // Welcome screen 4-button direct launchers
  document.querySelectorAll("[data-enter-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      SoundFX.unlock();
      SoundFX.bell();
      document.getElementById("welcome-screen").classList.add("hidden");
      document.getElementById("app-shell").classList.remove("hidden");
      switchTab(btn.dataset.enterTab);
    });
  });

  document.getElementById("frosty-snow-btn").addEventListener("click", () => {
    SoundFX.bell();
    spawnSnowBurst();
    showToast(`${ICONS.frosty} Frosty says Happy Birthday! Snow flurry active!`);
  });
  document.getElementById("griswold-switch-btn").addEventListener("click", triggerGriswoldLights);

  // Easter Egg #1: 1914 Silent Night Truce Chime
  let truceClaimed = localStorage.getItem("flatley_truce_1914") === "1";
  const truceBtn = document.getElementById("truce-chime-btn");
  if (truceBtn) {
    truceBtn.addEventListener("click", () => {
      SoundFX.silentNight();
      spawnSnowBurst();
      if (!truceClaimed) {
        truceClaimed = true;
        localStorage.setItem("flatley_truce_1914", "1");
        AppState.addTickets(75);
        showToast(`${ICONS.candle} Christmas Truce 1914! +75 Bonus ${ICONS.ticket}`);
      } else {
        showToast(`${ICONS.candle} Joyeux No\u00EBl \u2014 Silent Night, Holy Night.`);
      }
    });
  }

  // Easter Egg #2: Secret 3-Tap on the Top-Left Theater Title
  let titleTaps = 0;
  let secretClaimed = localStorage.getItem("flatley_secret_1914") === "1";
  const brandTitle = document.querySelector(".brand-title");
  if (brandTitle) {
    brandTitle.style.cursor = "pointer";
    brandTitle.addEventListener("click", () => {
      titleTaps++;
      if (titleTaps >= 3) {
        titleTaps = 0;
        SoundFX.fanfare();
        if (!secretClaimed) {
          secretClaimed = true;
          localStorage.setItem("flatley_secret_1914", "1");
          AppState.addTickets(100);
          showToast(`${ICONS.dove} Secret 1914 Peace Easter Egg! +100 ${ICONS.ticket}`);
        } else {
          showToast(`${ICONS.dove} Peace on Earth \u2014 Joyeux No\u00EBl!`);
        }
      }
    });
  }
	
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("close-poster-modal").addEventListener("click", () => {
    document.getElementById("poster-modal").classList.add("hidden");
  });
  document.getElementById("poster-modal").addEventListener("click", (e) => {
    if (e.target.id === "poster-modal") e.target.classList.add("hidden");
  });
  document.getElementById("exit-game-btn").addEventListener("click", () => {
    SoundFX.click();
    window.FlatleyArcade.stop();
  });
	
  // Universal Offline Pack Downloader (Caches all code + loaded poster photos)
  const offlineBtn = document.getElementById("offline-download-btn");
  if (offlineBtn) {
    const OFFLINE_CACHE = "flatley-theater-offline-v1";
    const CORE_FILES = [
      "./",
      "./index.html",
      "./css/style.css",
      "./js/app.js",
      "./js/prizes.js",
      "./js/photobooth.js",
      "./js/games/skeeball.js",
      "./js/games/claw.js",
      "./js/games/homealone.js",
      "./js/games/diehard.js",
      "./js/games/mora.js",
      "./js/games/elfsleigh.js",
    ];

    if (localStorage.getItem("flatley_offline_ready") === "1") {
      offlineBtn.textContent = "\u2713 Ready for Offline Play (Tap to Refresh)";
      offlineBtn.style.borderColor = "#6ee7b7";
      offlineBtn.style.color = "#6ee7b7";
    }

    offlineBtn.addEventListener("click", async () => {
      SoundFX.click();

      if (!("caches" in window) || !("serviceWorker" in navigator)) {
        showToast("Offline download requires HTTPS (GitHub Pages).");
        return;
      }

      offlineBtn.disabled = true;
      offlineBtn.textContent = "\u23F3 Saving app & posters for offline...";

      try {
        // Ensure service worker is registered
        await navigator.serviceWorker.register("./sw.js");

        // Combine core files + all verified poster images in ./assets/
        const posterUrls = Array.from(verifiedPhotos.values());
        const allUrls = [...new Set([...CORE_FILES, ...posterUrls])];

        const cache = await caches.open(OFFLINE_CACHE);
        let saved = 0;

        for (const url of allUrls) {
          try {
            const res = await fetch(url, { cache: "reload" });
            if (res && res.ok) {
              await cache.put(url, res);
              saved++;
              offlineBtn.textContent = `\u23F3 Saving offline (${saved}/${allUrls.length})...`;
            }
          } catch (_) {}
        }

        localStorage.setItem("flatley_offline_ready", "1");
        offlineBtn.textContent = `\u2713 Ready for Offline Play (${saved} files saved)`;
        offlineBtn.style.borderColor = "#6ee7b7";
        offlineBtn.style.color = "#6ee7b7";
        SoundFX.ticket();
        showToast("\u2713 Saved! Games, Passport & Photo Booth now work offline!");
      } catch (err) {
        offlineBtn.textContent = "\u2B07\uFE0F Download Failed — Tap to Retry";
      } finally {
        offlineBtn.disabled = false;
      }
    });
  }	
});
