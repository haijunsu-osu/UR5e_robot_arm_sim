# UR5e Robot Kinematics Simulator - Development Prompt

Act as a World-Class Frontend Engineer and Robotics Expert. Your task is to build a high-performance, interactive 3D simulation tool for the UR5e robot arm using React, Three.js (React Three Fiber), and Tailwind CSS.

## Project Overview
Create a web-based visualization tool that demonstrates Forward Kinematics (FK) and Inverse Kinematics (IK) for a 6-DOF UR5e robot arm. The application must bridge complex mathematical concepts with an intuitive UI.

## Technology Stack
- **Framework:** React 19+
- **Styling:** Tailwind CSS (via CDN or standard import)
- **3D Graphics:** Three.js, @react-three/fiber, @react-three/drei
- **Icons:** Lucide React
- **Language:** TypeScript

## Core Features & Requirements

### 1. User Interface Layout
The app should be divided into a sidebar for controls and a main area for visualization/data.
- **Top Left (FK Controls):** Six slider bars corresponding to the 6 robot joints. Input should be in **degrees**, converted to radians internally.
- **Bottom Left (IK Controls):** Sliders for the End-Effector's Target Pose:
  - Position: X, Y, Z (meters)
  - Orientation: Roll, Pitch, Yaw (degrees, Euler angles)
- **Right Area (Visualization/Math):** A large canvas area with a floating tab switcher to toggle between:
  - **3D Simulation:** The R3F canvas.
  - **Math & Parameters:** A detailed view of the underlying mathematics.

### 2. Kinematics Engine (`services/kinematics.ts`)
Implement a robust kinematics service:
- **DH Parameters:** Define standard UR5e Denavit-Hartenberg parameters.
- **Forward Kinematics (FK):** Compute the End-Effector transformation matrix from joint angles.
- **Inverse Kinematics (IK):** Implement a **Numerical Solver** (e.g., Jacobian Transpose or Damped Least Squares) to solve for joint angles given a target pose.
  - *Note:* The solver must run iteratively to minimize position and orientation error.
  - *Note:* Handle singularities and joint limits (-360 to 360 degrees) gracefully.

### 3. 3D Visualization (`components/Robot3D.tsx`)
- **Coordinate System:** **Z-UP** world (Gravity points -Z). The ground grid lies on the XY plane.
- **Robot Rendering:**
  - Build the robot recursively based on the DH parameter chain.
  - **Visual Style:**
    - **Joints (Z-Axis):** Render as **Grey** cylinders representing the axis of rotation.
    - **Links (X-Axis):** Render as **White** cylinders representing the physical link length.
    - **Joint offsets:** Connecting cylinders where applicable.
  - Add a **Global Coordinate Frame** at the origin.
  - Add a local coordinate frame at the End-Effector (TCP).
- **Environment:** Professional studio lighting, shadows, and a grid helper on the ground.

### 4. Math & Analysis Tab (`components/MathTab.tsx`)
This tab serves as an educational tool. It must display:
- **DH Parameter Table:** Real-time table showing Link index, Theta (live value), d, a, and Alpha.
- **Homogeneous Matrix:** The current 4x4 Transformation Matrix (${T_0^6}$).
- **IK Error Visualization:**
  - Real-time metrics showing the difference between the *Target Pose* (set by IK sliders) and the *Actual Pose* (result of FK on solved joints).
  - Visual bars indicating Position Error (meters) and Orientation Error (radians/degrees).
  - A status indicator (e.g., "Converged" vs "Unreachable").

### 5. Interaction Logic
- **FK Mode:** When a user moves a Joint slider, the robot moves, and the Target Pose sliders update to match the new position.
- **IK Mode:** When a user moves a Pose slider, the IK solver runs continuously to find the best joint configuration, updating the 3D robot and Joint sliders in real-time.

## Implementation Details

### File Structure
- `App.tsx`: Main state manager. Handles the "Drive Mode" (FK vs IK) to prevent circular dependency loops during updates.
- `constants.ts`: Store UR5e DH params and limits.
- `types.ts`: Define `Pose`, `RobotState`, `DHParameter`.
- `services/kinematics.ts`: Pure mathematical functions (Matrix4, Vector3 logic).
- `components/`: UI and 3D components.

### Visual Polish
- Use a dark theme (Slate/Zinc palette) for a professional CAD-like aesthetic.
- Ensure sliders are responsive and display values clearly (e.g., "90.00 deg").
- The 3D scene should look clean, with `Environment` presets from `drei`.

## Output Format
Provide the complete source code for all files necessary to run the application (index.html, index.tsx, App.tsx, etc.).
