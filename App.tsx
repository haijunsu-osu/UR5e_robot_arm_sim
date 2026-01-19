import React, { useState, useEffect, useCallback } from 'react';
import Robot3D from './components/Robot3D';
import { Controls } from './components/Controls';
import { MathTab } from './components/MathTab';
import { INITIAL_JOINTS } from './constants';
import { calculateFKMatrix, getPoseFromMatrix, calculateIK } from './services/kinematics';
import { Pose } from './types';
import { Box, Activity, Settings } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [joints, setJoints] = useState<number[]>(INITIAL_JOINTS);
  const [pose, setPose] = useState<Pose>({ x: 0, y: 0, z: 0, roll: 0, pitch: 0, yaw: 0 });
  const [activeTab, setActiveTab] = useState<'viz' | 'math'>('viz');
  
  // Track who is driving the state to avoid loop
  // 'FK' = Sliders moving joints
  // 'IK' = Sliders moving pose
  const [driveMode, setDriveMode] = useState<'FK' | 'IK'>('FK');

  // Initialize Pose on Mount
  useEffect(() => {
    const mat = calculateFKMatrix(INITIAL_JOINTS);
    const initialPose = getPoseFromMatrix(mat);
    setPose(initialPose);
  }, []);

  // Handler for Joint Slider Changes (FK)
  const handleJointChange = useCallback((index: number, value: number) => {
    setDriveMode('FK');
    const newJoints = [...joints];
    newJoints[index] = value;
    setJoints(newJoints);

    // Update Pose immediately for feedback
    const mat = calculateFKMatrix(newJoints);
    setPose(getPoseFromMatrix(mat));
  }, [joints]);

  // Handler for Pose Slider Changes (IK)
  const handlePoseChange = useCallback((key: keyof Pose, value: number) => {
    setDriveMode('IK');
    const newPose = { ...pose, [key]: value };
    setPose(newPose);

    // Solve IK
    // We run this synchronously here for the demo. 
    // In a heavy app, this might be debounced or in a worker.
    const newJoints = calculateIK(newPose, joints);
    setJoints(newJoints);
  }, [pose, joints]);

  return (
    <div className="flex flex-col h-screen w-full bg-slate-950 text-white overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="text-blue-500" />
          <h1 className="text-xl font-bold tracking-tight">UR5e <span className="text-slate-500 font-normal">Kinematics Studio</span></h1>
        </div>
        <div className="text-xs text-slate-500 font-mono">
           React + Three.js + TypeScript
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Sidebar: Controls */}
        <aside className="w-[350px] flex flex-col border-r border-slate-800 bg-slate-900/50 p-4 overflow-hidden z-10">
          <Controls 
            joints={joints} 
            pose={pose} 
            onJointChange={handleJointChange}
            onPoseChange={handlePoseChange}
          />
        </aside>

        {/* Right Content: Visualization or Math */}
        <section className="flex-1 flex flex-col relative bg-slate-950">
          
          {/* Tabs */}
          <div className="absolute top-4 right-4 z-20 flex bg-slate-800 rounded-lg p-1 shadow-xl border border-slate-700">
            <button
              onClick={() => setActiveTab('viz')}
              className={`flex items-center gap-2 px-4 py-2 text-sm rounded-md transition-all ${
                activeTab === 'viz' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Box size={16} />
              3D Simulation
            </button>
            <button
              onClick={() => setActiveTab('math')}
              className={`flex items-center gap-2 px-4 py-2 text-sm rounded-md transition-all ${
                activeTab === 'math' 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Settings size={16} />
              Math & Parameters
            </button>
          </div>

          <div className="flex-1 relative w-full h-full p-4">
             {activeTab === 'viz' ? (
                <Robot3D joints={joints} />
             ) : (
                <MathTab 
                  joints={joints} 
                  pose={pose} 
                  fkMatrix={calculateFKMatrix(joints)} 
                />
             )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
