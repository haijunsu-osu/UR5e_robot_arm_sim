import React from 'react';
import { Pose } from '../types';

interface ControlsProps {
  joints: number[];
  pose: Pose;
  onJointChange: (index: number, value: number) => void;
  onPoseChange: (key: keyof Pose, value: number) => void;
}

const toDeg = (rad: number) => (rad * 180) / Math.PI;
const toRad = (deg: number) => (deg * Math.PI) / 180;

const Slider = ({ label, value, min, max, step, onChange, unit }: any) => (
  <div className="mb-2">
    <div className="flex justify-between text-xs text-slate-300 mb-1">
      <span>{label}</span>
      <span className="font-mono">{value.toFixed(2)} {unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
    />
  </div>
);

export const Controls: React.FC<ControlsProps> = ({ joints, pose, onJointChange, onPoseChange }) => {
  return (
    <div className="flex flex-col h-full gap-4">
      {/* FK Controls */}
      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-lg flex-1 overflow-y-auto">
        <h2 className="text-sm font-bold text-blue-400 mb-4 border-b border-slate-700 pb-2">
          Forward Kinematics (Joint Angles)
        </h2>
        {joints.map((joint, idx) => (
          <Slider
            key={`j${idx}`}
            label={`Joint ${idx + 1}`}
            value={toDeg(joint)}
            min={-360}
            max={360}
            step={1}
            unit="deg"
            onChange={(val: number) => onJointChange(idx, toRad(val))}
          />
        ))}
        <div className="mt-4 p-2 bg-slate-900 rounded text-xs text-slate-400 font-mono">
           Adjust joint angles to drive the robot. FK computes the end-effector pose.
        </div>
      </div>

      {/* IK Controls */}
      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 shadow-lg flex-1 overflow-y-auto">
        <h2 className="text-sm font-bold text-green-400 mb-4 border-b border-slate-700 pb-2">
          Inverse Kinematics (End Effector)
        </h2>
        <div className="grid grid-cols-1 gap-1">
          <Slider label="X Position" value={pose.x} min={-1.0} max={1.0} step={0.01} unit="m" onChange={(v: number) => onPoseChange('x', v)} />
          <Slider label="Y Position" value={pose.y} min={-1.0} max={1.0} step={0.01} unit="m" onChange={(v: number) => onPoseChange('y', v)} />
          <Slider label="Z Position" value={pose.z} min={-0.2} max={1.5} step={0.01} unit="m" onChange={(v: number) => onPoseChange('z', v)} />
          
          <div className="my-2 border-t border-slate-700"></div>
          
          <Slider label="Roll (X)" value={toDeg(pose.roll)} min={-180} max={180} step={1} unit="deg" onChange={(v: number) => onPoseChange('roll', toRad(v))} />
          <Slider label="Pitch (Y)" value={toDeg(pose.pitch)} min={-180} max={180} step={1} unit="deg" onChange={(v: number) => onPoseChange('pitch', toRad(v))} />
          <Slider label="Yaw (Z)" value={toDeg(pose.yaw)} min={-180} max={180} step={1} unit="deg" onChange={(v: number) => onPoseChange('yaw', toRad(v))} />
        </div>
        <div className="mt-4 p-2 bg-slate-900 rounded text-xs text-slate-400 font-mono">
           Move the Target Pose. The Numerical Jacobian Solver estimates joint angles to reach the target.
        </div>
      </div>
    </div>
  );
};