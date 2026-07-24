"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

const sizeStyles = {
  S: {
    container: "min-h-2 min-w-[1.625rem] gap-px",
    dot: "size-2",
  },
  M: {
    container: "min-h-4 min-w-[3.375rem] gap-[3px]",
    dot: "size-4",
  },
  L: {
    container: "min-h-8 min-w-[6.5rem] gap-1",
    dot: "size-8",
  },
} as const

export type BusyIndicatorSize = keyof typeof sizeStyles

export interface BusyIndicatorProps {
  /** Matches the three UI5 sizes: Small, Medium and Large. */
  size?: BusyIndicatorSize
  /**
   * Time before the visual indicator is shown. UI5 uses 1000 ms by default,
   * which prevents a distracting flash for short operations.
   */
  delay?: number
  /** Accessible loading status announced when the indicator becomes visible. */
  label?: string
  className?: string
}

/**
 * Three-dot loading indicator with the UI5 cascading growth animation.
 *
 * Render it conditionally while an operation is pending. Use `delay={0}` when
 * feedback must be shown immediately, for example inside a submit button.
 */
function BusyIndicator({
  size = "M",
  delay = 1000,
  label = "Wird geladen",
  className,
}: BusyIndicatorProps) {
  const [isVisible, setIsVisible] = React.useState(delay <= 0)
  const normalizedDelay = Math.max(0, delay)
  const styles = sizeStyles[size]

  React.useEffect(() => {
    if (normalizedDelay === 0) {
      setIsVisible(true)
      return
    }

    setIsVisible(false)
    const timeoutId = window.setTimeout(() => setIsVisible(true), normalizedDelay)

    return () => window.clearTimeout(timeoutId)
  }, [normalizedDelay])

  if (!isVisible) {
    return null
  }

  return (
    <span
      aria-label={label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuetext={label}
      className={cn(
        "inline-flex items-center justify-center",
        styles.container,
        className,
      )}
      role="progressbar"
    >
      {[0, 200, 400].map((animationDelay) => (
        <span
          aria-hidden="true"
          className={cn(
            "animate-busy-indicator shrink-0 rounded-full bg-busy-indicator",
            styles.dot,
          )}
          key={animationDelay}
          style={{ animationDelay: `${animationDelay}ms` }}
        />
      ))}
    </span>
  )
}

export { BusyIndicator }
