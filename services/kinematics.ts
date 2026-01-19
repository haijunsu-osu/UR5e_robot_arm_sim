import { Matrix4, Vector3, Euler, Quaternion, MathUtils } from 'three';
import { UR5E_DH_PARAMS, JOINT_LIMITS } from '../constants';
import { Pose } from '../types';

// Helper to convert DH parameters to a transformation matrix
export const getTransformationMatrix = (theta: number, d: number, a: number, alpha: number): Matrix4 => {
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const ca = Math.cos(alpha);
  const sa = Math.sin(alpha);

  const m = new Matrix4();
  m.set(
    c, -s * ca, s * sa, a * c,
    s, c * ca, -c * sa, a * s,
    0, sa, ca, d,
    0, 0, 0, 1
  );
  return m;
};

// Forward Kinematics: Calculates the end-effector transformation matrix from joint angles
export const calculateFKMatrix = (joints: number[]): Matrix4 => {
  let T = new Matrix4(); // Identity

  joints.forEach((theta, index) => {
    const params = UR5E_DH_PARAMS[index];
    const mat = getTransformationMatrix(theta, params.d, params.a, params.alpha);
    T.multiply(mat);
  });

  return T;
};

// Get Pose object from Matrix
export const getPoseFromMatrix = (matrix: Matrix4): Pose => {
  const position = new Vector3();
  const quaternion = new Quaternion();
  const scale = new Vector3();

  matrix.decompose(position, quaternion, scale);

  const euler = new Euler().setFromQuaternion(quaternion, 'XYZ');

  return {
    x: position.x,
    y: position.y,
    z: position.z,
    roll: euler.x,
    pitch: euler.y,
    yaw: euler.z,
  };
};

// Inverse Kinematics using Jacobian Transpose / Damped Least Squares Iterative Solver
// A simplified numerical approach suitable for the web visualizer
export const calculateIK = (targetPose: Pose, currentJoints: number[]): number[] => {
  const maxIterations = 50;
  const tolerance = 0.001; // Position error tolerance
  const learningRate = 0.1; // damping factor

  let joints = [...currentJoints];
  
  const targetPosVec = new Vector3(targetPose.x, targetPose.y, targetPose.z);
  const targetRotEuler = new Euler(targetPose.roll, targetPose.pitch, targetPose.yaw, 'XYZ');
  const targetQuat = new Quaternion().setFromEuler(targetRotEuler);

  for (let iter = 0; iter < maxIterations; iter++) {
    // 1. Calculate Forward Kinematics with current joints
    const currentMatrix = calculateFKMatrix(joints);
    const currentPos = new Vector3();
    const currentQuat = new Quaternion();
    const scale = new Vector3();
    currentMatrix.decompose(currentPos, currentQuat, scale);

    // 2. Calculate Error
    const posError = new Vector3().subVectors(targetPosVec, currentPos);
    
    // Orientation error (simplified approximation using quaternion difference)
    const rotErrorQuat = new Quaternion().copy(targetQuat).multiply(currentQuat.clone().invert());
    const rotErrorEuler = new Euler().setFromQuaternion(rotErrorQuat);
    // Convert to vector approximation for small angles
    const rotError = new Vector3(rotErrorEuler.x, rotErrorEuler.y, rotErrorEuler.z);

    // Check convergence
    if (posError.length() < tolerance && rotError.length() < tolerance) {
      break;
    }

    // 3. Calculate Jacobian (Numerical perturbation)
    // Jacobian J is 6x6 matrix relating dTheta to dX (linear + angular velocity)
    // We will solve dTheta = J_inverse * Error * rate
    // Since calculating J_inverse is expensive, we use Jacobian Transpose or simple gradient descent per joint
    
    // Gradient Descent Approach (Simplified CCD-like logic combined with Jacobian intuition)
    // For each joint, compute how moving it slightly affects the end effector, then move it in the direction that reduces error.
    
    const delta = 0.001; 
    const newJoints = [...joints];

    for (let j = 0; j < 6; j++) {
      // Perturb joint j
      const originalVal = joints[j];
      const perturbedJoints = [...joints];
      perturbedJoints[j] += delta;

      const pMatrix = calculateFKMatrix(perturbedJoints);
      const pPos = new Vector3();
      const pQuat = new Quaternion();
      pMatrix.decompose(pPos, pQuat, new Vector3());

      // Partial derivatives (columns of Jacobian)
      const dPos = new Vector3().subVectors(pPos, currentPos).divideScalar(delta);
      
      // We focus primarily on position for stability in this simple demo, 
      // adding orientation contribution can make it unstable without a robust DLS solver.
      // But we will add a small factor for orientation.
      
      // Update joint based on error projection onto the gradient
      // dTheta = rate * (J_transpose * error)
      const posContribution = dPos.dot(posError);
      
      // Simple orientation contribution check
      // Calculate angular change
      const pRotErrorQuat = new Quaternion().copy(pQuat).multiply(currentQuat.clone().invert());
      const pRotEuler = new Euler().setFromQuaternion(pRotErrorQuat);
      const dRot = new Vector3(pRotEuler.x, pRotEuler.y, pRotEuler.z).divideScalar(delta);
      const rotContribution = dRot.dot(rotError);

      let change = (posContribution + rotContribution * 0.1) * learningRate;

      // Clamp change to prevent wild oscillations
      change = MathUtils.clamp(change, -0.2, 0.2);

      newJoints[j] += change;
    }

    joints = newJoints;
  }

  // Normalize joints to -2PI to 2PI to keep them sane
  return joints.map(j => {
    while (j > Math.PI) j -= 2 * Math.PI;
    while (j < -Math.PI) j += 2 * Math.PI;
    return j;
  });
};
