"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { ShaderMaterial } from "three";

import * as THREE from "three";
import { fragmentShader, vertexShader } from "./TopoplaneShader";

function hexToVec3(hex: string) {
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  return new THREE.Vector3(r, g, b);
}

const gridColors = [
  "04131D", "04131D", "04131D", "04131D",
  "023878", "2462C8", "2462C8", "023878",
  "95CFFF", "3693FF", "3693FF", "95CFFF",
  "F7F9FF", "FFFFFF", "FFFFFF", "F7F9FF",
].map(hexToVec3);

function MeshGradientMesh() {
    const matRef = useRef<ShaderMaterial>(null);
    const { viewport } = useThree();

    return (
        <mesh scale={[viewport.width, viewport.height, 1]}>
            <planeGeometry args={[1, 1]} />
            <shaderMaterial
                ref={matRef}
                vertexShader={vertexShader}
                fragmentShader={fragmentShader}
                uniforms={{
                    colors: {value: gridColors},
                }}
            />
        </mesh>
    );
}

export function MeshGradientBackground() {
  return (
    <div
      className="rounded-[20px] overflow-hidden z-[-10]"
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      <Canvas
        orthographic
        camera={{ near: -1, far: 1, zoom: 1, position: [0, 0, 1] }}
        gl={{ antialias: true, alpha: false }}
        style={{ width: "100%", height: "100%" }}
        dpr={2}
      >
        <MeshGradientMesh />
      </Canvas>
    </div>
  );
}