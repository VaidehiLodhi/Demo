// context/CursorContext.tsx
"use client";

import { createContext, useContext, useRef, useState, useEffect } from "react";
import gsap from "gsap";

interface CursorContextType {
  expand: (label: string) => void;
  collapse: () => void;
}

const CursorContext = createContext<CursorContextType>({
  expand: () => {},
  collapse: () => {},
});

export const useCursor = () => useContext(CursorContext);

export const CursorProvider = ({ children }: { children: React.ReactNode }) => {
  const cursorRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const isExpandedRef = useRef(false);
  const pos = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const raf = useRef<number>(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
  
      // verify if we are still over the trigger
      const elementUnderCursor = document.elementFromPoint(e.clientX, e.clientY);
      const isOverTrigger = elementUnderCursor?.closest('[data-cursor-trigger]');
      if(!isOverTrigger && isExpandedRef.current) {
        collapse();
        isExpandedRef.current = false;
      }
    };

    window.addEventListener("mousemove", onMove);

    const loop = () => {
      current.current.x += (pos.current.x - current.current.x) * 0.12;
      current.current.y += (pos.current.y - current.current.y) * 0.12;

      if (cursorRef.current) {
        gsap.set(cursorRef.current, {
          x: current.current.x,
          y: current.current.y,
        });
      }

      raf.current = requestAnimationFrame(loop);
    };

    raf.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const expand = (label: string) => {
    if (labelRef.current) labelRef.current.textContent = label;
    if (isExpandedRef.current) isExpandedRef.current = true;
    gsap.to(cursorRef.current, {
      width: 100,
      height: 100,
      borderRadius: "50%",
      duration: 0.4,
      ease: "power3.out",
    });
    gsap.to(labelRef.current, {
      opacity: 1,
      duration: 0.3,
      delay: 0.15,
    });
  };

  const collapse = () => {
    gsap.to(cursorRef.current, {
      width: 10,
      height: 10,
      borderRadius: "50%",
      duration: 0.4,
      ease: "power3.out",
    });
    gsap.to(labelRef.current, {
      opacity: 0,
      duration: 0.15,
    });
  };

  return (
    <CursorContext.Provider value={{ expand, collapse }}>
      {children}
      <div
        ref={cursorRef}
        className="fixed top-0 left-0 pointer-events-none z-[9999] flex items-center justify-center"
        style={{
          width: 10,
          height: 10,
          borderRadius: "50%",
          backgroundColor: "#ffffff",
          mixBlendMode: "difference",
          transform: "translate(-50%, -50%)",
        }}
      >
        <span
          style={{mixBlendMode: "difference"}}
          ref={labelRef}
          className="text-white z-10 text-xs font-semibold opacity-0 select-none"
        />
      </div>
    </CursorContext.Provider>
  );
};