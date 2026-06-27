'use client'

import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls } from "@react-three/drei"
import { useMemo, useRef } from "react"
import * as THREE from "three"

const vertexShader = `
  uniform float u_time;
  varying vec2 vUv;
  varying float vZ;

  void main() {
      //vUv = uv;
      vec4 modelPosition = modelMatrix * vec4(position, 1.0);
      modelPosition.y += sin(modelPosition.x * 4.0 + u_time * 2.0) * 0.2;
      modelPosition.y += sin(modelPosition.z * 6.0 + u_time * 2.0) * 0.1;

      vZ = modelPosition.y;

      vec4 viewPosition = viewMatrix * modelPosition;
      vec4 projectedPosition = projectionMatrix * viewPosition;

      gl_Position = projectedPosition;
  }
`

const fragmentShader =`
  uniform vec3 u_colorA;
  uniform vec3 u_colorB;
  varying vec2 vUv;
  varying float vZ;

  //vec3 colorA = vec3(0.912, 0.191, 0.652);
  //vec3 colorB = vec3(1.000, 0.777, 0.052);

  void main() {
      // "Normalizing" with an arbitary value
      // cleaner technique later
      //vec2 normalizedPixel = gl_FragCoord.xy/600.0;
      //vec3 color = mix(colorA, colorB, normalizedPixel.x);

      vec3 color = mix(u_colorA, u_colorB, vZ * 2.0 + 0.5);
      gl_FragColor = vec4(color, 1.0);
  }
`

const MovingPlane =()=> {
  //const mesh = useRef<THREE.Mesh>(null!);
  const mesh = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null!);
  const uniforms = useMemo(
    () => ({
      u_time: {
        value: 0.0,
      },
      u_colorA: {value: new THREE.Color("#f3eac8")},
      u_colorB: {value: new THREE.Color("#FAB5C5")},
    }), []
  );

  useFrame((state) => {
    const {clock} = state;
    mesh.current.material.uniforms.u_time.value = clock.getElapsedTime();
  });

  return (
    <mesh
      ref={mesh}
      position={[0,0,0]}
      rotation={[-Math.PI / 2,0,0]}
      scale={1.5}
    >
      <planeGeometry args={[1, 1, 16, 16]} />
      <shaderMaterial
        fragmentShader={fragmentShader}
        vertexShader={vertexShader}
        uniforms={uniforms}
        wireframe
      />
    </mesh>
  )
}

const Cube =()=> {
  const mesh = useRef<THREE.Mesh>(null!);
  const uniforms = useMemo(
    () => ({
      u_test: {
        value: 1.0,
      },
    }),
    []
  );

  return (
    <mesh ref={mesh}>
      <boxGeometry args={[1, 1, 1]}/>
      <shaderMaterial
        fragmentShader={fragmentShader}
        vertexShader={vertexShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}

function Fragment() {
  const mesh = useRef<THREE.Mesh>(null!)

  return (
    <mesh 
      ref={mesh}
      position={[0, 0, 0]}
      scale={1.0}
    >
      <planeGeometry args={[1, 1, 32, 32]} />
      <shaderMaterial
        fragmentShader={fragmentShader}
        vertexShader={vertexShader}
      />
    </mesh>
  )
}

const Sphere =()=> {
  const mesh = useRef<THREE.Mesh>(null!);
  return (
    <mesh ref={mesh}>
      <icosahedronGeometry args={[2, 20]} />
      <shaderMaterial
        fragmentShader={fragmentShader}
        vertexShader={vertexShader}
      />
    </mesh>
  )
}

export default function Page() {
  return (
    <div style={{
      width: '100vh',
      height: '100vh'
    }}>
      <Canvas camera={{position: [1.0, 1.0, 1.0]}}>
        <MovingPlane/>
        <axesHelper/>
        <OrbitControls/>
      </Canvas>
    </div>
  )
}