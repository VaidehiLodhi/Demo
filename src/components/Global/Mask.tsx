"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";

type CopyProps = {
    children: React.ReactNode;
    animateOnScroll?: boolean;
    delay?: number;
    blockColor?: string;
    stagger?: number;
    duration?: number;
};

gsap.registerPlugin(SplitText, ScrollTrigger);

export const Copy = ({
    children,
    animateOnScroll = true,
    delay = 0,
    blockColor = "#444444",
    stagger = 0.15,
    duration = 0.75,
}: CopyProps) => {

    const containerRef = useRef<HTMLDivElement | null>(null);
    const splitRef = useRef<SplitText[]>([]);
    const lines = useRef<HTMLElement[]>([]);
    const blocks = useRef<HTMLDivElement[]>([]);

    useGSAP(() => {
        if (!containerRef.current) return;

        splitRef.current = [];
        lines.current = [];
        blocks.current = [];

        let elements: Element[] = [];

        if (containerRef.current.hasAttribute("data-copy-wrapper")) {
            elements = Array.from(containerRef.current.children);
        } else {
            elements = [containerRef.current];
        }

        elements.forEach((element) => {
            const split = SplitText.create(element, {
                type: "lines",
                linesClass: "block-line++",
                lineThreshold: 0.1,
            });

            splitRef.current.push(split);

            split.lines.forEach((line) => {
                if (!(line instanceof HTMLElement)) return;

                const wrapper = document.createElement("div");
                wrapper.className = "block-line-wrapper mx-0 my-auto relative block";
                line.parentNode!.insertBefore(wrapper, line);
                wrapper.appendChild(line);

                const block = document.createElement("div");
                block.className = "block-revealer absolute top-0 left-0  w-[101%] h-[101%] pointer-events-none will-change-transform z-1";
                block.style.backgroundColor = blockColor;
                wrapper.appendChild(block);

                lines.current.push(line);  // ✅ moved inside the forEach, not nested
                blocks.current.push(block);
            });
        });

        gsap.set(lines.current, { opacity: 0 });
        gsap.set(blocks.current, {
            scaleX: 0,
            transformOrigin: "left center",
            display: "block"
        });

        const createBlockRevealAnimation = (
            block: HTMLDivElement,
            line: HTMLElement,
            index: number
        ) => {
            const tl = gsap.timeline({
                delay: delay + index * stagger,
            });

            tl.to(block, { scaleX: 1, duration, ease: "power4.inOut" });
            tl.set(line, { opacity: 1 });
            tl.set(block, { transformOrigin: "right center" });
            tl.to(block, { scaleX: 0, duration, ease: "power4.inOut" });

            return tl;
        };

        if (animateOnScroll) {
            blocks.current.forEach((block, index) => {
                const tl = createBlockRevealAnimation(
                    block,
                    lines.current[index],  // ✅ bracket notation, not function call
                    index
                );
                tl.pause();

                ScrollTrigger.create({
                    trigger: containerRef.current,
                    start: "top 90%",
                    once: true,
                    onEnter: () => tl.play(),  // ✅ actually call play()
                });
            });
        } else {
            blocks.current.forEach((block, index) => {
                createBlockRevealAnimation(
                    block,
                    lines.current[index],  // ✅ fixed syntax
                    index
                );
            });
        }

        // ✅ cleanup returned from useGSAP, not from the component
        return () => {
            splitRef.current.forEach((split) => split?.revert());

            containerRef.current
                ?.querySelectorAll(".block-line-wrapper")
                .forEach((wrapper) => {
                    if (wrapper.parentNode && wrapper.firstChild) {
                        wrapper.parentNode.insertBefore(wrapper.firstChild, wrapper);
                    }
                    wrapper.remove();
                });
        };

    }, {
        scope: containerRef,
        dependencies: [animateOnScroll, delay, blockColor, stagger, duration],
    });

    return (
        <div ref={containerRef}>
            {children}
        </div>
    );
};