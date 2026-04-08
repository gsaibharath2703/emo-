const MODEL_URL = "https://justadudewhohacks.github.io/face-api.js/models";

const detectButton = document.getElementById("detectButton");
const statusText = document.getElementById("statusText");
const fixedEmotionToggle = document.getElementById("fixedEmotionToggle");
const fixedEmotionSelect = document.getElementById("fixedEmotionSelect");

const cameraPreview = document.getElementById("cameraPreview");
const captureCanvas = document.getElementById("captureCanvas");
const cameraPlaceholder = document.getElementById("cameraPlaceholder");
const detectedEmotionText = document.getElementById("detectedEmotion");
const loadingIndicator = document.getElementById("loadingIndicator");
const fallbackEmotionCard = document.getElementById("fallbackEmotionCard");
const fallbackEmotionText = document.getElementById("fallbackEmotionText");
const emotionAudio = document.getElementById("emotionAudio");

const fallbackEmotionView = {
  donotuse: { emoji: "💋", label: "Ehh boy" },
  happy: { emoji: "😄", label: "Happiness" },
  sad: { emoji: "😢", label: "Sadness" },
  fear: { emoji: "😨", label: "Fear" },
  disgust: { emoji: "🤢", label: "Disgust" },
  anger: { emoji: "😠", label: "Anger" },
  surprise: { emoji: "😲", label: "Surprise" }
};

const emotionSoundFiles = {
  donotuse: "sounds/donotuse.mp3",
  happy: "sounds/happy.mp3",
  sad: "sounds/sadness.mp3",
  fear: "sounds/fear.mp3",
  disgust: "sounds/disgust.mp3",
  anger: "sounds/angry.mp3",
  surprise: "sounds/surprise.mp3"
};

let modelsReady = false;
let cameraStream = null;
let isDetecting = false;

initializeApp();

async function initializeApp() {
  wireEvents();
  updateFixedEmotionState();
  updateControls();
  updateReadyStatus();
  await Promise.allSettled([loadModels(), startCamera()]);
}

function wireEvents() {
  detectButton.addEventListener("click", captureAndDetectEmotion);
  fixedEmotionToggle.addEventListener("change", updateFixedEmotionState);
  fixedEmotionSelect.addEventListener("change", updateFixedEmotionState);

  window.addEventListener("beforeunload", stopCamera);
}

async function loadModels() {
  try {
    await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
    await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
    await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);

    modelsReady = true;
    updateReadyStatus();
    updateControls();
  } catch (error) {
    console.error("Model loading failed:", error);
    statusText.textContent = "Could not load browser models. Check internet and refresh.";
  }
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    statusText.textContent = "This browser does not support camera access.";
    return;
  }

  try {
    stopCamera();

    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" },
      audio: false
    });

    cameraPreview.srcObject = cameraStream;
    cameraPreview.style.display = "block";
    cameraPlaceholder.style.display = "none";
    updateReadyStatus();
    updateControls();
  } catch (error) {
    console.error("Camera access failed:", error);
    statusText.textContent = "Could not access the camera. Check camera permission.";
  }
}

function captureCurrentFrame() {
  if (!cameraStream) {
    return false;
  }

  const width = cameraPreview.videoWidth;
  const height = cameraPreview.videoHeight;

  if (!width || !height) {
    return false;
  }

  captureCanvas.width = width;
  captureCanvas.height = height;

  const context = captureCanvas.getContext("2d");
  context.drawImage(cameraPreview, 0, 0, width, height);
  return true;
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }

  cameraPreview.srcObject = null;
  cameraPreview.style.display = "none";
  cameraPlaceholder.style.display = "block";

  updateControls();
}

