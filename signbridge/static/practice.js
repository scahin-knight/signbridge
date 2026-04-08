/* global Hands, Camera, drawConnectors, drawLandmarks, HAND_CONNECTIONS */

const videoEl = document.getElementById("video");
const canvasEl = document.getElementById("overlay");
const canvasCtx = canvasEl.getContext("2d");

const expectedEl = document.getElementById("expectedGesture");
const categoryNameEl = document.getElementById("categoryName");
const timerEl = document.getElementById("timer");
const confEl = document.getElementById("confidence");

const statusEl = document.getElementById("status");
const predictedEl = document.getElementById("predicted");
const resultEl = document.getElementById("result");
const suggestionEl = document.getElementById("suggestion");
const refImgEl = document.getElementById("refImg");
const refMetaEl = document.getElementById("refMeta");

const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const accuracyEl = document.getElementById("accuracy");
const progressBarEl = document.getElementById("progressBar");

const btnStart = document.getElementById("btnStart");
const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");
const btnMute = document.getElementById("btnMute");
const btnHintMode = document.getElementById("btnHintMode");
const btnRepeat = document.getElementById("btnRepeat");

let categoryId = "alphabets";
let categoryLabel = "Alphabets";
let gestures = ["A", "B", "C"];
let gestureImages = {}; // name -> /static/isl_images/<...>

let expectedIdx = 0;
let running = false;
let muted = false;
let hintMode = true; // ON = show hint image (easy), OFF = hide (challenge)

let countdown = 15;
let countdownInterval = null;

let lastPredictAt = 0;
let inFlight = false;
let lastLandmarks = null;

function setStatus(msg) {
  statusEl.textContent = msg;
}

function beep(ok) {
  if (muted) return;
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = ok ? 880 : 196;
  g.gain.value = 0.05;
  o.connect(g);
  g.connect(ctx.destination);
  o.start();
  setTimeout(() => {
    o.stop();
    ctx.close();
  }, ok ? 80 : 120);
}

async function getProgress() {
  const res = await fetch("/progress");
  const json = await res.json();
  if (!json.ok) return;
  scoreEl.textContent = String(json.score);
  levelEl.textContent = json.level;
  accuracyEl.textContent = `${json.accuracy.toFixed(1)}%`;
  updateProgressBar(json.score);
}

function updateProgressBar(score) {
  const next = 200;
  const pct = Math.max(0, Math.min(100, (score / next) * 100));
  progressBarEl.style.width = `${pct.toFixed(0)}%`;
}

function nextGesture() {
  expectedIdx = (expectedIdx + 1) % gestures.length;
  expectedEl.textContent = gestures[expectedIdx];
  updateReferenceImage();
  predictedEl.textContent = "—";
  resultEl.textContent = "—";
  suggestionEl.textContent = "Show your hand clearly, then make the expected gesture.";
  confEl.textContent = "0.00";
  btnNext.disabled = true;
  resetTimer();
}

function prevGesture() {
  expectedIdx = (expectedIdx - 1 + gestures.length) % gestures.length;
  expectedEl.textContent = gestures[expectedIdx];
  updateReferenceImage();
  predictedEl.textContent = "—";
  resultEl.textContent = "—";
  suggestionEl.textContent = "Show your hand clearly, then make the expected gesture.";
  confEl.textContent = "0.00";
  btnNext.disabled = true;
  resetTimer();
}

function resetTimer() {
  countdown = 15;
  timerEl.textContent = String(countdown);
  if (countdownInterval) clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    if (!running) return;
    countdown -= 1;
    timerEl.textContent = String(Math.max(0, countdown));
    if (countdown <= 0) {
      nextGesture();
    }
  }, 1000);
}

async function postJson(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

async function maybePredict() {
  if (!running || !lastLandmarks) return;
  const now = Date.now();
  if (inFlight) return;
  if (now - lastPredictAt < 450) return; // throttle

  inFlight = true;
  lastPredictAt = now;
  const expected = expectedEl.textContent;

  try {
    const json = await postJson("/predict", { category: categoryId, expected, landmarks: lastLandmarks });
    predictedEl.textContent = json.predicted;
    resultEl.textContent = json.correct ? "Correct" : "Incorrect";
    resultEl.style.color = json.correct ? "var(--accent2)" : "var(--danger)";
    confEl.textContent = Number(json.confidence || 0).toFixed(2);
    suggestionEl.textContent = json.suggestion || "";

    if (json.correct) {
      beep(true);
      btnNext.disabled = false;
      await sendAttempt(true, json.confidence || 0);
      setStatus("Nice! Tap “Next Gesture” to continue, or keep practicing for a higher confidence.");
    } else {
      await sendAttempt(false, json.confidence || 0);
      setStatus("Try again. Keep your hand steady and match the expected gesture.");
    }
  } catch (err) {
    setStatus(err.message || "Prediction failed.");
  } finally {
    inFlight = false;
  }
}

function resizeCanvas() {
  const rect = videoEl.getBoundingClientRect();
  canvasEl.width = Math.max(1, Math.floor(rect.width));
  canvasEl.height = Math.max(1, Math.floor(rect.height));
}

async function start() {
  if (running) return;
  running = true;
  btnStart.disabled = true;
  setStatus("Starting camera...");
  await getProgress();
  resetTimer();

  const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
  });

  hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.6,
    minTrackingConfidence: 0.6,
  });

  hands.onResults((results) => {
    resizeCanvas();
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasEl.width, canvasEl.height);

    // Mirror draw (video is mirrored by default in many browsers; keep overlay consistent)
    canvasCtx.translate(canvasEl.width, 0);
    canvasCtx.scale(-1, 1);

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      const lm = results.multiHandLandmarks[0];
      drawConnectors(canvasCtx, lm, HAND_CONNECTIONS, { color: "rgba(124,58,237,.9)", lineWidth: 3 });
      drawLandmarks(canvasCtx, lm, { color: "rgba(34,197,94,.95)", lineWidth: 1, radius: 2 });
      lastLandmarks = lm.map((p) => ({ x: p.x, y: p.y, z: p.z }));
      setStatus("Hand detected. Match the expected gesture.");
      maybePredict();
    } else {
      lastLandmarks = null;
      predictedEl.textContent = "—";
      confEl.textContent = "0.00";
      resultEl.textContent = "—";
      resultEl.style.color = "";
      setStatus("No hand detected. Show your hand to the camera.");
    }

    canvasCtx.restore();
  });

  const camera = new Camera(videoEl, {
    onFrame: async () => {
      if (!running) return;
      await hands.send({ image: videoEl });
    },
    width: 960,
    height: 540,
  });

  try {
    await camera.start();
    setStatus("Camera started. Make the expected gesture.");
  } catch (err) {
    setStatus("Camera permission denied or unavailable.");
  }
}

