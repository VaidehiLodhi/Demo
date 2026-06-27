"use client";

import { ScreenQuad, shaderMaterial } from "@react-three/drei";
import { Canvas, extend, ThreeElement, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from 'three';
import { useLoupeStore } from "../store";

const vertexShader =`
    varying vec2 vQuadUV;
    void main() {
        //this converts position into a 0->1 UV range
        //the quad's vertices ahve positions like (-1,-1),(1,-1),(1,1),(-1,1) - corners of a square centered at origin, going from -1 to 1
        //but you want UV in the standard 0->1 range, where (0,0) is bottom left and (1,1) is top right
        //vQuadUV gets passed to fragment shader, to gifure out where on the texture to sample
        vQuadUV = position.xy * .5 + .5;
        gl_Position = vec4(position.xy, 0., 1.);
    }
`

const fragmentShader =`
    varying vec2 vQuadUV;

    uniform sampler2D uSourceTex;
    uniform vec2 uSourceSizePx;
    uniform vec2 uLensCenterPx;
    uniform float uLensMagnification;
    uniform float uLensIOR;
    uniform float uAberrationAmount;
    uniform float uLensThickness;
    uniform float uBevelStartR;
    uniform float uLensRadiusPx;
    uniform float uLensOblateness;
    uniform float uRefractionDisplacementScale;

    const float IOR_AIR=1.0;
    const float EPS=1e-6;

    vec2 calcPixelOffsetUV(vec2 unitDiskCoords, vec2 invSourceSizePx){
        vec2 pixelOffset = unitDiskCoords*uLensRadiusPx;
        return pixelOffset*invSourceSizePx;
    }

    vec2 calcMagnificationUVOffset(vec2 unitDiskCoords, vec2 invSourceSizePx){
        return calcPixelOffsetUV(unitDiskCoords, invSourceSizePx)/max(EPS, uLensMagnification);
    }

    bool intersectBackEllipsoid(vec3 rayOrigin, vec3 rayDir, float thickness, float zScale, out vec3 hitPoint) {
        vec3 backCenter = vec3(0.,0.,-thickness);
        vec3 originToCenter = rayOrigin - backCenter;

        //you know rayOrigin and rayDir
        //you dont yet know what value of t makes this ray actually touch the ellipsoid
        //all the quadratic math exists purely to solve for that one misssing number, t
        //once solved, you finally have a concreate number for hitTIme
        //only now can you plug it in rayOrigin + rayDir * hitTime to get the actual point in space

        float zScaleSq = zScale*zScale;
        float quadA = dot(rayDir.xy, rayDir.xy) + (rayDir.z*rayDir.z)/zScaleSq;
        float quadB = 2.*(dot(originToCenter.xy, rayDir.xy) + (originToCenter.z*rayDir.z)/zScaleSq);
        float quadC = dot(originToCenter.xy, originToCenter.xy) + (originToCenter.z*originToCenter.z)/zScaleSq-1.;

        float discriminant = quadB*quadB-4.*quadA*quadC;
        if(discriminant<0.){
            return false;
        }

        float sqrtDiscriminant = sqrt(max(0.,discriminant));
        float tNear=(-quadB-sqrtDiscriminant)/(2.*quadA);
        float tFar=(-quadB+sqrtDiscriminant)/(2.*quadA);

        float hitTime;
        if(tNear>EPS){
            hitTime = tNear;
        } else {
            hitTime = tFar;
        }

        if(hitTime<=0.){
            return false;
        }

        hitPoint = rayOrigin+rayDir*hitTime;
        return true;
    }

    vec3 calcBackEllipsoidNormal(vec3 backPoint, float thickness, float zScale){
        vec3 backCenter = vec3(0.,0.,-thickness);
        //backPoint is actually backSurfacePoint - the exact 3D point where this specifc ray hit the back ellipsoid
        //its different for every pixel, because every pixel's ray travels a different path and hits the surface at a different location
        //backCenter is the center of the entire back ellipsoid shape
        //we need the surface normal at backPoint
        //but the formula for ellipsoid normal assumes its centered as origin
        //since it is centered at backCenter, not origin,we subtract the center to temporarilty re express the point in a frame where the ellipsoid sits at origin
        vec3 local = backPoint-backCenter;
        float zScaleSq = zScale*zScale;

        return normalize(vec3(local.xy, local.z/zScaleSq));
    }

    void calcFrontSurfacePointAndNormal(vec2 unitDiskCoords, float zScale, out vec3 frontPoint, out vec3 frontNormal){
        float radiusSq = dot(unitDiskCoords, unitDiskCoords);
        float zAxisDepth = zScale*sqrt(max(0.,1.-radiusSq));
        //repackaging the 2D coordinate and fake depth into a 3D point
        //frontPoint is literally, the 3D position of this point if it were sitting on the curved dome surface, instead of flat
        frontPoint = vec3(unitDiskCoords, zAxisDepth);
        //the normal is the direction perpendicular to the surface at that point
        //this is essential for refraction, because refract()needs surface orientation
        //for a sphere, normal at any point on the surface points in the exact same direction as the vector from the center to that point
        //normal = normalize(point - center)
        //since sphere is centered as origin : normalize(point)

        //but this isnt a sphere, its an ellipsoid because of zScale
        //zAxisDepth / (zScale * zScale). This compensates for the squash factor specifically in the z-component, so that after normalizing, you get the true perpendicular direction for the ellipsoid

        frontNormal = normalize(vec3(unitDiskCoords, zAxisDepth/(zScale*zScale)));
    }

    vec2 traceRefractionDisplInRadii(vec2 unitDiskCoords, float ior, float zScale, float thickness){
        vec3 frontPoint;
        vec3 frontNormal;
        calcFrontSurfacePointAndNormal(unitDiskCoords, zScale, frontPoint, frontNormal);

        vec3 incomingAirDir = vec3(0.0, 0.0, -1.0);
        vec3 dirInsideGlass = refract(incomingAirDir, frontNormal, IOR_AIR/ior);
        //refract(incidentVector, normal, eta) : eta is the ratio of refractive indices
        //IOR of the medium light is leaving/IOR of the medium light is entering
        if(length(dirInsideGlass) < EPS){
            return vec2(0.);
        }

        vec3 backSurfacePoint;
        bool didHit = intersectBackEllipsoid(frontPoint, dirInsideGlass, thickness, zScale, backSurfacePoint);
        if(!didHit){
            return vec2(0.);
        }

        vec3 backSurfaceNormal = calcBackEllipsoidNormal(backSurfacePoint, thickness, zScale);
        vec3 outgoingAirDir = refract(dirInsideGlass, -backSurfaceNormal, ior/IOR_AIR);
        if(length(outgoingAirDir)<EPS){
            return vec2(0.);
        }
        float timeToImagePlane=-backSurfacePoint.z/outgoingAirDir.z;
        vec2 projectedXY = backSurfacePoint.xy+outgoingAirDir.xy*timeToImagePlane;

        return(projectedXY-unitDiskCoords)*uRefractionDisplacementScale;
    }

    vec3 calcShadingNormal(vec2 unitDiskCoords, float zAxisDepth){
        return normalize(vec3(-unitDiskCoords, zAxisDepth));
    }

    void main() {
        vec2 invSourceSizePx = 1./uSourceSizePx;

        vec2 sourceCenterUV = uLensCenterPx*invSourceSizePx;
        sourceCenterUV.y = 1.-sourceCenterUV.y;

        vec2 unitDiskCoords = vQuadUV*2.-1.;
        float radiusSq = dot(unitDiskCoords, unitDiskCoords);
        float radius = sqrt(radiusSq);
        if(radius>1.){
            discard;
        }

        float zScale = clamp(uLensOblateness,.2,1.);
        vec2 magnificationUVOffset = calcMagnificationUVOffset(unitDiskCoords, invSourceSizePx);

        float iorRed = uLensIOR-uAberrationAmount;
        float iorGreen = uLensIOR;
        float iorBlue = uLensIOR+uAberrationAmount;

        // runs the entire ray tracing pipeline - front surface, refract, find back surface, refract again, project to image plane, 
        // three seperate times, once per color channel, each with a slightly different ior
        vec2 displRadiiRed=traceRefractionDisplInRadii(unitDiskCoords, iorRed, zScale, uLensThickness);
        vec2 displRadiiGreen=traceRefractionDisplInRadii(unitDiskCoords, iorGreen, zScale, uLensThickness);
        vec2 displRadiiBlue=traceRefractionDisplInRadii(unitDiskCoords, iorBlue, zScale, uLensThickness);

        //raw displacement(-1->1 disk units) gets convereted into actual UV space offset
        vec2 displUVRed = calcPixelOffsetUV(displRadiiRed, invSourceSizePx);
        vec2 displUVGreen = calcPixelOffsetUV(displRadiiGreen, invSourceSizePx);
        vec2 displUVBlue = calcPixelOffsetUV(displRadiiBlue, invSourceSizePx);

        float rimFeatherAmount = smoothstep(uBevelStartR, 1., radius);
        float edgeDisplAttenuation = 1.-rimFeatherAmount*.12;
        //rimFeatherAmount is 0(Center) up to 1(very edge)

        //goal : figure out the exact UV coordinate on the bg texture that the red channel should sample from, for this specific pixel of the lens
        vec2 uvRed = sourceCenterUV + magnificationUVOffset + displUVRed*edgeDisplAttenuation;
        vec2 uvGreen = sourceCenterUV + magnificationUVOffset + displUVGreen*edgeDisplAttenuation;
        vec2 uvBlue = sourceCenterUV + magnificationUVOffset + displUVBlue*edgeDisplAttenuation;

        vec3 refractedCol = vec3(
            texture2D(uSourceTex,uvRed).r,
            texture2D(uSourceTex,uvGreen).g,
            texture2D(uSourceTex,uvBlue).b
        );

        //now we r concerned with : how the glass surface itself reflects light
        float zAxisDepth = sqrt(max(0.0, 1.0-radiusSq));
        vec3 shadingNormal = calcShadingNormal(unitDiskCoords, zAxisDepth);
        vec3 viewDir = vec3(0.,0.,1.);
        vec3 lightDir = normalize(vec3(.35,.55,1.));

        float fresnelReflectanceAtNormal = pow((uLensIOR - 1.)/(uLensIOR + 1.),2.);
        float viewDotNormal = clamp(dot(viewDir, shadingNormal), 0., 1.);
        float fresnel = fresnelReflectanceAtNormal+(1.-fresnelReflectanceAtNormal)*pow(1.-viewDotNormal, 5.);

        vec3 halfVec = normalize(viewDir+lightDir);
        float specular = pow(max(dot(shadingNormal, halfVec),0.),80.)*.35;

        float rimBoostAmount = smoothstep(.78,.98,radius)*.5;
        float innerDimAmount = smoothstep(.55,1.,radius)*.18;

        vec3 highlightCol = vec3(specular*fresnel) + vec3(rimBoostAmount*fresnel);
        vec3 shadedCol = refractedCol*(1.-innerDimAmount) + highlightCol;

        gl_FragColor=vec4(shadedCol,1.);
    }
`

declare module '@react-three/fiber' {
    interface ThreeElements {
        lensMaterial: ThreeElement<typeof LensMaterial>;
    }
}

type ImageSource = HTMLImageElement | HTMLCanvasElement | ImageBitmap;

interface LensProps {
    image: ImageSource;
    width: number;
    height: number;
    sourceWidth?: number;
    sourceHeight?: number;
    magnification?: number;
    ior?: number;
    chromaticAberration?: number;
    lensThickness?: number;
    bevelStart?: number;
    oblateZScale?: number;
    refractionScale?: number;
}

const LensMaterial = shaderMaterial(
    {
        uSourceTex: null,
        uSourceSizePx: new THREE.Vector2(1, 1),
        uLensCenterPx: new THREE.Vector2(),

        uLensMagnification: 1.0,
        uLensIOR: 1.52,
        uAberrationAmount: 0.05,
        uLensThickness: 0.9,
        uBevelStartR: 0.9,
        uLensRadiusPx: 64.0,
        uLensOblateness: 0.65,
        uRefractionDisplacementScale: 0.6,
    },
    vertexShader,
    fragmentShader,
);

extend({LensMaterial});

type LensMatImpl = THREE.ShaderMaterial & {
    uniforms : {
        uSourceTex: {value: THREE.Texture | null};
        uSourceSizePx: {value: THREE.Vector2};
        uLensCenterPx: {value: THREE.Vector2};
        uLensMagnification: {value: number};
        uLensIOR: {value: number};
        uAberrationAmount: {value: number};
        uLensThickness: {value: number};
        uBevelStartR: {value: number};
        uLensRadiusPx: {value: number};
        uLensOblateness: {value: number};
        uRefractionDisplacementScale: {value: number};
    };
};

function imageToTexture(image: ImageSource) {
    const texture = (image as HTMLCanvasElement).getContext
    ? new THREE.CanvasTexture(image as HTMLCanvasElement)
    : new THREE.Texture(image as any);
    texture.flipY = true;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
}

function LensScene({
    image,
    width,
    height,
    magnification = 1,
    ior = 1.52,
    chromaticAberration = 0.05,
    lensThickness = 0.9,
    bevelStart = 0.9,
    oblateZScale = 0.65,
    refractionScale = 0.6,
    sourceWidth: sourceWidthOverride,
    sourceHeight: sourceHeightOverride,
    texture,
} : LensProps & {texture: THREE.Texture}) {
    const matRef = useRef<LensMatImpl>(null!);

    useEffect(() => {
        if (!matRef.current) return;
        //?? is the nullish coalescing operator : use the left side unless its null/undefined, in which case use the right side instead
        const sourceWidth = sourceWidthOverride ?? (image as any).width;
        const sourceHeight = sourceHeightOverride ?? (image as any).height;

        const u = matRef.current.uniforms;

        u.uSourceTex.value = texture;
        //.set(x, y) is a method on THREE.Vector2 (and similarly Vector3, Vector4) that updates the existing vector's components in place, rather than creating a brand new vector object.
        //matters more in useFrame, where something runs every single frame, 60 times a second, constantly creating new object creates garbage for the JS engine to collect, which can cause stutters over time as performance hits
        u.uSourceSizePx.value.set(sourceWidth, sourceHeight);

        u.uLensMagnification.value = magnification;
        u.uLensIOR.value = ior;
        u.uAberrationAmount.value = Math.max(0, chromaticAberration);
        u.uLensThickness.value = lensThickness;
        u.uBevelStartR.value = bevelStart;
        u.uLensRadiusPx.value = Math.min(width, height) * 0.5;
        u.uLensOblateness.value = oblateZScale;
        u.uRefractionDisplacementScale.value = refractionScale;
    }, [
        image,
        texture,
        width,
        height,
        magnification,
        ior,
        chromaticAberration,
        lensThickness,
        bevelStart,
        oblateZScale,
        refractionScale,
        sourceWidthOverride,
        sourceHeightOverride,
    ]);

    const scaleRef = useRef(useLoupeStore.getState().scale);
    const coordsRef = useRef(useLoupeStore.getState().coords);

    useEffect(() => {
        const unsub = useLoupeStore.subscribe((v) => {
            scaleRef.current = v.scale;
            coordsRef.current = v.coords;
        });

        return unsub;
    }, []);

    useFrame((_, dt) => {
        const u = matRef.current.uniforms;

        u.uLensMagnification.value = THREE.MathUtils.damp(
            u.uLensMagnification.value,
            scaleRef.current,
            35,
            dt,
        );

        const {x, y} = coordsRef.current;
        u.uLensCenterPx.value.set(x, y);
    });

    return (
        // renders : a quad covering the screen, with your custom shader material applied to it,
        // you grab a ref to that material instance so the useEffect and useFrame blocks can read and write its uniforms
        <ScreenQuad>
            <lensMaterial ref={matRef}/>
        </ScreenQuad>
    );
}

export default function Lens({
    image,
    width,
    height,
    ior,
    chromaticAberration,
    lensThickness,
    bevelStart,
    oblateZScale = 0.5,
    refractionScale = 0.5,
    sourceWidth,
    sourceHeight,
    className,
    style,
    ...props
} : any) {
    const texture = useMemo(() => (image ? imageToTexture(image) : null), [image]);

    return (
        <Canvas
            className={className}
            style={{width, height, borderRadius: 9999, ...style}}
            gl={{alpha: true, antialias: false, preserveDrawingBuffer: true, premultipliedAlpha: true}}
            orthographic
            camera={{position: [0,0,1], zoom: 1}}
            onCreated={({gl}) => {
                gl.setPixelRatio(typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
            }}
            {...props}
        >
            {texture && (
                <LensScene                    
                    image={image}
                    width={width}
                    height={height}
                    ior={ior}
                    chromaticAberration={chromaticAberration}
                    lensThickness={lensThickness}
                    bevelStart={bevelStart}
                    oblateZScale={oblateZScale}
                    refractionScale={refractionScale}
                    sourceWidth={sourceWidth}
                    sourceHeight={sourceHeight}
                    texture={texture}
                />
            )}
        </Canvas>
    )
}