async function captureAndDetectEmotion() {
  if (!modelsReady) {
    statusText.textContent = "Models are still loading. Please wait.";
    return;
  }

  if (!cameraStream) {
    statusText.textContent = "Allow camera access to continue.";
    return;
  }

  if (!captureCurrentFrame()) {
    statusText.textContent = "Camera is not ready yet. Wait a moment and try again.";
    return;
  }

  setLoadingState(true);

  try {
    const result = await faceapi
      .detectSingleFace(captureCanvas, new faceapi.TinyFaceDetectorOptions())
      .withFaceLandmarks()
      .withFaceExpressions();

    if (!result) {
      statusText.textContent = "No face found in the image. Try a clearer photo.";
      detectedEmotionText.textContent = "No emotion detected yet.";
      return;
    }

    const detectedEmotion = getFinalEmotion(result.expressions);

    if (!detectedEmotion) {
      statusText.textContent = "A face was found, but no supported emotion was strong enough.";
      detectedEmotionText.textContent = "No supported emotion detected.";
      return;
    }

    // Phase 1: log the emotion in the console.
    console.log("Detected emotion:", detectedEmotion);

    // Phase 2: show the emotion name and a related image.
    showDetectedEmotion(detectedEmotion);

    // Phase 3: play one shared music track for all emotions.
    playSharedTrack(detectedEmotion);

    statusText.textContent = "Emotion detected successfully.";
  } catch (error) {
    console.error("Detection failed:", error);
    statusText.textContent = "Something went wrong while detecting emotion.";
  } finally {
    setLoadingState(false);
  }
}

function updateControls() {
  const cameraRunning = Boolean(cameraStream);

  detectButton.disabled = !modelsReady || !cameraRunning || isDetecting;
}

function setLoadingState(loading) {
  isDetecting = loading;
  loadingIndicator.classList.toggle("is-hidden", !loading);
  detectButton.textContent = loading ? "Detecting..." : "Capture and Detect Emotion";

  if (loading) {
    statusText.textContent = "Detecting emotion...";
    detectedEmotionText.textContent = "Checking the captured photo...";
  }

  updateControls();
}

function updateReadyStatus() {
  if (isDetecting) {
    return;
  }

  if (!modelsReady && !cameraStream) {
    statusText.textContent = "Loading models and asking for camera permission...";
    return;
  }

  if (!modelsReady && cameraStream) {
    statusText.textContent = "Camera ready. Loading emotion models...";
    return;
  }

  if (modelsReady && !cameraStream) {
    statusText.textContent = "Models loaded. Allow camera access to continue.";
    return;
  }

  statusText.textContent = "Camera ready. Tap the button to capture and detect emotion.";
}

function getFinalEmotion(expressions) {
  if (fixedEmotionToggle.checked) {
    return fixedEmotionSelect.value;
  }

  return pickMainEmotion(expressions);
}

function updateFixedEmotionState() {
  fixedEmotionSelect.disabled = !fixedEmotionToggle.checked;
  fixedEmotionSelect.classList.toggle("danger-choice", fixedEmotionSelect.value === "donotuse");

  if (fixedEmotionToggle.checked) {
    statusText.textContent = `Fixed emotion mode is on: ${fallbackEmotionView[fixedEmotionSelect.value].label}.`;
    return;
  }

  updateReadyStatus();
}

function pickMainEmotion(expressions) {
  const supportedEmotions = {
    happy: expressions.happy ?? 0,
    sad: expressions.sad ?? 0,
    fear: expressions.fearful ?? 0,
    disgust: expressions.disgusted ?? 0,
    anger: expressions.angry ?? 0,
    surprise: expressions.surprised ?? 0
  };

  let strongestEmotion = null;
  let strongestScore = 0;

  for (const [emotion, score] of Object.entries(supportedEmotions)) {
    if (score > strongestScore) {
      strongestEmotion = emotion;
      strongestScore = score;
    }
  }

  return strongestEmotion;
}

function showDetectedEmotion(emotion) {
  const fallbackView = fallbackEmotionView[emotion];

  detectedEmotionText.textContent = `Detected emotion: ${fallbackView.label}`;
  fallbackEmotionCard.querySelector(".fallback-emoji").textContent = fallbackView.emoji;
  fallbackEmotionText.textContent = fallbackView.label;
  fallbackEmotionCard.style.display = "grid";
}

function playSharedTrack(emotion) {
  const soundFile = emotionSoundFiles[emotion];

  if (!soundFile) {
    return;
  }

  emotionAudio.src = soundFile;
  emotionAudio.currentTime = 0;
  emotionAudio.play().catch((error) => {
    console.error("Audio playback was blocked:", error);
    statusText.textContent = "Emotion detected, but the browser blocked auto-play for audio.";
  });
}
