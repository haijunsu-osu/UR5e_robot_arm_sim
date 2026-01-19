export interface RobotState {
  joints: number[]; // [j1, j2, j3, j4, j5, j6] in radians
}

export interface Pose {
  x: number;
  y: number;
  z: number;
  roll: number;
  pitch: number;
  yaw: number;
}

export enum ControlMode {
  FK = 'FK',
  IK = 'IK',
}

export interface DHParameter {
  link: number;
  alpha: number; // twist
  a: number;     // link length
  d: number;     // link offset
  thetaOffset?: number; 
}