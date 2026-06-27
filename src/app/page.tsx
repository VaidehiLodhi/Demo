'use client';

import TestLoupePage from "@/components/Loupe/TestLoupe";
import { cn } from "@/utils";
import { LotterySlot } from "@/components/TextAnimations/LotterySlot";
import { Logo } from "@/components/TextAnimations/Logo";
import { NavBar } from "@/components/TextAnimations/NavBar";
import { useCursor } from "@/components/Global/CursorContext";
import { useRef, useState } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import LoupeParent from "@/components/Home/LoupeParent";
import { goga } from "./layout";
import { MeshGradientBackground } from "@/components/Terrain/Topoplane";
import { TrailContainer } from "@/components/Home/TrailContainer";
import { BaselineReveal } from "@/components/Global/Baseline";
import { Copy } from "@/components/Global/Mask";
import { Footer } from "@/components/Home/Footer";

gsap.registerPlugin(ScrollTrigger);

export default function Page() {

  const cardRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.to(cardRef.current, {
      margin: 0,
      borderRadius: 0,
      ease: "none",
      scrollTrigger: {
        trigger: wrapperRef.current,
        start: "top top",
        end: "+=400",
        scrub: true,
        pin: true,
      },
    });
  }, {scope: wrapperRef})

  return (
    <div className="flex flex-col items-center justify-center">
    <div style={{
      width: '100vw',
      height: '100vh',
      overflowX: 'hidden',
      backgroundColor: '#FFFFFF',
    }}>
      <>
      <div 
      style={{mixBlendMode: "difference"}} 
      className="fixed top-0 left-0 z-50 ml-10 mt-10">
        <Logo/>
      </div>
      <div className="fixed top-0 left-0 mx-10 mt-10 w-full flex items-center justify-center z-50">
        <NavBar/>
      </div>
      <div 
      style={{mixBlendMode: "difference"}} 
      className="fixed top-0 right-0 z-50 mr-10 mt-10">
        <button
          className={cn(
                          `${goga.variable} font-semibold`,
                          'text-[20px] text-[#000000] cursor-pointer tracking-[-0.08em] bg-white p-2 rounded-[25px]'
                      )}
        >
          Try Demo
        </button>
      </div>
      <div
        className="absolute inset-0 m-[20px] rounded-[20px] flex flex-col items-center justify-center"
      >
        <TrailContainer/>
        <MeshGradientBackground/>
        <LotterySlot/>
      </div>
      </>
    </div>

    <div
  style={{
    width: "100vw",
    height: "100vh",
    backgroundColor: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }}
>
  <BaselineReveal>
    <p className={cn(
      `${goga.variable} font-semibold`,
      'text-[50px] text-[#000000] leading-[60px] tracking-[-0.08em] pointer-none'
    )}>
      From data chaos to contextual clarity, <br/>
      The Palaver Stack is a fully integrated modular tech stack <br/>
      built with utmost security, performance, and accessibility. <br/>
      That helps you{" "}
      <span
        style={{
          filter: "blur(2px)",
          transition: "filter 0.3s ease",
          cursor: "default",
        }}
        onMouseEnter={e => (e.currentTarget.style.filter = "blur(0px)")}
        onMouseLeave={e => (e.currentTarget.style.filter = "blur(2px)")}
      >
        zoom
      </span>
      {" "}into your data. <br/>
    </p>
  </BaselineReveal>
</div>
     {/* Placeholder next section */}
      <div
        style={{
          width: "100vw",
          height: "100vh",
          backgroundColor: "#FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LoupeParent/>
      </div>

    </div>
  )
}