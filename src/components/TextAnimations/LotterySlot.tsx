"use client";

import { exposure_neg30, goga } from "@/app/layout";
import { cn } from "@/utils";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useEffect, useRef } from "react";

gsap.registerPlugin(SplitText);

const words = ["Accuracy", "Clarity", "Control"];

export const LotterySlot =()=> {
    const wordRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
    let current = 0;
    let split: SplitText | null = null;

    const animate = () => {
      if (!wordRef.current) return;

      // kill previous split cleanly
      if (split) split.revert();
      wordRef.current.textContent = words[current];
      split = new SplitText(wordRef.current, { type: "chars" });

      const tl = gsap.timeline({
        onComplete: () => {
          current = (current + 1) % words.length;
          animate()
        },
      });

      tl.from(split.chars, {
        yPercent: 105,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.04,
      });

      tl.to(split.chars, {
        yPercent: -105,
        duration: 0.5,
        ease: "power3.in",
        stagger: 0.03,
        delay: 0.8,
      });
    };

    animate();
  }, []);

    return (
        <div 
        className={cn("flex flex-col items-start justify-center z-20 backdrop-blur-md",
          `${goga.variable} font-semibold`
        )}>
            <p 
              className={cn("text-white text-[64px] text-center",
                  `${exposure_neg30.className}`
                )}>
                  Manage enterprise with
            </p>
            <div className="flex items-start justify-center">
                <p className={cn("text-white text-[64px]",
                  `${exposure_neg30.className}`
                )}>
                  AI Engine that brings
                </p>
                <span 
                  className="ml-4"
                  style={{ overflow: "hidden", display: "inline-block",  width: "300px", whiteSpace: "nowrap" }}>
                    <span 
                      className={cn("text-white text-[64px]",
                        `${exposure_neg30.className}`
                      )}
                      ref={wordRef}>
                        Accuracy
                    </span>
                </span>
            </div>
        </div>
    )
}