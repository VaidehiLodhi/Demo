import { goga } from "@/app/layout"
import { cn } from "@/utils"

export const Logo=()=> {
    return (
        <div 
        style={{mixBlendMode: "difference"}} 
        className="flex items-center justify-center gap-x-1 z-50">
            <p
            className={cn(
                `${goga.variable} font-semibold`,
                'text-2xl text-[#FFFFFF] tracking-[-0.08em]'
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
                'text-2xl text-[#FFFFFF] tracking-[-0.08em]'
            )}>
                AI
            </p>
        </div>
    )
}