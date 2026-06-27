

import { useMemo, useRef } from "react";

import {v4 as uuidv4} from "uuid";

import * as THREE from "three";
import { OrbitControls, useFBO } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";

const range =(start: number, end: number, step: number): number[] => {
    const result=[];
    for(let i=start; i<=end; i+=step) {
        result.push(i);
    }
    return result;
}

// fragmentShader
// we need to display our FBO's texture data on our mesh
const fragmentShader=`
    uniform vec2 winResolution;
    uniform sampler2D uTexture; //is passed from the FBO as uniform

    varying vec3 worldNormal;
    varying vec3 eyeVector;

    void main() {
        //setting up iorRatio
        float iorRatio = 1.0/1.31;

        //gl_FragCoord tells us, this fragment is at pixel 847, 432 on the screen.
        //FBO texture has data at every screen pixel
        //so sample the texture at 847,432 and you get exactly what was behind this pixel
        //the only reason we divide by resolution is because texture2D refuses raw pixel - only accepts 0-1
        vec2 uv = gl_FragCoord.xy/winResolution.xy;

        //refracting
        vec3 normal = worldNormal;
        vec3 refractVec = refract(eyeVector, normal, iorRatio);

        vec4 color = texture2D(uTexture, uv + refractVec.xy); //reads the color out of it, at given UV coordinate

        gl_FragColor = color;
        #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }
`

const vertexShader=`
    varying vec3 worldNormal;
    varying vec3 eyeVector;

    void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vec4 mvPosition = viewMatrix * worldPos;

        gl_Position = projectionMatrix * mvPosition;

        vec3 transformedNormal = normalMatrix * normal;
        worldNormal = normalize(transformedNormal);

        eyeVector = normalize(worldPos.xyz - cameraPosition);
    }
`

//1. render a transparent mesh through an FBO (frame buffer object)

const Geometries =()=> {
    // This reference gives us direct access to our mesh
    const mesh = useRef<THREE.Mesh>(null);
    const backgroundGroup = useRef<THREE.Group>(null);

    // This is our main render target where we'll render and store the scene as texture
    // useFBO is a Drei helper that creates a WebGLRenderTarget for you with sane defaults`
    const mainRenderTarget = useFBO();

    const uniforms = useMemo(() => ({
        uTexture: {
            value: null
        },
        winResolution: {
            value: new THREE.Vector2(
                window.innerWidth,
                window.innerHeight
            ).multiplyScalar(Math.min(window.devicePixelRatio, 2)), // if DPR is 3, the shader glitches  
        },
    }), [])

    useFrame((state) => {
        const {gl, scene, camera} = state;
        // hide the mesh
        mesh.current!.visible = false;
        gl.setRenderTarget(mainRenderTarget);
        // render into the FBO
        gl.render(scene, camera);

        // pass the texture data to ur shader material
        (mesh.current!.material as THREE.ShaderMaterial).uniforms.uTexture.value = mainRenderTarget.texture;

        gl.setRenderTarget(null);
        // show the mesh
        mesh.current!.visible = true;
    });

    const columns = range(-7.5, 7.5, 2.5);
    const rows = range(-7.5, 7.5, 2.5);

    return (
        <>
            <color attach="background" args={["black"]}/>
            {/* The group is the background, a 7 x 7 grid of small white icosahedrons
            sitting at z = -1
            they are what gets captured in FBO snapshot
            group is just a container that holds multiple meshes so you can transform together if needed
            each mesh inside is a smallsphere (args={[0.333, 8]}) radius = 0.333, 8 subdivisions */}
            <group ref={backgroundGroup}>
                {columns.map((col: number, i: number) => 
                    rows.map((row: number, j: number) => (
                        <mesh position={[col, row, -4]}>
                            <icosahedronGeometry args={[0.333, 8]}/>
                            <meshStandardMaterial color="white"/>
                        </mesh>
                    ))
                )}
            </group>
            {/* this single mesh is the foreground, one big icosahedron with radius 2.84 and 20 subdivisions, */}
            <mesh ref={mesh}>
                <icosahedronGeometry args={[2.84, 20]} />
                <shaderMaterial
                    key={uuidv4()}
                    vertexShader={vertexShader}
                    fragmentShader={fragmentShader}
                    uniforms={uniforms}
                />
            </mesh>
        </>
    )
}

const RefractingMesh =()=> {
    return (
        <Canvas
            camera={{position: [0, 0, 6]}}
            dpr= {[1, 2]}        
        >
            <ambientLight intensity={1.0}/>
            <Geometries />
            <OrbitControls />
        </Canvas>
    )
}

export default RefractingMesh;