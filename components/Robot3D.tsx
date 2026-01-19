import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Environment } from '@react-three/drei';
import { DoubleSide } from 'three';
import { UR5E_DH_PARAMS } from '../constants';

interface Robot3DProps {
  joints: number[];
}

/**
 * Recursive component to visualize the robot chain based on DH parameters.
 * 
 * Visualization Logic based on DH Transform (Standard):
 * Frame i-1 -> Frame i
 * 1. Rotate Z_{i-1} by theta_i
 * 2. Translate Z_{i-1} by d_i
 * 3. Translate X_i by a_i
 * 4. Rotate X_i by alpha_i
 */
const RobotChain = ({ joints, index = 0 }: { joints: number[]; index?: number }) => {
  // Base case: End Effector (after last joint)
  if (index >= joints.length) {
     return (
        <group>
           {/* TCP / Tool Center Point */}
           <axesHelper args={[0.2]} />
           <mesh rotation={[Math.PI/2, 0, 0]} position={[0, 0, 0.04]}>
             <cylinderGeometry args={[0.01, 0.01, 0.08]} />
             <meshStandardMaterial color="#ff0055" />
           </mesh>
        </group>
     )
  }

  const { a, d, alpha } = UR5E_DH_PARAMS[index];
  const theta = joints[index];
  
  // d is the offset along the Z axis (common normal).
  // a is the length of the link along the X axis.
  
  return (
    // 1. Rotate around Z (Joint Angle)
    <group rotation={[0, 0, theta]}>
       
       {/* VISUALIZATION: JOINT AXIS (Z) */}
       {/* The rotation theta happens around this Z axis. We draw a grey cylinder to represent the joint. */}
       <mesh rotation={[Math.PI/2, 0, 0]}>
         <cylinderGeometry args={[0.05, 0.05, 0.12, 32]} />
         <meshStandardMaterial color="#888888" />
       </mesh>
       
       {/* VISUALIZATION: Z-OFFSET (d) */}
       {/* If there is a translation along Z, draw a connecting cylinder (e.g. for the Base or Wrist offsets) */}
       {Math.abs(d) > 0.01 && (
         <mesh position={[0, 0, d/2]} rotation={[Math.PI/2, 0, 0]}>
           <cylinderGeometry args={[0.035, 0.035, Math.abs(d), 16]} />
           <meshStandardMaterial color="#666666" />
         </mesh>
       )}

       {/* 2. Translate along Z (Offset) */}
       <group position={[0, 0, d]}>
          
          {/* 3. Translate along X (Link Length) */}
          <group position={[a, 0, 0]}>
             
             {/* VISUALIZATION: LINK (X-AXIS) */}
             {/* Draw a white cylinder along the X-axis (from previous Z to current Z) */}
             {Math.abs(a) > 0.01 && (
                <mesh position={[-a/2, 0, 0]} rotation={[0, 0, Math.PI/2]}>
                  <cylinderGeometry args={[0.04, 0.04, Math.abs(a), 16]} />
                  <meshStandardMaterial color="#ffffff" />
                </mesh>
             )}
             
             {/* 4. Rotate around X (Twist) */}
             <group rotation={[alpha, 0, 0]}>
                {/* Recursively render the next link in the chain */}
                <RobotChain joints={joints} index={index+1} />
             </group>
          </group>
       </group>
    </group>
  )
}

const Robot3D: React.FC<Robot3DProps> = ({ joints }) => {
  return (
    <div className="w-full h-full bg-slate-900 rounded-lg overflow-hidden shadow-inner relative">
      {/* Legend Overlay */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/80 p-2 rounded text-xs text-white pointer-events-none backdrop-blur-sm border border-slate-700">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-3 h-3 bg-gray-500 rounded-full"></div> <span>Joint (Z-Axis)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-white border border-gray-500 rounded-full"></div> <span>Link (X-Axis)</span>
        </div>
      </div>

      <Canvas shadows>
        {/* Z-up configuration: Set up={[0, 0, 1]} on the camera */}
        <PerspectiveCamera makeDefault position={[1.5, 1.5, 1.5]} up={[0, 0, 1]} fov={45} />
        <OrbitControls makeDefault target={[0, 0, 0.4]} />
        
        <Environment preset="city" />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 10, 5]} intensity={1.2} castShadow />

        {/* Global Coordinate Frame (World Origin) */}
        <axesHelper args={[0.5]} />
        
        {/* Grid and Floor on XY Plane (Z=0) */}
        <Grid
          position={[0, 0, -0.01]} 
          rotation={[Math.PI / 2, 0, 0]} // Rotate to align with XY plane
          args={[10.5, 10.5]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#6f6f6f"
          sectionSize={2}
          sectionThickness={1}
          sectionColor="#9d4b4b"
          fadeDistance={30}
          fadeStrength={1}
          infiniteGrid
        />
        
        {/* Render the Robot starting from the base */}
        <group position={[0, 0, 0]}>
           <RobotChain joints={joints} />
        </group>
        
        {/* Floor Plane on XY */}
        <mesh position={[0, 0, -0.02]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#1a1a1a" side={DoubleSide} />
        </mesh>
      </Canvas>
    </div>
  );
};

export default Robot3D;