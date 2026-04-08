import React, { useRef, useEffect, useState, useCallback } from 'react';
import { getFingerStates } from '../utils/handDetection';

// Load MediaPipe from CDN instead of npm package (more reliable ESM support)
function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.crossOrigin = 'anonymous';
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

async function loadMediaPipe() {
  await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js');
  await loadScript('https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js');
  // Wait for globals to be available
  return new Promise((resolve) => {
    const check = () => {
      if (window.Hands && window.Camera) resolve();
      else setTimeout(check, 100);
    };
    check();
  });
}

export default function HandTracker({ onGestureDetected, active = true }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const cameraRef = useRef(null);
  const handsRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cameraActive, setCameraActive] = useState(false);
  const onGestureRef = useRef(onGestureDetected);

  useEffect(() => {
    onGestureRef.current = onGestureDetected;
  }, [onGestureDetected]);

  const drawLandmarks = useCallback((canvasCtx, landmarks, width, height) => {
    const connections = [
      [0,1],[1,2],[2,3],[3,4],
      [0,5],[5,6],[6,7],[7,8],
      [0,9],[9,10],[10,11],[11,12],
      [0,13],[13,14],[14,15],[15,16],
      [0,17],[17,18],[18,19],[19,20],
      [5,9],[9,13],[13,17]
    ];

    canvasCtx.strokeStyle = 'rgba(99, 102, 241, 0.6)';
    canvasCtx.lineWidth = 2;

    connections.forEach(([a, b]) => {
      canvasCtx.beginPath();
      canvasCtx.moveTo(landmarks[a].x * width, landmarks[a].y * height);
      canvasCtx.lineTo(landmarks[b].x * width, landmarks[b].y * height);
      canvasCtx.stroke();
    });

    landmarks.forEach((point, idx) => {
      const x = point.x * width;
      const y = point.y * height;
      const isTip = [4, 8, 12, 16, 20].includes(idx);

      canvasCtx.beginPath();
      canvasCtx.arc(x, y, isTip ? 6 : 4, 0, 2 * Math.PI);
      canvasCtx.fillStyle = isTip ? '#a855f7' : '#6366f1';
      canvasCtx.fill();

      if (isTip) {
        canvasCtx.beginPath();
        canvasCtx.arc(x, y, 10, 0, 2 * Math.PI);
        canvasCtx.strokeStyle = 'rgba(168, 85, 247, 0.3)';
        canvasCtx.lineWidth = 2;
        canvasCtx.stroke();
      }
    });
  }, []);

  useEffect(() => {
    if (!active) return;

    let cancelled = false;

    const initCamera = async () => {
      try {
        await loadMediaPipe();

        if (cancelled) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;

        const hands = new window.Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
          }
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5,
        });

        hands.onResults((results) => {
          if (cancelled) return;

          const ctx = canvas.getContext('2d');
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;

          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Mirror and draw video
          ctx.save();
          ctx.scale(-1, 1);
          ctx.drawImage(video, -canvas.width, 0, canvas.width, canvas.height);
          ctx.restore();

          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];

            const mirroredLandmarks = landmarks.map(l => ({
              ...l,
              x: 1 - l.x
            }));

            drawLandmarks(ctx, mirroredLandmarks, canvas.width, canvas.height);

            const fingerStates = getFingerStates(landmarks);
            if (fingerStates && onGestureRef.current) {
              onGestureRef.current(fingerStates);
            }
          }

          setIsLoading(false);
        });

        handsRef.current = hands;

        const camera = new window.Camera(video, {
          onFrame: async () => {
            if (handsRef.current && !cancelled) {
              await handsRef.current.send({ image: video });
            }
          },
          width: 640,
          height: 480,
        });

        await camera.start();
        cameraRef.current = camera;
        setCameraActive(true);
        setIsLoading(false);
      } catch (err) {
        console.error('Camera init error:', err);
        if (!cancelled) {
          setError('Unable to access camera. Please allow camera permissions.');
          setIsLoading(false);
        }
      }
    };

    initCamera();

    return () => {
      cancelled = true;
      if (cameraRef.current) {
        try { cameraRef.current.stop(); } catch(e) {}
        cameraRef.current = null;
      }
      if (handsRef.current) {
        try { handsRef.current.close(); } catch(e) {}
        handsRef.current = null;
      }
      setCameraActive(false);
    };
  }, [active, drawLandmarks]);

  if (error) {
    return (
      <div className="webcam-container flex items-center justify-center bg-gray-900/50 aspect-[4/3]">
        <div className="text-center p-6">
          <div className="text-red-400 text-4xl mb-3">📷</div>
          <p className="text-red-400 text-sm font-medium">{error}</p>
          <p className="text-gray-500 text-xs mt-2">Check browser camera permissions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="webcam-container relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10 rounded-2xl">
          <div className="text-center">
            <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Loading hand tracking...</p>
          </div>
        </div>
      )}

      <video
        ref={videoRef}
        className="absolute opacity-0 pointer-events-none"
        playsInline
        autoPlay
        muted
      />
      <canvas
        ref={canvasRef}
        className="w-full aspect-[4/3] rounded-2xl bg-gray-900/50"
      />

      {cameraActive && (
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
          <span className="text-green-400 text-xs font-medium backdrop-blur-sm bg-black/30 px-2 py-0.5 rounded">
            LIVE
          </span>
        </div>
      )}
    </div>
  );
}
