import Link from "next/link"
import { Chevron } from "./Chevron"
import { cn } from "@/utils"
import { goga } from "@/app/layout"

export const NavBar =()=> {
    const Links = [
        {
            tab: "PRODUCTS",
            tabLink: "/products",
            dropDown: true,
        },
        {
            tab: "SOLUTIONS",
            tabLink: "/solutions",
            dropDown: true,
        },
        {
            tab: "ABOUT US",
            tabLink: "/about",
            dropDown: false,
        },
    ]
    return (
        <nav 
        className="top-10 rounded-[20px] gap-x-12 z-50 backdrop-blur-md bg-black/20 px-20 py-3 flex items-center justify-between">
            {Links.map((link) => (
                link.dropDown ? (
                    <div key={link.tab} className="flex items-center gap-1 cursor-pointer">
                        <Link 
                            style={{mixBlendMode: "difference"}}
                            href={link.tabLink} 
                            className={cn(
                                        `${goga.variable} font-semibold`,
                                        'text-[16px] text-[#FFFFFF] tracking-[-0.05em]'
                                    )}>
                            {link.tab}
                        </Link>
                        <Chevron/>
                    </div>
                ) : (
                    <Link 
                        style={{mixBlendMode: "difference"}}
                        href={link.tabLink}
                        className={cn(
                            `${goga.variable} font-semibold`,
                            'text-[16px] text-[#FFFFFF] tracking-[-0.05em]'
                        )}
                    >
                        {link.tab}
                        </Link>
                )
            ))}
        </nav>
    )
}