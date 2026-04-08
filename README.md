# Emotion Detector

A small browser app that uses your webcam to capture a frame, runs [face-api.js](https://github.com/justadudewhohacks/face-api.js) expression recognition in the browser, then shows a label and emoji and plays a short sound for the detected mood.

## Features

- **Live camera preview** with a single **Capture and Detect Emotion** action (no continuous inference loop).
- **Seven expression buckets** mapped from the model: happiness, sadness, fear, disgust, anger, surprise, plus an optional fixed “Do not select this” / easter-egg path with its own assets.
- **Fixed emotion mode**: open the ✦ panel, enable **Lock**, and choose an emotion to bypass detection (useful for demos or testing audio/UI).
- **Offline assets except models**: expression weights load from the official face-api.js model CDN; everything else is static files.

## Requirements

- A modern desktop or mobile browser with `getUserMedia` and WebGL (for TensorFlow.js behind face-api.js).
- **Network access on first load** so the app can fetch `tinyFaceDetector`, `faceLandmark68`, and `faceExpressionNet` from:

  `https://justadudewhohacks.github.io/face-api.js/models`

- **HTTPS or localhost** for camera access in most browsers.

## How to run

There is no build step. Serve the folder over HTTP (camera APIs often block on `file://`):

```bash
cd path/to/this-folder
python3 -m http.server 8080
```

Then open `http://localhost:8080` and allow camera when prompted.

## Project layout

| File / folder | Role |
|---------------|------|
| `index.html`  | Page structure, UI copy, loads face-api from jsDelivr |
| `script.js`   | Camera, model loading, detection, UI updates, audio |
| `style.css`   | Layout and styling |
| `sounds/`     | Per-emotion `.mp3` files |

## Privacy

All processing happens in your browser: video is not uploaded to a server. Models are loaded from the URLs above; the app does not define its own backend.

## Troubleshooting

- **“Could not load browser models”** — Check network, ad blockers, and that the model host is reachable; refresh the page.
- **Camera denied** — Grant permission in the browser site settings; use HTTPS or localhost.
- **“No face found”** — Improve lighting, face the camera, and try again.
- **Audio blocked** — Some browsers require a user gesture before sound; the detect button usually counts; if playback still fails, check autoplay policies.

## License

Add a license if you publish this repo; the project bundles or references third-party software (face-api.js, TensorFlow.js via CDN) under their respective licenses.
