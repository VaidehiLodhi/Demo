

import { useMemo, useRef } from "react";

import {v4 as uuidv4} from "uuid";
import { useControls, folder, Leva } from "leva";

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

    //introducing individual IOR for each value of R, G, B
    uniform float uIorR;
    uniform float uIorG;
    uniform float uIorB;

    varying vec3 worldNormal;
    varying vec3 eyeVector;

    void main() {
        //setting up iorRatio for individual colors
        float iorRatioRed = 1.0/uIorR;
        float iorRatioGreen = 1.0/uIorG;
        float iorRatioBlue = 1.0/uIorB;

        vec3 color = vec3(1.0);

        //gl_FragCoord tells us, this fragment is at pixel 847, 432 on the screen.
        //FBO texture has data at every screen pixel
        //so sample the texture at 847,432 and you get exactly what was behind this pixel
        //the only reason we divide by resolution is because texture2D refuses raw pixel - only accepts 0-1
        vec2 uv = gl_FragCoord.xy/winResolution.xy;

        //refracting
        vec3 normal = worldNormal;
        vec3 refractVecR = refract(eyeVector, normal, iorRatioRed);
        vec3 refractVecG = refract(eyeVector, normal, iorRatioGreen);
        vec3 refractVecB = refract(eyeVector, normal, iorRatioBlue);

        //texture2D returns vec4(0.8, 0.3, 0.1, 1.0)
        //.r grabs just the 0.8
        //R = 0.8
        // this is called swizzling in GLSL - you can grab any component of a vector by name

        float R = texture2D(uTexture, uv + refractVecR.xy).r; //reads the color out of it, at given UV coordinate
        float G = texture2D(uTexture, uv + refractVecG.xy).g;
        float B = texture2D(uTexture, uv + refractVecB.xy).b;

        color.r = R;
        color.g = G;
        color.b = B;

        gl_FragColor = vec4(color, 1.0);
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

    //useControls returns an object with the current values of each control
    const {
        iorR,
        iorG,
        iorB,
    } = useControls({
        ior: folder({
            iorR: {min: 1.0, max: 2.333, step: 0.001, value: 1.15},
            iorG: {min: 1.0, max: 2.333, step: 0.001, value: 1.18},
            iorB: {min: 1.0, max: 2.333, step: 0.001, value: 1.22},
        }),
    })

    const uniforms = useMemo(() => ({
        uTexture: {
            value: null,
        },
        uIorR: {
            value: 1.0,
        },
        uIorG: {
            value: 1.0,
        },
        uIorB : {
            value: 1.0,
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

        //passing those uniforms uIor to shaders
        (mesh.current!.material as THREE.ShaderMaterial).uniforms.uIorR.value = iorR;
        (mesh.current!.material as THREE.ShaderMaterial).uniforms.uIorG.value = iorG;
        (mesh.current!.material as THREE.ShaderMaterial).uniforms.uIorB.value = iorB;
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

const ChromaticAbberationMesh =()=> {
    return (
        <>
            <Leva collapsed />
            <Canvas
                camera={{position: [0, 0, 6]}}
                dpr= {[1, 2]}        
            >
                <ambientLight intensity={1.0}/>
                <Geometries />
                <OrbitControls />
            </Canvas>
        </>
    )
}

export default ChromaticAbberationMesh;