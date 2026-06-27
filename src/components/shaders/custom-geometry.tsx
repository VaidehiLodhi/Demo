import { OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

type CustomGeometryProps = {
    shape : String;
    count : number;
}

const CustomGeometry =({shape, count} : CustomGeometryProps)=> {
    const count1 = count;
    const points = useRef<THREE.Mesh>(null!);
    const particlesPosition = useMemo(() => {
        const positions = new Float32Array(count * 3);
        if(shape === "box") {
            for (let i=0; i<count; i++) {
                //generate random values for x, y, and z on every loop
                let x = (Math.random() - 0.5) * 2;
                let y = (Math.random() - 0.5) * 2;
                let z = (Math.random() - 0.5) * 2;
    
                //we add the 3 values to the attribute array for every loop
                positions.set([x, y, z], i*3);
            }
        }

    
        if (shape === "sphere") {
            const distance = 1;
            
            for (let i = 0; i < count; i++) {
                const theta = THREE.MathUtils.randFloatSpread(360); 
                const phi = THREE.MathUtils.randFloatSpread(360); 

                let x = distance * Math.sin(theta) * Math.cos(phi)
                let y = distance * Math.sin(theta) * Math.sin(phi);
                let z = distance * Math.cos(theta);

                positions.set([x, y, z], i * 3);
            }
            }
        return positions;
    }, [count]); 

    return (
        <points ref={points}>
            <bufferGeometry>
                <bufferAttribute
                    attach="attributes-position"
                    args={[particlesPosition, 3]}
                />
            </bufferGeometry>
            <pointsMaterial
                size={0.015}
                color="#5786F5"
                sizeAttenuation
                depthWrite={false}
            />
        </points>
    )
}

export const CustomGeometryParticles =()=> {
    return (
        <Canvas
            camera={{position: [1.5, 1.5, 1.5]}}
        >
            <ambientLight intensity={0.5}/>
            <CustomGeometry
                shape="sphere"
                count={2000}
            />
            <OrbitControls autoRotate/>
        </Canvas>
    )
}