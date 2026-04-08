import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import * as THREE from 'three';

// 3D Hand model built procedurally with finger bone animations
// This creates a rigged hand using basic geometries that can animate finger positions

function Finger({ position, rotation, isOpen, color = '#e0d0ff', delay = 0 }) {
  const groupRef = useRef();
  const targetRotation = isOpen ? 0 : Math.PI / 2;

  useFrame((_, delta) => {
    if (groupRef.current) {
      const current = groupRef.current.rotation.x;
      const target = targetRotation;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(current, target, delta * 3);
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Proximal phalanx */}
      <mesh position={[0, 0.18, 0]}>
        <capsuleGeometry args={[0.04, 0.2, 8, 16]} />
        <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
      </mesh>

      {/* Middle + Distal phalanx group (bends) */}
      <group ref={groupRef} position={[0, 0.32, 0]}>
        {/* Middle phalanx */}
        <mesh position={[0, 0.12, 0]}>
          <capsuleGeometry args={[0.035, 0.15, 8, 16]} />
          <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
        </mesh>

        {/* Distal phalanx */}
        <group position={[0, 0.25, 0]}>
          <mesh position={[0, 0.08, 0]}>
            <capsuleGeometry args={[0.03, 0.1, 8, 16]} />
            <meshStandardMaterial color={color} roughness={0.4} metalness={0.1} />
          </mesh>
          {/* Fingertip */}
          <mesh position={[0, 0.15, 0]}>
            <sphereGeometry args={[0.032, 16, 16]} />
            <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function ThumbFinger({ isOpen }) {
  const groupRef = useRef();
  const targetRotation = isOpen ? -0.2 : Math.PI / 3;

  useFrame((_, delta) => {
    if (groupRef.current) {
      const current = groupRef.current.rotation.z;
      groupRef.current.rotation.z = THREE.MathUtils.lerp(current, targetRotation, delta * 3);
    }
  });

  return (
    <group position={[-0.2, 0.1, 0.05]} rotation={[0, 0, 0.5]}>
      {/* Base */}
      <mesh position={[0, 0.12, 0]}>
        <capsuleGeometry args={[0.045, 0.15, 8, 16]} />
        <meshStandardMaterial color="#e0d0ff" roughness={0.4} metalness={0.1} />
      </mesh>

      <group ref={groupRef} position={[0, 0.22, 0]}>
        <mesh position={[0, 0.1, 0]}>
          <capsuleGeometry args={[0.04, 0.12, 8, 16]} />
          <meshStandardMaterial color="#e0d0ff" roughness={0.4} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.2, 0]}>
          <sphereGeometry args={[0.042, 16, 16]} />
          <meshStandardMaterial color="#e0d0ff" roughness={0.3} metalness={0.1} />
        </mesh>
      </group>
    </group>
  );
}

function HandModel({ gesture }) {
  const handRef = useRef();

  useFrame((state) => {
    if (handRef.current) {
      handRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  const fingerData = useMemo(() => {
    if (!gesture) return { thumb: true, index: true, middle: true, ring: true, pinky: true };
    return gesture;
  }, [gesture]);

  return (
    <group ref={handRef} rotation={[0.3, 0, 0]} position={[0, -0.5, 0]}>
      {/* Palm */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[0.45, 0.25, 0.12]} />
        <meshStandardMaterial color="#d4c4f0" roughness={0.5} metalness={0.05} />
      </mesh>

      {/* Lower palm */}
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[0.4, 0.12, 0.11]} />
        <meshStandardMaterial color="#d4c4f0" roughness={0.5} metalness={0.05} />
      </mesh>

      {/* Wrist */}
      <mesh position={[0, -0.28, 0]}>
        <capsuleGeometry args={[0.08, 0.12, 8, 16]} />
        <meshStandardMaterial color="#cbb8e8" roughness={0.5} metalness={0.05} />
      </mesh>

      {/* Thumb */}
      <ThumbFinger isOpen={fingerData.thumb} />

      {/* Index finger */}
      <Finger
        position={[-0.12, 0.12, 0]}
        rotation={[0, 0, 0]}
        isOpen={fingerData.index}
      />

      {/* Middle finger */}
      <Finger
        position={[-0.02, 0.14, 0]}
        rotation={[0, 0, 0]}
        isOpen={fingerData.middle}
      />

      {/* Ring finger */}
      <Finger
        position={[0.08, 0.12, 0]}
        rotation={[0, 0, 0]}
        isOpen={fingerData.ring}
      />

      {/* Pinky finger */}
      <Finger
        position={[0.18, 0.08, 0]}
        rotation={[0, 0, 0.05]}
        isOpen={fingerData.pinky}
        color="#d8c8f2"
      />
    </group>
  );
}

export default function Hand3D({ gesture, className = '' }) {
  return (
    <div className={`hand-3d-container ${className}`} style={{ height: '350px' }}>
      <Canvas
        camera={{ position: [0, 0, 2.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[2, 3, 5]} intensity={1} color="#ffffff" />
        <directionalLight position={[-2, 1, 3]} intensity={0.4} color="#a78bfa" />
        <pointLight position={[0, 2, 1]} intensity={0.5} color="#818cf8" />

        <HandModel gesture={gesture} />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={(3 * Math.PI) / 4}
          autoRotate={false}
        />
      </Canvas>
    </div>
  );
}
