"use client";

import { MeshGradientBackground } from "../Terrain/Topoplane"
import { MeshGradientBackgroundFooter } from "../Terrain/TopoplaneFooter"
import { PalaverText } from "./PalaverText"

export const Footer=()=> {
    return (
        <div
            style={{
                width: "100vw",
                height: "100vh",
                backgroundColor: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
            }}
            >
            <MeshGradientBackgroundFooter/>
            <PalaverText/>
        </div>
    )
}