btnStart.addEventListener("click", () => start());
btnPrev.addEventListener("click", () => prevGesture());
btnNext.addEventListener("click", () => nextGesture());
btnMute.addEventListener("click", () => {
  muted = !muted;
  btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
  btnMute.setAttribute("aria-pressed", muted ? "true" : "false");
});

window.addEventListener("resize", resizeCanvas);

// Default state
function parseCategoryFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const cat = (params.get("category") || "alphabets").trim();
  const exp = params.get("expected");
  categoryId = cat || "alphabets";
  return { cat: categoryId, expected: exp };
}

async function loadGestures() {
  const { cat, expected } = parseCategoryFromUrl();
  try {
    const data = await fetch(`/lesson/${encodeURIComponent(cat)}?format=json`).then((r) => r.json());
    const items = (data && data.gestures && data.gestures.length ? data.gestures : ["A", "B", "C"]);
    gestures = items.map((g) => (typeof g === "string" ? g : g.name)).filter(Boolean);
    gestureImages = {};
    items.forEach((g) => {
      if (g && typeof g === "object" && g.name && g.image) {
        gestureImages[g.name] = `/static/isl_images/${g.image}`;
      }
    });
  } catch {
    gestures = ["A", "B", "C"];
    gestureImages = {};
  }

  categoryLabel = cat
    .split("_")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");

  if (categoryNameEl) categoryNameEl.textContent = categoryLabel;

  expectedIdx = 0;
  if (expected) {
    const idx = gestures.findIndex((g) => String(g).toLowerCase() === String(expected).toLowerCase());
    if (idx >= 0) expectedIdx = idx;
  }
  expectedEl.textContent = gestures[expectedIdx];
  updateReferenceImage();
}

function updateReferenceImage() {
  if (!refImgEl) return;
  const gesture = expectedEl.textContent || "";
  const datasetSrc = gestureImages[gesture] || "";
  const genSrc = `/isl-generated?category=${encodeURIComponent(categoryId)}&gesture=${encodeURIComponent(gesture)}`;
  const src = datasetSrc || genSrc;
  refImgEl.src = src;
  refImgEl.onerror = () => {
    refImgEl.onerror = null;
    refImgEl.src = genSrc;
    if (refMetaEl) refMetaEl.textContent = "Using auto-generated vector hint (add real images in static/isl_images/ to replace).";
  };
  if (refMetaEl) {
    refMetaEl.textContent = datasetSrc
      ? "Hint image loaded from local dataset (static/isl_images/)."
      : "Using auto-generated vector hint (add real images in static/isl_images/ to replace).";
  }

  // Hint mode visibility
  if (hintMode) {
    refImgEl.style.visibility = "visible";
    if (refMetaEl) refMetaEl.style.visibility = "visible";
  } else {
    refImgEl.style.visibility = "hidden";
    if (refMetaEl) refMetaEl.style.visibility = "hidden";
  }
}

async function sendAttempt(attemptCorrect, confidence) {
  try {
    // Bonus scoring: if hint mode is OFF, reward more points (done server-side via confidence scaling heuristic).
    const bonus = hintMode ? 1.0 : 1.5;
    const p = await postJson("/progress", { attempt_correct: attemptCorrect, confidence: confidence * bonus, category: categoryId });
    scoreEl.textContent = String(p.score);
    levelEl.textContent = p.level;
    accuracyEl.textContent = `${p.accuracy.toFixed(1)}%`;
    updateProgressBar(p.score);
  } catch {
    // ignore progress failures for demo smoothness
  }
}

loadGestures().then(() => {
  resizeCanvas();
});

resizeCanvas();

if (btnHintMode) {
  btnHintMode.addEventListener("click", () => {
    hintMode = !hintMode;
    btnHintMode.textContent = hintMode ? "Hint Mode: On" : "Hint Mode: Off";
    btnHintMode.setAttribute("aria-pressed", hintMode ? "true" : "false");
    updateReferenceImage();
  });
}

if (btnRepeat) {
  btnRepeat.addEventListener("click", () => {
    // "Repeat gesture": reset timer and re-show hint (without changing expected)
    hintMode = true;
    if (btnHintMode) {
      btnHintMode.textContent = "Hint Mode: On";
      btnHintMode.setAttribute("aria-pressed", "true");
    }
    updateReferenceImage();
    resetTimer();
    setStatus("Repeat: focus on matching the target gesture.");
  });
}

