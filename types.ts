export interface ParticleShape {
  id: string;
  name: string;
  // A function that takes (u, v, t) and returns {x, y, z}
  // u, v are normalized coordinates 0..1
  // t is time
  formula: (u: number, v: number, t: number) => { x: number; y: number; z: number };
}

export interface HandData {
  x: number; // Normalized -1 to 1
  y: number; // Normalized -1 to 1
  z: number; // Estimated depth
  pinching: boolean; // Is the user pinching?
  present: boolean; // Is a hand detected?
}

export enum AppState {
  IDLE = 'IDLE',
  LOADING_SHAPE = 'LOADING_SHAPE',
  ERROR = 'ERROR'
}