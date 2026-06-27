"use client";

import { useEffect, useRef } from "react";

interface TrailItem {
  element: HTMLDivElement;
  maskLayers: HTMLDivElement[];
  imageLayers: HTMLDivElement[];
  removeTime: number;
}

interface Point {
  x: number;
  y: number;
}

const TRAIL_IMAGE_COUNT = 2;
const LAYER_COUNT = 10;
const DESKTOP_BREAKPOINT = 1000;

const config = {
  imageLifespan: 1000,
  mouseThreshold: 150,
  inDuration: 750,
  outDuration: 1000,
  staggerIn: 100,
  staggerOut: 25,
  slideDuration: 1000,
  slideEasing: "cubic-bezier(0.25, 0.46, 0.45, 0.94)",
  easing: "cubic-bezier(0.87, 0, 0.13, 1)",
};

const images = Array.from(
  { length: TRAIL_IMAGE_COUNT },
  (_, i) => `/trail-images/img${i + 1}.png`
);

const MathUtils = {
  lerp: (a: number, b: number, n: number) => (1 - n) * a + n * b,
  distance: (x1: number, y1: number, x2: number, y2: number) =>
    Math.hypot(x2 - x1, y2 - y1),
};

export function TrailContainer() {
  const trailContainerRef = useRef<HTMLDivElement | null>(null);
  const isDesktopRef = useRef<boolean>(false);

  const animationStateRef = useRef<number | null>(null);
  const trailRef = useRef<TrailItem[]>([]);
  const currentImageIndexRef = useRef(0);
  const mousePosRef = useRef<Point>({ x: 0, y: 0 });
  const lastMousePosRef = useRef<Point>({ x: 0, y: 0 });
  const interpolatedMousePosRef = useRef<Point>({ x: 0, y: 0 });

  useEffect(() => {
    const trailContainer = trailContainerRef.current;
    if (!trailContainer) return;

    isDesktopRef.current = window.innerWidth > DESKTOP_BREAKPOINT;

    const getMouseDistance = () =>
      MathUtils.distance(
        mousePosRef.current.x,
        mousePosRef.current.y,
        lastMousePosRef.current.x,
        lastMousePosRef.current.y
      );

    const isInTrailContainer = (x: number, y: number) => {
      const rect = trailContainer.getBoundingClientRect();
      return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    };

    const removeOldImages = () => {
      const now = Date.now();
      if (trailRef.current.length === 0) return;

      const oldestImage = trailRef.current[0];
      if (now >= oldestImage.removeTime) {
        const imgToRemove = trailRef.current.shift();
        if (!imgToRemove) return;

        imgToRemove.maskLayers.forEach((layer, i) => {
          const startY = i * 10;
          const endY = (i + 1) * 10;
          const distanceFromEdge = 4.5 - Math.abs(i - 4.5);
          const delay = distanceFromEdge * config.staggerOut;

          layer.style.transition = `clip-path ${config.outDuration}ms ${config.easing}`;

          setTimeout(() => {
            layer.style.clipPath = `polygon(50% ${startY}%, 50% ${startY}%, 50% ${endY}%, 50% ${endY}%)`;
          }, delay);
        });

        imgToRemove.imageLayers.forEach((imageLayer) => {
          imageLayer.style.transition = `opacity ${config.outDuration}ms ${config.easing}`;
          imageLayer.style.opacity = "0.25";
        });

        setTimeout(() => {
          if (imgToRemove.element.parentNode) {
            imgToRemove.element.parentNode.removeChild(imgToRemove.element);
          }
        }, config.outDuration + 100);
      }
    };

    const createTrailImage = () => {
      const imgContainer = document.createElement("div");
      imgContainer.classList.add("trail-img");

      const imgSrc = images[currentImageIndexRef.current];
      currentImageIndexRef.current = (currentImageIndexRef.current + 1) % TRAIL_IMAGE_COUNT;

      const rect = trailContainer.getBoundingClientRect();
      const startX = interpolatedMousePosRef.current.x - rect.left - 87.5;
      const startY = interpolatedMousePosRef.current.y - rect.top - 87.5;
      const targetX = mousePosRef.current.x - rect.left - 87.5;
      const targetY = mousePosRef.current.y - rect.top - 87.5;

      imgContainer.style.left = `${startX}px`;
      imgContainer.style.top = `${startY}px`;
      imgContainer.style.transition = `left ${config.slideDuration}ms ${config.slideEasing}, top ${config.slideDuration}ms ${config.slideEasing}`;

      const maskLayers: HTMLDivElement[] = [];
      const imageLayers: HTMLDivElement[] = [];

      for (let i = 0; i < LAYER_COUNT; i++) {
        const layer = document.createElement("div");
        layer.classList.add("mask-layer");

        const imageLayer = document.createElement("div");
        imageLayer.classList.add("image-layer");
        imageLayer.style.backgroundImage = `url(${imgSrc})`;

        const layerStartY = i * 10;
        const layerEndY = (i + 1) * 10;

        layer.style.clipPath = `polygon(50% ${layerStartY}%, 50% ${layerStartY}%, 50% ${layerEndY}%, 50% ${layerEndY}%)`;
        layer.style.transition = `clip-path ${config.inDuration}ms ${config.easing}`;
        layer.style.transform = "translateZ(0)";
        layer.style.backfaceVisibility = "hidden";

        layer.appendChild(imageLayer);
        imgContainer.appendChild(layer);
        maskLayers.push(layer);
        imageLayers.push(imageLayer);
      }

      trailContainer.appendChild(imgContainer);

      requestAnimationFrame(() => {
        imgContainer.style.left = `${targetX}px`;
        imgContainer.style.top = `${targetY}px`;

        maskLayers.forEach((layer, i) => {
          const layerStartY = i * 10;
          const layerEndY = (i + 1) * 10;
          const distanceFromMiddle = Math.abs(i - 4.5);
          const delay = distanceFromMiddle * config.staggerIn;

          setTimeout(() => {
            layer.style.clipPath = `polygon(0% ${layerStartY}%, 100% ${layerStartY}%, 100% ${layerEndY}%, 0% ${layerEndY}%)`;
          }, delay);
        });
      });

      trailRef.current.push({
        element: imgContainer,
        maskLayers,
        imageLayers,
        removeTime: Date.now() + config.imageLifespan,
      });
    };

    const render = () => {
      const distance = getMouseDistance();

      interpolatedMousePosRef.current.x = MathUtils.lerp(
        interpolatedMousePosRef.current.x,
        mousePosRef.current.x,
        0.1
      );

      interpolatedMousePosRef.current.y = MathUtils.lerp(
        interpolatedMousePosRef.current.y,
        mousePosRef.current.y,
        0.1
      );

      if (
        distance > config.mouseThreshold &&
        isInTrailContainer(mousePosRef.current.x, mousePosRef.current.y)
      ) {
        createTrailImage();
        lastMousePosRef.current = { ...mousePosRef.current };
      }

      removeOldImages();
      animationStateRef.current = requestAnimationFrame(render);
    };

    const startAnimation = (): (() => void) | null => {
      if (!isDesktopRef.current) return null;

      const handleMouseMove = (e: MouseEvent) => {
        mousePosRef.current = { x: e.clientX, y: e.clientY };
      };

      document.addEventListener("mousemove", handleMouseMove);
      animationStateRef.current = requestAnimationFrame(render);

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
      };
    };

    const stopAnimation = () => {
      if (animationStateRef.current) {
        cancelAnimationFrame(animationStateRef.current);
        animationStateRef.current = null;
      }

      trailRef.current.forEach((item) => {
        if (item.element.parentNode) {
          item.element.parentNode.removeChild(item.element);
        }
      });
      trailRef.current.length = 0;
    };

    let cleanupMouseListener: (() => void) | null = null;

    const handleResize = () => {
      const wasDesktop = isDesktopRef.current;
      isDesktopRef.current = window.innerWidth > DESKTOP_BREAKPOINT;

      if (isDesktopRef.current && !wasDesktop) {
        // mobile -> desktop: (re)start
        cleanupMouseListener = startAnimation();
      } else if (!isDesktopRef.current && wasDesktop) {
        // desktop -> mobile: stop
        stopAnimation();
        if (cleanupMouseListener) {
          cleanupMouseListener();
          cleanupMouseListener = null;
        }
      }
    };

    window.addEventListener("resize", handleResize);

    if (isDesktopRef.current) {
      cleanupMouseListener = startAnimation();
    }

    return () => {
      stopAnimation();
      if (cleanupMouseListener) {
        cleanupMouseListener();
      }
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <>
      <div
        ref={trailContainerRef}
        className="trail-container absolute w-full h-full overflow-hidden z-2"
      />
      <style>{`
        .trail-img {
          position: absolute;
          width: 175px;
          height: 175px;
          pointer-events: none;
        }

        .trail-img .mask-layer {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: transparent;
          will-change: clip-path;
        }

        .trail-img .mask-layer .image-layer {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-size: cover;
          background-position: center;
        }
      `}</style>
    </>
  );
}