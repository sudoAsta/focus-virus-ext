// content.js
// Runs at document_start. If focusMode is ON, this script injects a full-screen overlay
// that mimics the dramatic virus page. It listens for storage changes and provides a
// "CURE VIRUS" button that dismisses the local overlay.

(function () {
  "use strict";
  const LOG = (...args) => {
    try {
      console.log("[Focus Virus Mode]", ...args);
    } catch (e) {}
  };
  const OVERLAY_ID = "focus-virus-overlay";
  let cureCountdownTimer = null;
  let challengeTimer = null;
  let challengeInterval = null;

  // Create and inject the overlay DOM if not present
  function createOverlay() {
    if (document.getElementById(OVERLAY_ID)) {
      LOG("Overlay already exists, skipping creation");
      return;
    }

    // Build overlay container
    const overlay = document.createElement("div");
    overlay.id = OVERLAY_ID;
    overlay.style.position = "fixed";
    overlay.style.inset = "0";
    overlay.style.zIndex = "2147483647"; // very high
    overlay.style.background =
      "radial-gradient(ellipse at center, #1a0000 0%, #0b0000 60%)";
    overlay.style.color = "#ffd7d7";
    overlay.style.display = "flex";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.padding = "32px";
    overlay.style.boxSizing = "border-box";
    overlay.style.overflow = "hidden";
    overlay.style.backdropFilter = "none";
    overlay.style.touchAction = "none";

    // Insert styles and markup (self-contained)
    overlay.innerHTML = `
      <style>
        /* Scoped styles for overlay */
        #${OVERLAY_ID} { font-family: Inter, system-ui, -apple-system, Roboto, 'Helvetica Neue', Arial, sans-serif; }
        #${OVERLAY_ID} * { box-sizing: border-box; }
        #${OVERLAY_ID} .panel{ width:100%; max-width:1100px; background: linear-gradient(180deg, rgba(255,0,0,0.03), rgba(0,0,0,0.25)); border-radius:12px; padding:34px; box-shadow:0 20px 80px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.02); border:1px solid rgba(255,0,0,0.08); display:grid; grid-template-columns:1fr 420px; gap:30px; align-items:center; position:relative; overflow:visible }
        #${OVERLAY_ID} .title{ font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, 'Roboto Mono', 'Segoe UI Mono', monospace; font-size:34px; letter-spacing:2px; color:#ff6b6b; text-transform:uppercase; margin:0 0 12px 0; position:relative; text-shadow:0 0 18px rgba(255,80,80,0.18), 0 2px 0 rgba(0,0,0,0.6); display:inline-block; animation:blink 1.2s infinite steps(2); }
        @keyframes blink{0%,40%{opacity:1}50%{opacity:0.12}60%{opacity:1}100%{opacity:1}}
        #${OVERLAY_ID} .title.glitch{position:relative}
        #${OVERLAY_ID} .title.glitch::before, #${OVERLAY_ID} .title.glitch::after{content:attr(data-text);position:absolute;left:0;top:0;width:100%;overflow:hidden;clip-path:rect(0,9999px,0,0);}
        #${OVERLAY_ID} .title.glitch::before{left:2px;text-shadow:-6px 0 #9f0000;animation:glitchTop 2.5s infinite linear}
        #${OVERLAY_ID} .title.glitch::after{left:-2px;text-shadow:6px 0 #ff9b9b;animation:glitchBottom 3s infinite linear}
        @keyframes glitchTop{0%{clip-path:rect(0,9999px,0,0)}10%{clip-path:rect(0,9999px,60px,0)}20%{clip-path:rect(10px,9999px,40px,0)}30%{clip-path:rect(0,9999px,70px,0)}40%{clip-path:rect(40px,9999px,80px,0)}100%{clip-path:rect(0,9999px,0,0)}}
        @keyframes glitchBottom{0%{clip-path:rect(0,9999px,0,0)}8%{clip-path:rect(50px,9999px,90px,0)}18%{clip-path:rect(10px,9999px,40px,0)}28%{clip-path:rect(60px,9999px,110px,0)}60%{clip-path:rect(0,9999px,0,0)}100%{clip-path:rect(0,9999px,0,0)}}

        #${OVERLAY_ID} .subtitle{font-size:13px;color:#ffdede;margin:6px 0 18px 0}
        #${OVERLAY_ID} .warnings{display:flex;flex-direction:column;gap:10px}
        #${OVERLAY_ID} .warn{background:linear-gradient(90deg, rgba(255,0,0,0.06), rgba(0,0,0,0.12));padding:14px 16px;border-radius:10px;border:1px solid rgba(255,0,0,0.06);font-weight:700;display:flex;align-items:center;gap:12px}
        #${OVERLAY_ID} .warn h3{margin:0;font-size:15px;color:#ff6b6b}
        #${OVERLAY_ID} .warn p{margin:0;color:rgba(255,255,255,0.95);font-weight:600}
        #${OVERLAY_ID} .big-stats{display:flex;gap:14px;margin-top:12px}
        #${OVERLAY_ID} .stat{flex:1;padding:14px;border-radius:10px;background:rgba(0,0,0,0.2);border:1px solid rgba(255,255,255,0.03);text-align:center}
        #${OVERLAY_ID} .stat .num{font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, 'Roboto Mono', 'Segoe UI Mono', monospace; font-size:28px;color:#ff2b2b;font-weight:800}
        #${OVERLAY_ID} .stat .label{font-size:12px;color:#ffdede;margin-top:6px}

        #${OVERLAY_ID} .right{padding:8px 12px;display:flex;flex-direction:column;align-items:stretch;gap:18px}
        #${OVERLAY_ID} .progress-wrap{background:rgba(255,255,255,0.03);padding:16px;border-radius:10px;border:1px solid rgba(255,0,0,0.06)}
        #${OVERLAY_ID} .prog-label{font-size:12px;color:#ffdede;margin-bottom:8px;font-weight:700}
        #${OVERLAY_ID} .progress{height:18px;background:rgba(0,0,0,0.4);border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,0.02)}
        #${OVERLAY_ID} .progress > i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#ff2b2b,#ff9a9a);box-shadow:0 6px 18px rgba(255,20,20,0.12) inset; transition: width 220ms linear, background 220ms linear }
        #${OVERLAY_ID} .progress-meta{display:flex;justify-content:space-between;font-size:12px;color:#ffcfcf;margin-top:8px}
        #${OVERLAY_ID} .ticker{height:26px;overflow:hidden;position:relative}
        #${OVERLAY_ID} .ticker ul{list-style:none;padding:0;margin:0;position:absolute;animation:tick 8s linear infinite}
        #${OVERLAY_ID} .ticker li{height:26px;display:flex;align-items:center;gap:12px;color:#fff;font-weight:700}
        @keyframes tick{0%{top:0}25%{top:-26px}50%{top:-52px}75%{top:-78px}100%{top:0}}

        #${OVERLAY_ID} .roast{font-size:14px;color:#ffdede;margin-top:12px;font-weight:800;text-align:center}

        #${OVERLAY_ID} .cure{ padding:18px;border-radius:14px;border:0;font-weight:900;font-size:16px;background:linear-gradient(180deg,#39d98a,#1fb86a);color:#02220f;cursor:pointer;box-shadow:0 12px 40px rgba(0,0,0,0.6),0 6px 20px rgba(30,200,120,0.12);transition:transform .12s ease; }
        #${OVERLAY_ID} .cure:disabled{ cursor:not-allowed; filter:saturate(.55); opacity:.72; }
        #${OVERLAY_ID} .cure:active{ transform:translateY(2px) scale(.997) }
        #${OVERLAY_ID} .challenge{display:none;background:rgba(0,0,0,0.28);border:1px solid rgba(255,0,0,0.08);border-radius:10px;padding:14px;min-height:118px;position:relative;overflow:hidden}
        #${OVERLAY_ID} .challenge.active{display:block}
        #${OVERLAY_ID} .challenge-title{font-weight:900;color:#ffdede;font-size:14px;margin-bottom:10px}
        #${OVERLAY_ID} .challenge-input{width:100%;padding:12px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);background:rgba(0,0,0,0.45);color:#fff;font-weight:700;outline:none}
        #${OVERLAY_ID} .challenge-input:focus{border-color:rgba(57,217,138,0.7)}
        #${OVERLAY_ID} .challenge-move{position:absolute;left:14px;top:54px;padding:10px 14px;border:0;border-radius:8px;background:linear-gradient(180deg,#ff8a8a,#ff3b30);color:#180000;font-weight:900;cursor:pointer}
        #${OVERLAY_ID} .challenge-count{font-size:12px;color:#ffcfcf;margin-top:48px;font-weight:700}
        #${OVERLAY_ID} .challenge-scan{height:14px;background:rgba(0,0,0,0.5);border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.04)}
        #${OVERLAY_ID} .challenge-scan > i{display:block;height:100%;width:0%;background:linear-gradient(90deg,#ff2b2b,#39d98a);transition:width 100ms linear}

        #${OVERLAY_ID} .fun{font-size:12px;color:#ffdede;opacity:0.95;margin-top:8px}
        #${OVERLAY_ID} .scanlines{ position:absolute; inset:0; pointer-events:none; background-image:repeating-linear-gradient(180deg, rgba(255,0,0,0.02) 0px, rgba(255,0,0,0.02) 1px, transparent 1px, transparent 3px); mix-blend-mode:overlay }

        /* Close button */
        #${OVERLAY_ID} .close-x{ position: absolute; top: 12px; right: 12px; background: rgba(0,0,0,0.5); color: #fff; border:0; width:36px; height:36px; border-radius:50%; font-weight:900; font-size:16px; cursor:pointer; z-index:2147483650 }
        #${OVERLAY_ID} .close-x:active{ transform: translateY(1px) }

        /* initial gentle entrance shake */
        @keyframes entranceShake{ 0%{ transform: translateY(-6px) rotate(-0.6deg) } 30%{ transform: translateY(4px) rotate(0.3deg) } 60%{ transform: translateY(-3px) rotate(-0.2deg) } 100%{ transform: translateY(0) rotate(0) } }
        #${OVERLAY_ID} .shake{ animation: entranceShake 700ms ease-out }

        /* small confetti canvas sits above panel */
        #${OVERLAY_ID} canvas.confetti-canvas{ position:absolute; inset:0; pointer-events:none; z-index:2147483655 }

        /* Responsive */
        @media (max-width:920px){ #${OVERLAY_ID} .panel{ grid-template-columns:1fr; padding:18px } #${OVERLAY_ID} .right{ order:2 } #${OVERLAY_ID} .left{ order:1 } }
      </style>

      <button class="close-x" aria-label="Close overlay">✕</button>

      <div class="panel shake" role="dialog" aria-label="Fake virus takeover">
        <div class="left">
          <h1 class="title glitch" data-text="SOCIAL MEDIA VIRUS DETECTED">SOCIAL MEDIA VIRUS DETECTED</h1>
          <div class="subtitle">Your attention streams have been infected. Immediate action recommended.</div>

          <div class="warnings">
            <div class="warn"><h3>Focus COMPROMISED</h3><p>Attention vectors: infinite scroll, autoplay, dopamine triggers</p></div>
            <div class="warn"><h3>Doom-scrolling detected</h3><p>Pattern signature: doom-scroll-v3.7 — quarantine suggested</p></div>
            <div class="warn"><h3>Productivity: 0%</h3><p>Estimated time wasted: dangerously high</p></div>
          </div>

          <div class="big-stats" aria-hidden="true">
            <div class="stat"><div class="num" id="fv-statProd">0%</div><div class="label">Productivity</div></div>
            <div class="stat"><div class="num" id="fv-statScroll">∞</div><div class="label">Scroll Depth</div></div>
            <div class="stat"><div class="num" id="fv-statMood">-12</div><div class="label">Mood Index</div></div>
          </div>

          <div class="roast" id="fv-roast">Analyzing... your dopamine receptors are on the fritz.</div>
        </div>

        <div class="right">
          <div class="progress-wrap">
            <div class="prog-label">Scanning your focus...</div>
            <div class="progress" aria-hidden="true"><i id="fv-bar"></i></div>
            <div class="progress-meta"><span id="fv-progPercent">0%</span><span id="fv-progHint">Status: Compromised</span></div>
            <div style="height:8px"></div>
            <div class="ticker" aria-hidden="true">
              <ul>
                <li>Warning: Attention leak detected</li>
                <li>Alert: Notifications amplifying</li>
                <li>Notice: Autoplay sequence initiated</li>
                <li>Info: You were nearly productive 3 hours ago</li>
              </ul>
            </div>
          </div>

          <div id="fv-challenge" class="challenge" aria-live="polite"></div>
          <button id="fv-cureBtn" class="cure" aria-label="Cure the virus" disabled>CURE AVAILABLE IN 10s</button>
          <div class="fun">Tip: If the "CURE VIRUS" button doesn't work, try taking a deep breath, closing the tab, and going for a walk. Or press the big green button again — science!</div>
        </div>
      </div>

      <div class="scanlines" aria-hidden="true"></div>
      <canvas class="confetti-canvas" id="fv-confetti-canvas"></canvas>
    `;

    // Append overlay at the top of documentElement so it displays even before body loads
    try {
      (document.documentElement || document.body || document).appendChild(
        overlay,
      );
    } catch (e) {
      LOG(
        "Failed to append overlay immediately, will retry on DOMContentLoaded",
        e,
      );
      document.addEventListener(
        "DOMContentLoaded",
        () => {
          try {
            (document.body || document.documentElement).appendChild(overlay);
          } catch (err) {
            LOG("Second append attempt failed", err);
          }
        },
        { once: true },
      );
    }

    // Wire up interactions and animation logic
    try {
      const bar = overlay.querySelector("#fv-bar");
      const pct = overlay.querySelector("#fv-progPercent");
      const hint = overlay.querySelector("#fv-progHint");
      const statProd = overlay.querySelector("#fv-statProd");
      const statScroll = overlay.querySelector("#fv-statScroll");
      const statMood = overlay.querySelector("#fv-statMood");
      const cureBtn = overlay.querySelector("#fv-cureBtn");
      const closeX = overlay.querySelector(".close-x");
      const title = overlay.querySelector(".title");
      const roastEl = overlay.querySelector("#fv-roast");
      const confettiCanvas = overlay.querySelector("#fv-confetti-canvas");
      const challengeBox = overlay.querySelector("#fv-challenge");
      let cureReady = false;
      let challengeStarted = false;

      // ---- WebAudio alert (gentle) ----
      function playAlert() {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = "sine";
          o.frequency.value = 140; // low beep
          g.gain.value = 0.0001;
          o.connect(g);
          g.connect(ctx.destination);
          const now = ctx.currentTime;
          // envelope: very soft rising tone
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(0.02, now + 0.12);
          o.frequency.setValueAtTime(140, now);
          o.frequency.exponentialRampToValueAtTime(880, now + 0.6);
          o.start(now);
          o.stop(now + 0.8);
          // close context after a second
          setTimeout(() => {
            try {
              ctx.close();
            } catch (e) {}
          }, 1200);
        } catch (e) {
          LOG("Audio not available", e);
        }
      }

      // ---- Roast messages cycling ----
      const roasts = [
        "Your dopamine is in shambles.",
        "Doom scroll detected — brain.exe has stopped working.",
        "Productivity ghosts are crying.",
        "Your attention span went on vacation without a forwarding address.",
        "Infinite scroll: 1, You: 0.",
        "Sponsored sadness detected. Please recover feelings.",
      ];
      let roastTimer = null;
      function scheduleRoast() {
        const delay = 4000 + Math.random() * 2000; // 4-6s
        roastTimer = setTimeout(() => {
          const r = roasts[Math.floor(Math.random() * roasts.length)];
          if (roastEl) roastEl.textContent = r;
          scheduleRoast();
        }, delay);
      }

      // ---- Confetti (simple canvas) ----
      function runConfettiOnce(count = 80) {
        try {
          if (!confettiCanvas) return;
          const ctx = confettiCanvas.getContext("2d");
          const w = (confettiCanvas.width =
            overlay.clientWidth || window.innerWidth);
          const h = (confettiCanvas.height =
            overlay.clientHeight || window.innerHeight);
          const particles = [];
          const colors = [
            "#ff6b6b",
            "#ffd166",
            "#6be09d",
            "#9ad0f5",
            "#d49bff",
          ];
          for (let i = 0; i < count; i++) {
            particles.push({
              x: Math.random() * w,
              y: Math.random() * -h * 0.2,
              vx: (Math.random() - 0.5) * 6,
              vy: Math.random() * 6 + 2,
              size: 6 + Math.random() * 8,
              color: colors[Math.floor(Math.random() * colors.length)],
              rot: Math.random() * 360,
              vr: (Math.random() - 0.5) * 8,
            });
          }

          let start = null;
          function frame(ts) {
            if (!start) start = ts;
            const elapsed = ts - start;
            // clear with slight fade for trails
            ctx.clearRect(0, 0, w, h);
            for (const p of particles) {
              p.x += p.vx;
              p.y += p.vy;
              p.vy += 0.12; // gravity
              p.rot += p.vr;
              ctx.save();
              ctx.translate(p.x, p.y);
              ctx.rotate((p.rot * Math.PI) / 180);
              ctx.fillStyle = p.color;
              ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
              ctx.restore();
            }
            // stop when most particles are below viewport
            if (particles.every((p) => p.y > h + 50)) {
              ctx.clearRect(0, 0, w, h);
              return;
            }
            requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        } catch (e) {
          LOG("Confetti failed", e);
        }
      }

      // ---- Progress simulation with "angry" behavior ----
      let progress = 0;
      let scanning = true;
      let lastStepTime = Date.now();
      function step() {
        if (!scanning) return;
        const now = Date.now();
        // base delta grows slightly faster as progress increases
        let delta =
          Math.random() * 3 + (progress < 40 ? 1.8 : progress < 75 ? 1.1 : 0.6);
        // angry multiplier: when progress high, speed up
        const anger = Math.max(0, progress / 50); // 0..2
        delta *= 1 + anger * 0.4;
        progress = Math.min(100, progress + delta);
        if (bar) bar.style.width = progress + "%";
        if (pct) pct.textContent = Math.floor(progress) + "%";
        if (statProd)
          statProd.textContent =
            Math.max(0, 100 - Math.floor(progress * 1.6)) + "%";
        if (statScroll) statScroll.textContent = Math.floor(progress / 2) + "x";
        if (statMood) statMood.textContent = "-" + Math.floor(progress / 8);

        // change color to more intense red/orange as progress grows
        if (bar) {
          const red = Math.min(255, 120 + Math.floor(progress * 1.3));
          const green = Math.max(40, 200 - Math.floor(progress * 1.2));
          const color1 = `rgb(${red},${Math.floor(green * 0.4)},${Math.floor(green * 0.2)})`;
          const color2 = `rgb(${Math.min(255, red + 60)},${Math.floor(green * 0.6)},${Math.floor(green * 0.3)})`;
          bar.style.background = `linear-gradient(90deg, ${color1}, ${color2})`;
        }

        // faster pulse when critical
        const nextDelay = Math.max(90, 220 - Math.floor(progress * 1.4));
        if (progress > 70 && Math.random() < 0.08 && title) {
          title.style.transform =
            "translateX(" + (Math.random() * 10 - 5) + "px)";
          setTimeout(() => (title.style.transform = "translateX(0)"), 160);
        }

        if (progress < 100) {
          setTimeout(step, nextDelay + Math.random() * 120);
        } else {
          if (title) title.classList.add("glitch");
          if (hint) hint.textContent = "Status: Full Infection";
          if (bar) bar.style.boxShadow = "0 8px 40px rgba(255,0,0,0.22) inset";
        }
      }
      setTimeout(step, 280);

      // ---- Roast scheduler ----
      scheduleRoast();

      // ---- Entrance audio ----
      setTimeout(() => playAlert(), 150);

      // ---- Cure countdown ----
      function clearCureCountdown() {
        if (cureCountdownTimer) {
          clearInterval(cureCountdownTimer);
          cureCountdownTimer = null;
        }
      }

      function clearChallengeTimers() {
        if (challengeTimer) {
          clearTimeout(challengeTimer);
          challengeTimer = null;
        }
        if (challengeInterval) {
          clearInterval(challengeInterval);
          challengeInterval = null;
        }
      }

      function completeChallenge() {
        clearChallengeTimers();
        cureReady = true;
        if (challengeBox) {
          challengeBox.classList.remove("active");
          challengeBox.textContent = "";
        }
        cureBtn.disabled = false;
        cureBtn.textContent = "CURE VIRUS";
      }

      function moveChallengeButton(btn) {
        if (!challengeBox || !btn) return;
        const maxX = Math.max(0, challengeBox.clientWidth - btn.offsetWidth - 28);
        const maxY = Math.max(0, challengeBox.clientHeight - btn.offsetHeight - 18);
        btn.style.left = `${14 + Math.floor(Math.random() * maxX)}px`;
        btn.style.top = `${46 + Math.floor(Math.random() * Math.max(1, maxY - 40))}px`;
      }

      function startTypingChallenge() {
        challengeBox.innerHTML = `
          <div class="challenge-title">Type: I choose focus</div>
          <input id="fv-challenge-input" class="challenge-input" type="text" autocomplete="off" spellcheck="false" />
        `;

        const input = challengeBox.querySelector("#fv-challenge-input");
        if (!input) return;
        input.focus();
        input.addEventListener("input", () => {
          if (input.value === "I choose focus") {
            completeChallenge();
          }
        });
      }

      function startMovingButtonChallenge() {
        let clicks = 0;
        challengeBox.innerHTML = `
          <div class="challenge-title">Catch the button 3 times</div>
          <button id="fv-moving-target" class="challenge-move" type="button">CATCH</button>
          <div id="fv-challenge-count" class="challenge-count">Caught: 0 / 3</div>
        `;

        const target = challengeBox.querySelector("#fv-moving-target");
        const count = challengeBox.querySelector("#fv-challenge-count");
        if (!target || !count) return;

        target.addEventListener("mouseenter", () => {
          if (challengeTimer) clearTimeout(challengeTimer);
          challengeTimer = setTimeout(() => moveChallengeButton(target), 180);
        });
        target.addEventListener("click", () => {
          clicks += 1;
          count.textContent = `Caught: ${clicks} / 3`;
          if (clicks >= 3) {
            completeChallenge();
            return;
          }
          moveChallengeButton(target);
        });
      }

      function startFakeScanChallenge() {
        challengeBox.innerHTML = `
          <div class="challenge-title">Final brain scan in progress...</div>
          <div class="challenge-scan" aria-hidden="true"><i id="fv-challenge-scan-bar"></i></div>
        `;

        const scanBar = challengeBox.querySelector("#fv-challenge-scan-bar");
        let progress = 0;
        challengeInterval = setInterval(() => {
          progress = Math.min(100, progress + 4);
          if (scanBar) scanBar.style.width = `${progress}%`;
          if (progress >= 100) {
            completeChallenge();
          }
        }, 120);

        challengeTimer = setTimeout(() => completeChallenge(), 3200);
      }

      function startMiniChallenge() {
        if (!challengeBox || challengeStarted) return;
        clearChallengeTimers();
        challengeStarted = true;
        cureReady = false;
        cureBtn.disabled = true;
        cureBtn.textContent = "COMPLETE CHALLENGE";
        challengeBox.classList.add("active");

        const challengeType = Math.floor(Math.random() * 3);
        if (challengeType === 0) {
          startTypingChallenge();
        } else if (challengeType === 1) {
          startMovingButtonChallenge();
        } else {
          startFakeScanChallenge();
        }
      }

      function startCureCountdown() {
        if (!cureBtn) return;
        clearCureCountdown();

        let remaining = 10;
        cureReady = false;
        cureBtn.disabled = true;
        cureBtn.textContent = `CURE AVAILABLE IN ${remaining}s`;

        cureCountdownTimer = setInterval(() => {
          remaining -= 1;

          if (remaining > 0) {
            cureBtn.textContent = `CURE AVAILABLE IN ${remaining}s`;
            return;
          }

          clearCureCountdown();
          startMiniChallenge();
        }, 1000);
      }

      startCureCountdown();

      // ---- Cure action: dismiss the local overlay with confetti ----
      function cure() {
        if (!cureReady) return;

        try {
          clearCureCountdown();
          clearChallengeTimers();
          cureBtn.disabled = true;
          cureBtn.textContent = "CURING...";

          // Play confetti and celebrate, then remove only this overlay.
          try {
            runConfettiOnce(120);
          } catch (e) {
            LOG("confetti error", e);
          }

          cureBtn.textContent = "CURED ✓";
          cureBtn.style.background = "linear-gradient(180deg,#baf7d4,#39d98a)";
          cureBtn.style.color = "#02220f";
          const fun = overlay.querySelector(".fun");
          if (fun)
            fun.textContent =
              "Overlay dismissed. Focus Mode remains active.";

          // wait a moment for confetti
          setTimeout(() => removeOverlay(), 1400);
        } catch (err) {
          LOG("Cure failed", err);
          cureBtn.disabled = false;
          cureBtn.textContent = "CURE VIRUS";
          const fun = overlay.querySelector(".fun");
          if (fun)
            fun.textContent =
              "Hmm, that didn't work. Try closing the tab or reloading.";
        }
      }

      cureBtn && cureBtn.addEventListener("click", cure);

      // Close X: emergency bypass (does not change focusMode)
      closeX &&
        closeX.addEventListener("click", () => {
          try {
            removeOverlay();
            LOG("Overlay closed via emergency X");
          } catch (e) {}
        });

      // Keyboard shortcut: C to cure, Esc to close overlay
      document.addEventListener("keydown", (e) => {
        if (e.key.toLowerCase() === "c") {
          cure();
        }
        if (e.key === "Escape") {
          try {
            removeOverlay();
          } catch (err) {}
        }
      });
    } catch (err) {
      LOG("Failed to wire overlay events", err);
    }

    LOG("Injected Focus Virus overlay");
  }

  // Remove overlay if present and clear timers
  function removeOverlay() {
    if (cureCountdownTimer) {
      clearInterval(cureCountdownTimer);
      cureCountdownTimer = null;
    }
    if (challengeTimer) {
      clearTimeout(challengeTimer);
      challengeTimer = null;
    }
    if (challengeInterval) {
      clearInterval(challengeInterval);
      challengeInterval = null;
    }

    const ex = document.getElementById(OVERLAY_ID);
    if (ex) {
      try {
        ex.remove();
        LOG("Removed overlay");
      } catch (e) {
        LOG("Remove overlay failed", e);
      }
    }
  }

  // Check storage and inject if needed
  async function checkAndMaybeInject() {
    try {
      const data = await new Promise((resolve, reject) => {
        try {
          chrome.storage.local.get({ focusMode: false }, (res) => resolve(res));
        } catch (e) {
          reject(e);
        }
      });
      if (data && data.focusMode) {
        LOG("focusMode is ON — injecting overlay");
        createOverlay();
      } else {
        LOG("focusMode is OFF — no overlay");
      }
    } catch (err) {
      LOG("Error reading focusMode:", err);
    }
  }

  // Listen for changes to focusMode
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.focusMode) {
      const newVal = changes.focusMode.newValue;
      LOG("storage.onChanged detected focusMode ->", newVal);
      if (newVal === true) {
        createOverlay();
      } else {
        removeOverlay();
      }
    }
  });

  // Run early
  try {
    checkAndMaybeInject();
  } catch (e) {
    LOG("Initial check failed", e);
  }

  // Helper: schedule roast defined here to ensure closure
  function scheduleRoast() {
    try {
      const overlay = document.getElementById(OVERLAY_ID);
      if (!overlay) return;
      const roastEl = overlay.querySelector("#fv-roast");
      if (!roastEl) return;
      const roasts = [
        "Your dopamine is in shambles.",
        "Doom scroll detected — brain.exe has stopped working.",
        "Productivity ghosts are crying.",
        "Your attention span went on vacation without a forwarding address.",
        "Infinite scroll: 1, You: 0.",
        "Sponsored sadness detected. Please recover feelings.",
      ];
      (function loop() {
        const delay = 4000 + Math.random() * 2000; // 4-6s
        setTimeout(() => {
          try {
            roastEl.textContent =
              roasts[Math.floor(Math.random() * roasts.length)];
          } catch (e) {}
          // Continue only if overlay still exists
          if (document.getElementById(OVERLAY_ID)) loop();
        }, delay);
      })();
    } catch (e) {
      /* ignore */
    }
  }

  // Simple confetti runner exposed for reuse
  function runConfettiOnce(count = 60) {
    const overlay = document.getElementById(OVERLAY_ID);
    if (!overlay) return;
    const canvas = overlay.querySelector("#fv-confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = (canvas.width = overlay.clientWidth || window.innerWidth);
    const h = (canvas.height = overlay.clientHeight || window.innerHeight);
    const particles = [];
    const colors = ["#ff6b6b", "#ffd166", "#6be09d", "#9ad0f5", "#d49bff"];
    for (let i = 0; i < count; i++) {
      particles.push({
        x: w / 2 + (Math.random() - 0.5) * 200,
        y: h / 2 + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 10,
        vy: -(Math.random() * 10 + 2),
        size: 6 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 8,
      });
    }
    let running = true;
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.vy += 0.4;
        p.vx *= 0.995;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      }
      if (particles.every((p) => p.y > h + 50)) running = false;
      if (running) requestAnimationFrame(frame);
      else {
        ctx.clearRect(0, 0, w, h);
      }
    }
    requestAnimationFrame(frame);
  }
})();
