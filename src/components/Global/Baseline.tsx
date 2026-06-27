"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText, ScrollTrigger);

type BaselineRevealProps = {
    children: React.ReactNode;
    animateOnScroll?: boolean;
    baseDelay?: number;
    stagger?: number;
    duration?: number;
    ease?: string;
    start?: string;
};

export const BaselineReveal = ({
    children,
    animateOnScroll = true,
    baseDelay = 0.1,
    stagger = 0.02,
    duration = 1.36,
    ease = "cubic-bezier(0.165, 0.84, 0.44, 1)",
    start = "top 88%",
}: BaselineRevealProps) => {
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!containerRef.current) return;
        const container = containerRef.current;

        // SplitText gives us accurate line breaks that reflow with the layout
        const split = SplitText.create(container, {
            type: "lines,words",
            linesClass: "br-line",
            wordsClass: "br-word",
        });

        const lineEls = split.lines as HTMLElement[];
        const wordEls = split.words as HTMLElement[];

        // each line becomes the clip slot — overflow:hidden clips words
        // clip-path gives the slight bleed above/below for ascenders/descenders
        lineEls.forEach((line) => {
            line.style.cssText += `
                display: block;
                overflow: hidden;
                clip-path: inset(-0.2em 0px -0.15em);
                padding-bottom: 0.1em;
                margin-bottom: -0.1em;
            `;
        });

        // each word is the thing that moves — inline-block, starts below slot
        wordEls.forEach((word, i) => {
            word.style.cssText += `
                display: inline-block;
                transform: translateY(110%);
                transition-property: transform;
                transition-duration: ${duration}s;
                transition-timing-function: ${ease};
                transition-delay: ${(baseDelay + i * stagger).toFixed(3)}s;
                will-change: transform;
            `;
        });

        const reveal = () => {
            wordEls.forEach((word) => {
                word.style.transform = "translateY(0%)";
            });
        };

        let st: ScrollTrigger | undefined;

        if (animateOnScroll) {
            st = ScrollTrigger.create({
                trigger: container,
                start,
                once: true,
                onEnter: reveal,
            });
        } else {
            // small rAF delay so transition actually fires after paint
            requestAnimationFrame(() => requestAnimationFrame(reveal));
        }

        return () => {
            st?.kill();
            split.revert();
        };
    }, [animateOnScroll, baseDelay, stagger, duration, ease, start]);

    return (
        <div ref={containerRef}>
            {children}
        </div>
    );
};