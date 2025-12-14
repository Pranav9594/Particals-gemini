import { ParticleShape } from '../types';

export const SHAPES: ParticleShape[] = [
  {
    id: 'sphere',
    name: 'Nebula Sphere',
    formula: (u, v, t) => {
      const theta = u * Math.PI * 2;
      const phi = v * Math.PI;
      const r = 4 + Math.sin(t * 0.5 + u * 10) * 0.2;
      return {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta),
        z: r * Math.cos(phi)
      };
    }
  },
  {
    id: 'heart',
    name: 'Pulsing Heart',
    formula: (u, v, t) => {
      // Heart formula
      const theta = u * Math.PI * 2;
      // Distribute points along the heart curve mostly
      const r = 0.5; 
      // Parametric heart
      const x = 16 * Math.pow(Math.sin(theta), 3);
      const y = 13 * Math.cos(theta) - 5 * Math.cos(2 * theta) - 2 * Math.cos(3 * theta) - Math.cos(4 * theta);
      // Add depth
      const z = (v - 0.5) * 4;
      
      const scale = 0.3 + Math.sin(t * 2) * 0.05;
      return { x: x * scale, y: y * scale, z: z };
    }
  },
  {
    id: 'saturn',
    name: 'Saturn Rings',
    formula: (u, v, t) => {
      // 70% rings, 30% planet
      const isPlanet = v > 0.7;
      
      if (isPlanet) {
        // Planet
        const theta = u * Math.PI * 2;
        const phi = ((v - 0.7) / 0.3) * Math.PI;
        const r = 2.5;
        return {
          x: r * Math.sin(phi) * Math.cos(theta),
          y: r * Math.sin(phi) * Math.sin(theta),
          z: r * Math.cos(phi)
        };
      } else {
        // Rings
        const angle = u * Math.PI * 2;
        const radius = 4 + (v / 0.7) * 4; // 4 to 8
        return {
          x: radius * Math.cos(angle),
          y: Math.sin(angle * 10 + t) * 0.2, // Wave in rings
          z: radius * Math.sin(angle) * 0.4 // Tilted view
        };
      }
    }
  },
  {
    id: 'flower',
    name: 'Cosmic Flower',
    formula: (u, v, t) => {
      const theta = u * Math.PI * 2; // Angle around center
      const petalCount = 5;
      const r = 3 + Math.sin(theta * petalCount) * 2 * v; // Flower shape
      
      // Cup shape
      const z = v * 3 + Math.sin(t) * 0.5;
      
      return {
        x: r * Math.cos(theta),
        y: r * Math.sin(theta),
        z: z - 2
      };
    }
  },
  {
    id: 'fireworks',
    name: 'Fireworks',
    formula: (u, v, t) => {
      // Burst effect
      const burstTime = t % 3;
      const progress = burstTime / 3;
      
      const theta = u * Math.PI * 2;
      const phi = v * Math.PI;
      
      const velocity = 5 + Math.random() * 5; // Randomize slightly in instance if possible, here using deterministic based on u/v
      const r = progress * velocity * 2;
      const gravity = -9.8 * 0.5 * Math.pow(progress, 2);
      
      return {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.sin(phi) * Math.sin(theta) + gravity + 3, // Start higher
        z: r * Math.cos(phi)
      };
    }
  }
];