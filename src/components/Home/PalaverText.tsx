"use client"

import { goga } from "@/app/layout";
import { useCursor } from "../Global/CursorContext";
import { cn } from "@/utils";
import Image from "next/image";

export const PalaverText =()=> {
    const {expand, collapse} = useCursor();
    return (
    <div className="absolute bottom-0 left-0 z-10 items-center justify-center w-full flex gap-x-2 mb-5">
          <p 
          className={cn(
             `${goga.variable} font-semibold`,
             'text-[200px] text-[#FFFFFF] tracking-[-0.08em] leading-none'
          )}>
            Palaver
          </p>
          <div
            className="data-cursor-trigger w-[300px] h-[200px] flex items-center justify-center flex-1 bg-[#000000]/20 rounded-[20px] overflow-hidden"
            onMouseEnter={() => expand("WATCH DEMO")}
            onMouseLeave={collapse}
          >
            <Image
              src="/imgs/landing.png"
              alt="dashboard"
              className="object-contain w-full"
              width={300}
              height={100}
            /> 

          </div>
          <p className={cn(
             `${goga.variable} font-semibold`,
             'text-[200px] text-[#FFFFFF] tracking-[-0.08em] leading-none mr-8'
          )}>
            AI
          </p>
        </div>
     )
} 