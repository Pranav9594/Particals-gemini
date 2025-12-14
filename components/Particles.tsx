import React, { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ParticleShape, HandData } from '../types';
import { PARTICLE_COUNT } from '../constants';

interface ParticlesProps {
  shape: ParticleShape;
  handDataRef: React.MutableRefObject<HandData>;
}

const Particles: React.FC<ParticlesProps> = ({ shape, handDataRef }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const cursorRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  
  // Smooth hand position
  const currentHandPos = useRef(new THREE.Vector3(0, 0, 0));
  
  const { viewport } = useThree();

  // Data for each particle
  const particles = useMemo(() => {
    const data = new Float32Array(PARTICLE_COUNT * 2); // u, v
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      data[i * 2] = Math.random();     // u
      data[i * 2 + 1] = Math.random(); // v
    }
    return data;
  }, []);

  const positions = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), []);
  const colors = useMemo(() => new Float32Array(PARTICLE_COUNT * 3), []);

  const dummyColor = new THREE.Color();
  
  useFrame((state) => {
    if (!pointsRef.current) return;
    
    const time = state.clock.getElapsedTime();
    const positionsAttr = pointsRef.current.geometry.attributes.position;
    const colorsAttr = pointsRef.current.geometry.attributes.color;

    // --- Hand Tracking & Smoothing ---
    const rawHand = handDataRef.current;
    
    // Map normalized coordinates to viewport dimensions
    // Viewport width/height at z=0 approx matches camera bounds
    const targetX = rawHand.x * (viewport.width / 2);
    const targetY = rawHand.y * (viewport.height / 2);
    const targetZ = 0; // Keep hand on Z plane for now, or rawHand.z * 5 for depth

    // Simple Lerp for smoothing input
    currentHandPos.current.x += (targetX - currentHandPos.current.x) * 0.15;
    currentHandPos.current.y += (targetY - currentHandPos.current.y) * 0.15;
    currentHandPos.current.z += (targetZ - currentHandPos.current.z) * 0.15;

    const hx = currentHandPos.current.x;
    const hy = currentHandPos.current.y;
    const hz = currentHandPos.current.z;

    const isHandPresent = rawHand.present;
    const isPinching = rawHand.pinching;

    // Update Visual Cursor
    if (cursorRef.current && lightRef.current) {
        cursorRef.current.position.copy(currentHandPos.current);
        lightRef.current.position.copy(currentHandPos.current);
        
        const targetScale = isHandPresent ? (isPinching ? 0.3 : 0.5) : 0;
        cursorRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
        
        // Cursor Color
        const cursorColor = isPinching ? '#ff0055' : '#00f2ff';
        (cursorRef.current.material as THREE.MeshBasicMaterial).color.set(cursorColor);
        lightRef.current.color.set(cursorColor);
        lightRef.current.intensity = isHandPresent ? 2 : 0;
    }

    // --- Particle Loop ---
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const u = particles[i * 2];
      const v = particles[i * 2 + 1];

      // 1. Base Shape Position
      const basePos = shape.formula(u, v, time);
      
      const cx = positionsAttr.getX(i);
      const cy = positionsAttr.getY(i);
      const cz = positionsAttr.getZ(i);

      let tx = basePos.x;
      let ty = basePos.y;
      let tz = basePos.z;

      // 2. Interaction Physics
      if (isHandPresent || (!isHandPresent && (hx !== 0 || hy !== 0))) {
         const dx = cx - hx;
         const dy = cy - hy;
         const dz = cz - hz;
         const distSq = dx*dx + dy*dy + dz*dz;
         const dist = Math.sqrt(distSq);
         
         // Interaction Radius
         const radius = 5.0;

         if (dist < radius) {
            if (isPinching) {
                // SHOCKWAVE / REPEL
                // Strong exponential force
                const force = (1.0 - dist / radius) * 4.0; 
                tx += (dx / dist) * force * 2;
                ty += (dy / dist) * force * 2;
                tz += (dz / dist) * force * 2;
            } else {
                // GRAVITY WELL / SWIRL
                const force = (1.0 - dist / radius);
                
                // Attraction
                tx -= (dx / dist) * force * 0.5;
                ty -= (dy / dist) * force * 0.5;
                tz -= (dz / dist) * force * 0.5;

                // Swirl (rotate around hand Z axis)
                // Tangent vector (-y, x)
                const swirlStr = force * 2.0;
                tx -= dy * swirlStr;
                ty += dx * swirlStr;
            }
         }
      }

      // 3. Integration (Lerp for stability)
      // Lower lerp = more viscosity/fluidity
      const lerpSpeed = 0.08;
      
      positionsAttr.setXYZ(
        i,
        cx + (tx - cx) * lerpSpeed,
        cy + (ty - cy) * lerpSpeed,
        cz + (tz - cz) * lerpSpeed
      );

      // 4. Coloring
      // Base hue moves with time
      const baseHue = (u + time * 0.05) % 1;
      let hue = baseHue;
      let sat = 0.8;
      let light = 0.6;

      // Interaction coloring
      if (isHandPresent) {
          const dx = positionsAttr.getX(i) - hx;
          const dy = positionsAttr.getY(i) - hy;
          const dist = Math.sqrt(dx*dx + dy*dy);
          
          if (dist < 4) {
              // Color shift near hand
              if (isPinching) {
                  hue = 0.95; // Red/Pink
                  sat = 1.0;
                  light = 0.8;
              } else {
                  hue = 0.5; // Cyan/Blue
                  sat = 1.0;
                  light = 0.8;
              }
          }
      }
      
      dummyColor.setHSL(hue, sat, light);
      colorsAttr.setXYZ(i, dummyColor.r, dummyColor.g, dummyColor.b);
    }

    positionsAttr.needsUpdate = true;
    colorsAttr.needsUpdate = true;
    
    // Global Rotation (slower when interacting)
    pointsRef.current.rotation.y += 0.001;
  });

  return (
    <>
        <points ref={pointsRef}>
        <bufferGeometry>
            <bufferAttribute
            attach="attributes-position"
            count={PARTICLE_COUNT}
            array={positions}
            itemSize={3}
            />
            <bufferAttribute
            attach="attributes-color"
            count={PARTICLE_COUNT}
            array={colors}
            itemSize={3}
            />
        </bufferGeometry>
        <pointsMaterial
            size={0.12}
            vertexColors
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
        />
        </points>

        {/* Interaction Cursor */}
        <mesh ref={cursorRef} position={[0,0,0]}>
            <sphereGeometry args={[0.5, 16, 16]} />
            <meshBasicMaterial transparent opacity={0.5} />
        </mesh>
        <pointLight ref={lightRef} distance={10} decay={2} />
    </>
  );
};

export default Particles;