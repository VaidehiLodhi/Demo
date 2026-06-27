"use client";

import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { useRef } from "react";
import { OrbitControls } from "@react-three/drei";

const BasicParticles =()=> {
    const points = useRef<THREE.Mesh>(null!);
    return (
        <points ref={points}>
            <sphereGeometry args={[1, 48, 48]} />
            <pointsMaterial 
                color="#5786f5"
                size={0.015}
                sizeAttenuation
            /> 
        </points>
    )
}

export const Particles =()=> {
    return (
        <Canvas
            camera={{position: [1.5, 1.5, 1.5]}}
        >
            <ambientLight intensity={0.5}/>
            <BasicParticles/>
            <OrbitControls autoRotate/>
        </Canvas>
    )
}