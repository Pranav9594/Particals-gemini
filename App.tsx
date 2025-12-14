import React, { useState, useEffect, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import Particles from './components/Particles';
import HandTracker from './components/HandTracker';
import Controls from './components/Controls';
import { SHAPES } from './utils/shapes';
import { ParticleShape, HandData } from './types';
import { CAMERA_POSITION, CAMERA_FOV } from './constants';

const App: React.FC = () => {
  const [currentShape, setCurrentShape] = useState<ParticleShape>(SHAPES[0]);
  const [isHandPresent, setIsHandPresent] = useState(false);
  
  // Use a Ref for high-frequency updates to avoid React render cycle overhead
  const handDataRef = useRef<HandData>({
    x: 0,
    y: 0,
    z: 0,
    pinching: false,
    present: false
  });

  // Mouse fallback if no camera
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
        if (handDataRef.current.present) return; // Ignore mouse if hand detected
        
        const x = (e.clientX / window.innerWidth) * 2 - 1;
        const y = -(e.clientY / window.innerHeight) * 2 + 1;
        
        handDataRef.current = {
            ...handDataRef.current,
            x,
            y,
            present: false // Logic treats mouse different than hand visually usually, but for physics we reuse
        };
    };
    
    const handleMouseDown = () => {
        if (handDataRef.current.present) return;
        handDataRef.current.pinching = true;
    }
    
    const handleMouseUp = () => {
        if (handDataRef.current.present) return;
        handDataRef.current.pinching = false;
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mousedown', handleMouseDown);
        window.removeEventListener('mouseup', handleMouseUp);
    }
  }, []); // Empty dep array is fine as we use ref

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      {/* 3D Scene */}
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: CAMERA_POSITION as [number, number, number], fov: CAMERA_FOV }}>
          <ambientLight intensity={0.5} />
          <Particles shape={currentShape} handDataRef={handDataRef} />
          <OrbitControls 
            enableZoom={false} 
            enablePan={false} 
            autoRotate={!isHandPresent} 
            autoRotateSpeed={0.5} 
          />
        </Canvas>
      </div>

      {/* Vision */}
      <HandTracker 
        handDataRef={handDataRef} 
        onHandPresenceChange={setIsHandPresent} 
      />

      {/* UI */}
      <Controls 
        currentShape={currentShape} 
        onShapeChange={setCurrentShape} 
        handPresent={isHandPresent}
      />
    </div>
  );
};

export default App;