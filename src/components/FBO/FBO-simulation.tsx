import { extend, useFrame } from "@react-three/fiber";
import SimulationMaterial, { simulationFragmentShader, simulationVertexShader } from "./simulation-material";
import { useMemo, useRef } from "react";
import { OrbitControls, useFBO } from "@react-three/drei";
import { createPortal } from "@react-three/fiber"; 
import { Canvas } from "@react-three/fiber";
import type { Points } from "three";
import * as THREE from "three";
import { particleFragmentShader, particleVertexShader } from "./particle-vertexShader";

// you need to tell TS about the custom JSX element
declare module "@react-three/fiber" {
  interface ThreeElements {
    simulationMaterial: any;
  }
}

extend({SimulationMaterial : SimulationMaterial});

const FBOParticles =()=> {
    const size = 128;
    const points = useRef<THREE.Points>(null);
    const simulationMaterialRef = useRef<SimulationMaterial>(null);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1/Math.pow(2, 53), 1);
    const positions = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0])
    const uvs = new Float32Array([
        0, 0,
        1, 0, 
        1, 1, 
        0, 0,
        1, 1,
        0, 1, 
    ]);

    const renderTarget = useFBO(size, size, {
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        stencilBuffer: false,
        type: THREE.FloatType,
    });

    const particlesPositions = useMemo(() => {
        const length = size * size;
        const particles = new Float32Array(length * 3);
        for(let i=0; i<length; i++) {
            let i3 = i * 3;
            particles[i3 + 0] = (i % size) / size;
            particles[i3 + 1] = i / size / size;
        }
        return particles;
    }, [size]);

    const uniforms = useMemo(() => ({
        uPositions: {
            value: null,
        }
    }), []);

    useFrame((state) => {
        const {gl, clock} = state;

        gl.setRenderTarget(renderTarget);
        gl.clear();
        gl.render(scene, camera);
        gl.setRenderTarget(null);

        (points.current!.material as THREE.ShaderMaterial).uniforms.uPositions.value = renderTarget.texture;
        simulationMaterialRef.current!.uniforms.uTime.value = clock.elapsedTime;
    });

    return (
        <>
            {createPortal(
                <mesh>
                    <simulationMaterial
                        ref={simulationMaterialRef}
                        args={[size]}
                    />
                    <bufferGeometry>
                        <bufferAttribute
                            attach="attributes-position"
                            args={[positions, 3]}
                            count={positions.length / 3}
                            array={positions}
                            itemSize={3}
                        />
                        <bufferAttribute
                            attach="attributes-uv"
                            args={[uvs, 2]}
                            count={uvs.length / 2}
                            array={uvs}
                            itemSize={2}
                        />
                    </bufferGeometry>
                </mesh>,
                scene
            )}
            <points ref={points}>
                 <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        count={particlesPositions.length / 3}
                        array={particlesPositions}
                        args={[particlesPositions, 3]}
                        itemSize={3}
                    />
                    </bufferGeometry>
                    <shaderMaterial
                    blending={THREE.AdditiveBlending}
                    depthWrite={false}
                    fragmentShader={particleFragmentShader}
                    vertexShader={particleVertexShader}
                    uniforms={uniforms}
                    />
            </points>
        </>
    )
}

export const FBOSimulation =()=> {
    return (
        <Canvas camera={{ position: [1.5, 1.5, 2.5] }}>
            <ambientLight intensity={0.5} />
            <FBOParticles />
            <OrbitControls />
            </Canvas>
    )
}