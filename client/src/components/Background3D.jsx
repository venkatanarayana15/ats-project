import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Stars } from '@react-three/drei';

const Particle = ({ position }) => {
    const mesh = useRef();

    useFrame((state) => {
        if (mesh.current) {
            mesh.current.rotation.x += 0.01;
            mesh.current.rotation.y += 0.02;
            mesh.current.position.y += Math.sin(state.clock.elapsedTime + position[0]) * 0.002;
        }
    });

    return (
        <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <mesh ref={mesh} position={position}>
                <dodecahedronGeometry args={[0.2, 0]} />
                <meshStandardMaterial
                    color="#6366f1"
                    emissive="#a855f7"
                    emissiveIntensity={2}
                    roughness={0}
                    metalness={1}
                />
            </mesh>
        </Float>
    );
};

const Scene = () => {
    const particlePositions = useMemo(() => {
        const positions = [];
        for (let i = 0; i < 30; i++) {
            // Spread particles across a wider area
            positions.push([
                (Math.random() - 0.5) * 20,
                (Math.random() - 0.5) * 15,
                (Math.random() - 0.5) * 10 - 5
            ]);
        }
        return positions;
    }, []);

    return (
        <>
            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1.5} color="#06b6d4" />
            <pointLight position={[-10, -10, -10]} intensity={1} color="#ef4444" />

            <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />

            {particlePositions.map((pos, i) => (
                <Particle key={i} position={pos} />
            ))}
        </>
    );
};

const Background3D = () => {
    return (
        <div className="scene-3d-container" style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100vh', zIndex: -1, pointerEvents: 'none' }}>
            <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
                <Scene />
            </Canvas>
        </div>
    );
};

export default Background3D;
