'use client';

import { useRef } from 'react';
import Loupe from './Loupe'; // adjust path to wherever your Loupe.tsx lives
import CanvasGrid from './CanvasGrid';
import colors from 'tailwindcss/colors';
import { cn } from '@/utils';
import { goga } from '@/app/layout';

export default function TestLoupePage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeStampContainerRef = useRef<HTMLElement | null>(null);

  const testStamp = {
    id: 'test-1',
    src: '/imgs/loupe/structure.png', // ← put your actual image path here
    srcLg: '/imgs/loupe/structure.png', // can be the same, or a higher-res version
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <CanvasGrid
        className="absolute inset-0"
        cellWidth={32}
        cellHeight={32}
        background={colors.stone[100]}
        foreground={colors.stone[300]}
      />

      <div
        ref={activeStampContainerRef as React.RefObject<HTMLDivElement>} 
        data-id={testStamp.id} style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
      <p className={cn(
             `${goga.variable} font-semibold`,
             'text-[16px] text-[#000000] tracking-[-0.08em] leading-none'
          )}>
        Rotate dial to zoom into the Palaver stack 
      </p>
        <img
          src={testStamp.src}
          data-slot="stamp-image"
          alt=""
          style={{ width: '500px', maxWidth: 'none'}}
        />
      </div>


      <Loupe
        selectedStamp={testStamp as any}
        dragConstraints={containerRef}
        activeStampContainerRef={activeStampContainerRef}
        baseScale={1}
        gridCellSize={32}
      />
    </div>
  );
}