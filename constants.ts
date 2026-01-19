import { DHParameter } from './types';

// UR5e Standard DH Parameters
// alpha: rotation around x
// a: translation along x
// d: translation along z
// theta: rotation around z (variable + offset)
export const UR5E_DH_PARAMS: DHParameter[] = [
  { link: 1, alpha: Math.PI / 2, a: 0, d: 0.1625 },
  { link: 2, alpha: 0, a: -0.425, d: 0 },
  { link: 3, alpha: 0, a: -0.3922, d: 0 },
  { link: 4, alpha: Math.PI / 2, a: 0, d: 0.1333 },
  { link: 5, alpha: -Math.PI / 2, a: 0, d: 0.0997 },
  { link: 6, alpha: 0, a: 0, d: 0.0996 },
];

export const JOINT_LIMITS = {
  min: -2 * Math.PI,
  max: 2 * Math.PI,
};

// Initial Home Position
export const INITIAL_JOINTS = [0, -Math.PI / 2, Math.PI / 2, -Math.PI / 2, -Math.PI / 2, 0];
