import React, { useMemo } from 'react';
import { UR5E_DH_PARAMS } from '../constants';
import { Pose } from '../types';
import { Matrix4, Vector3, Quaternion, Euler } from 'three';
import { getPoseFromMatrix } from '../services/kinematics';

interface MathTabProps {
  joints: number[];
  pose: Pose; // Target Pose
  fkMatrix: Matrix4; // Actual Matrix from current joints
}

const toDeg = (rad: number) => (rad * 180) / Math.PI;

export const MathTab: React.FC<MathTabProps> = ({ joints, pose, fkMatrix }) => {
  
  // Compute Error between Target Pose (pose) and Actual Pose (fkMatrix)
  const errorMetrics = useMemo(() => {
    const actualPose = getPoseFromMatrix(fkMatrix);
    
    // Position Error (Euclidean)
    const posDiff = new Vector3(
      pose.x - actualPose.x,
      pose.y - actualPose.y,
      pose.z - actualPose.z
    );
    const positionError = posDiff.length();

    // Orientation Error (Angle difference)
    // Create quaternions for both
    const targetQ = new Quaternion().setFromEuler(new Euler(pose.roll, pose.pitch, pose.yaw, 'XYZ'));
    const actualQ = new Quaternion().setFromEuler(new Euler(actualPose.roll, actualPose.pitch, actualPose.yaw, 'XYZ'));
    
    // Angle between two quaternions: 2 * acos(|q1.dot(q2)|)
    const dot = Math.abs(targetQ.dot(actualQ));
    // Clamp dot to 1 to avoid NaN issues with floating point errors
    const angleError = 2 * Math.acos(Math.min(dot, 1.0));

    return { positionError, angleError, actualPose };
  }, [pose, fkMatrix]);

  const { positionError, angleError, actualPose } = errorMetrics;

  // Determine status color based on error threshold
  const isConverged = positionError < 0.002 && angleError < 0.05;
  const statusColor = isConverged ? 'text-green-400' : 'text-orange-400';

  return (
    <div className="bg-slate-800 p-6 rounded-lg shadow-lg text-slate-300 h-full overflow-y-auto font-sans">
      <h2 className="text-xl font-bold text-white mb-4">Kinematic Analysis</h2>

      {/* IK Error Visualization Section */}
      <section className="mb-8 bg-slate-900/50 p-4 rounded-lg border border-slate-700">
        <div className="flex justify-between items-center mb-3">
           <h3 className="text-lg font-semibold text-white">IK Error Metrics</h3>
           <span className={`text-xs font-bold px-2 py-1 rounded bg-slate-800 ${statusColor}`}>
             {isConverged ? 'CONVERGED' : 'CONVERGING / UNREACHABLE'}
           </span>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-slate-800 p-3 rounded">
            <div className="text-xs text-slate-500 mb-1">Position Error (Δd)</div>
            <div className={`text-xl font-mono ${positionError < 0.001 ? 'text-slate-200' : 'text-orange-300'}`}>
              {positionError.toFixed(5)} <span className="text-xs text-slate-500">m</span>
            </div>
            {/* Simple bar visualization */}
            <div className="w-full h-1 bg-slate-700 mt-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 transition-all duration-75" 
                style={{ width: `${Math.min(positionError * 100, 100)}%` }}
              />
            </div>
          </div>
          
          <div className="bg-slate-800 p-3 rounded">
            <div className="text-xs text-slate-500 mb-1">Orientation Error (Δθ)</div>
            <div className={`text-xl font-mono ${angleError < 0.01 ? 'text-slate-200' : 'text-orange-300'}`}>
              {toDeg(angleError).toFixed(3)} <span className="text-xs text-slate-500">deg</span>
            </div>
             <div className="w-full h-1 bg-slate-700 mt-2 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-500 transition-all duration-75" 
                style={{ width: `${Math.min(angleError * 50, 100)}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-4 text-xs font-mono grid grid-cols-2 gap-x-4 gap-y-1 text-slate-400">
           <div className="col-span-2 text-slate-500 border-b border-slate-700 pb-1 mb-1">Target vs Actual</div>
           <span>Tx: {pose.x.toFixed(3)}</span> <span className={Math.abs(pose.x - actualPose.x) > 0.001 ? 'text-orange-300' : 'text-green-300'}>Ax: {actualPose.x.toFixed(3)}</span>
           <span>Ty: {pose.y.toFixed(3)}</span> <span className={Math.abs(pose.y - actualPose.y) > 0.001 ? 'text-orange-300' : 'text-green-300'}>Ay: {actualPose.y.toFixed(3)}</span>
           <span>Tz: {pose.z.toFixed(3)}</span> <span className={Math.abs(pose.z - actualPose.z) > 0.001 ? 'text-orange-300' : 'text-green-300'}>Az: {actualPose.z.toFixed(3)}</span>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-blue-400 mb-2">Denavit-Hartenberg (DH) Parameters</h3>
        <p className="text-sm mb-2 text-slate-400">Standard DH parameters used for the UR5e model.</p>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left text-slate-300">
            <thead className="text-xs text-slate-400 uppercase bg-slate-700">
              <tr>
                <th className="px-4 py-2">Link (i)</th>
                <th className="px-4 py-2">θ (Theta) [deg]</th>
                <th className="px-4 py-2">d (Offset) [m]</th>
                <th className="px-4 py-2">a (Length) [m]</th>
                <th className="px-4 py-2">α (Twist) [deg]</th>
              </tr>
            </thead>
            <tbody>
              {UR5E_DH_PARAMS.map((param, idx) => (
                <tr key={param.link} className="border-b border-slate-700 hover:bg-slate-700/50">
                  <td className="px-4 py-2 font-medium text-white">{param.link}</td>
                  <td className="px-4 py-2 text-blue-300 font-mono">
                    {toDeg(joints[idx]).toFixed(2)}
                  </td>
                  <td className="px-4 py-2">{param.d}</td>
                  <td className="px-4 py-2">{param.a}</td>
                  <td className="px-4 py-2">{toDeg(param.alpha).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-green-400 mb-2">Homogeneous Transformation Matrix (${`T_0^6`})</h3>
        <p className="text-sm mb-2 text-slate-400">
          Represents the position and orientation of the end-effector relative to the base frame.
        </p>
        <div className="bg-slate-900 p-4 rounded font-mono text-xs md:text-sm overflow-x-auto">
          {(() => {
            const elements = fkMatrix.elements;
            return (
              <div className="grid grid-cols-4 gap-2 text-center w-64 md:w-80">
                {/* Three.js uses column-major order internally, need to map correctly for display */}
                {/* Row 1 */}
                <span>{elements[0].toFixed(4)}</span><span>{elements[4].toFixed(4)}</span><span>{elements[8].toFixed(4)}</span><span>{elements[12].toFixed(4)}</span>
                {/* Row 2 */}
                <span>{elements[1].toFixed(4)}</span><span>{elements[5].toFixed(4)}</span><span>{elements[9].toFixed(4)}</span><span>{elements[13].toFixed(4)}</span>
                {/* Row 3 */}
                <span>{elements[2].toFixed(4)}</span><span>{elements[6].toFixed(4)}</span><span>{elements[10].toFixed(4)}</span><span>{elements[14].toFixed(4)}</span>
                {/* Row 4 */}
                <span>{elements[3].toFixed(4)}</span><span>{elements[7].toFixed(4)}</span><span>{elements[11].toFixed(4)}</span><span>{elements[15].toFixed(4)}</span>
              </div>
            );
          })()}
        </div>
      </section>
    </div>
  );
};