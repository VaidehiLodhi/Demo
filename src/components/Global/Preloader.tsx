"use client";
import { goga } from "@/app/layout";
import { cn } from "@/utils";
import localFont from "next/font/local";
import Image from "next/image";
import { JSX, useEffect, useState } from "react";

export default function Preloader(): JSX.Element | null {
    const [isVisible, setIsVisible] = useState<boolean>(true);
    const [isLoaded, setIsLoaded] = useState<boolean>(false);
    const [isLeaving, setIsLeaving] = useState<boolean>(false);
    const [fadeIn, setFadeIn] = useState<boolean>(false);
    const [percentage, setPercentage] = useState<number>(0);

    // detect page load
    useEffect(() => {
        const handleLoad = () => setIsLoaded(true);
        if (document.readyState === "complete") {
            setIsLoaded(true);
        } else {
            window.addEventListener("load", handleLoad);
            return () => window.removeEventListener("load", handleLoad);
        }
    }, []);

    useEffect(() => {
        setFadeIn(true);
    }, [])

    // animate percentage from 0 → 100 over ~2500ms
    useEffect(() => {
        const duration = 2500;
        const interval = 30;
        const steps = duration / interval;
        let current = 0;

        const timer = setInterval(() => {
            current += 1;
            const eased = Math.round((1 - Math.pow(1 - current / steps, 3)) * 100);
            setPercentage(eased);
            if (current >= steps) clearInterval(timer);
        }, interval);

        return () => clearInterval(timer);
    }, []);

    // minimum display time → slide out → unmount
    useEffect(() => {
        if (!isLoaded) return;
        const slideTimer = setTimeout(() => setIsLeaving(true), 2500);
        const unmountTimer = setTimeout(() => setIsVisible(false), 3200);
        return () => {
            clearTimeout(slideTimer);
            clearTimeout(unmountTimer);
        };
    }, [isLoaded]);

    if (!isVisible) return null;

    return (
        <div
            className={`fixed inset-0 min-w-screen h-screen z-500 flex items-center justify-center bg-[#FFFFFF] transition-all duration-700 ease-in-out
                ${isLeaving ? "translate-y-full" : "translate-y-0"}
            `}
        >
            <div className={`flex items-center justify-center ${fadeIn ? "opacity-100" : "opacity-0"} transition-opacity duration-200 ease-in opacity `}>
                <p
                    className={cn(
                        `${goga.variable} font-semibold`,
                        'text-2xl text-[#000000] tracking-[-0.08em]'
                    )}>
                        Palaver
                    </p>
                    <div className="w-full h-full flex items-center justify-center">
                        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="5" cy="5" r="5" fill="#4567FE"/>
                        </svg>
                    </div>
                    <p className={cn(
                        `${goga.variable} font-semibold`,
                        'text-2xl text-[#000000] tracking-[-0.08em]'
                    )}>
                        AI
                    </p>
            </div>

            {/* Percentage counter — bottom right */}
            <div className={`absolute bottom-6 right-8 transition-opacity duration-200 ease-in ${fadeIn ? "opacity-100" : "opacity-0"}`}>
                <p className={cn(
                    `${goga.variable} font-semibold`,
                    'text-[32px] text-[#000000] tracking-[-0.04em] tabular-nums'
                )}>
                    {percentage}%
                </p>
            </div>
        </div>
    );
}