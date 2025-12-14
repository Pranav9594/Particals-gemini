import React, { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { HandData } from '../types';

interface HandTrackerProps {
  handDataRef: React.MutableRefObject<HandData>;
  onHandPresenceChange: (present: boolean) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ handDataRef, onHandPresenceChange }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);
  const lastVideoTime = useRef(-1);
  const requestRef = useRef<number>(0);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const lastPresence = useRef(false);

  useEffect(() => {
    const initLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
        );
        const landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numHands: 1
        });
        landmarkerRef.current = landmarker;
        setLoaded(true);
        startWebcam();
      } catch (err) {
        console.error("Failed to load MediaPipe", err);
      }
    };
    initLandmarker();

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (landmarkerRef.current) landmarkerRef.current.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startWebcam = async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 320, height: 240 } // Low res for performance
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.addEventListener('loadeddata', predictWebcam);
      }
    }
  };

  const predictWebcam = () => {
    if (!landmarkerRef.current || !videoRef.current) return;

    const video = videoRef.current;
    
    // Process only when frame is new
    if (video.currentTime !== lastVideoTime.current) {
      lastVideoTime.current = video.currentTime;
      const startTimeMs = performance.now();
      
      const result = landmarkerRef.current.detectForVideo(video, startTimeMs);
      
      let present = false;

      if (result.landmarks && result.landmarks.length > 0) {
        present = true;
        const landmarks = result.landmarks[0];
        
        // Use Middle Finger MCP (9) for center position stability
        const center = landmarks[9]; 
        
        // Pinch detection: Distance between Thumb Tip (4) and Index Tip (8)
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const pinchDist = Math.hypot(
          thumbTip.x - indexTip.x,
          thumbTip.y - indexTip.y
        );

        // Map MediaPipe coords (0..1) to Normalized Device Coords (-1..1)
        // Mirror X for intuitive control
        const x = (1 - center.x) * 2 - 1; 
        const y = -(center.y * 2 - 1); 
        const z = -center.z; // Depth 

        // Direct Ref mutation for performance
        handDataRef.current = {
            x, y, z,
            pinching: pinchDist < 0.05,
            present: true
        };

      } else {
        // Only clear presence, keep last known position to prevent jumping
        handDataRef.current.present = false;
        handDataRef.current.pinching = false;
      }

      if (present !== lastPresence.current) {
        lastPresence.current = present;
        onHandPresenceChange(present);
      }
    }

    requestRef.current = requestAnimationFrame(predictWebcam);
  };

  return (
    <div className="fixed bottom-4 left-4 z-50 overflow-hidden rounded-lg border border-white/20 shadow-lg w-32 h-24 bg-black">
        <video 
            ref={videoRef} 
            className={`w-full h-full object-cover transform -scale-x-100 ${loaded ? 'opacity-80' : 'opacity-0'}`} 
            autoPlay 
            playsInline 
            muted 
        />
        {!loaded && <div className="absolute inset-0 flex items-center justify-center text-xs text-white">Loading Vision...</div>}
    </div>
  );
};

export default HandTracker;