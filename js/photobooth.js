/* ============================================================================
   FLATLEY HOLIDAY MOVIE THEATER -- 5-PHOTO FILMSTRIP BOOTH (UX POLISHED)
   Top-to-Bottom 3-Step Flow | Skins Next to Finished Reel | 100% ASCII-Safe
   ============================================================================ */

(function () {
  const MAX_PHOTOS = 5;
  const PB_ICONS = {
    cinema: "\u{1F3AC}",
    frosty: "\u26C4",
    snow: "\u2744\uFE0F",
    tree: "\u{1F384}",
    pine: "\u{1F332}",
    candy: "\u{1F36C}",
    train: "\u{1F682}",
    cookie: "\u{1F36A}",
    bulb: "\u{1F4A1}",
    camera: "\u{1F4F8}",
    camBtn: "\u{1F4F7}",
    film: "\u{1F39E}\uFE0F",
    flip: "\u{1F504}",
    trash: "\u{1F5D1}\uFE0F",
    phone: "\u{1F4F1}",
    download: "\u2B07\uFE0F",
    share: "\u{1F4E4}",
    sparkle: "\u2728",
    palette: "\u{1F3A8}",
  };

  const THEMES = {
    cinema: {
      name: "35mm Classic",
      bg: "#111114",
      border: "#f5c542",
      sprocket: "#f4f1ea",
      text: "#f5c542",
      subtext: "#d6d1c7",
      decor: PB_ICONS.cinema,
    },
    frosty: {
      name: "Frosty Snow",
      bg: "#0e2942",
      border: "#a8dcff",
      sprocket: "#e6f5ff",
      text: "#ffffff",
      subtext: "#a8dcff",
      decor: PB_ICONS.snow,
    },
    holiday: {
      name: "Holiday Gold",
      bg: "#5c1018",
      border: "#f5c542",
      sprocket: "#ffe8a3",
      text: "#ffe58f",
      subtext: "#ffd6d9",
      decor: PB_ICONS.tree,
    },
    peppermint: {
      name: "Candy Cane",
      bg: "#a61420",
      border: "#ffffff",
      sprocket: "#ffffff",
      text: "#ffffff",
      subtext: "#ffd9dc",
      decor: PB_ICONS.candy,
    },
    evergreen: {
      name: "North Pole Pine",
      bg: "#0e3820",
      border: "#f5c542",
      sprocket: "#dcfce7",
      text: "#ffe58f",
      subtext: "#bbf7d0",
      decor: PB_ICONS.pine,
    },
    polar: {
      name: "Polar Midnight",
      bg: "#08142e",
      border: "#f5c542",
      sprocket: "#cfe8ff",
      text: "#ffe58f",
      subtext: "#9bd4ff",
      decor: PB_ICONS.train,
    },
    gingerbread: {
      name: "Gingerbread",
      bg: "#4a2713",
      border: "#fff4e0",
      sprocket: "#fde6c4",
      text: "#fff4e0",
      subtext: "#f7c98b",
      decor: PB_ICONS.cookie,
    },
    griswold: {
      name: "25,000 Lights",
      bg: "#1b0d36",
      border: "#00f5d4",
      sprocket: "#fee440",
      text: "#fee440",
      subtext: "#7ef9e8",
      decor: PB_ICONS.bulb,
    },
  };

  let stream = null;
  let facingMode = "user";
  let selectedTheme = "cinema";
  let capturedPhotos = [];
  let isCapturing = false;
  let stripDataUrl = null;
  let stripBlob = null;
  let rewardGiven = false;

  function initPhotoBooth() {
    const root = document.getElementById("photobooth-root");
    if (!root) return;

    root.className = "pb-container";
    root.innerHTML = `
      <!-- Clear Top Instructions -->
      <div class="pb-guide-box">
        <div class="pb-step-label">${PB_ICONS.film} How the Photo Booth Works</div>
        <div><strong>1.</strong> Tap <strong>Turn On Live Camera</strong> (or upload 5 photos from your phone).</div>
        <div><strong>2.</strong> Tap <strong>Start 5-Photo Reel</strong> &mdash; it counts down 3-2-1 for each pose.</div>
        <div><strong>3.</strong> Pick your <strong>Photo Reel Skin</strong> below your finished strip, then Save or Share!</div>
      </div>

      <!-- Step 1 & 2: Camera Viewport -->
      <div class="pb-stage">
        <video id="pb-video" class="mirrored hidden" autoplay playsinline muted></video>
        <div id="pb-camera-off" class="pb-camera-off">
          <div style="font-size:2.4rem;margin-bottom:6px;">${PB_ICONS.camera}${PB_ICONS.film}</div>
          <strong>Camera Preview Off</strong>
          <p style="margin-top:4px;font-size:0.86rem;">
            Tap <strong>Turn On Live Camera</strong> below to preview your pose before starting the 5-shot countdown.
          </p>
          <p style="margin-top:6px;font-size:0.78rem;color:var(--gold-soft);">
            Tip: If your browser asks which lens, pick the first Front Camera and tap Allow.
          </p>
        </div>
        <div id="pb-countdown" class="pb-countdown hidden">
          <small id="pb-shot-label">SHOT 1 OF 5</small>
          <span id="pb-count-num">3</span>
        </div>
        <div id="pb-flash" class="pb-flash"></div>
      </div>

      <!-- 5-Shot Progress Strip -->
      <div id="pb-slots" class="pb-slots">
        <div class="pb-slot">1</div>
        <div class="pb-slot">2</div>
        <div class="pb-slot">3</div>
        <div class="pb-slot">4</div>
        <div class="pb-slot">5</div>
      </div>

      <!-- Primary Controls -->
      <div class="pb-actions">
        <button id="pb-start-cam-btn" class="btn-gold-lg full-span">
          ${PB_ICONS.camBtn} Turn On Live Camera
        </button>
        <button id="pb-shoot-btn" class="btn-gold-lg full-span hidden">
          ${PB_ICONS.cinema} Start 5-Photo Reel (Auto)
        </button>
        <button id="pb-flip-btn" class="btn-secondary hidden">
          ${PB_ICONS.flip} Flip Camera
        </button>
        <button id="pb-reset-btn" class="btn-secondary hidden">
          ${PB_ICONS.trash} Clear / Retake
        </button>
        <label class="btn-accent full-span" style="text-align:center;cursor:pointer;">
          ${PB_ICONS.phone} Or Snap / Upload from Phone (<span id="pb-upload-count">0</span>/5)
          <input id="pb-file-input" type="file" accept="image/*" capture="user" multiple hidden />
        </label>
      </div>

      <!-- Step 3: Finished Photo Reel + Skins Right Next to the Preview! -->
      <div id="pb-result-card" class="pb-result-card hidden">
        <h3 style="color:var(--gold);">${PB_ICONS.film} Your Flatley Holiday Photo Reel!</h3>

        <div style="width:100%;">
          <div class="pb-step-label" style="text-align:center;margin-bottom:6px;">
            ${PB_ICONS.palette} Swipe &amp; Tap to Switch Photo Reel Skin
          </div>
          <div class="pb-theme-bar">
            <button class="pb-theme-btn active" data-theme="cinema">${PB_ICONS.cinema} 35mm Classic</button>
            <button class="pb-theme-btn" data-theme="frosty">${PB_ICONS.frosty} Frosty Snow</button>
            <button class="pb-theme-btn" data-theme="holiday">${PB_ICONS.tree} Holiday Gold</button>
            <button class="pb-theme-btn" data-theme="peppermint">${PB_ICONS.candy} Candy Cane</button>
            <button class="pb-theme-btn" data-theme="evergreen">${PB_ICONS.pine} North Pole Pine</button>
            <button class="pb-theme-btn" data-theme="polar">${PB_ICONS.train} Polar Midnight</button>
            <button class="pb-theme-btn" data-theme="gingerbread">${PB_ICONS.cookie} Gingerbread</button>
            <button class="pb-theme-btn" data-theme="griswold">${PB_ICONS.bulb} 25,000 Lights</button>
          </div>
        </div>

        <img id="pb-strip-preview" alt="Flatley Holiday Movie Theater 5-Photo Filmstrip" />

        <div class="pb-actions" style="width:100%;">
          <button id="pb-download-btn" class="btn-gold-lg">${PB_ICONS.download} Download PNG</button>
          <button id="pb-share-btn" class="btn-accent">${PB_ICONS.share} Share to Family</button>
        </div>
        <p style="font-size:0.78rem;color:var(--text-muted);">
          100% private &mdash; photos are created directly on your device.
        </p>
      </div>
    `;

    bindEvents();

    if (window.location.hash === "#photobooth") {
      const enterBtn = document.getElementById("enter-theater-btn");
      if (enterBtn) enterBtn.click();
      const pbNav = document.querySelector('.nav-btn[data-tab="photobooth"]');
      if (pbNav) pbNav.click();
    }
  }

  function bindEvents() {
    document.querySelectorAll(".pb-theme-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".pb-theme-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        selectedTheme = btn.dataset.theme;
        if (window.FlatleyArcade) window.FlatleyArcade.sound.click();
        if (capturedPhotos.length === MAX_PHOTOS) buildFilmstrip(false);
      });
    });

    document.getElementById("pb-start-cam-btn").addEventListener("click", startCamera);
    document.getElementById("pb-flip-btn").addEventListener("click", flipCamera);
    document.getElementById("pb-shoot-btn").addEventListener("click", runFiveShotSequence);
    document.getElementById("pb-reset-btn").addEventListener("click", resetRoll);
    document.getElementById("pb-file-input").addEventListener("change", handleFileUpload);
    document.getElementById("pb-download-btn").addEventListener("click", downloadStrip);
    document.getElementById("pb-share-btn").addEventListener("click", shareStrip);

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.tab !== "photobooth") stopCamera();
      });
    });
  }

  async function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("Live camera isn't available in this browser. Use 'Or Snap / Upload from Phone' below!");
      return;
    }

    stopCamera();
    try {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { exact: facingMode }, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
      } catch (_) {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
      }

      const video = document.getElementById("pb-video");
      video.srcObject = stream;
      video.classList.toggle("mirrored", facingMode === "user");
      video.classList.remove("hidden");

      document.getElementById("pb-camera-off").classList.add("hidden");
      document.getElementById("pb-start-cam-btn").classList.add("hidden");
      document.getElementById("pb-shoot-btn").classList.remove("hidden");
      document.getElementById("pb-flip-btn").classList.remove("hidden");
      document.getElementById("pb-reset-btn").classList.remove("hidden");
    } catch (err) {
      alert("Camera permission was blocked or unavailable. You can still use 'Or Snap / Upload from Phone' below!");
    }
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
    const video = document.getElementById("pb-video");
    if (video) {
      video.srcObject = null;
      video.classList.add("hidden");
    }
    const offMsg = document.getElementById("pb-camera-off");
    if (offMsg) offMsg.classList.remove("hidden");
    const startBtn = document.getElementById("pb-start-cam-btn");
    if (startBtn) startBtn.classList.remove("hidden");
    const shootBtn = document.getElementById("pb-shoot-btn");
    if (shootBtn) shootBtn.classList.add("hidden");
    const flipBtn = document.getElementById("pb-flip-btn");
    if (flipBtn) flipBtn.classList.add("hidden");
  }

  function flipCamera() {
    facingMode = facingMode === "user" ? "environment" : "user";
    startCamera();
  }

  async function runFiveShotSequence() {
    if (isCapturing || !stream) return;
    isCapturing = true;
    capturedPhotos = [];
    updateSlotsUI();
    document.getElementById("pb-result-card").classList.add("hidden");

    const shootBtn = document.getElementById("pb-shoot-btn");
    shootBtn.disabled = true;
    shootBtn.textContent = `${PB_ICONS.camera} Strike a Pose...`;

    const cdOverlay = document.getElementById("pb-countdown");
    const cdNum = document.getElementById("pb-count-num");
    const cdLabel = document.getElementById("pb-shot-label");
    cdOverlay.classList.remove("hidden");

    for (let i = 1; i <= MAX_PHOTOS; i++) {
      cdLabel.textContent = `SHOT ${i} OF ${MAX_PHOTOS}`;
      for (let sec = 3; sec >= 1; sec--) {
        cdNum.textContent = sec;
        if (window.FlatleyArcade) window.FlatleyArcade.sound.tone(520, 0.08, "sine", 0.1);
        await sleep(750);
      }
      cdNum.textContent = PB_ICONS.sparkle;
      triggerFlash();
      const img = await captureVideoFrame();
      capturedPhotos.push(img);
      updateSlotsUI();
      await sleep(450);
    }

    cdOverlay.classList.add("hidden");
    shootBtn.disabled = false;
    shootBtn.textContent = `${PB_ICONS.cinema} Start New 5-Photo Reel`;
    isCapturing = false;

    buildFilmstrip(true);
  }

  function captureVideoFrame() {
    return new Promise((resolve) => {
      const video = document.getElementById("pb-video");
      const tempCanvas = document.createElement("canvas");
      const targetW = 800;
      const targetH = 600;
      tempCanvas.width = targetW;
      tempCanvas.height = targetH;
      const ctx = tempCanvas.getContext("2d");

      const vw = video.videoWidth || 800;
      const vh = video.videoHeight || 600;
      const targetRatio = targetW / targetH;
      const videoRatio = vw / vh;

      let sx = 0, sy = 0, sw = vw, sh = vh;
      if (videoRatio > targetRatio) {
        sw = vh * targetRatio;
        sx = (vw - sw) / 2;
      } else {
        sh = vw / targetRatio;
        sy = (vh - sh) / 2;
      }

      if (facingMode === "user") {
        ctx.translate(targetW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(video, sx, sy, sw, sh, 0, 0, targetW, targetH);

      const img = new Image();
      img.onload = () => resolve(img);
      img.src = tempCanvas.toDataURL("image/jpeg", 0.92);
    });
  }

  async function handleFileUpload(e) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    for (const file of files) {
      if (capturedPhotos.length >= MAX_PHOTOS) break;
      const img = await loadFileAsImage(file);
      capturedPhotos.push(img);
    }

    e.target.value = "";
    updateSlotsUI();
    document.getElementById("pb-reset-btn").classList.remove("hidden");

    if (capturedPhotos.length === MAX_PHOTOS) {
      buildFilmstrip(true);
    }
  }

  function loadFileAsImage(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function updateSlotsUI() {
    const slots = document.querySelectorAll("#pb-slots .pb-slot");
    slots.forEach((slot, idx) => {
      if (capturedPhotos[idx]) {
        slot.innerHTML = `<img src="${capturedPhotos[idx].src}" alt="Shot ${idx + 1}" />`;
      } else {
        slot.textContent = idx + 1;
      }
    });
    const counter = document.getElementById("pb-upload-count");
    if (counter) counter.textContent = capturedPhotos.length;
  }

  function buildFilmstrip(shouldScroll = true) {
    const t = THEMES[selectedTheme];
    const stripW = 720;
    const photoW = 540;
    const photoH = 405;
    const headerH = 150;
    const footerH = 115;
    const gap = 26;
    const stripH = headerH + MAX_PHOTOS * photoH + (MAX_PHOTOS - 1) * gap + footerH;

    const canvas = document.createElement("canvas");
    canvas.width = stripW;
    canvas.height = stripH;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = t.bg;
    ctx.fillRect(0, 0, stripW, stripH);

    ctx.fillStyle = t.sprocket;
    const holeW = 28;
    const holeH = 38;
    for (let y = 30; y < stripH - 30; y += 64) {
      roundRect(ctx, 24, y, holeW, holeH, 6);
      roundRect(ctx, stripW - 24 - holeW, y, holeW, holeH, 6);
    }

    ctx.textAlign = "center";
    ctx.fillStyle = t.text;
    ctx.font = "900 30px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText(`${t.decor} FLATLEY HOLIDAY THEATER ${t.decor}`, stripW / 2, 68);

    ctx.fillStyle = t.subtext;
    ctx.font = "700 18px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText("CNATRA HQ  \u2022  N7 TRAINING DEPT", stripW / 2, 104);

    const xOffset = (stripW - photoW) / 2;
    capturedPhotos.slice(0, MAX_PHOTOS).forEach((img, idx) => {
      const yOffset = headerH + idx * (photoH + gap);

      ctx.fillStyle = t.border;
      ctx.fillRect(xOffset - 5, yOffset - 5, photoW + 10, photoH + 10);

      const ir = img.width / img.height;
      const tr = photoW / photoH;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (ir > tr) {
        sw = img.height * tr;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / tr;
        sy = (img.height - sh) / 2;
      }

      ctx.drawImage(img, sx, sy, sw, sh, xOffset, yOffset, photoW, photoH);

      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(xOffset + photoW - 44, yOffset + photoH - 28, 38, 22);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 13px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`0${idx + 1}A`, xOffset + photoW - 25, yOffset + photoH - 13);
    });

    const footerY = stripH - 58;
    ctx.textAlign = "center";
    ctx.fillStyle = t.text;
    ctx.font = "800 20px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    ctx.fillText("GOING TO THE MOVIES \u2014 CHRISTMAS STYLE", stripW / 2, footerY);

    ctx.fillStyle = t.subtext;
    ctx.font = "600 16px -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
    const dateLabel = new Date().toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
    ctx.fillText(`${PB_ICONS.snow} ${dateLabel.toUpperCase()} ${PB_ICONS.snow}`, stripW / 2, footerY + 28);

    stripDataUrl = canvas.toDataURL("image/png");
    canvas.toBlob((b) => (stripBlob = b), "image/png");

    const previewImg = document.getElementById("pb-strip-preview");
    previewImg.src = stripDataUrl;

    const resultCard = document.getElementById("pb-result-card");
    resultCard.classList.remove("hidden");
    if (shouldScroll) {
      resultCard.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.FlatleyArcade) {
        window.FlatleyArcade.sound.bell();
        if (!rewardGiven) {
          rewardGiven = true;
          window.FlatleyArcade.addTickets(100);
        }
      }
    }
  }

  function downloadStrip() {
    if (!stripDataUrl) return;
    const link = document.createElement("a");
    link.download = `Flatley-Holiday-PhotoRoll-${Date.now()}.png`;
    link.href = stripDataUrl;
    link.click();
  }

  async function shareStrip() {
    if (!stripBlob) return downloadStrip();
    const file = new File([stripBlob], "Flatley-Holiday-PhotoRoll.png", {
      type: "image/png",
    });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          title: "Flatley Holiday Movie Theater Photo Roll",
          text: `Greetings from the CNATRA HQ N7 Holiday Movie Theater! ${PB_ICONS.cinema}${PB_ICONS.tree}`,
          files: [file],
        });
      } catch (_) {}
    } else {
      downloadStrip();
      alert("Photo Roll downloaded! You can now attach it to a text or email.");
    }
  }

  function resetRoll() {
    capturedPhotos = [];
    stripDataUrl = null;
    stripBlob = null;
    updateSlotsUI();
    document.getElementById("pb-result-card").classList.add("hidden");
    if (window.FlatleyArcade) window.FlatleyArcade.sound.click();
  }

  function triggerFlash() {
    if (window.FlatleyArcade) window.FlatleyArcade.sound.tone(920, 0.08, "triangle", 0.14);
    const flash = document.getElementById("pb-flash");
    flash.classList.add("active");
    setTimeout(() => flash.classList.remove("active"), 180);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  document.addEventListener("DOMContentLoaded", initPhotoBooth);
})();
