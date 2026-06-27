import { cn } from "@/utils";
import { BaselineReveal } from "../Global/Baseline";
import TestLoupePage from "../Loupe/TestLoupe";
import { goga } from "@/app/layout";

export default function LoupeParent() {
    return (
        <div
            className="grid min-h-screen w-screen grid-cols-1 grid-rows-[auto_1fr] lg:grid-cols-[1fr_1fr] lg:grid-rows-1"
        >
            {/* left/top columns */}
            <div className="flex items-center justify-center w-full h-full">
                <TestLoupePage/>
            </div>
            
            {/* right/bottom column */}
            <div className="px-10 py-8 flex items-center justify-center">
                <BaselineReveal>
                    <p className={cn(
                      `${goga.variable} font-semibold`,
                      'text-[50px] text-[#000000] leading-[48px] tracking-[-0.08em] pointer-none'
                    )}>
                      5 layered Architecture <br/>
                      build for what matters <br/>
                    </p>
                  </BaselineReveal>
            </div>

        </div>
    )
}