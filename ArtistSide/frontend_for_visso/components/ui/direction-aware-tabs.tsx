"use client"

import { ReactNode, useMemo, useState } from "react"
import { AnimatePresence, motion, MotionConfig } from "motion/react"
import useMeasure from "react-use-measure"
import { usePathname, useRouter } from "next/navigation"

// Utility function for className merging
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}

type TabConfig = {
  id: number
  label: string
  href: string
  icon?: ReactNode
}

interface FloatingTabSwitcherProps {
  tabs: TabConfig[]
  className?: string
}

export function FloatingTabSwitcher({
  tabs,
  className,
}: FloatingTabSwitcherProps) {
  const pathname = usePathname()
  const router = useRouter()

  // Find active tab based on current pathname
  const activeTabId = useMemo(() => {
    const matchedTab = tabs.find((tab) => pathname.startsWith(tab.href))
    return matchedTab?.id ?? 0
  }, [pathname, tabs])

  const handleTabClick = (tab: TabConfig) => {
    if (pathname !== tab.href) {
      router.push(tab.href)
    }
  }

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div
        className={cn(
          "flex space-x-1 border-none rounded-full cursor-pointer bg-neutral-800/90 backdrop-blur-lg px-[3px] py-[3.2px] shadow-lg shadow-black/20",
          className
        )}
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabClick(tab)}
            className={cn(
              "relative rounded-full px-4 py-2 text-sm font-medium transition-all focus-visible:outline-1 focus-visible:ring-1 focus-visible:outline-none flex gap-2 items-center",
              activeTabId === tab.id
                ? "text-white"
                : "hover:text-neutral-300 text-neutral-400"
            )}
            style={{ WebkitTapHighlightColor: "transparent" }}
          >
            {activeTabId === tab.id && (
              <motion.span
                layoutId="floating-bubble"
                className="absolute inset-0 z-10 bg-neutral-700 mix-blend-difference border border-white/10"
                style={{ borderRadius: 9999 }}
                transition={{ type: "spring", bounce: 0.19, duration: 0.4 }}
              />
            )}
            <span className="relative z-20 flex items-center gap-2">
              {tab.icon}
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}