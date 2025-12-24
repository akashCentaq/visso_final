"use client"

import * as React from "react"
import { ReactNode, useEffect, useState } from "react"
import { motion } from "motion/react"

// Utility function for className merging
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ")
}

type TabConfig = {
  id: number
  label: string
  view?: string
  icon?: ReactNode
}

type ToggleConfig = {
  id: string
  label: string
  icon?: ReactNode
  defaultActive?: boolean
}

interface EnhancedFloatingTabSwitcherProps {
  tabs: TabConfig[]
  toggleButton?: ToggleConfig
  onToggleChange?: (isActive: boolean) => void
  toggleActive?: boolean
  onTabChange?: (view: string) => void
  activeView?: string
  className?: string
}

export function EnhancedFloatingTabSwitcher({
  tabs,
  toggleButton,
  onToggleChange,
  toggleActive,
  onTabChange,
  activeView,
  className,
}: EnhancedFloatingTabSwitcherProps) {
  // State for independent toggle button - controlled if toggleActive prop is provided
  const [internalToggleState, setInternalToggleState] = useState(
    toggleButton?.defaultActive ?? false
  )

  // State for active tab
  const [internalActiveView, setInternalActiveView] = useState(
    tabs[0]?.view || ""
  )

  // Use controlled state if provided, otherwise use internal state
  const isToggleActive = toggleActive !== undefined ? toggleActive : internalToggleState
  const currentView = activeView !== undefined ? activeView : internalActiveView

  // Sync internal state when controlled prop changes
  useEffect(() => {
    if (toggleActive !== undefined) {
      setInternalToggleState(toggleActive)
    }
  }, [toggleActive])

  useEffect(() => {
    if (activeView !== undefined) {
      setInternalActiveView(activeView)
    }
  }, [activeView])

  const handleTabClick = (tab: TabConfig) => {
    if (tab.view && tab.view !== currentView) {
      // Update internal state if not controlled
      if (activeView === undefined) {
        setInternalActiveView(tab.view)
      }
      
      // Call the callback
      onTabChange?.(tab.view)
    }
  }

  const handleToggleClick = () => {
    const newState = !isToggleActive
    
    // Update internal state if not controlled
    if (toggleActive === undefined) {
      setInternalToggleState(newState)
    }
    
    // Always call the callback
    onToggleChange?.(newState)
  }

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div
        className={cn(
          "flex items-center gap-2",
          className
        )}
      >
        {/* Independent Toggle Button (Inbox) */}
        {toggleButton && (
          <div className="flex space-x-1 border-none rounded-full cursor-pointer bg-neutral-800/90 backdrop-blur-lg px-[3px] py-[3.2px] shadow-lg shadow-black/20">
            <button
              onClick={handleToggleClick}
              className={cn(
                "relative rounded-full px-4 py-2 text-sm font-medium transition-all focus-visible:outline-1 focus-visible:ring-1 focus-visible:outline-none flex gap-2 items-center",
                isToggleActive
                  ? "text-white"
                  : "hover:text-neutral-300 text-neutral-400"
              )}
              style={{ WebkitTapHighlightColor: "transparent" }}
            >
              {isToggleActive && (
                <motion.span
                  layoutId="toggle-bubble"
                  className="absolute inset-0 z-10 bg-neutral-700 mix-blend-difference border border-white/10"
                  style={{ borderRadius: 9999 }}
                  transition={{ type: "spring", bounce: 0.19, duration: 0.4 }}
                />
              )}
              <span className="relative z-20 flex items-center gap-2">
                {toggleButton.icon}
                {toggleButton.label}
              </span>
            </button>
          </div>
        )}
        
        {/* Main Navigation Tabs */}
        <div className="flex space-x-1 border-none rounded-full cursor-pointer bg-neutral-800/90 backdrop-blur-lg px-[3px] py-[3.2px] shadow-lg shadow-black/20">
          {tabs.map((tab) => {
            const isActive = tab.view === currentView
            
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium transition-all focus-visible:outline-1 focus-visible:ring-1 focus-visible:outline-none flex gap-2 items-center",
                  isActive
                    ? "text-white"
                    : "hover:text-neutral-300 text-neutral-400"
                )}
                style={{ WebkitTapHighlightColor: "transparent" }}
              >
                {isActive && (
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
            )
          })}
        </div>

        
      </div>
    </div>
  )
}